---
title: "[Algorithm] 부분집합 합 O(S): 새로 생기는 합만 찾는 법"
description: "원소 합 S에 대해 O(S) 시간에 부분집합 합 전체를 구하는 결정적 알고리즘을 정리한다. 새로 생기는 합만 추적하는 원리의 증명, C++ 구현과 복원, 고전 DP 20만 건 대조, bitset과의 속도 실측과 선택 기준까지 다룬다."
date: 2026-12-25T05:00:00+09:00
lastmod: 2026-12-25
draft: false
categories:
  - Algorithm
  - DynamicProgramming
tags:
  - Algorithm(알고리즘)
  - DP(동적계획법)
  - Dynamic-Programming(동적계획법)
  - Knapsack-Problem(배낭문제)
  - Overlapping-Subproblems(부분문제중복)
  - Combinatorics(조합론)
  - Math(수학)
  - Competitive-Programming(경쟁프로그래밍)
  - Problem-Solving(문제해결)
  - Coding-Test(코딩테스트)
  - C++
  - Implementation(구현)
  - Optimization(최적화)
  - Time-Complexity(시간복잡도)
  - Space-Complexity(공간복잡도)
  - Complexity-Analysis(복잡도분석)
  - Data-Structures(자료구조)
  - Array(배열)
  - Performance(성능)
  - Benchmark(벤치마크)
  - Testing(테스트)
  - Memory(메모리)
  - Cache-Locality(캐시지역성)
  - Cache-Miss(캐시미스)
  - Comparison(비교)
  - Code-Quality(코드품질)
  - Best-Practices
  - Tutorial(튜토리얼)
  - Guide(가이드)
  - Education(교육)
  - Deep-Dive
  - Reference(참고)
image: "wordcloud.png"
---

