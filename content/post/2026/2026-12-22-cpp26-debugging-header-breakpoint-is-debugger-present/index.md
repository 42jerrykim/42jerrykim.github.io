---
title: "[Cpp] C++26 <debugging> 헤더: std::breakpoint와 is_debugger_present"
description: "C++26이 표준화한 <debugging> 헤더의 세 함수를 정리한다. P2546R5·P2810R4의 설계 이유와 libstdc++ 구현이 Linux에서 디버거를 감지하는 방식, 릴리스 코드에서 쓸 때의 주의점을 다룬다."
date: 2026-12-22T00:30:00+09:00
lastmod: 2026-12-22
draft: false
categories:
  - Cpp
  - Debugging
tags:
  - C++
  - Cpp-Performance
  - C++26
  - Standard(표준)
  - WG21
  - Debugging(디버깅)
  - Debugger
  - Breakpoint
  - GDB
  - LLDB
  - GCC
  - Clang
  - libstdc++
  - MSVC
  - Linux(리눅스)
  - Windows(윈도우)
  - ptrace
  - Signal(시그널)
  - Assembly(어셈블리)
  - x86
  - ARM
  - RISC-V
  - Embedded(임베디드)
  - Freestanding
  - Portability
  - Compiler(컴파일러)
  - Assert
  - Troubleshooting(트러블슈팅)
  - Testing(테스트)
  - Production
  - Best-Practices
  - Software-Engineering(소프트웨어공학)
  - Open-Source(오픈소스)
  - Source-Code
  - Case-Study
image: "wordcloud.png"
---

불변식이 깨졌을 때 "디버거가 붙어 있으면 여기서 멈추고, 아니면 그냥 지나가라"는 코드를 한 번쯤 써 봤을 것이다. 지금까지는 MSVC의 `__debugbreak`, Clang의 `__builtin_debugtrap`, x86 인라인 어셈블리 `int3`, `raise(SIGTRAP)` 중 하나를 `#if`로 골라 감싸는 게 보통이었다. C++26은 이 일을 `<debugging>` 헤더의 함수 세 개로 표준화했다. 이 글은 세 함수의 의미, 표준 제안서가 밝힌 설계 이유, GCC의 libstdc++ 구현을 읽어 확인한 Linux·Windows 동작, 그리고 릴리스 경로에서 쓸 때의 주의점을 정리한다.

