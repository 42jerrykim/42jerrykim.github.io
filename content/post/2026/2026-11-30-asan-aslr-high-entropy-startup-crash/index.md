---
title: "[Cpp] ASan이 main() 전에 간헐적으로 죽을 때: 고엔트로피 ASLR 충돌"
description: "ASan 바이너리가 main() 전에 가끔 죽는 원인인 고엔트로피 ASLR 충돌을 진단한다. LLVM·GCC 버전별 런타임 차이, setarch와 sysctl 우회, Docker seccomp 제약, A/B 확인 스크립트까지 정리한다."
date: 2026-11-30T00:30:00+09:00
lastmod: 2026-11-30
draft: false
categories:
  - Cpp
  - Programming
tags:
  - C++
  - C
  - Linux(리눅스)
  - Compiler(컴파일러)
  - GCC
  - Clang
  - LLVM
  - AddressSanitizer
  - ASLR
  - Memory(메모리)
  - Memory-Safety
  - Security(보안)
  - Debugging(디버깅)
  - Troubleshooting(트러블슈팅)
  - Testing(테스트)
  - Error-Handling(에러처리)
  - Docker
  - CI-CD
  - DevOps
  - Open-Source(오픈소스)
  - Best-Practices
  - Case-Study
  - Deep-Dive
  - Reference(참고)
  - Technology(기술)
  - How-To
  - Blog(블로그)
  - Education(교육)
image: "wordcloud.png"
---

AddressSanitizer(이하 ASan)를 켠 테스트가 가끔 실패한다. 그런데 애플리케이션 로그는 한 줄도 없고, 실패하는 시나리오는 매번 다르며, gdb에 붙이면 재현되지 않는다. 이런 모양이면 레이스를 뒤지기 전에 **ASLR(Address Space Layout Randomization, 주소 공간 배치 무작위화)** 과 sanitizer 런타임의 충돌을 먼저 확인할 필요가 있다. 프로세스가 `main()`에 들어가기도 전에, 런타임이 필요로 하는 주소 영역과 커널이 무작위로 고른 배치가 부딪혀 죽을 수 있기 때문이다.

이 글은 공개된 사례 기록, LLVM·GCC의 런타임 소스, Docker의 기본 seccomp 프로필을 2026년 11월 30일 기준으로 대조해 정리한 것이다. 크래시를 직접 재현한 것은 아니므로 실패율 같은 수치는 모두 출처의 측정값이다. 대신 독자가 자기 환경에서 원인을 가를 수 있도록 A/B 확인 절차와 판단 기준을 함께 싣는다.

## 증상: 레이스처럼 보이지만 코드 문제가 아닐 수 있다

