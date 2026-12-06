---
title: "[Zig] std.fmt.float 재작성: unrounded scaling으로 출력과 파싱을 하나로"
description: "Zig 표준 라이브러리의 부동소수점 출력·파싱이 Russ Cox의 unrounded scaling 기반으로 교체됐다. 같은 프리미티브를 공유하는 설계와 코드 순감소, 저자가 보고한 속도·바이너리 크기 수치를 어디까지 믿어야 하는지 정리한다."
date: 2026-12-06T00:30:00+09:00
lastmod: 2026-12-06
draft: false
categories:
  - Zig
  - Optimization
tags:
  - Zig
  - Floating-Point(부동소수점)
  - Parsing
  - Formatting
  - Ryu
  - Eisel-Lemire
  - Unrounded-Scaling
  - Russ-Cox
  - Daniel-Lemire
  - fast_float
  - Dragonbox
  - Schubfach
  - Grisu
  - Dragon4
  - Algorithm(알고리즘)
  - Optimization(최적화)
  - Performance(성능)
  - Benchmark(벤치마크)
  - Standard-Library
  - Open-Source(오픈소스)
  - Pull-Request
  - Binary-Size
  - IEEE-754
  - Integer-Arithmetic
  - Code-Simplification
  - Refactoring
  - Case-Study
  - Deep-Dive
  - Software-Engineering(소프트웨어공학)
  - Systems-Programming
  - CPU
  - Latency
  - Throughput
  - Go
  - Rust
  - C++
  - Best-Practices
  - Math(수학)
  - Memory(메모리)
  - Compiler(컴파일러)
image: "wordcloud.png"
---

`std.fmt`로 `f64`를 문자열로 찍거나 문자열을 `f64`로 읽는 일은 어디서나 일어나지만, 정확하면서 빠르게 만들기는 어렵기로 유명하다. 2026년 12월 2일 Zig 표준 라이브러리의 `std.fmt.float`가 새 알고리즘으로 통째로 교체됐다. 구현자 tiehuis의 보고에 따르면 최단(shortest) 출력은 기존 Ryū 기반 구현보다 약 2배, 파싱은 Eisel-Lemire보다 10–20% 빠르다. 이 글은 새 구현의 원전인 Russ Cox의 아이디어와 Zig 구현의 특징을 정리하고, 수치를 어디까지 믿어야 하는지 짚는다. 아래 수치는 모두 PR 작성자의 자체 측정이며 필자가 재측정한 것이 아니다.

## 배경: 출력과 파싱은 왜 따로 발전했나

부동소수점 출력은 오래전부터 Dragon4, Grisu3, Errol3, Ryū, Schubfach, Dragonbox처럼 알고리즘이 계속 갈아치워진 분야다. 파싱은 Eisel-Lemire가 사실상 표준이 되어 fast_float 등에 쓰인다. 두 방향은 수학적으로는 같은 문제(이진 지수와 십진 지수 사이의 변환)인데, 지금까지 알고리즘은 각각 따로 설계되어 코드와 테이블이 이중으로 필요했다.

## 핵심 아이디어: unrounded scaling

Russ Cox가 2026년 1월 19일 공개한 글 "Floating-Point Printing and Parsing Can Be Simple And Fast"의 요지는, `x · 2^e · 10^p` 꼴의 근사값을 보통 64비트 곱셈 한 번으로 구하는 **unrounded scaling(반올림 전 스케일링)** 을 기반 프리미티브로 삼으면 고정 자릿수 출력, 최단 출력, 십진수 파싱이 모두 매우 단순한 코드가 된다는 것이다. 글은 이 출력 알고리즘이 위에 나열한 기존 알고리즘들보다 빠르고, 파싱도 Eisel-Lemire보다 빠르다고 주장한다(저자 주장).

```mermaid
flowchart LR
    prim["unrounded scaling</br>(64비트 곱셈 기반)"] --> fixed["고정 자릿수 출력"]
    prim --> shortest["최단 출력"]
    prim --> parse["십진수 파싱"]
```

