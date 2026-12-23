---
title: "[Algorithm] C++/Python 백준 13907번 : 세금"
description: "백준 13907번 세금: 간선 수별 최소 통행료를 레이어 DP(Bellman-Ford 방식)로 구하고 지배되는 후보를 제거해 세금 인상 K번의 최소 통행료를 빠르게 답한다. 정당성, 복잡도, C++·Python 구현을 정리한다."
categories: 
- Algorithm
- Platinum IV
- Dynamic Programming
- Graph Theory
tags:
- DP(동적계획법)
- Graph-Theory(그래프이론)
- Graph(그래프)
- Graph-Representation
- Shortest-Path(최단경로)
- Bellman-Ford
- Bellman-Ford(벨만포드)
- Dijkstra(다익스트라)
- Array(배열)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Python
- NumPy
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Complexity-Analysis(복잡도분석)
- Optimization(최적화)
- Pruning(가지치기)
- Performance(성능)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Edge-Cases(엣지케이스)
- Math(수학)
image: "wordcloud.png"
date: 2025-02-07
lastmod: 2025-02-07
---

모든 도로의 통행료가 같은 금액만큼 거듭 오를 때, 매번 최소 통행료를 다시 답해야 하는 최단 경로 문제다. 핵심은 세금이 바꾸는 것은 경로의 **도로 개수**에 비례하는 항뿐이라는 점이며, 도로 개수별 최소 기본 통행료를 한 번만 구해 두면 그래프를 다시 볼 필요가 없다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/13907](https://www.acmicpc.net/problem/13907)

**문제 요약**: 도시 N개와 양방향 도로 M개가 있다. 출발 도시 S에서 도착 도시 D까지의 최소 통행료를 세금 인상 전에 한 번, 이후 K번의 인상(모든 도로 통행료에 p를 더함, 누적) 직후마다 한 번씩 출력한다.

**제한 조건**:
- 시간 제한: 2초, 메모리 제한: 256MB
- $2 \le N \le 1{,}000$, $1 \le M \le 30{,}000$, $0 \le K \le 30{,}000$
- $1 \le w \le 1{,}000$ (통행료), $1 \le p \le 10$ (인상액), $S \ne D$, S에서 D로 가는 길은 항상 있다.

## 입출력 예제

**입력 1**:

```text
3 3 2
1 3
1 3 5
1 2 1
2 3 2
1
2
```

**출력 1**:

```text
3
5
8
```

도시 1에서 3까지는 직행(도로 1개, 요금 5)과 2를 거치는 길(도로 2개, 요금 3)이 있다. 처음에는 우회로가 3으로 싸지만, 누적 세금이 3이 되는 두 번째 인상 뒤에는 우회로가 3 + 2×3 = 9, 직행이 5 + 3 = 8이라 직행이 답이 된다. 세금이 오르면 최단 경로 자체가 바뀔 수 있다.

## 접근 방식

누적 세금이 T일 때 도로 l개짜리 경로의 통행료는 (기본 통행료 합) + l×T다. 도로 개수가 같은 경로끼리는 T가 얼마든 기본 통행료가 작은 쪽이 항상 유리하므로, `best[l]` = "도로를 정확히 l개 써서 S에서 D로 가는 최소 기본 통행료"만 알면 각 질의의 답은 `min(best[l] + l×T)`다.

l은 N−1까지만 보면 충분하다. 통행료와 세금이 모두 양수라서, 같은 도시를 두 번 지나는 경로는 그 사이의 순환을 잘라 내면 통행료가 반드시 줄어든다. 따라서 어떤 T에서도 최적 경로는 도시를 반복하지 않는 단순 경로이고, 도로는 최대 N−1개다.

`best[l]`은 Bellman-Ford처럼 한 단계에 도로 하나씩 늘리는 레이어 DP로 구한다. `dp[v]`를 "도로 l개로 v에 도착하는 최소 요금"이라 하면, 다음 레이어는 모든 도로 (u, v, w)에 대해 `dp[u] + w`의 최솟값을 취한 것이다. 이때 이전 레이어 배열과 새 배열을 분리해야 한다. 같은 배열을 덮어쓰면 한 단계에 도로를 여러 개 건너뛰어 "정확히 l개"라는 의미가 깨진다.

### 지배되는 후보 제거

더 적은 도로로 더 싸거나 같게 갈 수 있다면, 그 l은 T ≥ 0인 어떤 상황에서도 답이 될 수 없다. 그래서 l을 키워 가며 `best[l]`이 지금까지의 최솟값보다 **엄격히 작을 때만** (l, best[l])을 후보로 남긴다. 질의 K번은 남은 후보만 훑으면 되고, 후보의 마지막 원소가 곧 세금 인상 전의 답이다.

```mermaid
flowchart TD
    A["입력 파싱, 인접 리스트 구성"] --> B["dp[S] = 0"]
    B --> C["l = 1..N-1: 모든 도로를 한 번씩 완화해 다음 레이어 생성"]
    C --> D{"dp[D]가 지금까지의 최솟값보다 작은가?"}
    D -->|"예"| E["후보 (l, dp[D]) 추가"]
    D -->|"아니오"| F["버림"]
    E --> G["세금 누적 T를 갱신하며 후보의 min(cost + l*T) 출력"]
    F --> G
```

### 흔한 오해와 다른 방법

"세금이 올라도 최단 경로는 그대로"라는 생각은 위 예제에서 깨진다. 반대로 인상 때마다 다익스트라를 새로 돌리면 정답은 나오지만, K가 30,000번이면 (N+M) log N 규모의 탐색을 3만 번 반복하게 되어 2초에 맞추기 어렵다.

다른 방법은 (도시, 도로 개수)를 상태로 하는 다익스트라다. 요금 순으로 꺼내면서 각 도시에 이전보다 **적은 도로 수**로 도착한 상태만 확장하면, D에서 얻는 (요금, 도로 수) 목록이 곧 위의 후보 목록이다. 가지치기가 잘 먹으면 확장 상태가 적지만, 최악의 상태 수는 N×(N−1)로 커지고 힙 비용이 붙는다. 레이어 DP는 연산량이 입력 크기만으로 정해지고 구현이 짧아 이 문제 크기(N≤1,000, M≤30,000)에서는 더 안전한 선택이다. N이 훨씬 크고 도로가 희소하다면 다익스트라 쪽을 검토할 만하다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 (전처리)** | $O((N-1)(N+M))$ | 레이어마다 도시 배열 초기화와 도로 2M개 완화 |
| **시간 (질의)** | $O(K \cdot C)$ | C는 남은 후보 수, $C \le N-1$ |
| **공간** | $O(N+M)$ | 인접 리스트와 두 레이어 배열, 후보 목록 |

최대 입력에서 전처리는 약 6×10⁷번의 완화, 질의는 최대 3×10⁷번의 비교다. 답의 상한은 최단 단순 경로 기준 999개 도로 × (1,000 + 30,000×10) ≈ 3×10⁸이라 32비트 정수에도 들어가지만, 코드는 안전하게 64비트를 쓴다.

## 구현 코드

두 구현 모두 같은 순서를 따른다. 레이어를 하나 늘릴 때마다 `dp[D]`를 확인해 후보를 모으고, 그래프 탐색이 끝난 뒤에는 후보 목록과 누적 세금만으로 질의에 답한다. 질의 처리 중에는 그래프를 다시 읽지 않으므로 K가 커져도 비용은 후보 수에만 비례한다.

### C++

C++은 도달하지 못한 도시를 건너뛰어 무한대 값에 요금을 더하는 일을 막고, `swap`으로 두 레이어 배열을 재사용해 반복마다 새로 할당하지 않는다. 후보는 도로 수가 늘어나는 순서로 쌓이고 통행료는 그 순서로 계속 작아지므로, 마지막에 갱신된 `minCost`가 인상 전의 답이 된다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <algorithm>
#include <climits>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, M, K, S, D;
    cin >> N >> M >> K >> S >> D;

    vector<vector<pair<int, int>>> graph(N + 1);
    for (int i = 0; i < M; i++) {
        int a, b, w;
        cin >> a >> b >> w;
        graph[a].push_back({b, w});
        graph[b].push_back({a, w});
    }

    const long long INF = LLONG_MAX / 4;
    vector<long long> dp(N + 1, INF), nxt(N + 1, INF);
    dp[S] = 0;

    vector<pair<int, long long>> cand;  // (도로 수, 기본 통행료): 지배되지 않는 것만
    long long minCost = INF;
    for (int l = 1; l <= N - 1; l++) {
        fill(nxt.begin(), nxt.end(), INF);
        for (int u = 1; u <= N; u++) {
            if (dp[u] == INF) continue;
            for (const auto& [v, w] : graph[u]) nxt[v] = min(nxt[v], dp[u] + w);
        }
        dp.swap(nxt);
        if (dp[D] < minCost) {
            minCost = dp[D];
            cand.push_back({l, minCost});
        }
    }

    cout << minCost << '\n';

    long long tax = 0;
    while (K--) {
        int p;
        cin >> p;
        tax += p;
        long long ans = INF;
        for (const auto& [l, cost] : cand) ans = min(ans, cost + l * tax);
        cout << ans << '\n';
    }
}
```

### Python (NumPy)

순수 파이썬 이중 루프로 6×10⁷번의 완화를 돌리면 2초 제한을 크게 넘는다. 그래서 도로를 도착 도시 순으로 정렬해 두고 `np.minimum.reduceat`로 레이어 하나를 배열 연산 한 번에 갱신한다. NumPy를 쓸 수 있는 채점 환경이 필요하다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
import numpy as np


def main():
    data = np.array(sys.stdin.buffer.read().split(), dtype=np.int64)
    n, m, k, s, d = data[:5].tolist()
    roads = data[5:5 + 3 * m].reshape(m, 3)

    src = np.concatenate([roads[:, 0], roads[:, 1]])
    dst = np.concatenate([roads[:, 1], roads[:, 0]])
    w = np.concatenate([roads[:, 2], roads[:, 2]])
    order = np.argsort(dst, kind="stable")
    src, dst, w = src[order], dst[order], w[order]
    heads, starts = np.unique(dst, return_index=True)

    inf = 10**12
    dp = np.full(n + 1, inf, dtype=np.int64)
    dp[s] = 0
    counts, costs = [], []
    min_cost = inf
    for l in range(1, n):
        nxt = np.full(n + 1, inf, dtype=np.int64)
        nxt[heads] = np.minimum.reduceat(dp[src] + w, starts)
        dp = np.minimum(nxt, inf)  # 도달 불가 값이 레이어마다 커지지 않게 고정
        cur = int(dp[d])
        if cur < min_cost:
            min_cost = cur
            counts.append(l)
            costs.append(cur)

    counts = np.array(counts, dtype=np.int64)
    costs = np.array(costs, dtype=np.int64)
    out = [min_cost]
    for tax in np.cumsum(data[5 + 3 * m:]).tolist():
        out.append(int((costs + counts * tax).min()))
    print("\n".join(map(str, out)))


main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **K=0** | 세금 인상이 없음 | 처음 답 한 줄만 출력 |
| **N=2** | 최소 크기, 레이어가 1개 | `l = 1..N-1` 범위가 1회 실행되는지 확인 |
| **중복 도로** | 같은 두 도시 사이 도로가 여러 개일 수 있다고 가정 | 인접 리스트에 모두 넣으면 최솟값 완화가 처리 |
| **도달 불가 값** | `INF + w`를 계속 더해 값이 커짐 | C++은 도달 불가 도시를 건너뛰고, NumPy는 `inf`로 다시 고정 |
| **레이어 덮어쓰기** | 한 배열로 갱신하면 "정확히 l개"가 깨짐 | 이전·다음 배열을 분리 |

## 평가 기준

이 글을 읽은 뒤에는 다음을 설명하거나 구현할 수 있어야 한다.

- 세금 누적이 경로의 도로 개수에만 영향을 준다는 점으로부터 `best[l]` 상태를 유도하기
- 탐색 범위가 l ≤ N−1로 충분한 이유를 순환 제거로 증명하기
- 지배되는 후보를 버려도 모든 질의의 답이 유지되는 이유 설명하기
- 레이어 DP와 (도시, 도로 수) 다익스트라의 선택 기준 비교하기

## 참고 문헌 및 출처

- [백준 13907번: 세금](https://www.acmicpc.net/problem/13907)
- [Bellman–Ford algorithm (Wikipedia)](https://en.wikipedia.org/wiki/Bellman%E2%80%93Ford_algorithm)