동전 2,000개로 만들 수 있는 금액을 전부 구해야 하는데 금액의 총합이 1,000만이라고 하자. 교과서의 DP는 원소 수 n과 합 S를 곱한 만큼, 즉 200억 번의 갱신이 필요하다. 경쟁 프로그래밍에서는 보통 bitset으로 64개씩 묶어 처리하고, 같은 값을 2의 거듭제곱 묶음으로 합쳐 더 줄인다. 그런데 2026년 12월 22일 Um_nik이 [Codeforces 블로그](https://codeforces.com/blog/entry/160077)에서 bitset 없이 **O(S)** 에 전체 합을 구하는 결정적 알고리즘을 소개했다. 핵심은 배열 전체를 다시 훑지 않고 이번 원소 덕분에 **새로 가능해진 합**만 찾아내는 것이다.

이 글은 그 아이디어가 왜 맞는지 증명하고, C++로 구현해 고전 DP와 대조한 뒤, bitset 방식과 실제 속도를 비교한다. 결론부터 말하면 점근적으로 빠르다고 항상 이기지는 않는다. 대상 독자는 0/1 배낭 DP를 한 번 구현해 본 사람이다.

## 문제와 기존 방법

양의 정수 a₁, …, aₙ이 주어질 때, 부분집합의 합으로 만들 수 있는 값을 0부터 S = Σaᵢ까지 전부 판정한다. 원소 값이 크면 NP-완전 문제지만, 여기서는 S가 배열로 잡을 수 있는 크기라고 가정한다. 따라서 O(S)는 값의 합에 비례하는 유사 다항 시간이다.

| 방법 | 시간 | 특징 |
|------|------|------|
| 고전 DP | O(nS) | 가장 단순하다 |
| 이진 분할 + bitset | O(S√S / ω) | CP에서 흔한 방법, ω는 워드 비트 수([errorgorn의 정리](https://codeforces.com/blog/entry/98663)) |
| 분할 정복 + FFT | O(S log S log n) | 원래 글 댓글에서 peltorator가 정리한 학계 기준선 |
| 새 합 추적 | O(S) | 이 글의 주제, 부분집합 복원 가능 |

## 새로 생기는 합만 센다

앞에서 i개의 원소를 처리했을 때 만들 수 있는 합의 집합을 Uᵢ라 하고, 이번에 새로 생긴 합을 Dᵢ = Uᵢ − Uᵢ₋₁라 하자. 합은 한 번 가능해지면 계속 가능하므로 Dᵢ끼리는 겹치지 않고, 크기를 모두 더해도 S를 넘지 않는다. 그러니 Dᵢ를 |Dᵢ₋₁| + |Dᵢ|에 비례하는 시간에 찾을 수만 있으면 전체가 O(S)가 된다.

어떤 x가 Dᵢ에 속하는지는 바로 판정할 수 있다. x가 Uᵢ₋₁에 없고 x − aᵢ가 Uᵢ₋₁에 있으면 된다. 문제는 후보 x를 어디서 찾느냐다.

여기서 Dᵢ를 공차가 <strong>직전 원소</strong> aᵢ₋₁인 등차수열들로 나눈다. 각 수열의 첫 항만 알면 나머지는 aᵢ₋₁씩 더하며 판정이 실패할 때까지 올라가면 된다. 첫 항 x는 x ∈ Dᵢ이지만 x − aᵢ₋₁ ∉ Dᵢ인 값이고, 경우는 둘뿐이다. M을 직전까지의 원소 합(a₁ + … + aᵢ₋₁)이라 하자.

**경우 1: x − aᵢ₋₁이 Uᵢ₋₁에 있다.** 만약 그 값이 Uᵢ₋₂에도 있었다면 aᵢ₋₁을 더한 x는 Uᵢ₋₁에 있어야 하므로 x가 새 합이라는 가정에 어긋난다. 따라서 x − aᵢ₋₁ ∈ Dᵢ₋₁이다.

**경우 2: x − aᵢ₋₁이 Uᵢ₋₁에 없다.** 이 값은 Dᵢ에도 없으므로 Uᵢ에 없고, 그래서 x − aᵢ₋₁ − aᵢ는 Uᵢ₋₁에 없다. 여기서 여집합 대칭을 쓴다. 합 t를 만드는 부분집합이 있으면 그 여집합의 합은 M − t이므로 t ∈ Uᵢ₋₁과 M − t ∈ Uᵢ₋₁은 같은 말이다. 이를 적용하면 y = M − x + aᵢ는 Uᵢ₋₁에 있고 y + aᵢ₋₁은 없다. y가 Uᵢ₋₂에 있었다면 y + aᵢ₋₁이 Uᵢ₋₁에 있었을 것이므로 y ∈ Dᵢ₋₁이다.

정리하면 모든 수열의 첫 항은 어떤 p ∈ Dᵢ₋₁에 대해 <strong>x = p + aᵢ₋₁</strong> 이거나 <strong>x = M + aᵢ − p</strong> 다. 후보는 2|Dᵢ₋₁|개뿐이다. 두 번째 식이 이 알고리즘의 묘미인데, 직전에 새로 생긴 합을 대칭으로 뒤집으면 이번 단계의 출발점이 나온다.

Dᵢ₋₁이 비어 후보가 사라지는 일은 없다. 원소가 모두 양수라 M은 직전 단계에서 처음으로 가능해진 합이고, 따라서 Dᵢ₋₁에는 늘 M이 들어 있다.

## 손으로 따라가기

a = {3, 5, 6, 2}를 넣으면 D₁ = {3}, D₂ = {5, 8}, D₃ = {6, 9, 11, 14}다. 네 번째 원소 2를 처리할 때 직전 원소는 6, M = 14이므로 후보는 p + 6과 16 − p다.

```mermaid
flowchart TD
    prevSet["D3 = {6, 9, 11, 14}"] --> forward["p + 6 = 12, 15, 17, 20"]
    prevSet --> mirror["16 - p = 10, 7, 5, 2"]
    forward --> checkStep{"x가 새 합인가"}
    mirror --> checkStep
    checkStep -->|"10, 7, 2"| climb["6씩 더하며 계속 확인"]
    checkStep -->|"12, 15, 17, 20, 5"| drop["버림"]
    climb --> result["D4 = {2, 7, 10, 13, 16}"]
```

p + 6에서 나온 후보는 전부 탈락하고, 대칭 후보 10, 7, 2가 살아남는다. 7에서 6을 더하면 13, 10에서 6을 더하면 16이 되어 D₄의 다섯 원소가 빠짐없이 채워진다.

## C++ 구현

`dp[x]`에는 합 x가 <strong>처음</strong> 가능해진 원소 번호(1부터)를 저장하고, 불가능하면 −1이다. 원 글의 코드를 바탕으로 `vector` 기반으로 다시 쓰고 복원 함수를 붙였다.

```cpp
#include <cstdio>
#include <vector>
using namespace std;

// dp[x] = index (1-based) of the item that first made sum x reachable, -1 if unreachable
vector<int> linearSubsetSum(const vector<int>& a) {
    long long S = 0;
    for (int v : a) S += v;
    vector<int> dp(S + 1, -1);
    dp[0] = 0;
    if (a.empty()) return dp;
    dp[a[0]] = 1;
    vector<int> prev = {a[0]}, cur;          // D_{i-1}, D_i
    int M = a[0];                            // sum of processed items
    for (size_t k = 1; k < a.size(); ++k) {
        const int i = (int)k + 1, w = a[k], step = a[k - 1];
        auto fresh = [&](int x) {            // is x in D_i and not yet recorded?
            return x >= w && x <= M + w && dp[x] < 0 && dp[x - w] >= 0 && dp[x - w] < i;
        };
        cur.clear();
        for (int p : prev)
            for (int x : {p + step, M + w - p})
                for (; fresh(x); x += step) { dp[x] = i; cur.push_back(x); }
        prev.swap(cur);
        M += w;
    }
    return dp;
}

// indices (0-based) of one subset summing to t; t must be reachable
vector<int> restore(const vector<int>& a, const vector<int>& dp, int t) {
    vector<int> picked;
    while (t > 0) { int i = dp[t]; picked.push_back(i - 1); t -= a[i - 1]; }
    return picked;
}

int main() {
    vector<int> a = {3, 5, 6, 2};
    auto dp = linearSubsetSum(a);
    for (int idx : restore(a, dp, 13)) printf("%d ", a[idx]);
    puts("");                                 // 2 6 5
}
```

`dp[x - w] < i` 조건은 이번 라운드에서 방금 채운 값을 다시 밟아 같은 원소를 두 번 쓰는 일을 막는다. `restore`가 성립하는 것도 같은 이유다. `dp[t] = i`라면 `t - a[i-1]`은 i번째보다 앞선 원소들로 만든 합이므로 번호가 엄격히 줄어들고, 같은 원소가 두 번 뽑히지 않는다.

또 i번째 원소까지만 처리한 상태에서 `dp`는 정확히 Uᵢ를 담는다. 원소가 하나씩 도착해도 답을 유지할 수 있다는 뜻이다(전체 합의 상한을 알아 배열을 미리 잡는 경우). 원 글 댓글에서도 dooglius가 온라인으로 동작한다는 점을 속도 향상보다 큰 장점으로 꼽았다. 원소 빈도를 미리 모아 묶는 이진 분할 방식에는 없는 성질이다.

## 복잡도: 검사 횟수는 3S 이하

후보는 단계마다 2|Dᵢ₋₁|개이고, 후보 하나에서 `fresh`를 부르는 횟수는 성공 횟수에 마지막 실패 한 번을 더한 값이다. 따라서 전체 호출 수는 2Σ|Dᵢ₋₁| + Σ|Dᵢ| ≤ 3S다. 아래 측정에서 호출 수를 세어 보면 S당 2.98–3.00으로 이 상한에 거의 붙었다. 배열 초기화에 O(S), 원소 순회에 O(n)이 드는데, 원소가 모두 양의 정수라 n ≤ S이므로 전체는 O(S)다. 추가 메모리는 `dp` 배열과 두 개의 벡터다.

## 검증: 고전 DP와 20만 건 대조

원 글의 증명을 따라 읽는 것만으로는 구현의 경계 조건을 믿기 어렵다. 원소 1–14개, 값 1–8 또는 1–60인 무작위 입력 200,000건에서 `linearSubsetSum`과 O(nS) 고전 DP의 `dp` 배열 전체를 비교했다. 가능 여부뿐 아니라 "처음 가능해진 원소 번호"까지 모두 일치했고, 가능한 모든 합에 대해 복원한 원소의 합이 목표값과 같았으며, bitset 구현 두 가지의 도달 가능 집합도 같았다.

틀리기 쉬운 두 곳은 일부러 바꿔 반례를 찾아 보았다.

- 공차를 직전 원소가 아니라 현재 원소로 쓰면 a = {1, 1, 2}에서 합 3을 놓친다.
- `dp[x - w] < i` 조건을 빼면 a = {3, 2, 2}에서 만들 수 없는 6을 가능하다고 답한다.

## 측정: bitset을 언제 이기는가

Intel Core i7-9700, MSVC 2019(`cl /O2`)에서 같은 난수 시드로 만든 입력을 5회씩 실행한 중앙값이다. 비교 대상 bitset은 `uint64_t` 배열에 shift-OR를 현재 합 범위까지만 적용하는 직접 구현이며, SIMD를 명시적으로 쓰지 않았다. 원소는 지정한 범위에서 균등하게 뽑았다. 단위는 ms다.

| 입력 | S | bitset | 이진 분할 + bitset | O(S) |
|------|---|---|---|---|
| n=200, 값 ≤ 10⁴ | 97만 | 2.0 | **1.0** | 9.7 |
| n=2,000, 값 ≤ 10⁴ | 995만 | 203 | 103 | **65** |
| n=20,000, 값 ≤ 10³ | 1,000만 | 2,072 | 251 | **62** |
| n=100,000, 값 ≤ 200 | 1,005만 | 10,345 | 88 | **67** |
| n=200, 값 ≤ 10⁵ | 1,039만 | 22 | **11** | 152 |
| n=1,000, 값 ≤ 10⁵ | 5,081만 | 524 | **271** | 474 |
| n=1,000, 값 ≤ 2×10⁵ | 9,881만 | 1,066 | **542** | 1,055 |

원소가 적고 값이 크면 bitset이 최대 13배쯤 빠르고, 원소가 많고 값이 작으면 O(S)가 이긴다. O(S)의 시간은 n보다 S를 따라가는데, bitset은 원소(묶음) 수 × S/64에 비례하므로 묶음 수가 커질수록 불리해지기 때문이다. 같은 S ≈ 1,000만에서도 O(S)가 62 ms에서 152 ms까지 벌어진 것은 메모리 접근 패턴 때문으로 보인다. Um_nik도 댓글에서 bitset은 순차 접근인 반면 이 알고리즘은 메모리를 건너뛰며 읽어 캐시에 불리하다고 설명했다. 캐시 미스를 직접 계측하지는 않았으므로 원인은 추정이다. 컴파일러, CPU, 벡터화 여부가 달라지면 경계선도 움직인다.

## 언제 쓰고 언제 피할까

- **원소 수가 크고 S가 10⁶–10⁷ 수준**이라면 후보로 둘 만하다. 값이 흩어져 있어 이진 분할로도 묶음이 많이 줄지 않는 경우가 특히 그렇다.
- **부분집합을 복원해야 한다면** 유리하다. `dp`가 곧 복원 정보다. FFT 방식은 복원이 쉽지 않다.
- **원소가 온라인으로 들어오면** 지금까지의 집합을 매 단계 유지할 수 있다.
- **가능 여부만 필요하고 n이 작으면** bitset이 낫다. 코드도 한 줄이면 된다.
- **메모리가 빠듯하면** 주의한다. `int` 배열은 S = 10⁸에서 400 MB인데 bitset은 약 12.5 MB다.
- **S 자체가 너무 크면** 어느 방법도 쓸 수 없다. 이 알고리즘은 일반 부분집합 합의 NP-완전성과 모순되지 않는다.

## 누가 처음 생각했나

Um_nik은 자신이 고안한 것이 아니라고 분명히 밝혔고, 누가 처음인지 모른다고 적었다. 원 글에 따르면 Kazan FU 대회 뒤 한 참가자가 ChatGPT에 물어보다가 Phuoc Dinh Le와 Kha Le의 논문 [Deterministic Linear-Time Modular Subset Sum](https://arxiv.org/abs/2609.30992)을 알게 됐다. 이 논문은 모듈러 부분집합 합이라는 관련 문제를 O(m)에 푸는 것이며, Um_nik은 전부 읽지는 않았지만 핵심 아이디어가 거기서 소개된 것으로 보인다고 썼다.

## 점검 질문

- 첫 항 후보에 x = M + aᵢ − p가 없다면 앞의 {3, 5, 6, 2} 예제에서 D₄는 어떻게 되는가?
- 공차로 현재 원소를 쓰면 증명의 경우 1 가운데 어느 문장이 깨지는가?
- 여러분의 문제에서 n, S, 값의 분포는 위 표의 어느 행에 가장 가까운가?

## 참고 자료

- [Um_nik, [Tutorial] Integer Subset Sum in O(S)](https://codeforces.com/blog/entry/160077)
- [errorgorn, [Tutorial] Knapsack, Subset Sum and the (max,+) Convolution](https://codeforces.com/blog/entry/98663)
- [Phuoc Dinh Le, Kha Le, Deterministic Linear-Time Modular Subset Sum (arXiv 2609.30992)](https://arxiv.org/abs/2609.30992)
