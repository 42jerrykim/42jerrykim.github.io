---
title: "[Cpp] libfn graded error: and_then으로 오류 타입 합치기"
description: "std::expected의 and_then은 오류 타입이 같아야 한다. 헤더 전용 라이브러리 libfn이 단계별 오류를 합집합으로 유도하는 방식을 GCC와 Clang에서 컴파일해 확인한 코드, 처리 누락 에러, 타입 정렬 차이, 도입 판단 기준으로 정리한다."
date: 2026-12-26T04:00:00+09:00
lastmod: 2026-12-26
draft: false
categories:
  - Cpp
  - Error-Handling
tags:
  - C++
  - C++20
  - C++23
  - C++26
  - Standard(표준)
  - WG21
  - Error-Handling(에러처리)
  - Exception-Handling(예외처리)
  - Type-Safety
  - Type-System
  - Functional-Programming(함수형프로그래밍)
  - Monad
  - Template-Metaprogramming(템플릿메타프로그래밍)
  - Compile-Time
  - Compiler(컴파일러)
  - GCC
  - Clang
  - MSVC
  - Debugging(디버깅)
  - Testing(테스트)
  - Implementation(구현)
  - Best-Practices
  - Code-Quality(코드품질)
  - Software-Architecture(소프트웨어아키텍처)
  - Design-Pattern(디자인패턴)
  - Abstraction(추상화)
  - Maintainability(유지보수성)
  - Readability
  - Refactoring(리팩토링)
  - Programming-Language(프로그래밍언어)
  - Open-Source(오픈소스)
  - Reference(참고)
image: "wordcloud.png"
---

ID 문자열을 읽고, 범위를 검사하고, 사용자를 불러오는 세 함수가 있다고 하자. 첫 함수는 `NotANumber`, 둘째는 `OutOfRange`, 셋째는 `IoError`나 `Missing`으로 실패한다. C++23의 `std::expected`로 이 셋을 이어 붙이려면 먼저 네 가지를 모두 담는 공통 오류 타입을 손으로 선언해야 한다. 실패 원인이 하나 늘면 그 선언도 따라 고쳐야 한다.