설계상 구별점은 속도보다 **같은 프리미티브를 출력과 파싱이 공유한다**는 점이다. tiehuis도 zmij(Ryū 계열 Zig 포팅) 대신 이 방식을 택한 이유로 이 점을 들었다. 프리미티브 하나만 검증하면 되므로 정확성 논증과 테스트 범위가 줄어든다.

## Zig 구현의 특징

- 64비트 이하 float은 64비트 엔진, `f80`·`f128` 같은 더 큰 타입은 128비트 엔진을 쓰는 이중 구조다.
- 작성자의 Ryzen 5 5600X 측정에서 `f64` 최단 출력은 새 구현 14.49ns, 기존 std 28.64ns, zmij 16.51ns였고 파싱은 새 구현 16.50ns, 기존 std 19.09ns였다.
- `f128` 파싱은 기존 std가 빅인트 폴백을 타서 약 1.1ms(1117267ns)였으나 새 구현은 약 120ns다.
- 바이너리 크기는 `f64` 엔진 기준 small 빌드 30.4KiB→10.6KiB, fast 빌드 45.4KiB→23.2KiB로 줄었다.
- `{d.50}` 같은 전체 정밀도 출력이 정확해졌다. 기존에는 0으로 채운 부정확한 자릿수가 나왔고, 새 구현은 `123.09999999999999431565811391919851303100585937500000`처럼 실제 이진 값의 십진 전개를 낸다.
- PR은 20개 파일에서 +2777/−4465줄로 코드가 순감소했고, 관련 이슈 여러 건을 함께 닫았다.

| 항목 | 기존 std | 새 구현 | 비고 |
|---|---|---|---|
| `f64` 최단 출력 | 28.64ns | 14.49ns | 약 2배 |
| `f64` 파싱 | 19.09ns | 16.50ns | 약 14% |
| `f128` 파싱 | 약 1.1ms | 약 120ns | 빅인트 폴백 제거 |
| small 빌드 크기(`f64`) | 30.4KiB | 10.6KiB | 약 1/3 |

## 어떻게 읽을 것인가

첫째, 속도 수치는 단일 CPU(Ryzen 5 5600X)에서 PR 작성자가 잰 값이다. Apple Silicon이나 Intel, 입력 분포가 다른 워크로드에서도 같은 비율이 나온다고 가정하면 안 된다. 앞서 다룬 fast_float 성능 힌트 글에서 보듯 분기 예측기와 데이터 분포에 따라 이득의 크기는 쉽게 뒤집힌다.

둘째, 이 사례에서 더 설득력 있는 지표는 속도보다 **코드 순감소와 바이너리 크기 축소, 그리고 `f128` 느린 경로 제거**다. 이는 측정 환경에 덜 민감하다.

셋째, 파싱 영역은 Lemire의 fast_float(Eisel-Lemire)가 사실상 표준이었는데, 더 단순하고 빠른 후속 알고리즘이 나오고 있다는 신호로 볼 수 있다. 다만 독립 검증과 다른 언어 구현이 쌓이기 전에는 "방향성"으로만 받아들이는 것이 안전하다. Go 쪽 채택 전망과 Zig 정식 릴리스 편입 시점은 확인하지 못했다.

## 판단 기준

| 상황 | 권장 |
|---|---|
| Zig 개발 버전을 쓰며 float 출력이 핫패스 | 새 구현을 벤치마크해 본다 |
| 바이너리 크기가 중요(임베디드, WASM) | 크기 감소 효과를 먼저 확인한다 |
| 다른 언어 라이브러리 선택 중 | 이 수치로 라이브러리를 갈아타지 말고 자기 데이터로 측정한다 |

## 참고 및 출처

- Zig PR #37793, `std.fmt.float: new floating-point formatting/parsing algorithm` (2026-12-02 머지): <https://codeberg.org/ziglang/zig/pulls/37793>
- Russ Cox, "Floating-Point Printing and Parsing Can Be Simple And Fast": <https://research.swtch.com/fp>
- Nigel Tao, "The Eisel-Lemire ParseNumberF64 Algorithm": <https://nigeltao.github.io/blog/2020/eisel-lemire.html>
- fast_float: <https://github.com/fastfloat/fast_float>
