---
title: "[Algorithm] C++/Python 백준 11375번 : 열혈강호"
description: "백준 11375 열혈강호를 이분 매칭으로 풉니다. DFS 증가 경로가 최대 매칭을 보장하는 이유, O(N×E) 복잡도, C++·Python 구현과 자주 하는 실수, 알고리즘 선택 기준을 예제와 탐욕법 반례를 들어 차근차근 정리합니다."
categories: 
- Algorithm
- Platinum IV
- Graph Theory
- Bipartite Matching
tags:
- Bipartite-Matching
- Network-Flow
- Graph-Theory(그래프이론)
- Graph(그래프)
- Graph-Representation
- Adjacency-List
- DFS(Depth-First Search)
- Recursion(재귀)
- Greedy(그리디)
- Stack(스택)
- Array(배열)
- Data-Structures(자료구조)
- Problem-Solving(문제해결)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Coding-Test(코딩테스트)
- C++
- Python
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Complexity-Analysis(복잡도분석)
- Optimization(최적화)
- Edge-Cases(엣지케이스)
- Pitfalls(함정)
image: "wordcloud.png"
date: 2024-06-20
lastmod: 2024-06-20
---

직원과 일을 두 그룹의 정점으로 놓고 "누가 무엇을 맡을 수 있는가"를 간선으로 그리면, 이 문제는 이분 그래프의 최대 매칭 문제가 됩니다. 이 글에서는 DFS로 증가 경로를 찾는 방법(Kuhn 알고리즘)이 왜 최댓값을 보장하는지, 그리고 방문 배열을 언제 비워야 하는지를 중심으로 설명합니다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/11375](https://www.acmicpc.net/problem/11375)

직원 N명과 일 M개가 있고, 직원마다 할 수 있는 일의 목록이 주어집니다. 한 직원은 일을 최대 하나만 맡고, 한 일의 담당자도 최대 한 명입니다. 모든 일을 배정해야 하는 것은 아니며, 배정할 수 있는 일의 최대 개수를 출력합니다.

**제한 조건**:
- 시간 제한: 2초
- 메모리 제한: 256MB
- 입력 크기: $1 \le N, M \le 1{,}000$

## 입출력 예제

**입력 1**:

```text
5 5
2 1 2
1 1
2 2 3
3 3 4 5
1 1
```

**출력 1**:

```text
4
```

직원 2와 직원 5는 둘 다 1번 일만 할 수 있습니다. 둘 중 한 명은 일을 맡지 못하므로 5명이 있어도 답은 4이고, 남는 일이 하나 생깁니다.

## 접근 방식

### 탐욕 배정만으로는 부족한 이유

직원을 순서대로 보면서 비어 있는 첫 번째 일을 주는 방식은 앞선 선택이 뒤 직원의 기회를 막을 수 있습니다. 직원 1이 일 1·2를 할 수 있고 직원 2가 일 1만 할 수 있다면, 직원 1에게 일 1을 준 순간 직원 2는 할 일이 없어집니다. 정답은 직원 1이 일 2로 옮기고 직원 2가 일 1을 맡는 2개입니다. 따라서 이미 한 배정을 뒤집을 수 있는 장치가 필요합니다.

### 증가 경로

그 장치가 증가 경로(augmenting path)입니다. 아직 일이 없는 직원에서 출발해 "배정되지 않은 간선"과 "배정된 간선"을 번갈아 지나 주인 없는 일에 도착하는 경로를 말합니다. 경로 위의 배정 여부를 모두 뒤집으면 배정 수가 정확히 1 늘고, 각 직원과 일은 여전히 하나씩만 연결됩니다. 앞의 예에서는 직원 2 → 일 1 → 직원 1 → 일 2가 증가 경로입니다.

```mermaid
flowchart LR
    subgraph before["뒤집기 전: 배정 1개"]
        a2["직원 2"] -->|"새로 시도"| b1["일 1"]
        b1 -->|"기존 배정"| a1["직원 1"]
        a1 -->|"다른 후보"| b2["일 2"]
    end
    subgraph after["뒤집은 후: 배정 2개"]
        c2["직원 2"] --> d1["일 1"]
        c1["직원 1"] --> d2["일 2"]
    end
    before -->|"경로의 배정 여부 반전"| after
```

### 왜 최댓값이 보장되는가

Berge의 정리에 따르면 어떤 매칭이 최대라는 것과 그 매칭에 대한 증가 경로가 없다는 것은 동치입니다. 지금 매칭보다 큰 매칭이 있다고 가정하고 두 매칭 중 한쪽에만 속한 간선을 모으면, 큰 쪽 간선이 하나 더 많은 경로가 반드시 생기고 그것이 증가 경로이기 때문입니다.

직원을 한 번씩만 시도해도 되는 이유도 필요합니다. 어떤 직원에서 출발하는 증가 경로가 없었다면, 이후 다른 직원이 매칭을 늘려도 그 직원의 경로는 새로 생기지 않습니다. 그래서 1번부터 N번까지 한 차례만 DFS를 호출하면 최대 매칭에 도달합니다.

```mermaid
flowchart TD
    A["직원 emp에서 DFS 시작"] --> B{"이번 탐색에서 방문한 직원인가"}
    B -->|"예"| F["실패 반환"]
    B -->|"아니오"| C{"확인할 일 job이 남았는가"}
    C -->|"아니오"| F
    C -->|"예"| D{"job이 비었거나 담당자가 옮길 수 있는가"}
    D -->|"예"| E["job을 emp에게 배정하고 성공 반환"]
    D -->|"아니오"| C
```

`visited`는 직원 기준으로, 한 번의 증가 경로 탐색 안에서 같은 직원에게 두 번 "옮길 수 있는가"를 묻지 않게 합니다. `match`는 일 기준으로, 그 일을 맡은 직원 번호를 저장하며 0은 주인이 없다는 뜻입니다. `visited`는 새 직원의 탐색을 시작할 때마다 비워야 합니다. 직전 탐색에서 매칭이 바뀌었다면 이전의 방문 기록이 더는 유효하지 않기 때문입니다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(N \times E)$ | 직원 N명마다 DFS 한 번, 한 번에 간선 최대 E개 |
| **공간 복잡도** | $O(N + M + E)$ | 인접 리스트, `match`, `visited` |

E는 할 수 있는 일 목록의 총 길이이므로 최대 $N \times M = 10^6$입니다. 따라서 상한은 $10^9$입니다. 다만 이 상한은 모든 탐색이 거의 모든 간선을 훑는 경우를 가정한 것이고, 실제 탐색은 대개 주인 없는 일을 만나는 즉시 끝나므로 훨씬 적은 연산으로 끝납니다.

## 구현 코드

### C++

직원별 인접 리스트를 읽고 직원마다 `visited`를 초기화한 뒤 DFS를 호출합니다. 성공한 호출의 수가 그대로 최대 매칭 크기입니다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>
#include <vector>
#include <cstring>
using namespace std;

vector<int> adj[1001];  // 직원별 작업 가능 리스트
int match[1001];        // 작업별 매칭된 직원 정보
bool visited[1001];     // DFS 방문 체크

bool dfs(int emp) {
    if (visited[emp]) return false;
    visited[emp] = true;
    
    // 현재 직원이 처리 가능한 모든 작업 검토
    for (int job : adj[emp]) {
        // 작업이 매칭되지 않았거나 매칭된 직원이 다른 작업 가능한 경우
        if (!match[job] || dfs(match[job])) {
            match[job] = emp;
            return true;
        }
    }
    return false;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(nullptr);
    
    int N, M;
    cin >> N >> M;
    
    // 그래프 구성
    for (int emp = 1; emp <= N; ++emp) {
        int cnt;
        cin >> cnt;
        adj[emp].resize(cnt);
        for (int i = 0; i < cnt; ++i) {
            cin >> adj[emp][i];
        }
    }
    
    // 이분 매칭 수행
    int result = 0;
    for (int emp = 1; emp <= N; ++emp) {
        memset(visited, false, sizeof(visited));
        if (dfs(emp)) result++;
    }
    
    cout << result;
    return 0;
}
```

### Python

Python은 반복 연산이 느리므로, 먼저 비어 있는 일이 있는지 훑고 없을 때만 재귀로 들어갑니다. 대부분의 배정이 첫 번째 훑기에서 끝나 재귀 호출이 줄어듭니다. 탐색 깊이가 직원 수까지 늘 수 있어 재귀 한도도 올립니다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

def dfs(emp):
    visited[emp] = True
    for job in adj[emp]:
        if not match[job]:
            match[job] = emp
            return True
    for job in adj[emp]:
        owner = match[job]
        if not visited[owner] and dfs(owner):
            match[job] = emp
            return True
    return False

input = sys.stdin.readline
sys.setrecursionlimit(10000)

n, m = map(int, input().split())
adj = [[]] + [list(map(int, input().split()))[1:] for _ in range(n)]
match = [0] * (m + 1)

result = 0
for emp in range(1, n + 1):
    visited = [False] * (n + 1)
    if dfs(emp):
        result += 1
print(result)
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **할 수 있는 일이 0개인 직원** | 해당 줄이 `0` 하나만 주어짐 | 목록을 비워 두면 DFS가 바로 실패 |
| **모두가 같은 일 하나만 가능** | 답은 1 | 담당자를 옮길 후보가 없어 실패해야 정상 |
| **N과 M이 다름** | 답은 min(N, M)을 넘지 않음 | `match` 크기는 일 번호 기준으로 잡기 |
| **`visited` 초기화 누락** | 뒤 직원의 증가 경로를 놓쳐 답이 작아짐 | 직원마다 새로 초기화 |

자주 하는 오해는 `visited`를 프로그램 시작 때 한 번만 비워도 된다는 것입니다. 탐색에 실패한 뒤에는 그대로 두어도 되지만, 성공해서 매칭이 바뀐 뒤에는 반드시 비워야 합니다. 구분이 번거로우면 코드처럼 매번 초기화하는 편이 안전합니다.

## 알고리즘 선택 기준

정점이 각각 1,000개 수준이면 구현이 짧은 Kuhn 알고리즘이 적합합니다. 정점이 수만 개 이상이거나 간선이 많아 $O(N \times E)$가 부담되면, 여러 최단 증가 경로를 한 번에 처리하는 Hopcroft-Karp($O(E\sqrt{V})$)를 씁니다. 배정마다 비용이 다르고 총비용을 최소화해야 한다면 매칭만으로는 부족하며 최소 비용 최대 유량이나 헝가리안 알고리즘이 필요합니다.

조건이 조금 바뀌는 후속 문제로 연습할 수 있습니다. [11376번 열혈강호 2](https://www.acmicpc.net/problem/11376)는 직원이 일을 두 개까지 맡으므로 직원마다 DFS를 두 번 시도하면 되고, [11377번 열혈강호 3](https://www.acmicpc.net/problem/11377)은 두 개를 맡을 수 있는 직원 수에 제한이 있습니다. 이분 그래프에서는 최대 매칭의 크기가 최소 버텍스 커버의 크기와 같다는 König의 정리까지 이어서 공부하면 응용 폭이 넓어집니다.

## 평가 기준

이 글을 읽은 뒤에는 다음을 할 수 있어야 합니다.

- 탐욕 배정이 실패하는 반례를 직접 만들 수 있다.
- 증가 경로를 뒤집으면 매칭이 1 늘어나는 이유를 설명할 수 있다.
- `visited`와 `match`의 기준 정점과 초기화 시점을 구분할 수 있다.
- 입력 크기와 조건에 따라 Kuhn, Hopcroft-Karp, 최소 비용 유량 중 하나를 고를 수 있다.

## 마무리

열혈강호는 코드가 짧지만 "이미 한 배정을 뒤집는다"는 유량의 핵심 생각이 그대로 담긴 문제입니다. 재귀 깊이는 최대 직원 수만큼이므로 C++에서는 문제가 없지만, Python처럼 재귀 한도가 있는 언어에서는 한도를 확인해야 합니다.

## 참고 문헌 및 출처

- [백준 11375번 열혈강호](https://www.acmicpc.net/problem/11375)
- [Kuhn's Algorithm for Maximum Bipartite Matching - cp-algorithms](https://cp-algorithms.com/graph/kuhn_maximum_bipartite_matching.html)
- C. Berge, "Two theorems in graph theory", Proceedings of the National Academy of Sciences 43(9), 1957, pp. 842–844
- J. E. Hopcroft, R. M. Karp, "An n^5/2 algorithm for maximum matchings in bipartite graphs", SIAM Journal on Computing 2(4), 1973, pp. 225–231
