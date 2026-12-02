---
title: "[Algorithm] C++/Python 백준 12928번 : 트리와 경로의 길이"
description: "백준 12928번은 N개 노드 트리에서 길이 2인 경로가 정확히 S개일 수 있는지 묻는다. 차수에서 1을 뺀 값의 제곱합 조건으로 바꾸고 비트셋 DP로 가능 여부를 판별하는 풀이를 C++과 Python으로 정리한다."
categories: 
- Algorithm
- Tree
- DynamicProgramming
tags:
- DP(동적계획법)
- Tree(트리)
- Graph-Theory(그래프이론)
- Optimization(최적화)
- Combinatorics(조합론)
- Implementation(구현)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Code-Quality(코드품질)
- Python
- Graph(그래프)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Math(수학)
- Knapsack-Problem(배낭문제)
- Bitset
- Bitmask
- Degree-Sequence
image: "wordcloud.png"
date: 2024-12-12
lastmod: 2024-12-12
---

트리의 구조와 경로의 개수를 다루는 문제이다. 주어진 노드의 개수 N과 길이가 2인 단순 경로의 개수 S가 있을 때, 이를 만족하는 트리를 구성할 수 있는지 판별하는 문제이다. 이 문제는 다소 난해하게 보일 수 있지만, 적절한 수식 변형과 DP(Dynamic Programming)를 활용하여 해결 가능한 형태로 만들 수 있다. 또한, DP를 통해 가능한 차수 분배를 찾고, 그에 따른 경로의 개수를 만족하는지 확인하는 방식으로 풀이가 가능하다.

