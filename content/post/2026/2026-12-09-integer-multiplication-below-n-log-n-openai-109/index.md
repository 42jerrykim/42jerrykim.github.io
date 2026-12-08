---
title: "[Algorithm] 정수 곱셈 n log n 장벽 돌파 주장: OpenAI 프리프린트 #109 읽기"
description: "O(n log n)이 한계로 여겨지던 정수 곱셈에서 O(n (log n)^(1−κ))를 주장하는 OpenAI 프리프린트 #109를 정리한다. 곱셈 알고리즘의 역사, 핵심 아이디어, 검증 현황, 실무 영향 여부를 다룬다."
date: 2026-12-09T05:00:00+09:00
lastmod: 2026-12-09
draft: false
image: "wordcloud.png"
categories:
  - Algorithm
tags:
  - Algorithm(알고리즘)
  - Math(수학)
  - Number-Theory(정수론)
  - FFT(Fast Fourier Transform)
  - Time-Complexity(시간복잡도)
  - Complexity-Analysis(복잡도분석)
  - Divide-and-Conquer(분할정복)
  - Computer-Science(컴퓨터과학)
  - Coding-Test(코딩테스트)
  - Integer-Multiplication
  - Karatsuba
  - Schonhage-Strassen
  - Harvey-van-der-Hoeven
  - Galactic-Algorithm
  - Big-Integer
  - Lean
  - Formal-Verification
  - AI-for-Math
  - OpenAI
  - Preprint
  - Peer-Review
  - Turing-Machine
  - Computational-Complexity
  - Lower-Bound
  - Theoretical-Computer-Science
  - Butterfly-Operation
  - NTT
  - Convolution
  - Research(연구)
  - AI(인공지능)
  - LLM(Large Language Model)
  - Education(교육)
---

두 정수를 곱하는 가장 빠른 방법은 무엇일까요? 2019년 Harvey와 van der Hoeven이 <strong>O(n log n)</strong>에 도달한 뒤로 이것은 사실상 "더 내려갈 수 없는 바닥"으로 여겨졌습니다. 그런데 OpenAI가 공개한 기계 생성 프리프린트 #109 "Integer multiplication below n log n"이 이 바닥 아래로 내려갈 수 있다고 주장합니다. 이 글은 주장의 내용, 그 아이디어의 뼈대, 그리고 **아직 검증 중인 주장**이라는 점을 지키면서 코딩 테스트와 실무에 어떤 의미가 있는지 정리합니다.

> 이 글의 사실 관계는 MIT Andrew Sutherland의 2026-11 세미나 슬라이드를 1차에 가까운 자료로 삼았습니다. 일부 2차 보도는 Lean 증명이 함께 공개됐다고 달리 적고 있어 서로 상충하며, 이 글은 슬라이드의 서술을 따릅니다.

---

## 곱셈 알고리즘 60년 약사

n비트 정수 두 개를 곱하는 데 필요한 비트 연산 수를 M(n)이라 하겠습니다. 학교에서 배우는 세로셈은 Θ(n²)이고, Kolmogorov는 이것이 최적이라고 추측했습니다. 1960년 Karatsuba가 이 추측을 깨면서 경주가 시작됐습니다.

| 연도 | 알고리즘 | 복잡도 |
|------|----------|--------|
| 고전 | 세로셈 | O(n²) |
| 1960 | Karatsuba | O(n^1.585) |
| — | Toom–Cook | O(n^(1+ε)) |
| 1971 | Schönhage–Strassen | O(n log n log log n) |
| 2007 | Fürer | O(n log n · K^(log* n)) |
| 2019 | Harvey–van der Hoeven | O(n log n) (Annals 2021) |

Karatsuba의 핵심은 <strong>분할정복(Divide-and-Conquer)</strong>입니다. 곱셈 4번이 필요해 보이는 자리에서 3번으로 줄입니다.

```python
def karatsuba(x: int, y: int) -> int:
    """Karatsuba 곱셈. 작은 수는 내장 곱셈으로 처리한다."""
    if x < 2**32 or y < 2**32:
        return x * y
    m = max(x.bit_length(), y.bit_length()) // 2
    xh, xl = x >> m, x & ((1 << m) - 1)
    yh, yl = y >> m, y & ((1 << m) - 1)
    a = karatsuba(xh, yh)
    b = karatsuba(xl, yl)
    c = karatsuba(xh + xl, yh + yl) - a - b  # xh*yl + xl*yh
    return (a << (2 * m)) + (c << m) + b
```

이후 Schönhage–Strassen부터는 곱셈을 <strong>합성곱(Convolution)</strong>으로 바꾸고 <strong>FFT</strong>로 계산하는 방향으로 갑니다. 코딩 테스트에서 큰 수 곱셈이나 다항식 곱셈에 FFT/NTT를 쓰는 것과 같은 뿌리입니다. n log n이 "바닥"처럼 보인 이유도 FFT 버터플라이 연산 수에서 나오는 항이기 때문입니다.

## 왜 n log n이 하한처럼 보였나

일반적인 계산 모델에서 M(n) = Ω(n log n)이라는 무조건 하한은 **증명되어 있지 않습니다**. 증명된 것은 선형 회로의 DFT 하한 같은 제한된 모델의 결과입니다. 또한 네트워크 코딩 추측(Li–Li)이 참이라면 불리언 회로에서 Ω(n log n)이라는 조건부 결과가 있는데, 새 알고리즘이 옳다면 이 추측을 반증하는 셈입니다. 즉 n log n은 증명된 한계가 아니라 오랜 관행적 믿음에 가까웠습니다.

## 프리프린트 #109의 주장