Bronek Kozicki의 헤더 전용 C++20 라이브러리 [libfn](https://github.com/libfn/functional)은 이 합집합을 타입 시스템이 유도하게 한다. 이 글은 그 동작을 `std::expected`와 비교하고, 직접 컴파일해 확인한 코드와 실패 사례, 도입 전에 알아야 할 제약을 정리한다. 대상 독자는 `std::expected`의 `and_then`을 써 본 C++ 개발자다.

## `std::expected`가 막는 지점

아래 코드는 오류 타입이 다른 두 함수를 `and_then`으로 잇는다.

```cpp
#include <expected>

struct ParseErr {};
struct RangeErr {};

std::expected<int, ParseErr> parse() { return 1; }
std::expected<int, RangeErr> check(int v) { return v; }

int main() { auto r = parse().and_then(check); }
```

GCC 14.2에 `-std=c++23`으로 컴파일하면 실패한다. `and_then`에 넘긴 함수는 같은 `error_type`을 가진 `std::expected`를 반환해야 한다는 `static_assert`가 걸리기 때문이다. 해결책은 `std::variant` 같은 공통 타입을 정하고 모든 함수의 반환형을 맞추거나, 단계마다 `transform_error`로 변환하는 것이다. 어느 쪽이든 "이 파이프라인이 실패할 수 있는 모든 경우"를 사람이 적고 관리한다.

## graded error: 오류 타입이 합쳐지는 `and_then`

libfn에서는 오류 자리에 `fn::copack`이라는 합 타입을 둔다. `copack`은 집합처럼 동작해서 중첩을 펼치고, 중복을 없애고, 정해진 순서로 정렬한다. 이렇게 만든 `expected`를 `and_then`으로 이으면 결과의 오류 타입은 각 단계 오류 집합의 합집합이 된다. [libfn의 타입 대수 문서](https://github.com/libfn/functional/blob/main/TYPE_ALGEBRA.md)는 이를 graded monad로 설명한다. 여기서 grade는 오류 타입의 유한 집합이고, 이어 붙이면 grade가 합쳐진다.

```mermaid
flowchart LR
    parseStep["parse_id</br>{NotANumber}"]
    validateStep["validate</br>{OutOfRange}"]
    loadStep["load</br>{IoError, Missing}"]
    resultType["결과 오류 타입</br>네 가지의 합집합"]
    parseStep -->|"and_then"| validateStep
    validateStep -->|"and_then"| loadStep
    loadStep --> resultType
```

다음은 그 파이프라인 전체다. 각 함수는 자기가 낼 수 있는 오류만 선언하고, `pipeline`의 반환형은 `auto`다. `static_assert`는 컴파일러가 유도한 타입이 네 오류의 합집합인지, 그리고 표기 순서와 중복이 결과에 영향을 주지 않는지 확인한다. `copack_for`는 인자를 정규화해 주는 별칭이다. `<libfn.hpp>`는 [libfn.org의 단일 헤더](https://libfn.org/libfn.hpp)를 받아 포함 경로에 둔 것이다.

```cpp
#include <libfn.hpp>
#include <charconv>
#include <cstdio>
#include <string_view>
#include <type_traits>

struct NotANumber {};
struct OutOfRange {};
struct Missing {};
struct IoError {};

struct UserId { int value; };
struct User { int id; };

auto parse_id(std::string_view s) -> fn::expected<UserId, fn::copack<NotANumber>> {
  int v{};
  auto [p, ec] = std::from_chars(s.data(), s.data() + s.size(), v);
  if (ec != std::errc{} || p != s.data() + s.size())
    return fn::unexpected{fn::copack{NotANumber{}}};
  return UserId{v};
}

auto validate(UserId id) -> fn::expected<UserId, fn::copack<OutOfRange>> {
  if (id.value < 1 || id.value > 100) return fn::unexpected{fn::copack{OutOfRange{}}};
  return id;
}

auto load(UserId id) -> fn::expected<User, fn::copack_for<IoError, Missing>> {
  if (id.value == 13) return fn::unexpected{fn::copack{Missing{}}};
  if (id.value == 99) return fn::unexpected{fn::copack{IoError{}}};
  return User{id.value};
}

auto pipeline(std::string_view s) {
  return parse_id(s) | fn::and_then(validate) | fn::and_then(load);
}

using Result = decltype(pipeline(""));
static_assert(std::is_same_v<
    Result, fn::expected<User, fn::copack_for<IoError, Missing, NotANumber, OutOfRange>>>);
static_assert(std::is_same_v<
    fn::copack_for<OutOfRange, Missing, Missing, fn::copack<IoError>, NotANumber>,
    fn::copack_for<IoError, Missing, NotANumber, OutOfRange>>);

struct Describe {
  const char* operator()(NotANumber) const { return "not a number"; }
  const char* operator()(OutOfRange) const { return "out of range"; }
  const char* operator()(Missing) const { return "missing"; }
  const char* operator()(IoError) const { return "io error"; }
};

int main() {
  for (std::string_view s : {"7", "abc", "500", "13", "99"}) {
    auto r = pipeline(s);
    if (r)
      std::printf("%-4s -> user %d\n", s.data(), r.value().id);
    else
      std::printf("%-4s -> %s\n", s.data(), r.error().apply(Describe{}));
  }
}
```

2026-12-26에 받은 단일 헤더(네임스페이스 `fn::v0_1`)의 내용을 위 `#include` 자리에 넣고, Compiler Explorer에서 GCC 14.2, GCC 12.2, Clang 19.1에 `-std=c++20 -O1`로 컴파일해 실행했다. 세 컴파일러 모두 결과가 같았다.

```text
7    -> user 7
abc  -> not a number
500  -> out of range
13   -> missing
99   -> io error
```

### `transform_error`는 `copack`을 벗기지 않는다

처음에는 오류를 `r.transform_error(Describe{})`로 문자열로 바꾼 뒤 `msg.error()`를 `%s`에 넘겼다. 네 분기가 모두 `const char*`를 반환하는데도 결과의 오류 타입은 `const char*`가 아니라 `fn::copack<const char*>`였다. Clang 19는 `-Wformat` 경고를 냈고, GCC는 기본 옵션에서 아무 말 없이 통과시켰다. 가변 인자에 클래스 객체를 넘긴 코드라서 출력이 맞게 보여도 믿으면 안 된다.

값 하나를 꺼내려면 위 코드처럼 `error().apply(...)`로 활성 대안을 처리한다. `apply`는 `copack`의 현재 대안을 콜백에 넘기고 콜백의 반환값을 그대로 돌려준다.

## 처리 누락은 컴파일 에러다

합집합이 자동으로 커지면 처리 코드가 새 오류를 놓치지 않는지가 중요해진다. `apply`는 모든 대안에 대해 호출 가능한 핸들러를 요구한다. 위 `Describe`에서 `IoError` 오버로드를 빼면 GCC 14.2와 Clang 19.1 모두 `apply`에 맞는 호출이 없다는 에러를 낸다. `load`에 새 오류를 추가하면, 그 오류를 처리하지 않은 곳이 빌드에서 드러난다.

이 보장은 catch-all 핸들러를 쓰면 사라진다. 타입 대수 문서는 매개변수를 `auto&&...`로 받는 제약 없는 람다가 모든 대안을 받아들이므로, 대안이 늘어도 컴파일이 통과해 새 오류가 그 분기로 흘러간다고 경고한다. 핸들러 하나로 여러 대안을 처리해야 하면 `auto` 대신 concept으로 제약하라는 것이 문서의 권고다.

## 값을 함께 모으는 `&`와 `|`

`and_then`은 앞 단계의 값을 다음 단계가 받는 순차 연결이다. 서로 독립인 결과를 묶을 때는 연산자를 쓴다. 아래 코드는 두 연산의 결과 타입을 컴파일 시점에 확인한다. GCC 14.2에서 통과했다.

```cpp
fn::expected<int, E1> a{1};
fn::expected<bool, E2> b{true};

auto both = a & b;    // 둘 다 성공해야 함: 값은 곱, 오류는 합
auto either = a | b;  // 하나만 성공하면 됨: 값은 합, 오류는 곱

static_assert(std::is_same_v<decltype(both),
    fn::expected<fn::pack<int, bool>, fn::copack_for<E1, E2>>>);
static_assert(std::is_same_v<decltype(either),
    fn::expected<fn::copack_for<int, bool>, fn::pack<E1, E2>>>);
```

`pack`은 순서를 유지하는 곱 타입이고 `copack`은 중복이 없는 합 타입이다. 두 연산자는 지연 평가를 하지 않는다. 문서에 따르면 C++이 피연산자를 먼저 평가하므로 `a & b`는 `a`가 실패해도 `b`를 만든다. 앞이 실패하면 뒤를 실행하지 않아야 하는 작업은 `and_then`으로 이어야 한다.

## 도입 전에 확인할 제약

가장 먼저 볼 것은 타입 정렬이다. `copack`이 `{A, B}`와 `{B, A}`를 같은 타입으로 만들려면 타입에 전순서가 필요하다. 기본 구현은 컴파일러가 만드는 타입 이름에 의존한다. [README](https://github.com/libfn/functional/blob/main/README.md)는 지역 타입과 람다처럼 이름 없는 타입이나 링키지 없는 타입은 지원하지 않고, GCC와 Clang에서 순서가 다를 수 있다고 적는다. 경계를 시험해 보니 거부되는 경우가 컴파일러마다 달랐다.

| 시험한 `copack_for` 인자 | GCC 14.2 | Clang 19.1 |
|------|------|------|
| 한 함수 안의 지역 타입 `A`, `B` | 통과 | 통과 |
| 서로 다른 함수의 동명 지역 타입 `E`, `E` | 통과 | 거부 |
| 서로 다른 두 람다의 타입 | 거부 | 통과 |

거부될 때는 `distinct types must not share a sort key`라는 `static_assert`가 난다. 한쪽 컴파일러에서 통과했다고 다른 쪽에서도 통과한다고 볼 수 없으므로, 오류 타입은 네임스페이스 범위의 이름 있는 `struct`로 선언하는 것이 안전하다. 순서를 컴파일러에 맡기지 않으려면 `copack<...>`를 직접 쓰지 말고 `copack_for<...>`를 쓴다. `std::type_order`를 쓰는 `LIBFN_CXX26` 모드도 있지만, 두 모드는 ABI 네임스페이스가 달라 섞어 링크할 수 없다.

나머지 제약은 다음과 같다.

- 지원 컴파일러는 GCC 12 이상, Clang 19 이상, Apple Clang 21 이상, MSVC VS2022 이상이다. README는 Clang 계열에 `-Wno-missing-braces`, MSVC에 `/permissive-`를 안내한다.
- 버전은 `0.y.z`이고 `y`가 바뀌면 API/ABI가 깨질 수 있다. 라이선스는 ISC다.
- 평범한 `expected<T, E>`는 자동으로 graded가 되지 않는다. 오류 자리가 `copack`이어야 합집합이 만들어진다.
- 저자의 문서는 McDermott와 Uustalu의 flexibly graded 구성을 완전히 구현했다고 주장하지 않는다.
- 컴파일 시간과 진단 메시지의 가독성은 이 글에서 측정하지 않았다. 템플릿이 무거운 라이브러리이므로 도입 전에 자기 코드베이스에서 재 봐야 한다.

## 언제 쓰고 언제 피할까

판단은 오류 타입이 어디까지 노출되는지에 달려 있다. 다음은 위 제약을 바탕으로 한 필자의 기준이다.

| 상황 | 판단 |
|------|------|
| 한 바이너리 안의 내부 파이프라인, 단계와 오류 종류가 자주 바뀜 | 시험해 볼 만하다 |
| 공개 라이브러리의 ABI에 오류 타입이 드러남 | 피한다. 정렬 순서와 `0.y.z` 정책이 걸린다 |
| 오류 종류가 두세 개로 고정됨 | `std::expected`와 손으로 쓴 `enum`이면 충분하다 |
| GCC 11 이하를 지원해야 함 | 쓸 수 없다 |

시험한다면 오류 타입을 이름 있는 `struct`로 선언하고, 파이프라인 끝에 catch-all 없는 `apply`를 두는 것부터 시작하자. 그다음 프로젝트가 지원하는 모든 컴파일러를 CI에 넣고, 단계 하나를 추가했을 때 처리 누락이 빌드에서 드러나는지 확인하면 된다.

## 참고 자료

- [Type Algebra and Functional Composition in libfn (isocpp.org, 2026-12-23)](https://isocpp.org/blog/2026/12/type-algebra-and-functional-composition-in-libfn-bronek-kozicki)
- [Bronek Kozicki, Type Algebra and Functional Composition in libfn, Overload 34(195), 2026-10](https://accu.org/journals/overload/34/195/kozicki/)
- [libfn/functional 저장소](https://github.com/libfn/functional)
- [cppreference: std::expected::and_then](https://en.cppreference.com/w/cpp/utility/expected/and_then)
