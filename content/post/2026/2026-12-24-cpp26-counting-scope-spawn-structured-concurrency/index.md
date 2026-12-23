---
title: "[Cpp] C++26 counting_scope: fire-and-forget 없는 spawn"
description: "detach한 스레드 대신 C++26 std::execution의 counting_scope에 작업을 띄우는 법을 정리한다. spawn·spawn_future·join의 계약, 오류·취소 규칙, 컴파일해 확인한 실패 사례를 다룬다."
date: 2026-12-24T05:00:00+09:00
lastmod: 2026-12-24
draft: false
categories:
  - Cpp
  - Concurrency
tags:
  - C++
  - C++26
  - Standard(표준)
  - WG21
  - Concurrency(동시성)
  - Async(비동기)
  - Coroutine(코루틴)
  - Thread
  - Thread(스레드)
  - Thread-Pool(스레드풀)
  - Parallel-Computing(병렬컴퓨팅)
  - Race-Condition(레이스컨디션)
  - Memory(메모리)
  - Memory-Management(메모리관리)
  - Scope(스코프)
  - RAII(Resource Acquisition Is Initialization)
  - Error-Handling(에러처리)
  - Type-Safety
  - Compiler(컴파일러)
  - GCC
  - Debugging(디버깅)
  - Testing(테스트)
  - Performance(성능)
  - Implementation(구현)
  - Best-Practices
  - Code-Quality(코드품질)
  - Software-Architecture(소프트웨어아키텍처)
  - Design-Pattern(디자인패턴)
  - Maintainability(유지보수성)
  - Programming-Language(프로그래밍언어)
  - Open-Source(오픈소스)
  - Reference(참고)
image: "wordcloud.png"
---

요청 핸들러가 감사 로그를 남기려고 `std::thread([&snapshot] { write_audit_log(snapshot); }).detach();`를 호출하고 바로 응답한다고 하자. 테스트 머신에서는 로그 쓰기가 먼저 끝나 통과하지만, 부하가 걸리면 이미 파괴된 `snapshot`을 다른 스레드가 읽는다. 띄운 작업의 핸들을 버렸으니 완료를 기다릴 수도, 취소할 수도, 실패를 알 수도 없다. 이 문제의 원인은 스레드가 아니라 "이 작업이 언제 끝나는지"를 코드 어디에서도 말할 수 없다는 데 있다.

C++26의 `std::execution`은 이 지점을 async scope로 해결한다. 작업을 띄울 때 스코프에 등록하고, 빌려준 데이터가 사라지기 전에 스코프를 `join`한다. 이 글은 `counting_scope`와 `spawn`, `spawn_future`의 계약을 표준 초안(working draft) 기준으로 정리하고, NVIDIA의 참조 구현 stdexec로 직접 컴파일해 확인한 동작과 실패 사례를 함께 보여 준다. 대상 독자는 sender/receiver의 `then`, `sync_wait` 정도를 본 적 있는 C++ 개발자다.

## 표준에 들어간 것과 빠진 것

초기 sender 설계에는 `ensure_started`와 `start_detached`가 있었다. 둘 다 작업을 즉시 시작하는 도구였고, [P3149R11](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2025/p3149r11.html)은 이 함수들이 작업이 끝났는지 알 방법 없이 동시 작업을 시작하게 만든다는 이유로 P2300R10에서 제거됐다고 설명한다. 대체품은 작업을 세는 스코프와 그 스코프에 작업을 띄우는 두 함수다.

| 이름 | 역할 |
|------|------|
| `simple_counting_scope` | 띄운 작업의 수를 세고 `join` sender를 제공한다 |
| `counting_scope` | 위에 더해 stop source를 소유해 `request_stop()`으로 전체에 취소를 요청한다 |
| `spawn(sndr, token)` | 결과가 필요 없는 작업을 시작한다(`start_detached`의 대체) |
| `spawn_future(sndr, token)` | 작업을 즉시 시작하고 결과를 받을 sender를 돌려준다(`ensure_started`의 대체) |

