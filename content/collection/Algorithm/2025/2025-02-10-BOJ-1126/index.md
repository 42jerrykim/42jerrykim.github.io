---
title: "[Algorithm] C++/Python 백준 1126번: 같은 탑"
description: "백준 1126번 같은 탑을 높이 차이를 상태로 하는 O(N×S) DP로 풉니다. 상태가 정당한 이유, 도달 불가능한 차이를 잘라내는 가지치기, C++·Python 코드, 흔히 틀리는 전이와 N=1 같은 코너 케이스까지 함께 정리합니다."
categories: 
- Algorithm
- Platinum III
- Dynamic Programming
- Knapsack
tags:
- DP(동적계획법)
- Dynamic-Programming(동적계획법)
- Knapsack-Problem(배낭문제)
- Pruning(가지치기)
- State
- Brute-Force(완전탐색)
- Combinatorics(조합론)
- Array(배열)
- Data-Structures(자료구조)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Python
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Complexity-Analysis(복잡도분석)
- Coding-Test(코딩테스트)
- Optimization(최적화)
- Math(수학)
- Edge-Cases(엣지케이스)
- Performance(성능)
- Pitfalls(함정)
- Comparison(비교)
image: "wordcloud.png"
date: 2025-02-10
lastmod: 2025-02-10
---