아래 구현 설명은 2026-12-22 시점 GCC 저장소 master의 [`debugging.cc`](https://github.com/gcc-mirror/gcc/blob/master/libstdc%2B%2B-v3/src/c%2B%2B26/debugging.cc)를 읽은 것이다. 표준이 요구하는 동작이 아니라 한 구현의 선택이며, 직접 실행해 측정한 내용은 없다.

## 세 함수의 계약

[P2546R5](https://wg21.link/P2546R5)가 정의한 함수는 모두 `noexcept`다.

| 함수 | 하는 일 |
|------|---------|
| `std::breakpoint()` | 디버거 유무와 상관없이 무조건 멈춤을 시도한다 |
| `std::is_debugger_present()` | 지금 디버거 아래에서 실행 중인지 반환한다 |
| `std::breakpoint_if_debugging()` | 디버거가 있을 때만 `breakpoint()`를 호출한다 |

사용 가능 여부는 feature-test macro `__cpp_lib_debugging`으로 확인한다. 사용 모양은 단순하다.

```cpp
#include <debugging>

void on_invariant_violation() {
    if (std::is_debugger_present())
        dump_extra_state();          // 사용자 정의 함수: 디버깅 중일 때만 추가 진단 출력
    std::breakpoint_if_debugging();  // 디버거가 없으면 아무 일도 하지 않는다
}
```

`is_debugger_present()`는 "지금" 상태를 묻는 함수로 정의되어 있고, 디버거가 실행 중에 붙었다 떨어질 수 있으므로 결과를 캐시하면 안 된다. 두 함수를 따로 둔 이유도 여기서 나온다. 감지 자체가 불가능한 환경에서는 무조건 멈추는 `breakpoint()`가 필요하고, 감지가 가능한 환경에서는 조건부 멈춤이 편하다.

## 왜 이렇게 설계됐는가

제안서가 짚은 출발점은 중복 구현이다. 같은 기능을 Boost.Test, Catch2, EASTL, JUCE, Dear ImGui, Unreal Engine 등이 각자 만들어 왔고, 올바르게 만들려면 플랫폼 지식이 꽤 필요하다. 매크로로 감싸는 방식은 이 지식을 프로젝트마다 복제하게 만든다.

설계의 핵심은 `breakpoint`와 `is_debugger_present`를 서로 직교하는 부품으로 두고 조합 함수 하나를 얹은 것이다. 감지와 멈춤을 한 함수로 묶으면, 감지가 불가능한 환경(베어메탈 등)에서 무조건 멈춤을 쓸 방법이 사라진다.

[P2810R4](https://wg21.link/P2810R4)는 여기에 `is_debugger_present`를 `operator new`처럼 사용자가 대체 가능한 함수로 만드는 수정을 더했다. 임베디드처럼 구현이 판단할 수 없는 플랫폼에서는 사용자가 결과를 정하게 하고, freestanding에서 함수를 아예 빼서 `#ifdef`가 늘어나는 상황을 피하려는 것이다. 대체가 불가능했다면 베어메탈에서는 쓸모없는 기본값을 반환하거나 함수를 제공하지 않아야 했다는 것이 제안서의 논거다.

남는 트레이드오프도 분명하다. 감지 방식은 implementation-defined라서 구현과 도구 조합에 따라 결과가 달라질 수 있다.

## libstdc++는 디버거를 어떻게 알아보나

### is_debugger_present

구현을 읽으면 판단 순서가 보인다.

1. `__gnu_cxx::debugger_signal_for_breakpoint`가 0이 아니면 바로 `true`다. 디버거가 붙을 때 이 변수를 0이 아닌 값으로 바꾸고 떨어질 때 0으로 되돌리도록 설계된 약속이다.
2. Linux처럼 `/proc/self/status`를 쓸 수 있으면 `TracerPid:` 줄을 읽는다. 값이 0이면 추적 중이 아니므로 `false`다. 0이 아니면 `/proc/<tracer>/comm`(없으면 `cmdline`)에서 추적 프로세스 이름을 읽고, 이름이 `gdb`, `gdbserver`, `lldb-server` 중 하나로 끝날 때만 `true`를 반환한다.
3. `/proc` 경로를 못 쓰고 ptrace 헤더가 있으면 `PTRACE_TRACEME` 호출 결과로 판단한다.
4. Windows(Cygwin 제외)는 `IsDebuggerPresent()`를 호출한다.

여기서 눈여겨볼 점은 2번의 "이름 목록" 방식이다. 코드에서 도출한 해석이지만, `strace`처럼 ptrace를 쓰는 다른 도구는 `TracerPid`가 0이 아니어도 디버거로 치지 않는다. 이름이 다른 래퍼를 거쳐 실행한 디버거라면 `breakpoint_if_debugging()`이 조용히 지나갈 수도 있다. 위 변수를 디버거가 직접 설정하는 경로가 있는 이유가 이런 간극을 메우기 위해서로 보인다.

### breakpoint

`std::breakpoint()`는 먼저 위 변수가 양수면 그 값을 시그널 번호로 `std::raise`한다. 이어서 플랫폼별 트랩을 실행한다.

| 환경 | 사용하는 명령 |
|------|---------------|
| Windows | `DebugBreak()` |
| Clang | `__builtin_debugtrap()` |
| x86 / x86-64 | `int $0x3` 뒤에 `nop` |
| Thumb, AArch64, ARM | 각 아키텍처의 트랩 명령 인코딩 |
| RISC-V | `ebreak` 계열 인코딩 |
| PowerPC (AIX 제외) | 트랩 명령 인코딩 |
| 그 밖 | `__builtin_trap()` |

x86의 `nop`은 GDB 쪽 이슈(소스의 주석이 가리키는 Sourceware 버그)를 피하려는 것이다. 제안서도 x86에서 `breakpoint()`가 `INT3` 하나로 나오기를 기대한다고 밝힌다. 호출한 위치에 가깝게 멈추기 위해서다.

## 언제 쓰고 언제 피하나

맞는 용도는 디버거를 붙였을 때만 멈추는 assert 훅, 단일 스텝 중 타임아웃을 끄는 처리, 디버깅 중에만 추가 진단을 출력하는 코드다.

반대로 디버거 없이 `std::breakpoint()`를 호출하면 대부분의 플랫폼에서 시그널을 받아 프로세스가 종료될 수 있다. 위 구현에서도 마지막 수단이 트랩 명령이므로 같은 결과가 된다. 그래서 릴리스 경로에 남을 수 있는 코드에는 `breakpoint_if_debugging()`이 안전하다. 반드시 중단시키려는 목적이라면 `std::abort`나 assert가 의도를 더 분명히 드러낸다. 이 판단은 구현을 읽고 내린 필자의 해석이다.

## 정리

- C++26 `<debugging>`은 `breakpoint`, `is_debugger_present`, `breakpoint_if_debugging` 세 함수를 표준화해 플랫폼별 `#if` 매크로를 대체한다.
- 감지와 멈춤을 분리하고 `is_debugger_present`를 대체 가능하게 해서 hosted·freestanding 모두를 포괄하려 했다.
- libstdc++의 Linux 구현은 `TracerPid`와 추적 프로세스 이름 목록에 의존하므로 이름이 다른 도구는 감지되지 않을 수 있다.
- 릴리스에 남는 코드에는 무조건 멈추는 `breakpoint()`보다 `breakpoint_if_debugging()`을 쓴다.

## 참고 및 출처

- Sandor Dargo, C++26: the new debugging header: <https://www.sandordargo.com/blog/2026/09/30/cpp26-debugging>
- P2546R5 Debugging Support: <https://wg21.link/P2546R5>
- P2810R4 is_debugger_present is_replaceable: <https://wg21.link/P2810R4>
- GCC libstdc++ 구현: <https://github.com/gcc-mirror/gcc/blob/master/libstdc%2B%2B-v3/src/c%2B%2B26/debugging.cc>
