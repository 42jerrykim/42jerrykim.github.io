---
title: "[Cpp] x86-64-v3는 존재한 적 없는 CPU? Lemire의 레벨 비판 정리"
description: "x86-64 마이크로아키텍처 레벨 v3·v4가 실제 CPU와 어긋난다는 Daniel Lemire의 주장을 정리한다. PCLMUL·AES 누락, 쓸모없는 초기 AVX-512 정의, v2+/v3+/v4+ 제안과 반론, 배포 기준 선택법을 다룬다."
date: 2026-12-11T00:30:00+09:00
lastmod: 2026-12-11
draft: false
categories:
  - Cpp
  - Optimization
tags:
  - C++
  - Cpp-Performance
  - Optimization(최적화)
  - Performance(성능)
  - x86
  - x86-64
  - Microarchitecture
  - CPU
  - SIMD(단일명령다중데이터)
  - AVX2
  - AVX-512
  - PCLMULQDQ
  - Carry-less-Multiplication
  - AES
  - Intel
  - AMD
  - Haswell
  - Skylake
  - Ice-Lake
  - Zen
  - GCC
  - Clang
  - Compiler(컴파일러)
  - Compiler-Flags
  - march
  - ABI
  - Linux(리눅스)
  - RHEL
  - Distribution
  - Runtime-Dispatch
  - simdjson
  - Daniel-Lemire
  - CRC32
  - JSON(JavaScript Object Notation)
  - Intrinsics
  - Portability
  - Compatibility
  - Hardware(하드웨어)
  - Open-Source(오픈소스)
  - Case-Study
  - Best-Practices
  - Software-Engineering(소프트웨어공학)
image: "wordcloud.png"
---

"이 바이너리는 x86-64-v3 CPU가 필요하다"는 한 문장은 배포판 입장에서 아주 편하다. AVX2, BMI2, FMA, LZCNT 같은 명령어 목록을 일일이 나열하지 않아도 되기 때문이다. 그런데 Daniel Lemire는 2026년 12월 9일 블로그 글에서, 이 레벨이 실제로 팔린 CPU와 맞지 않는다고 주장했다. 이 글은 그 주장의 내용, 제안된 수정안(v2+/v3+/v4+), 댓글에 나온 반론, 그리고 실무에서 어떤 기준으로 `-march`를 고를지를 정리한다. 아래 서술은 특별히 표기하지 않는 한 Lemire의 글에 근거하며, 제안은 저자 개인의 것이지 표준이 아니다. 성능 수치는 이 글에 없고, 필자가 하드웨어에서 재측정한 내용도 없다.

## 마이크로아키텍처 레벨이란

**마이크로아키텍처 레벨(microarchitecture level)** 은 AMD, Intel, Red Hat, SUSE가 2020년에 합의해 x86-64 psABI에 넣은 네 단계의 명령어 집합 묶음이다. GCC와 LLVM은 이를 `-march=x86-64-v2`, `-march=x86-64-v3` 같은 값으로 받는다. 레벨은 누적적이어서 상위 레벨은 하위 레벨을 포함한다.

| 레벨 | 대략적 내용 | 기준 세대 |
|------|-------------|-----------|
| v1 | SSE, SSE2, CMOV | 2003년 첫 x86-64 |
| v2 | SSE3–SSE4.2, POPCNT, CMPXCHG16B | Nehalem (2008) |
| v3 | AVX, AVX2, BMI1/2, FMA, LZCNT, MOVBE, F16C | Haswell (2013) |
| v4 | AVX-512 F, BW, CD, DQ, VL | Skylake-X (2017) |

이 표는 Lemire의 정리를 따른 것이다. Linux 배포판은 이 이름으로 "최소 요구 CPU"를 말한다. Lemire는 RHEL 10이 v3를 요구한다고 예로 든다. 아이디어 자체는 건전하다는 것이 그의 출발점이다. 문제는 정의가 실제 하드웨어를 정확히 반영하느냐다.

## 문제 1: v3에는 PCLMUL과 AES가 없다