백준 1126번 "같은 탑"은 블록 일부를 골라 높이가 같은 탑 두 개를 만들고, 그 높이를 최대로 하는 문제다. 난이도는 Platinum III이며, 핵심은 두 탑의 높이를 각각 기억하지 않고 **높이 차이**만 상태로 두는 배낭형 동적 계획법이며, 이 글에서는 그 상태가 왜 충분한지와 Python에서도 빠르게 동작하게 만드는 가지치기를 함께 다룬다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/1126](https://www.acmicpc.net/problem/1126)

블록 N개가 주어지고, 각 블록은 두 탑 중 한 곳에 쌓거나 쓰지 않을 수 있다. 두 탑은 각각 블록을 하나 이상 가져야 하고 높이가 같아야 한다. 가능한 최대 높이를 출력하며, 불가능하면 -1을 출력한다.

**제한 조건**:
- 시간 제한 2초, 메모리 제한 512MB
- $1 \le N \le 50$, 각 블록 높이는 500,000 이하의 자연수
- 블록 높이의 합 $S \le 500{,}000$

## 입출력 예제

| 입력 | 출력 | 설명 |
|---|---|---|
| `3` / `2 3 5` | `5` | {2, 3}과 {5} |
| `3` / `10 9 2` | `-1` | 높이가 같은 두 묶음이 없다 |
| `2` / `11 11` | `11` | {11}과 {11} |
| `9` / `14 3 20 15 15 14 24 23 15` | `64` | 블록 일부만 사용해도 된다 |

## 접근 방식

블록마다 선택지가 셋(왼쪽 탑, 오른쪽 탑, 버림)이므로 완전 탐색은 $3^{50} \approx 7 \times 10^{23}$가지다. 절반씩 나눠 맞추는 meet-in-the-middle도 한쪽이 $3^{25} \approx 8.5 \times 10^{11}$가지라 불가능하다. 반면 높이 합 $S$는 작으므로, 값의 크기를 상태로 삼는 [배낭 문제](https://en.wikipedia.org/wiki/Knapsack_problem)식 DP가 맞다. 이 문제는 [분할 문제](https://en.wikipedia.org/wiki/Partition_problem)를 "일부만 써도 되는" 형태로 바꾼 것으로 볼 수 있다.

### 상태: 높이 차이 하나와 낮은 탑의 최댓값

`dp[d]`를 "두 탑의 높이 차이가 `d`일 때 낮은 탑 높이의 최댓값"으로 정의한다. 두 탑의 실제 높이 쌍을 모두 기억할 필요가 없는 이유는 다음과 같다. 앞으로 남은 블록을 어떻게 배치하든 최종적으로 두 탑이 같아지는지는 현재의 차이 `d`만으로 결정된다. 그리고 `d`가 같은 두 상태라면, 남은 블록에 같은 선택을 했을 때 낮은 탑이 더 높았던 쪽의 결과가 항상 같거나 크다. 따라서 차이별로 최댓값 하나만 남겨도 최적해를 잃지 않는다.

높이 `h`인 블록을 처리할 때 전이는 세 가지다. 높은 탑에 올리면 차이는 `d+h`가 되고 낮은 탑은 그대로다. 낮은 탑에 올리면 차이는 `|d-h|`가 된다. 이때 `h ≤ d`면 낮은 탑이 `h`만큼 자라고, `h > d`면 두 탑의 높낮이가 뒤바뀌어 새로 낮아진 쪽은 원래 높은 탑(`dp[d]+d`)이다. 두 경우를 합치면 낮은 탑은 `dp[d] + min(d, h)`가 된다. 버리면 아무것도 바뀌지 않는다.

```mermaid
flowchart TD
    A["블록 높이 h를 읽는다"] --> B["도달 가능한 차이 d를 순회"]
    B --> C["버림: 상태 유지"]
    B --> D["높은 탑: 차이 d+h, 낮은 탑 그대로"]
    B --> E["낮은 탑: 차이 |d-h|, 낮은 탑 + min(d,h)"]
    C --> F["차이별 최댓값만 남김"]
    D --> F
    E --> F
```

예제 `2 3 5`를 따라가면 처음에는 `dp[0]=0`이다. 블록 2 뒤에는 `dp[0]=0`, `dp[2]=0`이고, 블록 3 뒤에는 `dp[1]=2`(탑 2와 3), `dp[5]=0` 등이 생긴다. 블록 5를 `dp[5]=0`(탑 5와 0)의 낮은 쪽에 올리면 차이 0, 높이 `0+min(5,5)=5`가 되어 답은 5다.

### 가지치기: 남은 블록으로 메울 수 없는 차이는 버린다

남은 블록 높이의 합을 `rest`라 하면, 차이는 블록 하나당 최대 `h`만큼만 줄어들 수 있다. 따라서 `d > rest`인 상태는 절대 0이 될 수 없어 저장하지 않아도 된다. 또 `d`는 지금까지 처리한 블록 높이의 합을 넘을 수 없으므로, 실제로 훑는 범위는 `min(처리한 합, 남은 합)` 이하, 즉 항상 $S/2$ 이하다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간** | $O(N \times S)$ | 가지치기 후 상태 수는 블록당 최대 $S/2+1$개, 총 약 $1.25 \times 10^7$ 이하 |
| **공간** | $O(S)$ | 1차원 배열 두 개 |

이 방식은 입력 값의 크기에 비례하는 의사 다항 시간([pseudo-polynomial time](https://en.wikipedia.org/wiki/Pseudo-polynomial_time))이다. 합이 $10^9$처럼 크면 배열을 만들 수 없으므로, 그때 N이 30 안팎 이하로 작다면 분할 탐색을 검토할 수 있지만, N=50에 합까지 크면 이 글의 방법으로는 풀 수 없다.

## 구현 코드

`dp`를 제자리에서 갱신하면 같은 블록이 두 번 쓰일 수 있다. 전이가 `d+h`와 `|d-h|` 양방향이라 순회 방향을 바꾸는 1차원 배낭 기법도 통하지 않으므로, 블록마다 새 배열을 만든다. 도달할 수 없는 상태는 -1로 둔다.

### C++

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);  // C stdio와의 동기화 해제
    cin.tie(nullptr);             // cin 앞의 cout 자동 flush 해제

    int n;
    cin >> n;
    vector<int> blocks(n);
    for (int& h : blocks) cin >> h;

    int rest = accumulate(blocks.begin(), blocks.end(), 0);
    int done = 0;
    vector<int> dp(1, 0);  // dp[d] = 차이가 d일 때 낮은 탑의 최대 높이

    for (int h : blocks) {
        done += h;
        rest -= h;
        int cap = min(done, rest);  // 이보다 큰 차이는 0으로 되돌릴 수 없다
        vector<int> ndp(cap + 1, -1);

        auto update = [&](int d, int low) {
            if (d <= cap) ndp[d] = max(ndp[d], low);
        };
        for (int d = 0; d < (int)dp.size(); d++) {
            if (dp[d] < 0) continue;
            update(d, dp[d]);                          // 버림
            update(d + h, dp[d]);                      // 높은 탑에 올림
            update(abs(d - h), dp[d] + min(d, h));     // 낮은 탑에 올림
        }
        dp.swap(ndp);
    }

    // 마지막에는 rest=0이므로 dp[0]만 남는다. 0이면 두 탑이 비어 있다.
    cout << (dp[0] > 0 ? dp[0] : -1) << '\n';
}
```

### Python

Python은 상태 하나당 비용이 크므로 가지치기의 효과가 특히 중요하다. 내장 `max` 호출 대신 비교문을 써서 함수 호출도 줄였다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

def main():
    data = sys.stdin.read().split()
    blocks = list(map(int, data[1:]))
    rest, done = sum(blocks), 0
    dp = [0]  # dp[d] = 차이가 d일 때 낮은 탑의 최대 높이, -1은 도달 불가

    for h in blocks:
        done += h
        rest -= h
        cap = min(done, rest)
        ndp = dp[:cap + 1]                    # 버림
        ndp += [-1] * (cap + 1 - len(ndp))
        for d, low in enumerate(dp):
            if low < 0:
                continue
            nd = d + h                        # 높은 탑에 올림
            if nd <= cap and low > ndp[nd]:
                ndp[nd] = low
            if d < h:                         # 낮은 탑에 올림
                nd, v = h - d, low + d
            else:
                nd, v = d - h, low + h
            if nd <= cap and v > ndp[nd]:
                ndp[nd] = v
        dp = ndp

    print(dp[0] if dp[0] > 0 else -1)

main()
```

## 흔한 실수와 코너 케이스

가장 흔한 오해는 "차이가 `d`를 만들 수 있는가"라는 참/거짓만 저장하면 된다는 생각이다. 그러면 차이 0에 도달한 여부만 알 뿐 탑의 높이를 알 수 없다. 또 낮은 탑에 올릴 때 항상 `h`를 더하면, 높낮이가 뒤바뀌는 `h > d` 경우에 높이가 부풀려진다.

| 케이스 | 설명 | 처리 |
|---|---|---|
| **N=1** | 두 탑에 각각 블록이 필요하다 | `dp[0]=0`이므로 -1 |
| **같은 높이 두 개** | `11 11` | 답은 11 |
| **분할 불가** | `10 9 2` | 빈 탑 두 개(높이 0)는 정답이 아니므로 -1 |
| **자료형** | 답은 최대 $S/2 = 250{,}000$ | `int`로 충분 |

## 정리

이 문제를 풀고 나면 다음을 할 수 있어야 한다. 두 그룹의 합을 맞추는 문제에서 상태를 "차이"로 줄이고, 차이별 최댓값만 남겨도 되는 이유를 설명할 수 있어야 한다. 높낮이가 뒤바뀌는 전이를 `min(d, h)`로 처리하고, 남은 합으로 상태를 잘라낼 수 있어야 한다. 그리고 N과 S의 크기를 보고 완전 탐색, 분할 탐색, 의사 다항 DP 중 어느 것이 가능한지 판단할 수 있어야 한다.

## 참고 문헌 및 출처

- [백준 1126번 같은 탑](https://www.acmicpc.net/problem/1126)
- [Wikipedia: Partition problem](https://en.wikipedia.org/wiki/Partition_problem)
- [Wikipedia: Knapsack problem](https://en.wikipedia.org/wiki/Knapsack_problem)
- [Wikipedia: Pseudo-polynomial time](https://en.wikipedia.org/wiki/Pseudo-polynomial_time)