2024년 3월 [Low-Level Bits의 기록](https://llbit.github.io/posts/2024-03-19-aslr-asan-problem.html)은 이 문제의 가장 작은 형태를 보여준다. Ubuntu 커널 6.5.0-25로 올라간 뒤, 본문이 빈 `main()`뿐인 프로그램도 ASan을 켜면 4–5번에 한 번꼴로 `AddressSanitizer:DEADLYSIGNAL`을 반복 출력하며 죽었다. 커널 패키지가 64비트 mmap 무작위 비트를 28에서 32로 올린 것이 계기였다. 같은 달 GitHub Actions의 Ubuntu 22.04 이미지에서도 [ASan·UBSan 바이너리가 시작하자마자 죽는 이슈](https://github.com/actions/runner-images/issues/9491)가 보고됐다. 보고된 원인은 이미지에 들어 있던 LLVM 14와 `vm.mmap_rnd_bits=32`의 비호환이었다.

2026년 11월에도 같은 유형이 [C++ E2E 테스트에서 진단된 사례](https://stock-engineer.com/asan-aslr-flaky-test-segfault-before-main/)가 있다. 그 기록에서 서버는 로그를 0바이트 남긴 채 SIGSEGV로 죽었고, 조건별 10회 반복 결과는 다음과 같았다.

| ASan | ASLR | 실패 |
|---|---|---|
| 끔 | 켬 | 0/10 |
| 켬 | 켬 | 8/10 |
| 켬 | 끔 | 0/10 |

두 조건이 동시에 성립할 때만 실패한다는 것이 핵심 단서다. 아래 신호가 겹칠수록 이 원인일 가능성이 커진다.

| 신호 | 이 원인과 맞는 이유 |
|---|---|
| 실패하는 시나리오가 매번 다름 | 주소 배치는 프로세스를 실행할 때마다 새로 정해진다 |
| 애플리케이션 로그가 비어 있음 | 로거가 초기화되기 전, 런타임 초기화 단계에서 죽을 수 있다 |
| gdb 안에서는 재현되지 않음 | gdb는 기본값으로 대상 프로그램의 [주소 무작위화를 끈다](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Starting.html) |
| `DEADLYSIGNAL` 반복, TSan의 `unexpected memory mapping` | 알려진 배치 충돌 보고에 나오는 메시지다([#1614](https://github.com/google/sanitizers/issues/1614), [#1716](https://github.com/google/sanitizers/issues/1716)) |

gdb에서 재현하려면 `set disable-randomization off`를 먼저 실행해야 한다. 디버거를 붙이는 순간 사라지는 크래시는 타이밍 문제로 오해하기 쉽지만, 디버거가 바꾸는 조건 중에는 주소 배치도 있다.

## 원인: 고정 주소를 쓰는 런타임과 넓어진 무작위 범위

ASan은 애플리케이션 메모리의 상태를 기록하는 **shadow memory** 와 자체 **allocator** 영역을 갖는다. 이 영역의 위치를 런타임이 미리 정해 두었는데 커널이 프로그램이나 라이브러리를 그 위에 올려 버리면 초기화가 실패한다. `vm.mmap_rnd_bits`는 [mmap 영역 시작 주소의 무작위 오프셋에 몇 비트를 쓸지](https://docs.kernel.org/admin-guide/sysctl/vm.html) 정하는 값이라, 비트가 늘면 배치가 흔들리는 폭이 지수적으로 커진다.

x86-64에서 확인되는 충돌 하나는 숫자로 따져 볼 수 있다. LLVM의 [allocator 기준 주소 변경 커밋](https://github.com/llvm/llvm-project/commit/fb77ca05ffb4f8e666878f2f6718a9fb4d686839)에 따르면 PIE 프로그램의 기준 주소는 `0x555555555554`이고 여기에 ASLR 오프셋이 더해진다. 4KB 페이지에서 오프셋의 최대 폭은 무작위 비트 수에 따라 다음과 같다.

| `mmap_rnd_bits` | 오프셋 최대 폭 | 프로그램 베이스의 상한 | 옛 allocator 시작 `0x600000000000` |
|---|---|---|---|
| 28 | `2^28 × 4KB = 0x010000000000` | 약 `0x565555555554` | 닿지 않음 |
| 32 | `2^32 × 4KB = 0x100000000000` | 약 `0x655555555554` | 넘어설 수 있음 |

오프셋이 균등하게 뽑힌다고 가정하면 32비트에서는 베이스가 `0x600000000000`을 넘는 경우가 약 3분의 1이다. 매번이 아니라 **가끔** 죽는 이유가 여기에 있다. 다만 이 계산은 allocator 영역 하나만 본 것이다. 앞서 소개한 보고들의 실패율 20–28%가 정확히 이 경로에서 나왔다고 확인한 것은 아니다.

LLVM은 2023년 4월 이 시작 주소를 `0x500000000000`으로 옮겼다. 커밋 설명대로 프로그램 베이스보다 아래에 두면 오프셋이 아무리 커도 겹치지 않는다. 문제는 이 수정이 담기지 않은 오래된 툴체인이 새 커널 설정을 만날 때다. 커널과 컴파일러의 업데이트 주기가 다르기 때문에, 코드를 한 줄도 바꾸지 않았는데 어느 날부터 테스트가 흔들리는 일이 생긴다.

## 툴체인 버전별로 런타임이 하는 일이 다르다

"업그레이드하면 해결된다"는 말은 맞지만 어느 버전부터인지가 sanitizer마다 다르다. LLVM 쪽 상태는 sanitizer 유지보수에 참여한 개발자가 [#1614에 정리한 표](https://github.com/google/sanitizers/issues/1614#issuecomment-2010316781)가 가장 명확하다. 이 표에 따르면 ASan과 단독 LSan은 17.0.0부터 x86-64의 32비트 엔트로피와 호환된다. TSan은 18.1.0부터, MSan은 18.1.3부터 배치가 맞지 않으면 ASLR을 끄고 **스스로 다시 실행(re-exec)** 하는 방식으로 대응한다. shadow memory 비중이 커서 32비트 엔트로피를 그대로 수용하기 어렵다는 것이 이유로 적혀 있다.

ASan에는 이후에 안전장치가 하나 더 붙었다. 2025년 3월의 [커밋](https://github.com/llvm/llvm-project/commit/3b3f8c50b646600dc1846c7d3d018fdb39fbfe0b)은 shadow 영역을 매핑하지 못하면 ASLR을 끄고 한 번 재실행하도록 했다. 커밋의 주 대상은 32비트 리눅스지만, [LLVM 21.1.0 소스의 주석](https://github.com/llvm/llvm-project/blob/llvmorg-21.1.0/compiler-rt/lib/asan/asan_shadow_setup.cpp)은 64비트에서도 스택 크기가 무제한이고 엔트로피가 31비트 이상이면 배치가 맞지 않을 수 있다고 설명한다. 태그별 소스를 확인한 결과 이 재실행 함수 `TryReExecWithoutASLR`은 LLVM 20.1.8에는 없고 21.1.0에는 있다. GCC의 libsanitizer는 [releases/gcc-16 브랜치](https://github.com/gcc-mirror/gcc/blob/releases/gcc-16/libsanitizer/asan/asan_linux.cpp)에 있고 gcc-15 브랜치에는 없다.

ASan만 놓고 업스트림 소스의 상태를 정리하면 다음과 같다. 배포판이 패치를 백포트할 수 있으므로 설치된 패키지의 실제 동작은 직접 확인해야 한다.

| 업스트림 버전 | 리눅스 x86-64 allocator 시작 주소 | shadow 매핑 실패 시 재실행 |
|---|---|---|
| LLVM 16 이하, GCC 13 | 고정 `0x600000000000` | 없음 |
| LLVM 17–19, GCC 14 | 고정 `0x500000000000` | 없음 |
| LLVM 20, GCC 15 | 고정하지 않음(mmap에 맡김) | 없음 |
| LLVM 21 이상, GCC 16 | 고정하지 않음 | 있음 |

재실행 장치를 만능으로 읽으면 안 된다. 이 코드는 shadow 영역이 기존 매핑과 겹쳤다고 판정한 분기에서만 호출된다. 다른 경로의 크래시까지 잡아 주지는 않는다. 또 아래에서 보듯 샌드박스 안에서는 재실행 자체가 막힐 수 있다.

## 확인 방법: ASLR만 바꿔 A/B를 돌린다

추정을 확정하려면 바이너리와 입력은 그대로 두고 ASLR만 바꿔 여러 번 실행하면 된다. `setarch`의 [`-R`(`--addr-no-randomize`) 옵션](https://man7.org/linux/man-pages/man8/setarch.8.html)은 해당 명령과 그 자식에게만 주소 무작위화를 끄며 root 권한이 필요 없다. 다음 스크립트는 두 조건에서 실패 횟수를 센다. 대상 프로그램은 정상일 때 종료 코드 0을 돌려주고 스스로 끝나야 하므로, 서버라면 `--version`처럼 초기화만 하고 끝나는 인자를 붙인다.

```bash
#!/usr/bin/env bash
# 사용법: ./aslr-ab.sh <반복 횟수> <명령> [인자...]
runs=$1; shift

if ! setarch "$(uname -m)" -R true; then
  echo "setarch -R 사용 불가 (seccomp 등으로 personality 호출이 막혔을 수 있음)" >&2
  exit 2
fi

count_failures() {   # 인자로 받은 명령을 runs번 실행해 0이 아닌 종료를 센다
  local fail=0 i
  for ((i = 0; i < runs; i++)); do
    timeout 30 "$@" >/dev/null 2>&1 || fail=$((fail + 1))
  done
  echo "$fail"
}

echo "mmap_rnd_bits: $(cat /proc/sys/vm/mmap_rnd_bits 2>/dev/null || echo '읽기 권한 없음')"
echo "ASLR on : $(count_failures "$@")/$runs 실패"
echo "ASLR off: $(count_failures setarch "$(uname -m)" -R "$@")/$runs 실패"
```

결과가 "on에서만 실패, off에서는 0"이면 주소 배치 의존성이 확인된 것이다. 이것만으로 sanitizer 충돌이라고 단정할 수는 없다. ASan을 뺀 빌드도 같은 표에 넣어야 한다. ASan 없이도 ASLR에 따라 죽는다면 초기화되지 않은 포인터 같은 **자기 코드의 버그**일 수 있고, 그때 ASLR을 끄는 것은 버그를 숨기는 일이 된다.

반복 횟수는 감이 아니라 실패율로 정해야 한다. 프로세스 하나가 확률 p로 죽는다면 n번 연속 성공이 우연일 확률은 (1−p)^n이다. 이 값을 1% 아래로 낮추는 데 필요한 횟수는 다음과 같다.

| 프로세스당 실패율 p | 필요한 연속 성공 횟수 |
|---|---|
| 28% | 15회 |
| 20% | 21회 |
| 5% | 90회 |

같은 식은 테스트 단위의 실패율도 설명한다. 한 번의 테스트가 프로세스를 k개 띄우면 실패 확률은 1−(1−p)^k가 된다. 앞의 E2E 사례는 서버를 5번 띄웠으므로 p가 약 28%일 때 테스트 단위로는 약 81%가 되고, 이는 10번 중 8번 실패라는 관측과 맞는다. 반대로 프로세스를 하나만 띄우는 단위 테스트에서는 훨씬 드물게 보여 "가끔 나는 flaky"로 묻히기 쉽다.

## 우회책 고르기: 끄는 범위를 좁힌다

근본 해결은 툴체인 갱신이다. 당장 바꿀 수 없다면 우회책은 두 가지이고, 영향 범위가 크게 다르다.

```mermaid
flowchart TD
    start["main 전 간헐 크래시"] --> ab{"ASLR을 끄면 사라지는가"}
    ab -->|"아니오"| other["다른 원인 조사"]
    ab -->|"예"| upgrade{"툴체인을 올릴 수 있는가"}
    upgrade -->|"예"| newer["컴파일러와 런타임 갱신"]
    upgrade -->|"아니오"| scope{"personality 호출이 허용되는가"}
    scope -->|"예"| perProc["대상 프로세스만 setarch -R"]
    scope -->|"아니오"| host["호스트의 mmap_rnd_bits 낮추기</br>또는 seccomp 조정"]
```

프로세스 단위 우회는 테스트 러너가 대상을 띄울 때만 `setarch`를 앞에 붙인다.

```bash
setarch "$(uname -m)" -R ./build/my_tests
```

머신 전체에 적용하려면 sysctl로 엔트로피를 낮춘다. root가 필요하고 재부팅하면 원래대로 돌아가며, 그 머신의 모든 프로세스의 ASLR이 약해진다. GitHub의 runner 이미지는 당시 [`vm.mmap_rnd_bits=28`을 이미지 설정에 추가](https://github.com/actions/runner-images/pull/9513)하는 것으로 대응했다.

```bash
sudo sysctl -w vm.mmap_rnd_bits=28
```

버려지는 CI 머신이라면 sysctl이 간단하다. 개발자 장비나 서비스가 함께 도는 호스트에서는 프로세스 단위가 낫다. ASLR은 메모리 손상 취약점의 악용을 어렵게 하는 완화 장치이므로, 테스트 때문에 호스트 전체에서 약화시킬 이유는 적다.

### Docker에서는 setarch도 재실행도 막힐 수 있다

컨테이너에서는 사정이 다르다. [Docker 기본 seccomp 프로필](https://github.com/moby/profiles/blob/main/seccomp/default.json)은 `personality` 시스템 콜을 인자값 `0`, `0x8`, `0x20000`, `0x20008`, `0xffffffff`일 때만 허용한다. `ADDR_NO_RANDOMIZE`는 [`0x0040000`](https://github.com/torvalds/linux/blob/master/include/uapi/linux/personality.h)이라 이 목록에 없다. 프로필을 그대로 읽으면 다음과 같이 된다.

- 현재 설정 조회(`0xffffffff`)는 성공하지만 ASLR을 끄는 설정은 거부되므로 `setarch -R`이 실패한다.
- 재실행 장치를 가진 런타임도 같은 호출에 의존한다. TSan 소스는 이 경우 "ASLR을 끌 수 없다(샌드박스 확인)"는 FATAL 메시지로 종료하고, ASan 소스는 호출 성공을 `CHECK_NE`로 검사하므로 거기서 중단된다.

이 두 항목은 프로필과 소스를 읽고 도출한 것이며 컨테이너에서 실행해 확인하지는 않았다. 런타임이나 오케스트레이터가 다른 프로필을 쓰면 결과도 다르다. 또한 `vm.mmap_rnd_bits`는 커널 설정이라 컨테이너 이미지를 바꿔서는 해결되지 않고, 호스트에서 낮추거나 권한을 넓혀야 한다. 실제로 runner 이슈에서는 [`--privileged`로 컨테이너 안에서 sysctl을 적용한 우회](https://github.com/PowerDNS/pdns/pull/13907)가 언급됐다. `--privileged`는 격리를 크게 허무는 선택이므로, 필요한 `personality` 값만 추가한 별도 seccomp 프로필을 검토하는 편이 범위가 좁다.

## 함께 고칠 것: 시그널 종료를 테스트 실패와 구분한다

이 문제를 오래 헤매게 만드는 요인 중 하나는 러너의 보고 방식이다. 앞의 E2E 사례에서는 시그널로 죽은 자식의 반환값 `-11`을 그대로 `sys.exit`에 넘겨 셸에 `245`(256−11)로 보였고, 평범한 테스트 실패처럼 읽혔다. Python의 `subprocess`는 자식이 시그널 N으로 끝나면 `returncode`를 −N으로 돌려주므로, 음수를 따로 처리하면 첫 로그 줄에서 구분된다.

```python
# 시그널 종료를 일반 실패와 분리해 보고한다
import signal
import subprocess
import sys

rc = subprocess.run(sys.argv[1:]).returncode
if rc < 0:
    name = signal.Signals(-rc).name
    print(f"[runner] {name}로 종료됨: main() 이전 크래시인지 확인", file=sys.stderr)
    sys.exit(128 - rc)  # 셸 관례인 128+N으로 전달
sys.exit(rc)
```

## 정리

sanitizer를 켠 바이너리가 로그 없이 가끔 죽고 gdb에서는 멀쩡하다면, 코드를 더 읽기 전에 ASLR만 바꾼 A/B를 돌린다. 원인이 확인되면 우선 툴체인 버전을 위 표와 대조하고, 갱신할 수 없으면 대상 프로세스에만 `setarch -R`을 적용한다. 컨테이너에서는 그 호출이 허용되는지부터 확인해야 한다.

점검해 볼 질문은 세 가지다. CI 러너와 개발 장비의 `vm.mmap_rnd_bits`와 컴파일러 버전을 알고 있는가. 테스트 러너는 시그널 종료를 일반 실패와 다르게 표시하는가. ASLR을 끄는 우회를 넣었다면, 툴체인을 올린 뒤 그 우회를 제거할 계기가 마련되어 있는가.

## 참고 자료

- [Low-Level Bits: Linux ASLR update crashes AddressSanitizer (2024-03-19)](https://llbit.github.io/posts/2024-03-19-aslr-asan-problem.html)
- [Stock Engineer: ASan flaky 크래시 진단기 (2026-11-15)](https://stock-engineer.com/asan-aslr-flaky-test-segfault-before-main/)
- [actions/runner-images #9491](https://github.com/actions/runner-images/issues/9491), [runner-images PR #9513](https://github.com/actions/runner-images/pull/9513)
- [google/sanitizers #1614: vm.mmap_rnd_bits=32 문제](https://github.com/google/sanitizers/issues/1614), [#1716: TSan unexpected memory mapping](https://github.com/google/sanitizers/issues/1716)
- LLVM 커밋: [ASan allocator 기준 주소 이동](https://github.com/llvm/llvm-project/commit/fb77ca05ffb4f8e666878f2f6718a9fb4d686839), [TSan 재실행](https://github.com/llvm/llvm-project/commit/0784b1eefa36d4acbb0dacd2d18796e26313b6c5), [ASan 재실행](https://github.com/llvm/llvm-project/commit/3b3f8c50b646600dc1846c7d3d018fdb39fbfe0b)
- [GDB 문서: Starting your Program](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Starting.html)
- [Linux 커널 문서: /proc/sys/vm](https://docs.kernel.org/admin-guide/sysctl/vm.html), [setarch(8)](https://man7.org/linux/man-pages/man8/setarch.8.html)
- [Docker 문서: Seccomp security profiles](https://docs.docker.com/engine/security/seccomp/), [moby 기본 프로필](https://github.com/moby/profiles/blob/main/seccomp/default.json)