2026-09-23자로 작성되어 2026-10-06 공개된 이 프리프린트는 **다중 테이프 튜링 기계**에서 다음 경계를 주장합니다.

> M(n) = O( n · (log n)^(1−κ) ), κ = 2^−182

슬라이드가 요약한 아이디어는 세 단계입니다.

1. **DFT의 비용을 세는 단위를 정한다.** DFT를 (ℂ²)^⊗m 위의 버터플라이 m번 적용(slice call)으로 보고, 이 횟수가 n log n의 정체라고 봅니다.
2. **gadget을 찾는다.** W개 배열을 변환하면서 slice call을 ρ·W·m번(ρ<1)으로 줄이는 고정 gadget을 찾습니다. Strassen처럼 묶어서 처리하면 이득을 보는 구조입니다.
3. **재귀로 증폭한다.** gadget을 재귀적으로 대입하면 log_m log N 단계마다 ρ배씩 절약되어 N (log N)^(1−κ)이 됩니다. 여기서 κ = log(1/ρ) / log m입니다.

```mermaid
flowchart TD
    mulProblem["정수 곱셈"] --> convolution["합성곱으로 변환"]
    convolution --> dftCount["DFT: 버터플라이 slice call 수 = n log n"]
    dftCount --> gadget["gadget: slice call을 ρ배로 절약"]
    gadget --> recursion["재귀 대입: 단계마다 ρ배 절약"]
    recursion --> result["O(n (log n)^(1−κ))"]
```

## 이것은 "은하계 알고리즘"이다

κ = 2^−182는 너무 작아서 실용적 의미가 없습니다. 절약 폭 (log n)^κ가 2를 넘으려면 log₂ log₂ n > 2^182가 필요하니, 우주의 어떤 입력으로도 이득을 볼 수 없습니다. 이런 알고리즘을 **galactic algorithm**이라 부릅니다.

그럼에도 개념적 의미는 있습니다. Fürer의 개선이 log log n 미만의 인수를 깎은 데 비해, 이번 주장은 log n의 **거듭제곱** 단위를 깎습니다. Harvey의 평가로 소개되는 대목입니다.

## 검증 현황 (Sutherland 정리, 2026-11-03 기준)

- Harvey가 2026-10-20 핵심 gadget과 증폭을 점검해 "plausible"이라 평했으나, 합성 단위근 배열·차원 증가·튜링 기계 데이터 이동 부분은 아직 확인하지 못했다고 합니다.
- 커뮤니티가 곧바로 κ를 개선했습니다. Lean 전체 증명(κ≈6×10^−5), Prove2Me 캠페인(κ≥3.6×10^−5), Cui–Liu–Woodruff의 더 단순한 알고리즘(κ=2^−46, 2026-10-25)입니다.
- 다만 Lean 개발물은 대부분 AI 에이전트가 작성했고 외부 독립 재구성·감사가 없으며, arXiv 등재도 확인되지 않았습니다. OpenAI 저장소에는 #109의 Lean 증명이 아직 없다는 점도 슬라이드에 명시됩니다.
- #109는 OpenAI가 공개한 722건 AI 생성 원고 중 하나이며, 같은 묶음에 정확한 DFT를 O(N (log N)^(1−δ))로 계산한다는 동반 주장이 있습니다.

정리하면 **심사(refereed)를 거치지 않은 주장**이고, 일부 구성요소만 전문가가 점검했으며, 형식 증명의 신뢰도는 독립 감사 여부에 달려 있습니다. 이 분야에서 "검증 병목"이 얼마나 큰지를 보여 주는 사례이기도 합니다.

## 코딩 테스트와 실무에는 어떤 영향이 있나

먼저 결론부터 말하면, 지금 작성하는 코드에는 아무 영향이 없습니다. 이 알고리즘은 입력이 상상할 수 없을 만큼 커야 비로소 이득이 생기므로 라이브러리가 채택할 이유가 없고, 큰 수 곱셈은 앞으로도 FFT/NTT 기반의 익숙한 구현이 맡습니다. 영향을 받는 것은 이론 쪽 지형입니다.

| 질문 | 답 |
|------|----|
| 대회·실무 곱셈 코드가 바뀌나 | 아니오. FFT/NTT 기반 곱셈이 그대로 쓰입니다. |
| 점근 복잡도 표기가 달라지나 | 이론상 n log n이 상한이 아니게 되지만 상수와 κ 때문에 체감은 없습니다. |
| 무엇이 중요한가 | 계산 모델(다중 테이프 TM, 불리언 회로, RAM)에 따라 같은 문장의 의미가 달라진다는 점입니다. |

이 건은 "AI 수학이 새 기본 원리를 발견했는가"보다 "익숙한 FFT 구성요소를 훨씬 복잡하게 조합해 점근 지수를 깎았는가"의 문제로 읽는 편이 안전합니다. 결과가 맞다면 알고리즘 이론의 오랜 믿음이 하나 깨지는 것이고, 틀리다면 AI 생성 증명을 검증하는 비용이 얼마나 큰지 보여 주는 사례가 됩니다. 어느 쪽이든 현재로서는 결론을 서두르지 않고 검증 결과를 기다리는 것이 맞습니다.

## 참고 및 출처

- Andrew V. Sutherland, "Multiplying integers below n log n" (MIT 세미나 슬라이드, 2026-11): <https://math.mit.edu/~drew/BelowNlogNPizzaSlop.pdf>
- Harvey, van der Hoeven, "Integer multiplication in time O(n log n)" (Annals of Mathematics 2021): <https://annals.math.princeton.edu/2021/193-2/p04>
- Harvey, van der Hoeven, "Even faster integer multiplication" (전신 논문, arXiv): <https://arxiv.org/abs/1407.3360>