문제 : [https://www.acmicpc.net/problem/12928](https://www.acmicpc.net/problem/12928)

## 문제 설명

본 문제는 다음과 같은 조건을 만족하는 트리가 존재하는지 판별하는 것이다.

트리는 N개의 노드를 가진 연결 그래프이며 사이클이 없다. 이 트리에서 길이가 2인 단순 경로의 개수가 정확히 S개가 되도록 구성할 수 있는지를 묻는다.

여기서 "길이가 2인 단순 경로"란 서로 다른 세 개의 노드 A, B, C가 있으며, A-B, B-C로 이어질 때 이를 A-B-C라는 단순 경로로 본다. 방향은 고려하지 않으므로 A-B-C나 C-B-A나 같은 경로로 센다. 경로 길이가 2라는 것은 "간선 2개를 연결해 만든 경로"라고 해석할 수 있다. 즉, 어떤 노드 B를 중심으로 양쪽에 각각 한 노드씩 연결된 형태를 세는 것이다.

이 문제를 더욱 구체적으로 살펴보면, 트리에서 노드의 차수(각 노드에 연결된 간선의 수)를 통해 길이가 2인 경로의 개수를 쉽게 계산할 수 있다. 노드 하나를 기준으로, 해당 노드의 차수가 d라고 할 때, 그 노드를 중심으로 형성되는 길이가 2인 경로의 개수는 C(d,2) = d(d-1)/2개이다. 트리 전체에 걸쳐 길이가 2인 경로의 총 개수는 모든 노드에 대해 C(d_i,2)를 합한 값이 된다.

문제의 골자는 다음과 같이 정리할 수 있다.  
N개의 노드로 이뤄진 트리에는 N-1개의 간선이 있으므로 노드 i의 차수 d_i에 대해 Σ d_i = 2(N-1)이다. 길이 2인 경로의 수는 S = Σ C(d_i,2) = Σ d_i(d_i-1)/2이다. 여기서 d_i' = d_i - 1로 치환하면 Σ d_i' = N-2가 되고, S = Σ (d_i'+1)d_i'/2 = (Σ d_i'² + Σ d_i')/2에 Σ d_i' = N-2를 넣어 2S = Σ d_i'² + (N-2)를 얻는다. 따라서 Σ d_i'² = 2S - N + 2이다.

결국 d_i' ≥ 0, Σ d_i' = N-2, Σ d_i'² = 2S - N + 2를 모두 만족하는 정수 d_i'들이 존재하는지 판별하는 문제가 된다.

이 조건이 충분조건이라는 점도 확인해야 한다. 차수열 d_i가 모두 1 이상이고 합이 2(N-1)이면 항상 N개 노드의 트리로 실현된다. 귀납으로 보이면 된다. 합이 2(N-1)이고 N≥3이면 차수 1인 노드(잎)와 차수 2 이상인 노드가 반드시 하나씩 있으므로, 잎을 떼어 그 이웃의 차수를 1 줄이면 노드 N-1개, 합 2(N-2)인 같은 형태의 문제가 된다. 따라서 트리의 존재 여부는 차수열의 존재 여부와 동치이고, 트리를 실제로 만들 필요는 없다.

흔한 오해는 "차수 합이 2(N-1)이면 아무 차수열이나 된다"고 생각하는 것인데, 차수가 0인 노드가 있으면 연결 그래프가 아니므로 d_i≥1 조건, 곧 d_i'≥0 조건이 반드시 필요하다. 이 글을 읽고 나면 (1) 경로 수를 차수의 함수로 쓰고, (2) 치환으로 제곱합 조건을 유도하며, (3) 비트셋 DP로 그 존재를 판정하는 과정을 직접 설명할 수 있어야 한다.

이는 간단하지 않아 보이나, N이 최대 50, S가 최대 1000이므로 DP를 통해 충분히 해결 가능하다. DP를 사용하여 d_i'의 배치를 전부 탐색하는 방식(비트셋을 활용한 집합 표현)을 사용하면, 가능한 제곱합의 패턴을 모두 살필 수 있다. 이러한 방식으로 조건에 맞는 d_i'의 조합이 있는지 확인하여, 존재하면 1, 없으면 0을 출력한다.

작은 예로 N=5를 보자. 별 모양 트리는 차수가 (4,1,1,1,1)이라 S=C(4,2)=6이고, d'는 (3,0,0,0,0)이어서 합 3=N-2, 제곱합 9=2·6-5+2가 맞아떨어진다. 일직선 경로는 차수가 (1,2,2,2,1)이라 S=3이고, d'는 (0,1,1,1,0)이어서 합 3, 제곱합 3=2·3-5+2이다. 두 경우 모두 합은 같고 제곱합만 다르며, 이 제곱합이 곧 S를 결정한다.

| 트리 모양 (N=5) | 차수 | d' | Σd' | Σd'² | S |
|---|---|---|---|---|---|
| 별 | 4,1,1,1,1 | 3,0,0,0,0 | 3 | 9 | 6 |
| 경로 | 1,2,2,2,1 | 0,1,1,1,0 | 3 | 3 | 3 |

합이 고정된 상태에서 제곱합은 값이 한 노드에 몰릴수록 커지므로, 가능한 S는 최솟값(고르게 분배)과 최댓값(한 노드에 집중) 사이의 일부 정수들이다. 그 사이에 빈틈이 있을 수 있어서 구간 판정이 아니라 DP로 실제 도달 가능성을 확인해야 한다.

## 접근 방식

접근은 수식 변형, 비트셋 DP, 출력의 세 단계로 흐른다. 수식 변형은 앞 절에서 끝났으므로 여기서는 DP의 상태와 전이만 정의한다.

```mermaid
flowchart LR
    A["입력 N, S"] --> B{"N≤2 또는</br>target_sq<0"}
    B -->|"예"| C["S=0이면 1(N≤2),</br>아니면 0 출력"]
    B -->|"아니오"| D["dp[0][0] = {0}"]
    D --> E["노드 i에 x 배정</br>(0≤x≤N-2-j)"]
    E --> F["dp[i+1][j+x] |= dp[i][j] << x²"]
    F --> G{"i = N?"}
    G -->|"아니오"| E
    G -->|"예"| H["dp[N][N-2]의</br>target_sq 비트 확인"]
```

위 흐름도에서 DP가 저장하는 값이 "경우의 수"가 아니라 "가능한 제곱합의 집합"이라는 점이 중요하다. 이 문제는 존재 여부만 묻기 때문에 개수를 셀 필요가 없고, 집합은 비트 하나가 제곱합 하나에 대응하는 비트셋으로 표현하면 원소 추가가 시프트 한 번으로 끝난다. 반대로 개수를 세려 하면 값이 급격히 커져 모듈러 연산이 필요해지므로, 불리언 집합으로 푸는 편이 구현도 단순하고 오버플로우 걱정도 없다. 같은 이유로 답은 항상 0 또는 1이어서 `long long` 같은 큰 정수형이 필요하지 않다.

상태는 (처리한 노드 수 i, 지금까지의 d' 합 j)이고 각 상태가 "가능한 제곱합의 집합"을 비트셋으로 들고 있다. 전이는 새 노드의 d'를 x(0≤x≤N-2-j)로 정하는 것이며, 제곱합 집합은 x²만큼 왼쪽으로 시프트해 OR하면 갱신된다. 상태 수가 N·(N-2), 전이가 상태당 최대 N-2개, 시프트 한 번이 비트셋 길이(최대 2501비트, 64비트 워드 약 40개)에 비례하므로 총 연산은 대략 50·48·48·40 ≈ 4.6×10⁶ 워드 연산으로 충분히 작다. 비트셋 없이 제곱합을 불리언 배열로 두면 시프트 한 번이 2501회 연산이라 약 64배 더 들지만 이 입력 범위에서는 이것도 통과 가능하다.

## 복잡도 분석

복잡도는 상태 수, 상태당 전이 수, 전이 한 번의 비트셋 연산 비용의 곱으로 계산한다. 비트셋 길이는 제곱합의 상한에서 정해지는데, 합이 N-2=48인 비음수 정수의 제곱합은 한 노드에 모두 몰렸을 때 최대 48²=2304이므로 2501비트면 충분하다. 공간은 dp 전체를 보관하는 단순 구현 기준이며, i번째 줄은 i+1번째 줄만 필요하므로 두 줄만 유지하면 N배 줄일 수 있다.

| 구분 | 값 | 근거 |
|---|---|---|
| 상태 수 | N·(N-2) ≈ 2,400 | 노드 수 i와 합 j |
| 전이 수 | 상태당 최대 N-2 | 새 노드의 d' = x |
| 시프트 비용 | W ≈ 40 워드 | 2501비트 ÷ 64 |
| 시간 | O(N·(N-2)²·W) ≈ 4.6×10⁶ | 위 세 값의 곱 |
| 공간 | O(N·(N-2)·2501비트) ≈ 750KB | dp 전체 보관 |

## C++ 코드와 설명

아래 코드는 STL을 활용한 최적화된 C++ 코드이다.  
- DP 배열로 vector와 bitset을 활용한다.
- dp[i][j]는 i개의 노드를 처리했고, d_i'들의 합이 j일 때 가능한 제곱합 값들을 bitset으로 표현한다.
- 초기 상태 dp[0][0][0] = true에서 시작해 가능한 d_i'를 모두 시도한다.
- 마지막에 dp[N][N-2][target_sq]가 true인지 확인한다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

int main(){
    ios::sync_with_stdio(false);
    cin.tie(NULL);

    int N, S;
    cin >> N >> S;

    // 특수 케이스 처리
    if (N == 1) {
        // 노드가 하나면 길이가 2인 경로 존재 불가. S=0일 때만 가능.
        cout << (S == 0 ? 1 : 0) << "\n";
        return 0;
    }
    if (N == 2) {
        // 노드 2개 트리: 간선 1개만 존재, 길이가 2인 경로 없음.
        cout << (S == 0 ? 1 : 0) << "\n";
        return 0;
    }

    int sum_parts = N - 2;
    int target_sq = 2 * S - N + 2;
    if (target_sq < 0) {
        // 제곱합이 음수가 될 수 없으므로 불가능.
        cout << 0 << "\n";
        return 0;
    }

    // dp[i][j]: i개의 노드 고려, 합 j일 때 가능한 제곱합 집합
    vector<vector<bitset<2501>>> dp(N+1, vector<bitset<2501>>(sum_parts+1, 0));
    dp[0][0].set(0, true);

    // 모든 노드에 대해 가능한 d_i' 시도
    for (int i = 0; i < N; i++) {
        for (int j = 0; j <= sum_parts; j++) {
            if (dp[i][j].any()) {
                for (int x = 0; x + j <= sum_parts; x++) {
                    int sq = x * x;
                    dp[i+1][j+x] |= (dp[i][j] << sq);
                }
            }
        }
    }

    cout << (dp[N][sum_parts].test(target_sq) ? 1 : 0) << "\n";
    return 0;
}
```

코드는 특수 케이스를 먼저 걸러낸 뒤 target_sq를 계산하고, 노드를 하나씩 추가하면서 각 합 j에 대해 `bitset`을 `x*x`만큼 시프트해 다음 상태에 OR한다. 마지막에 `dp[N][N-2]`의 target_sq 번째 비트가 켜져 있는지가 답이다.

## C++ without library 코드와 설명

아래는 `<bits/stdc++.h>`를 사용하지 않고, `<stdio.h>`와 `<malloc.h>`만 사용한 C++ 코드이다.  
메모리를 동적으로 할당하고, C 스타일의 배열과 비트 연산을 통해 dp를 구성한다.  
비트 연산으로 dp를 표현하기 위해 비트셋 역할을 할 정수 배열을 사용하고, shift 연산을 통해 가능한 제곱합을 반영한다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <stdio.h>
#include <malloc.h>

int main(){
    int N, S;
    scanf("%d %d", &N, &S);

    if (N == 1) {
        printf("%d\n", S == 0 ? 1 : 0);
        return 0;
    }
    if (N == 2) {
        printf("%d\n", S == 0 ? 1 : 0);
        return 0;
    }

    int sum_parts = N - 2;
    int target_sq = 2 * S - N + 2;
    if (target_sq < 0) {
        printf("0\n");
        return 0;
    }

    // dp[i][j]: i개 노드, 합이 j일 때 가능한 제곱합 비트마스크
    // 2501비트를 32비트 int 배열로 표현하므로 2501/32+1칸이 필요하다.
    int MAX_SQ = 2501;
    int INT_SIZE = (MAX_SQ / 32) + 1;

    // dp를 3차원 배열로 표현하기는 어려우므로 동적할당
    // dp[i][j][bit array]
    int ***dp = (int ***)malloc((N+1)*sizeof(int**));
    for (int i = 0; i <= N; i++){
        dp[i] = (int **)malloc((sum_parts+1)*sizeof(int*));
        for (int j = 0; j <= sum_parts; j++){
            dp[i][j] = (int *)malloc(INT_SIZE*sizeof(int));
            for (int k = 0; k < INT_SIZE; k++){
                dp[i][j][k] = 0;
            }
        }
    }

    // 초기 상태: 제곱합 0이 가능하므로 0번 비트를 켠다.
    dp[0][0][0] = 1;

    // helper 함수 없이 수동으로 shift 연산
    for (int i = 0; i < N; i++) {
        for (int j = 0; j <= sum_parts; j++) {
            // 현재 dp[i][j]에 세팅된 비트들을 기반으로 새로운 d_i' 할당
            // d_i' = x
            for (int x = 0; x + j <= sum_parts; x++) {
                int sq = x*x;
                // dp[i][j]를 sq만큼 왼쪽 shift
                // 결과를 dp[i+1][j+x]에 OR
                // sq를 32로 나눈 몫이 칸 이동, 나머지가 칸 안의 비트 이동이다.

                // temp를 0으로 초기화
                int *temp = (int *)malloc(INT_SIZE * sizeof(int));
                for (int idx = 0; idx < INT_SIZE; idx++) temp[idx] = 0;

                // dp[i][j] 시프트
                // dp[i][j]에서 set된 비트를 sq만큼 왼쪽 이동
                for (int idx = 0; idx < INT_SIZE; idx++){
                    unsigned int val = (unsigned int)dp[i][j][idx];
                    if (val == 0) continue;
                    // val의 각 비트를 sq만큼 왼쪽 이동
                    // 큰 sq에 대해 나누어 처리
                    int block_shift = sq / 32;
                    int bit_shift = sq % 32;

                    // block_shift 만큼 뒤 인덱스에 넣어야 함
                    if (idx + block_shift < INT_SIZE) {
                        unsigned long long shifted = ((unsigned long long)val) << bit_shift;
                        // lower part
                        unsigned int low_part = (unsigned int)(shifted & 0xFFFFFFFFULL);
                        temp[idx + block_shift] |= low_part;
                        unsigned long long high_part = (shifted >> 32ULL);
                        if (high_part > 0 && (idx + block_shift + 1 < INT_SIZE)) {
                            temp[idx + block_shift + 1] |= (unsigned int)high_part;
                        }
                    }
                }

                // temp를 dp[i+1][j+x]에 OR
                for (int idx = 0; idx < INT_SIZE; idx++){
                    dp[i+1][j+x][idx] |= temp[idx];
                }
                free(temp);
            }
        }
    }

    // target_sq 비트 확인
    int result = 0;
    int block = target_sq / 32;
    int bit = target_sq % 32;
    if ((dp[N][sum_parts][block] & (1u << bit)) != 0) {
        result = 1;
    }

    printf("%d\n", result);

    // 메모리 해제
    for (int i = 0; i <= N; i++){
        for (int j = 0; j <= sum_parts; j++){
            free(dp[i][j]);
        }
        free(dp[i]);
    }
    free(dp);

    return 0;
}
```

이 구현은 `bitset`이 없으므로 2501비트를 32비트 정수 배열 79칸으로 나누어 표현한다. 시프트 폭 sq를 `sq/32`칸(block_shift)과 `sq%32`비트(bit_shift)로 나누고, 넘친 상위 비트는 다음 칸으로 올려 OR한다. 위 STL 풀이와 점화식은 같다.

## Python 코드와 설명

Python 코드에서는 C++ 코드와 동일한 로직을 유지하되, Python의 list와 bitset 대용으로 `int`를 이용해 비트마스크를 다룬다. Python의 정수는 임의 정밀도를 가지므로 비트 연산에 용이하다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
input=sys.stdin.readline

N,S=map(int,input().split())

if N==1:
    print(1 if S==0 else 0)
    sys.exit(0)
if N==2:
    print(1 if S==0 else 0)
    sys.exit(0)

sum_parts = N-2
target_sq = 2*S - N + 2
if target_sq < 0:
    print(0)
    sys.exit(0)

# dp[i][j]: i개 노드 고려, 합이 j일때 가능한 제곱합 비트마스크(정수 사용)
dp = [[0]*(sum_parts+1) for _ in range(N+1)]
dp[0][0] = 1  # 0비트 set

for i in range(N):
    for j in range(sum_parts+1):
        cur = dp[i][j]
        if cur == 0:
            continue
        for x in range(sum_parts+1-j):
            sq = x*x
            # cur를 sq만큼 왼쪽 시프트
            shifted = cur << sq
            dp[i+1][j+x] |= shifted

result = 1 if (dp[N][sum_parts] & (1 << target_sq)) != 0 else 0
print(result)
```

Python은 임의 정밀도 정수 하나가 곧 비트셋이므로, `cur << sq`와 `|=`만으로 앞선 두 풀이의 DP를 그대로 옮길 수 있다.

## 결론

경로 수 S라는 전역 조건을 차수 제곱합이라는 국소 조건으로 바꾼 것이 핵심이며, 그 뒤는 비트셋으로 가속한 배낭형 판정이다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **N=1, N=2** | 간선이 0개 또는 1개라 길이 2 경로가 없다. S=0일 때만 1 | 별도 분기로 처리(sum_parts=N-2가 0 이하가 되는 것도 방지) |
| **target_sq < 0** | 2S-N+2가 음수이면 제곱합이 될 수 없다 | 0 출력 후 종료 |
| **N=50, S=1000** | target_sq=1952, sum_parts=48. 비트셋 크기 2501 안에 들어온다 | 비트셋 크기를 target_sq 상한보다 크게 잡는다 |
| **S=0, N≥3** | 모든 d'가 0이어야 하지만 합이 N-2>0이므로 불가능 | target_sq=2-N<0이므로 DP 전에 조기 종료로 0 출력 |

## 참고 문헌 및 출처

- [백준 12928번 문제](https://www.acmicpc.net/problem/12928)
- [Degree (graph theory) - Wikipedia](https://en.wikipedia.org/wiki/Degree_(graph_theory))
- [Handshaking lemma - Wikipedia](https://en.wikipedia.org/wiki/Handshaking_lemma)
- [Subset sum problem - Wikipedia](https://en.wikipedia.org/wiki/Subset_sum_problem)