v3는 Haswell을 기준으로 한다고들 말하지만, Haswell은 캐리 없는 곱셈 명령(**PCLMULQDQ**)과 AES 명령도 지원한다. 두 확장은 Intel Westmere(2010)에서 먼저 들어왔으니 Haswell보다 3년 빠르고, AMD는 Bulldozer부터 지원한다. Lemire가 아는 한 PCLMUL이 빠진 v3 프로세서는 없다. AES는 Core i3-4000M 같은 일부 모바일 부품에서 빠졌지만 그 부품에도 PCLMUL은 있다. 그런데 레벨 정의에는 둘 다 없다.

결과는 이렇다. `-march=x86-64-v3`로 컴파일하면 컴파일러는 `pclmulqdq`나 `aesenc`를 내보내지 않고, 해당 intrinsic도 추가 플래그 없이는 코드에서 쓸 수 없다. "Haswell용"으로 빌드한 바이너리가, 그 명령을 가진 거의 모든 머신에서 느린 대체 경로를 타게 된다.

PCLMUL을 암호 전용으로 생각하기 쉽지만 그렇지 않다. simdjson은 64비트 마스크에서 "어느 문자가 문자열 내부인가"를 구하는 데 이 명령을 쓴다. 따옴표 위치 마스크의 prefix XOR(누적 XOR)은 그 마스크를 전부 1인 값과 캐리 없이 곱한 결과와 같아서, 곱셈 한 번으로 끝난다. 빠른 CRC32 계산도 같은 명령에 기대는 방식이 흔하다. Lemire의 표현으로는 "v3는 Haswell이 아니라, 존재한 적 없는 프로세서"다.

```mermaid
flowchart TD
    build["-march=x86-64-v3 로 컴파일"] --> noEmit["pclmulqdq / aesenc 를 내보내지 않음"]
    noEmit --> noIntr["intrinsic 도 추가 플래그 없이는 사용 불가"]
    noIntr --> fallback["Haswell 이후 CPU에서도 느린 대체 경로 실행"]
    build --> extra["-mpclmul -maes 를 별도로 추가하면 해결"]
```

## 문제 2: v4는 쓸 만한 AVX-512를 빼고 초기 AVX-512만 담았다

v4는 최초 AVX-512 부분집합(F, BW, CD, DQ, VL)으로 정의된다. 이는 2017년 Skylake-X/SP와 후속 Cascade Lake, Cooper Lake가 제공한 것이다. 이 CPU들은 무거운 512비트 명령을 돌리면 클럭이 내려가는 주파수 페널티가 있어서 AVX-512를 꺼리게 되는 세대다.

이후 세대는 상황이 다르다. Ice Lake 이후 Intel은 페널티가 작고, AMD Zen 4와 Zen 5는 거의 없다. 또 이 세대들이 VBMI/VBMI2(바이트·워드 단위 순열, compress/expand), BITALG, VPOPCNTDQ, IFMA, VNNI, GFNI, VAES, VPCLMULQDQ처럼 AVX-512를 실제로 쓸모 있게 만드는 명령을 가져왔다. 그러니 v4는 "AVX-512를 쓰고 싶지 않을 수 있는 초기 CPU"를 포함하면서, "AVX-512를 쓸 가치를 만드는 명령"은 빠져 있다. simdjson의 AVX-512 커널(`icelake`)은 VBMI2를 요구하므로 Skylake-X에서는 돌지 않고 AVX2 커널(`haswell`)이 선택된다. 따라서 v4로 컴파일한 simdjson은 얻는 이득이 없다고 Lemire는 말한다.

## 제안: v2+, v3+, v4+

Lemire의 제안은 새 이름 체계를 만드는 대신, 실제 CPU가 가진 것을 더해 레벨을 고치는 것이다.

| 레벨 | 정의 | 대표 CPU |
|------|------|----------|
| v2+ | v2 + PCLMUL + AES | Intel Westmere (2010) |
| v3+ | v3 + PCLMUL + AES | Intel Haswell (2013) |
| v4+ | v4 + VBMI, VBMI2, BITALG, VPOPCNTDQ, VNNI, IFMA, GFNI, VAES, VPCLMULQDQ | Intel Ice Lake (2019) |

GCC 플래그로 쓰면 v3+는 `-march=x86-64-v3 -mpclmul -maes`처럼 기존 레벨 뒤에 개별 확장 플래그를 붙이는 형태다. 이미 지금도 가능한 조합이므로, 제안의 핵심은 "이 묶음에 이름을 붙여 배포판이 공통으로 쓰자"는 것이다.

