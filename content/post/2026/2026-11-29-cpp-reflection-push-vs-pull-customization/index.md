---
title: "[Cpp] C++26 리플렉션 커스터마이징: pull의 모호성과 push의 함정"
description: "C++26 어노테이션으로 Rust derive처럼 formatter를 붙일 때 생기는 모호한 특수화와 이름 탐색 실패를 GCC 16.2로 재현하고, Barry Revzin의 push 방식 제안이 인스턴스화 시점에서 막히는 지점과 설계 판단 기준을 정리한다."
date: 2026-11-29T00:30:00+09:00
lastmod: 2026-11-29
draft: false
categories:
  - Cpp
  - Programming
tags:
  - C++
  - Compiler(컴파일러)
  - Type-Safety
  - API-Design(API설계)
  - Interface(인터페이스)
  - Implementation(구현)
  - Abstraction(추상화)
  - Encapsulation(캡슐화)
  - Design-Pattern(디자인패턴)
  - Software-Architecture(소프트웨어아키텍처)
  - Best-Practices
  - Standard(표준)
  - Technology(기술)
  - Troubleshooting(트러블슈팅)
  - Error-Handling(에러처리)
  - Debugging(디버깅)
  - Testing(테스트)
  - Case-Study
  - Deep-Dive
  - Reference(참고)
  - Education(교육)
  - How-To
  - Blog(블로그)
  - Open-Source(오픈소스)
  - Rust
  - GCC
  - Clang
  - C++26
  - Reflection
  - Metaprogramming
image: "wordcloud.png"
---

Rust에서는 `#[derive(Debug)]` 한 줄이면 구조체를 출력할 수 있다. C++26은 **정적 리플렉션(static reflection)** 과 **어노테이션(annotation)** 을 갖추면서 `struct [[=derive_debug]] Config` 같은 비슷한 표기가 가능해졌다. 그런데 표기가 같아졌다고 동작 방식까지 같아진 것은 아니다. Rust의 derive는 타입 전용 구현을 새로 만들어 넣지만, C++26의 어노테이션은 아무것도 만들지 않는다. 미리 써 둔 템플릿이 어노테이션을 찾아 읽을 뿐이다.