한 가지 주의할 점이 있다. P3149R11의 API는 최종 표준과 같지 않다. 이 논문에서 `try_associate()`는 `bool`을 반환하고 토큰에 `disassociate()`가 있지만, [cppreference의 `counting_scope` 문서](https://en.cppreference.com/w/cpp/execution/counting_scope)에 따르면 P3815R1이 반환형을 association 객체로 바꾸고 `disassociate`를 없앴다. 시그니처를 확인할 때는 논문보다 [표준 초안의 counting scope 절](https://eel.is/c++draft/exec.counting.scopes)을 보는 편이 안전하다.

## 기본 사용: 여덟 개를 띄우고 결과 하나를 받기

아래 코드는 스레드 풀에 작업 여덟 개를 `spawn`하고, 결과가 필요한 작업 하나를 `spawn_future`로 띄운 뒤 둘을 함께 기다린다. 세 번째 작업은 일부러 예외를 던져 `spawn`의 오류 규칙이 어떻게 적용되는지 보여 준다. 표준 라이브러리 대신 stdexec를 쓰므로 `ex`는 `stdexec` 네임스페이스의 별칭이고, 스레드 풀은 확장 네임스페이스 `exec`의 것이다. 표준 `<execution>`을 지원하는 구현에서는 `std::execution`으로 바꿔 쓰면 된다.

```cpp
#include <stdexec/execution.hpp>
#include <exec/static_thread_pool.hpp>
#include <atomic>
#include <cstdio>
#include <exception>

namespace ex = stdexec;

int main() {
    exec::static_thread_pool pool{4};
    auto sched = pool.get_scheduler();
    std::atomic<int> done{0};

    ex::counting_scope scope;
    for (int i = 0; i < 8; ++i) {
        ex::spawn(
            ex::starts_on(sched, ex::just(i)
                | ex::then([&](int v) { if (v == 3) throw v; done.fetch_add(1); })
                | ex::upon_error([](std::exception_ptr) noexcept { std::puts("task failed"); })),
            scope.get_token());
    }

    ex::sender auto answer = ex::spawn_future(
        ex::starts_on(sched, ex::just(6) | ex::then([](int v) { return v * 7; })),
        scope.get_token());

    auto [value] = ex::sync_wait(ex::when_all(scope.join(), std::move(answer))).value();
    std::printf("done=%d value=%d\n", done.load(), value);
}
```

[Compiler Explorer](https://godbolt.org/)에서 GCC 14.2와 15.1, stdexec trunk, `-std=c++23 -O1 -pthread`로 빌드해 실행하면 두 컴파일러 모두 다음을 출력한다. 여덟 작업 중 하나가 실패했으므로 `done`은 7이다.

```text
task failed
done=7 value=42
```

`scope`가 작업보다 오래 살고 `join`이 끝난 뒤에야 `done`과 `pool`이 파괴되므로, 람다가 지역 변수를 참조로 캡처해도 댕글링이 생기지 않는다. 선언 순서도 의미가 있다. `pool`을 `scope`보다 먼저 선언했기 때문에 파괴는 역순, 즉 스코프가 먼저다.

## spawn은 실패할 수 있는 sender를 받지 않는다

`spawn`에는 결과를 받는 쪽이 없다. 그래서 오류를 전달할 곳도 없고, 타입 수준에서 오류 완료가 가능한 sender는 거부된다. P3149R11은 `spawn`에 넘기는 sender가 값 없는 `set_value()`나 `set_stopped()`로만 완료해야 한다고 규정한다. 아래 코드는 `upon_error`를 뺀 것이다.

```cpp
#include <stdexec/execution.hpp>
namespace ex = stdexec;
int main() {
    ex::counting_scope scope;
    ex::spawn(ex::just() | ex::then([] { throw 1; }), scope.get_token());
    ex::sync_wait(scope.join());
}
```

GCC는 런타임이 아니라 빌드 시점에 이렇게 거절한다.

```text
error: static assertion failed: spawn expects a sender that cannot fail
```

`then`에 넘긴 함수가 `noexcept`가 아니면 sender는 `set_error(exception_ptr)`로 끝날 수 있다고 선언된다. 해결책은 두 가지다. 함수를 `noexcept`로 만들거나, 첫 번째 예제처럼 `upon_error`로 오류를 값 완료로 바꾸되 그 핸들러도 `noexcept`로 둔다. 반대로 말하면 실패를 호출자가 알아야 하는 작업에는 `spawn`이 아니라 `spawn_future`를 써야 한다. `spawn_future`가 돌려준 sender는 작업의 값뿐 아니라 오류도 전달한다.

## join의 함정: future를 쥔 채 join만 기다리면 멈춘다

`spawn_future`는 작업을 시작하면서 스코프에 연결(association)을 하나 잡는다. 돌려받은 sender를 소비하거나 파괴하기 전까지 이 연결은 풀리지 않는다. 그래서 작업이 이미 끝났어도 아래 코드의 `join`은 완료되지 않는다.

```cpp
#include <stdexec/execution.hpp>
#include <cstdio>
namespace ex = stdexec;
int main() {
    ex::counting_scope scope;
    auto f = ex::spawn_future(ex::just(1), scope.get_token());
    std::puts("waiting join only");
    std::fflush(stdout);
    ex::sync_wait(scope.join());   // f가 살아 있는 동안 완료되지 않는다
    std::puts("joined");
}
```

같은 환경에서 실행하면 첫 줄만 출력하고 `joined`에는 도달하지 못해, Compiler Explorer의 20초 실행 제한에 걸려 강제 종료된다. `ex::just(1)`처럼 즉시 끝나는 작업이어도 마찬가지다. 그러므로 `when_all(scope.join(), std::move(f))`처럼 함께 기다리거나, 결과가 필요 없다면 `f`를 먼저 파괴해야 한다. 파괴를 고를 때는 의미가 달라진다. [표준 초안의 `spawn_future` 절](https://eel.is/c++draft/exec.spawn.future)에 따르면 소비하지 않고 버린 작업은 abandoned 상태가 되어 실행 중인 작업에 stop 요청이 가고 결과는 버려진다.

## 스코프의 상태와 소멸자

`counting_scope`를 `join` 없이 파괴하면 `std::terminate`가 호출된다. 표준 초안의 규정은 상태가 `joined`, `unused`, `unused-and-closed` 중 하나가 아니면 소멸자가 `terminate`를 부른다는 것이다. 실제로 `spawn(ex::just(), ...)` 하나를 띄우고 `join`하지 않은 프로그램은 `set_terminate`에 등록한 핸들러가 실행됐다. 조용한 use-after-free 대신 실수한 자리에서 크게 실패하게 만든 설계이므로, 이 검사를 우회하지 않는 것이 좋다.

아래는 초안이 정의한 상태 중 흐름을 이해하는 데 필요한 것만 그린 그림이다.

```mermaid
stateDiagram-v2
    state "unused" as unused
    state "open" as openState
    state "closed" as closedState
    state "open-and-joining" as openJoining
    state "closed-and-joining" as closedJoining
    state "unused-and-closed" as unusedClosed
    state "joined" as joined
    [*] --> unused
    unused --> openState : "작업 연결"
    unused --> unusedClosed : "close"
    openState --> closedState : "close"
    openState --> openJoining : "join 시작"
    closedState --> closedJoining : "join 시작"
    openJoining --> closedJoining : "close"
    openJoining --> joined : "연결 수 0"
    closedJoining --> joined : "연결 수 0"
```

눈여겨볼 점은 `join`이 스코프를 닫지 않는다는 것이다. `join`이 대기하는 동안에도 `open-and-joining` 상태에서는 새 작업이 연결될 수 있어, 작업이 다시 작업을 띄우는 구조가 그대로 동작한다. 새 작업을 막으려면 `close()`를 호출해야 한다. 닫힌 스코프에 `spawn`하면 sender는 시작되지 않고 버려지고, `spawn_future`는 `set_stopped`로 완료하는 sender를 돌려준다.

## 취소는 요청이다

`counting_scope`만의 기능은 `request_stop()`이다. 스코프가 가진 `inplace_stop_source`가 띄운 모든 작업에 stop token을 전달하므로, `request_stop()`을 부른 뒤 `join`하면 팬아웃 전체를 정리하며 내려올 수 있다. 다만 이것은 협력적 취소다. 작업이 stop token을 확인하지 않으면 요청은 아무 효과가 없고 `join`은 작업이 스스로 끝날 때까지 기다린다. 또 `request_stop()`은 스코프를 닫지 않으므로, 종료 절차에서는 `close()`와 `request_stop()`, `join()`을 함께 쓰는 것이 의도를 분명히 한다.

`spawn`은 작업 상태를 별도로 할당해야 한다. 초안은 할당자를 `env` 인자의 `get_allocator`에서, 없으면 sender의 환경에서, 그것도 없으면 `allocator<void>`에서 가져온다. 메모리 풀을 쓰는 시스템이라면 세 번째 인자 `env`로 할당자를 넘길 수 있다.

## 언제 쓰고 언제 피하는가

작업의 수명을 호출자의 블록 안에 가둘 수 있으면 `spawn`보다 `when_all`처럼 구조가 타입에 드러나는 조합이 낫다. 스코프가 필요한 것은 작업 수가 실행 중에 정해지거나(배치 처리, 연결 수락 루프), 서버 종료처럼 "모두 끝날 때까지 기다리는 한 지점"이 필요한 경우다. 반대로 수명이 프로세스 전체인 작업이라도 `detach`는 종료 순서를 정할 수 없으므로, 프로세스 수명의 스코프를 두고 `main` 끝에서 `join`하는 편이 종료 버그를 줄인다.

아직 확인할 것도 있다. 표준 라이브러리 구현이 `<execution>`의 이 기능을 제공하는지는 사용 중인 컴파일러에서 직접 확인해야 하며, 이 글의 예제는 모두 stdexec로 검증한 것이다. stdexec는 스스로 실험 단계라고 밝히고 API가 바뀔 수 있다고 안내하며, [저장소 README](https://github.com/NVIDIA/stdexec)는 GCC 12, Clang 16, MSVC 14.43 이상을 지원 대상으로 적는다. 또 콜러블을 받아 그 안의 중첩 작업이 끝날 때까지 완료하지 않는 `let_async_scope`는 [P3296R6](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2026/p3296r6.html)으로 제안 중이며, 이 글을 쓰며 읽은 초안에는 들어 있지 않다.

## 자주 하는 실수

1. `join` 없이 스코프를 파괴한다. 띄운 작업이 이미 끝났어도 `join`이 완료된 적이 없으면 `std::terminate`다.
2. `spawn_future`의 sender를 변수에 둔 채 `join`만 기다린다. 위 예제처럼 연결이 풀리지 않아 멈춘다.
3. `spawn`에 예외를 던질 수 있는 `then`을 그대로 넘긴다. 컴파일 오류가 나며, `upon_error` 핸들러도 `noexcept`여야 한다.
4. `request_stop()`이 작업을 강제로 끝낸다고 기대한다. stop token을 확인하지 않는 작업에는 효과가 없다.
5. 작업이 참조하는 데이터를 `join`보다 먼저 파괴한다. 내부 블록의 지역 변수를 참조로 캡처해 `spawn`하고 블록을 벗어난 뒤에 `join`하면 `detach`와 같은 댕글링이 된다.

## 참고 자료

- [Mateusz Pusz, Ending fire-and-forget (std::execution 시리즈, 2026-10-26, 2026-12-22 정정)](https://train-it.eu/blog/ending-fire-and-forget/)
- [P3149R11: async_scope](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2025/p3149r11.html)
- [C++ working draft: Counting scopes](https://eel.is/c++draft/exec.counting.scopes)
- [C++ working draft: execution::spawn](https://eel.is/c++draft/exec.spawn)
- [C++ working draft: execution::spawn_future](https://eel.is/c++draft/exec.spawn.future)
- [cppreference: std::execution::counting_scope](https://en.cppreference.com/w/cpp/execution/counting_scope)
- [P3296R6: let_async_scope](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2026/p3296r6.html)
- [NVIDIA/stdexec](https://github.com/NVIDIA/stdexec)