이 제안은 공짜가 아니다. 글에 적힌 비용은 다음과 같다.

| 레벨 | 잃는 대상 | 얻는 대상 |
|------|-----------|-----------|
| v2+ | Nehalem, AES가 꺼진 저가 Pentium/Celeron | PCLMUL·AES를 안전하게 가정 |
| v3+ | AES가 없는 소수의 모바일 부품 | 동일 |
| v4+ | Skylake-X, Cascade Lake, Cooper Lake | Ice Lake, Tiger Lake, Rocket Lake, Sapphire/Emerald/Granite Rapids, Zen 4/5 |

v4+가 버리는 Skylake 계열 서버도 v3+ 바이너리는 전속력으로 돌릴 수 있고, AVX-512 코드보다 오히려 빠를 수 있다고 한다. 반대로 v4+가 겨냥하는 CPU는 오늘 팔리는 AVX-512 하드웨어의 대부분이며 AVX-512가 분명한 이득인 하드웨어 전부라는 것이 저자의 판단이다.

## 반론과 한계

원문 댓글에는 이 제안에 대한 이견이 있다. 댓글은 개인 의견이므로 참고로만 읽자.

- 한 댓글은 레벨이 특정 하드웨어에 엄격히 묶일 필요가 없다고 본다. 특정 CPU는 `-march=haswell`처럼 따로 지정할 수 있고, 레벨은 "컴파일러가 자동으로 활용할 수 있는 넓은 능력"을 가리키는 표지라는 관점이다.
- 같은 맥락에서 PCLMUL 같은 명령은 intrinsic 없이는 컴파일러가 거의 내보내지 않으므로 레벨에서 빠진 것이 자연스럽다는 의견도 있다. 이는 "레벨은 자동 벡터화 대상 기준"이라는 해석인데, Lemire는 intrinsic을 직접 쓰는 라이브러리 작성자 입장에서 문제를 제기한 것이므로 두 입장은 관점의 차이에 가깝다.
- v2/v3가 AVX는 있고 AVX2는 없는 Sandy Bridge와 Ivy Bridge를 제외한다는 지적도 있다. 이미지 리사이즈 코드에서 AVX만으로도 Sandy Bridge에서 큰 이득이 있었다는 사례다. 레벨 정의가 어디서 선을 긋든 누군가는 잘려 나간다는 뜻이다.

또 하나 짚을 점은 런타임 디스패치다. simdjson처럼 실행 시점에 CPU 기능을 감지해 커널을 고르는 라이브러리는 레벨 문제를 이미 우회한다. 레벨이 의미를 갖는 곳은 컴파일 시점에 전체 바이너리를 고정해 배포하는 경우다.

## 실무 판단 기준

- 배포 대상 CPU를 모르는 라이브러리라면 `-march`로 최소 요구를 올리기보다 런타임 디스패치를 우선 고려한다. 이식성을 잃지 않고 최신 명령을 쓸 수 있다.
- 배포판이나 사내 환경처럼 CPU 하한이 정해져 있다면 레벨을 쓰되, 코드가 PCLMUL·AES intrinsic을 쓰는지 확인하고 필요하면 `-mpclmul -maes`를 직접 더한다. 레벨만 믿으면 조용히 느린 경로가 선택될 수 있다.
- `-march=x86-64-v4`는 이득을 가정하기 전에 벤치마크한다. 같은 v4라도 Skylake-X와 Zen 4의 동작이 다르다.
- AVX-512를 쓰겠다면 CPU 세대(Ice Lake 이후, Zen 4/5)를 기준으로 삼고, 레벨 이름이 아니라 필요한 확장(VBMI2 등)을 명시한다.

이 표준화 논의가 실제로 psABI에 반영될지는 글 시점에 알려진 바 없다.

## 참고 및 출처

- Daniel Lemire, "The x86-64 levels do not match the hardware" (2026-12-09): <https://lemire.me/blog/2026/12/09/the-x86-64-levels-do-not-match-the-hardware/>
- GCC 패치, x86-64-v2/v3/v4 `-march` 값 지원 (2020-09): <https://gcc.gnu.org/pipermail/gcc-patches/2020-September/555178.html>
- GCC 문서, x86 Options: <https://gcc.gnu.org/onlinedocs/gcc/x86-Options.html>