Barry Revzin은 이 차이를 **pull 방식**과 **push 방식**으로 나눠 [2026년 9월 14일 글](https://brevzin.github.io/c++/2026/09/14/push-vs-pull/)에 정리했고, [10월 14일 후속 글](https://brevzin.github.io/c++/2026/10/14/push-vs-pull-ii/)에서 pull로는 풀리지 않는 사례를 더했다. 이 글은 두 글의 논지를 따라가되, 표준 C++로 확인할 수 있는 부분은 GCC 16.2에서, 제안 단계 기능은 Revzin의 실험 컴파일러에서 직접 컴파일한 결과를 함께 싣는다.

## 전제: 어디까지가 표준인가

두 방식을 비교하기 전에 경계를 분명히 해 둔다. 리플렉션([P2996](https://wg21.link/p2996))과 어노테이션([P3394](https://wg21.link/p3394))은 C++26에 들어갔고, [GCC 16](https://gcc.gnu.org/gcc-16/changes.html)은 `-std=c++26 -freflection`으로 이를 지원한다. [cppreference의 C++26 지원표](https://en.cppreference.com/w/cpp/compiler_support/26)는 2026년 11월 29일 확인 기준으로 리플렉션 칸에 GCC 16만 표시하며(`<meta>` 라이브러리는 부분 지원), Clang과 MSVC 칸은 비어 있다.

반면 push 방식에 필요한 **토큰 시퀀스 코드 주입(token sequence injection)** 은 C++26에 없다. [P4380R1](https://wg21.link/p4380)(2026-10-22, EWG 대상)로 제안 중인 기능이고, Compiler Explorer의 "clang (barry prototypes)" 컴파일러에서 실험할 수 있다. 아래에서 `^^{ ... }`와 `queue_injection`이 나오는 코드는 전부 제안 문법이므로 이름과 형태가 바뀔 수 있다.

## pull 방식: 특수화가 어노테이션을 끌어다 본다

pull 방식은 커스터마이징 지점 쪽에 부분 특수화를 하나 두고, 그 특수화가 "이 타입에 표시가 있는가"를 물어보는 구조다. `std::formatter`라면 어노테이션이 붙은 모든 타입에 매치되는 부분 특수화를 만들고, 본문에서는 비정적 데이터 멤버를 순회해 이름과 값을 출력한다. 타입 작성자는 표시만 붙이고, 실제 구현은 라이브러리 한 곳에 모인다.

다음 코드는 GCC 16.2에서 `-std=c++26 -freflection`으로 컴파일해 실행한 것이다.

```cpp
// C++26 pull 방식: formatter 부분 특수화가 어노테이션을 끌어다 본다 (GCC 16.2)
#include <format>
#include <meta>
#include <print>
#include <string>

struct DeriveDebug {};
inline constexpr DeriveDebug derive_debug{};

// 타입에 DeriveDebug 어노테이션이 붙었는지 확인
consteval bool wants_debug(std::meta::info type) {
    return !std::meta::annotations_of_with_type(type, ^^DeriveDebug).empty();
}

template <class T>
    requires (wants_debug(^^T))
struct std::formatter<T> {
    constexpr auto parse(auto& ctx) { return ctx.begin(); }

    auto format(T const& object, auto& ctx) const {
        auto out = std::format_to(ctx.out(), "{}{{", std::meta::identifier_of(^^T));
        bool first = true;
        template for (constexpr auto member : std::define_static_array(
                std::meta::nonstatic_data_members_of(^^T, std::meta::access_context::unchecked()))) {
            if (!first) out = std::format_to(out, ", ");
            first = false;
            out = std::format_to(out, ".{}={}", std::meta::identifier_of(member), object.[:member:]);
        }
        *out++ = '}';
        return out;
    }
};

struct [[=derive_debug]] Config {
    std::string name;
    int amount;
};

int main() {
    std::println("{}", Config{"retry", 3});  // Config{.name=retry, .amount=3}
}
```

멤버를 하나 추가해도 출력 코드는 손댈 필요가 없다. `access_context::unchecked()`를 넘겼으므로 private 멤버까지 출력된다는 점은 의도한 것인지 확인해야 한다. 비밀번호나 토큰을 담는 타입에 이 표시를 붙이면 로그에 그대로 남는다.

### 다른 부분 특수화와 겹치면 모호해진다

pull 방식의 약점은 어노테이션 특수화도 결국 **수많은 부분 특수화 중 하나**라는 데 있다. 표준 라이브러리에는 range를 위한 `formatter` 부분 특수화가 이미 있고, 어노테이션을 붙인 타입이 `begin()`과 `end()`를 가지면 두 후보가 동시에 매치될 수 있다. Revzin이 [2024년 어노테이션 글](https://brevzin.github.io/c++/2024/09/30/annotations/)에서 지적한 조건은 `wchar_t`까지 지원하려고 문자 타입을 열어 둔 경우다. 아래 코드는 앞 예제의 `DeriveDebug`, `wants_debug` 선언을 그대로 두고 `<vector>`를 추가한 뒤, `formatter` 특수화와 `main`만 바꾼 것이다.

```cpp
// 문자 타입까지 열어 둔 선언: range formatter와 순서를 정할 수 없다 (GCC 16.2)
template <class T, class Char>
    requires (wants_debug(^^T))
struct std::formatter<T, Char> {
    constexpr auto parse(auto& ctx) { return ctx.begin(); }
    auto format(T const&, auto& ctx) const { return ctx.out(); }
};

// begin/end가 있어 range이기도 한 타입
struct [[=derive_debug]] Samples {
    std::vector<int> data;
    auto begin() const { return data.begin(); }
    auto end() const { return data.end(); }
};

int main() {
    std::println("[{}]", Samples{{1, 2, 3}});
    // error: ambiguous template instantiation for 'struct std::formatter<Samples, char>'
}
```

직접 확인한 결과를 덧붙이면, 같은 `Samples` 타입에서 선언을 `std::formatter<T>`(문자 타입 `char` 고정)로 바꾸면 GCC 16.2는 오류 없이 어노테이션 쪽 특수화를 선택했다. 즉 모호성은 "어노테이션 방식이면 항상"이 아니라 **내 특수화와 남의 특수화 사이에 우열이 정해지지 않을 때** 나타난다. 위 경우의 우회책은 해당 타입을 range 포맷 대상에서 빼는 것이다.

```cpp
// range formatter 후보에서 제외하면 컴파일된다
template <class T>
    requires (wants_debug(^^T))
inline constexpr std::range_format std::format_kind<T> = std::range_format::disabled;
```

문제는 이 우회가 **충돌 상대를 미리 알아야만** 가능하다는 점이다. 서드파티 라이브러리가 조건부 `formatter` 부분 특수화를 갖고 있다면 사용자 타입에서 처음 터진다. 어노테이션을 붙였으니 그 동작을 원한다는 의도는 사람에게는 분명하지만, Revzin은 그 의도를 우선시할 수단이 지금 언어에는 없다고 지적한다.

### 연산자는 이름 탐색 때문에 아예 어긋난다

후속 글의 사례는 더 근본적이다. enum에 어노테이션을 붙이면 비트 연산자가 생기게 하자는 [P4313](https://wg21.link/p4313)의 라이브러리 구현은 전역 네임스페이스에 제약된 `operator|`를 두는 pull 방식이다. 하지만 enum이 `namespace N` 안에 있으면 전역은 ADL 대상이 아니므로, 일반 비한정 탐색이 전역까지 올라가야만 연산자가 보인다. 도중에 다른 `operator|`가 하나라도 있으면 탐색은 거기서 멈춘다.

이 성질은 어노테이션과 무관하므로 C++23에서도 재현된다. 다음은 표시를 변수 템플릿으로 대신해 GCC 16.2 `-std=c++23`에서 확인한 코드다.

```cpp
// pull 방식 전역 연산자의 이름 탐색 실패 (GCC 16.2, -std=c++23)
#include <functional>
#include <type_traits>
#include <utility>

template <class T> inline constexpr bool is_bitmask = false;

template <class T>
    requires std::is_enum_v<T> && is_bitmask<T>
constexpr T operator|(T lhs, T rhs) {
    return static_cast<T>(std::to_underlying(lhs) | std::to_underlying(rhs));
}

namespace N {
enum class Permission { None = 0, Read = 1, Write = 2 };
// using ::operator|;   // 이 줄을 살리면 아래 두 번째 호출도 컴파일된다
}
template <> inline constexpr bool is_bitmask<N::Permission> = true;

int main() {
    using enum N::Permission;
    auto x = Read | Write;                  // OK: 비한정 탐색이 전역까지 올라간다
    auto y = std::bit_or{}(Read, Write);    // error: no match for 'operator|'
}
```

`std::bit_or` 내부의 `|`는 `std` 안에서 이름을 찾기 시작하고, `std`에는 무관한 `operator|`가 이미 있어 전역에 닿지 못한다. C++26에서 가능한 대응은 enum의 네임스페이스에 `using ::operator|;`를 연산자마다 적어 ADL로 보이게 하거나, 연산자를 그 자리에 만들어 넣는 C 매크로를 쓰는 것이다. 전자는 `&`, `^`, `~`와 복합 대입까지 일일이 나열해야 한다.

## push 방식: 타입 전용 특수화를 밀어 넣는다

push 방식은 방향을 뒤집는다. 어노테이션이 타입 완성 시점에 콜백(`on_complete`)을 받고, 그 타입만을 위한 **명시적 특수화**를 `std`에 주입한다. 명시적 특수화는 어떤 부분 특수화보다 우선하므로 앞의 모호성이 사라진다. 연산자도 enum과 같은 네임스페이스에 생성되므로 ADL이 그대로 찾는다.

```cpp
// 제안 문법(P4380): 타입 완성 시 전용 특수화를 주입 (barry prototypes)
inline constexpr auto Debug = [](std::meta::info ty) {
    queue_injection(^^std, ^^{
        template <>
        struct formatter<\(ty)> : debug_formatter<\(ty)> {};
    });
};
```

위 코드는 [Revzin의 원문](https://brevzin.github.io/c++/2026/09/14/push-vs-pull/)(CC BY 4.0)에서 가져온 것이며, `[[=derive(Debug)]]`의 `derive`가 `on_complete`에서 이 함수를 호출하고 `debug_formatter`가 실제 출력을 맡는다. 두 방식의 흐름을 나란히 놓으면 다음과 같다.

```mermaid
flowchart TD
    annotatedType["어노테이션이 붙은 타입"] --> pullPath["pull: 미리 선언한 부분 특수화"]
    annotatedType --> pushPath["push: 타입 완성 콜백"]
    pullPath --> pullMatch{"다른 부분 특수화도 매치?"}
    pullMatch -->|"예, 우열 없음"| ambiguous["모호한 특수화 오류"]
    pullMatch -->|"아니오"| works["정상 동작"]
    pushPath --> inject["명시적 특수화 주입"]
    inject --> instantiated{"조회 전에 인스턴스화됐는가?"}
    instantiated -->|"예"| works
    instantiated -->|"아니오"| missing["특수화가 아직 없음"]
```

### 함정: 클래스 템플릿은 인스턴스화돼야 주입된다

그림의 아래쪽 분기가 push 방식의 함정이다. 클래스 템플릿 본문의 `consteval` 블록이나 완성 콜백은 **그 특수화가 인스턴스화될 때** 실행된다. 그런데 `std::tuple_size_v<wide_result<unsigned>>`라는 식은 `wide_result<unsigned>`의 인스턴스화를 요구하지 않는다. 필요한 것은 `tuple_size`의 특수화뿐이고, 그것은 아직 주입되지 않았다.

다음은 이 상황을 최소 형태로 줄여 barry prototypes(2026-11-26 trunk, `-std=c++29 -freflection -stdlib=libc++`)에서 확인한 코드다.

```cpp
// 주입 시점 함정 재현 (제안 문법, clang barry prototypes)
#include <meta>
#include <utility>

consteval void inject_size(std::meta::info ty, std::size_t n) {
    queue_injection(^^std, ^^{
        template <>
        struct tuple_size<\(ty)> : integral_constant<size_t, \(n)> {};
    });
}

template <class T>
struct wide_result {
    T hi;
    T lo;
    consteval { inject_size(^^wide_result, 2); }  // 인스턴스화 때 실행
};

#ifdef INSTANTIATE_FIRST
wide_result<unsigned> instantiated{1, 2};
#endif

static_assert(std::tuple_size_v<wide_result<unsigned>> == 2);

int main() {}
```

`INSTANTIATE_FIRST` 없이 컴파일하면 `implicit instantiation of undefined template 'std::tuple_size<wide_result<unsigned int>>'` 오류가 나고, 매크로를 켜서 객체를 먼저 만들면 통과한다. 같은 코드가 **앞 줄에 무엇이 있었느냐에 따라** 되기도 하고 안 되기도 한다.

더 나쁜 경우는 `concept`로 검사할 때다. 인스턴스화 전에는 "만족하지 않음", 후에는 "만족함"으로 답이 바뀐다. 표준은 [같은 원자 제약의 만족 여부가 프로그램의 지점마다 다르면 ill-formed, no diagnostic required](https://eel.is/c++draft/temp.constr.atomic)라고 규정한다. 컴파일러가 알려 주지 않아도 이미 잘못된 프로그램이라는 뜻이다.

## 절충: 모양은 push, 데이터는 pull

원인이 "주입이 너무 늦다"이므로, 해법은 주입 시점을 **템플릿 정의 직후**로 당기는 것이다. 이 시점에는 개별 특수화가 없으니 `tuple_size<wide_result<Ts...>>`처럼 그 템플릿 모양에 맞춘 부분 특수화를 넣는다. 부분 특수화이긴 하지만 특정 템플릿 하나만 겨냥한 가장 특수화된 형태라서, 범용 특수화와 겹쳐도 우선순위가 정해진다.

대신 어노테이션은 클래스 본문보다 앞에 있어 멤버를 아직 모른다. 그래서 특수화의 **모양은 밀어 넣고**, 내용은 클래스의 static 멤버를 **끌어다 쓴다**.

```cpp
// 제안 문법: 정의 직후 부분 특수화를 주입하고 데이터는 pull (clang barry prototypes)
#include <meta>
#include <print>
#include <utility>

struct tuple_like_t {
    consteval void on_template_defined(std::meta::info tmpl) const {
        queue_injection(^^std, ^^{
            template <class... Ts>
            struct tuple_size<\(tmpl)<Ts...>>
                : integral_constant<size_t, \(tmpl)<Ts...>::arity> {};
        });
    }
};
inline constexpr tuple_like_t tuple_like{};

template <class T>
struct [[=tuple_like]] wide_result {                 // push: 특수화의 모양
    T hi;
    T lo;
    static constexpr std::size_t arity = 2;          // pull: 특수화가 읽어 갈 데이터
};

static_assert(std::tuple_size_v<wide_result<unsigned>> == 2);  // 먼저 만들지 않아도 통과

int main() { std::println("ok"); }
```

pull 방식이 위험했던 이유는 데이터를 끌어와서가 아니라 **매치 조건이 넓어서**였다. 올바른 특수화가 한 번 자리를 잡으면 그 안에서 데이터를 읽는 것은 문제가 없다. structured binding까지 완성하려면 `tuple_element`와 `get`도 같은 방식으로 만들어야 하며, 원문은 `tuple_elements`라는 멤버 목록 하나에서 셋을 모두 유도한다.

## 아직 남은 문제와 제안의 진척

9월 글은 이 절충에도 두 가지 불만을 남겼다. 첫째, `class... Ts`는 타입 매개변수만 받는 템플릿에만 통한다. 비타입 매개변수나 템플릿 템플릿 매개변수를 가진 템플릿은 다루지 못한다. 둘째, `get`을 바깥 네임스페이스에 주입해야 해서 이름 공간이 오염된다.

[P4380R1](https://wg21.link/p4380)은 두 가지에 대한 설계안을 싣고 있다. `declaration_of`와 `template_parameter_list_for`로 원본 템플릿의 template-head를 복제해 [universal template parameter](https://wg21.link/p2989) 없이도 모든 템플릿 모양을 다루고, `inject_members` 콜백으로 `get`을 클래스 내부에 넣는다. 논문은 예제들이 barry prototypes에 구현돼 있다고 밝히지만, 표준에 채택된 것은 아니다.

반대로 구조적으로 남는 한계도 있다. `Outer<T>::Inner` 같은 중첩 타입은 `TRAIT<Outer<T>::Inner>`라는 부분 특수화를 써도 매치되지 않는다. `Outer<T>::Inner`는 `T`를 추론할 수 없는 문맥(non-deduced context)이기 때문이다. Revzin은 이런 타입은 pull 방식으로만 커스터마이징할 수 있다고 정리하며, 피하려면 `Inner`를 바깥의 독립 템플릿으로 빼야 한다.

## 지금 무엇을 선택할 것인가

C++26만 쓸 수 있다면 선택지는 사실상 pull이고, 질문은 "어디까지 안전한가"다. 아래 표는 이 글에서 다룬 사례를 기준으로 한 필자의 정리이며, 모든 커스터마이징 지점에 일반화되는 법칙은 아니다.

| 상황 | 권장 방식 | 확인할 것 |
|------|----------|----------|
| 집합체에 가까운 타입의 출력·직렬화 | pull | private 멤버 노출 의도 |
| range나 tuple처럼 보이는 타입에도 적용 | pull + 제외 장치 | 모호성 컴파일 테스트 |
| 네임스페이스 안 enum의 연산자 | `using` 선언 또는 매크로 | `std::bit_or` 경유 호출 |
| 중첩 타입까지 지원 | pull | push 전환이 불가함을 문서화 |
| 어노테이션 하나로 opt-in하는 라이브러리(미래) | 모양 push + 데이터 pull | 제안의 변경 가능성 |

라이브러리를 pull 방식으로 배포한다면 테스트에 "range인 타입", "다른 formatter 라이브러리와 함께 include한 타입", "네임스페이스 안 타입"을 넣어 두는 것이 값싼 보험이다. 세 가지 모두 단순한 `struct Point` 예제에서는 드러나지 않는다. 코드 주입을 기다릴지 여부는 급하게 정할 일이 아니다. P4380은 R0에서 R1로 가면서 토큰 모델부터 바뀌었고(`token_sequence`를 토큰의 range로 재정의), 지금 제안 문법에 맞춰 설계하면 다시 써야 할 수 있다.

리플렉션이 실제 라이브러리 성능에 쓰이는 사례는 simdjson의 C++26 리플렉션 직렬화를 다룬 [Lemire의 여섯 라이브러리 최적화 정리](/post/2026-10-17-lemire-summer-of-ai-optimization/)에서 볼 수 있다.

## 참고 자료

- [Barry Revzin: Push-based vs Pull-based Customization](https://brevzin.github.io/c++/2026/09/14/push-vs-pull/) (2026-09-14, CC BY 4.0)
- [Barry Revzin: Generating Operator Functions](https://brevzin.github.io/c++/2026/10/14/push-vs-pull-ii/) (2026-10-14, CC BY 4.0)
- [Barry Revzin: Code Generation in Rust vs C++26](https://brevzin.github.io/c++/2024/09/30/annotations/)
- [P2996: Reflection for C++26](https://wg21.link/p2996)
- [P3394: Annotations for Reflection](https://wg21.link/p3394)
- [P4380: Token Sequence Injection](https://wg21.link/p4380)
- [P4313: Bitmask operations for enums](https://wg21.link/p4313)
- [GCC 16 Release Series: Changes](https://gcc.gnu.org/gcc-16/changes.html)
- [cppreference: Compiler support for C++26](https://en.cppreference.com/w/cpp/compiler_support/26)
- [isocpp.org: Push-based vs Pull-based Customization 소개](https://isocpp.org/blog/2026/11/push-based-vs-pull-based-customization-barry-revzin)
