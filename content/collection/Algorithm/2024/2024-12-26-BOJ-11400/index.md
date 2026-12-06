---
title: "[Algorithm] C++/Python 백준 11400번: 단절선"
description: "백준 11400번 단절선을 Tarjan 알고리즘으로 푼다. disc와 low 정의, low[v] > disc[u]가 단절선인 이유, 부모 간선 스킵이 안전한 조건, 샘플 추적과 O(V+E) 구현을 C++/Python으로 다룬다."
categories: 
- Algorithm
- Graph
tags:
- Implementation(구현)
- Optimization(최적화)
- Graph-Theory(그래프이론)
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
- Pitfalls(함정)
- Stack(스택)
- DFS(Depth-First Search)
- Graph(그래프)
- Sorting(정렬)
- Tree(트리)
- Recursion(재귀)
- Memory(메모리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Testing(테스트)
- Documentation(문서화)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Debugging(디버깅)
- Refactoring(리팩토링)
- Clean-Code(클린코드)
- Performance(성능)
image: "wordcloud.png"
date: 2024-12-26
lastmod: 2024-12-26
---

단절선(bridge)은 그 간선 하나를 지우면 연결 그래프가 두 덩어리로 갈라지는 간선이다. 이 문제는 V가 최대 10만, E가 최대 100만인 그래프에서 모든 단절선을 사전순으로 출력하라고 요구한다. 간선을 하나씩 지워 보는 방법은 O(E(V+E))라 불가능하고, DFS 한 번으로 끝내는 Tarjan의 방법(1974)이 표준 해법이다.

문제 : [https://www.acmicpc.net/problem/11400](https://www.acmicpc.net/problem/11400)

## 문제 설명

정점은 1번부터 V번까지이고, 간선은 양방향이다. 입력 그래프는 연결 그래프이며 같은 정점 쌍이 중복해서 주어지지 않고 자기 자신으로 가는 간선도 없다. 이 "중복 간선 없음" 조건은 뒤에서 부모 방향 간선을 건너뛰는 코드가 맞는 이유가 되므로 기억해 둘 필요가 있다. 출력은 단절선의 개수를 먼저 쓰고, 이어서 각 단절선을 A < B 형태로 사전순으로 한 줄씩 쓴다.

## 문제 정보

| 항목 | 내용 |
|---|---|
| 입력 | 첫째 줄에 V(1 ≤ V ≤ 100,000), E(1 ≤ E ≤ 1,000,000). 다음 E줄에 간선 A B |
| 출력 | 단절선 개수, 이어서 A < B인 단절선을 사전순으로 한 줄씩 |
| 제한 | 1초, 256MB |
| 알고리즘 | DFS 트리 + disc/low (Tarjan) |
| 시간 복잡도 | O(V+E) DFS + O(K log K) 정렬 (K는 단절선 수, K ≤ V−1) |
| 공간 복잡도 | O(V+E) 인접 리스트, 재귀 깊이 최대 O(V) |

## 이 글을 읽고 설명할 수 있어야 할 것

- disc와 low가 각각 무엇을 뜻하고, 왜 `low[v] > disc[u]`가 단절선의 필요충분조건인지
- 부모 방향 간선을 건너뛰어도 되는 조건과, 중복 간선이 있는 그래프에서 그 코드가 왜 틀리는지
- 단절선과 단절점(articulation point)의 판정식이 어떻게 다른지

## 접근 방식

연결 그래프에서 DFS를 돌리면 트리 간선과 역방향 간선만 생긴다(무방향 그래프에는 교차 간선이 없다). 단절선 후보는 트리 간선뿐이다. 역방향 간선은 항상 조상과 자손을 잇는 사이클의 일부이므로 지워도 연결이 유지된다. 트리 간선 (u, v)(u가 부모)를 지우면 v를 루트로 하는 서브트리가 나머지와 끊어질 수 있는데, 끊어지지 않으려면 그 서브트리 안에서 u 또는 u의 조상으로 올라가는 역방향 간선이 하나라도 있어야 한다.

이 조건을 수치로 만들기 위해 정점마다 두 값을 둔다. `disc[v]`는 DFS가 v를 처음 방문한 순서이고, `low[v]`는 v의 서브트리 안에서 트리 간선을 따라 내려간 뒤 역방향 간선을 최대 한 번 타서 도달할 수 있는 정점들의 `disc` 최솟값이다. 서브트리에서 u 이상(조상 방향)으로 탈출하는 간선이 있다면 `low[v] ≤ disc[u]`가 되고, 탈출구가 전혀 없다면 서브트리 안의 모든 정점이 v 이후에 방문되었으므로 `low[v] ≥ disc[v] > disc[u]`가 된다. 따라서 `low[v] > disc[u]`일 때, 그리고 그때만 (u, v)가 단절선이다. 반면 단절점은 u 자신을 지워도 되므로 조건이 `low[v] ≥ disc[u]`로 등호가 들어간다. 이 한 글자 차이가 두 문제를 가르는 핵심이다.

정당성을 한 번 더 짚으면 다음과 같다. 무방향 그래프의 DFS에서 방문이 끝난 정점과 아직 스택에 있는 정점 사이의 간선은 반드시 조상–자손 관계이므로, `disc[w]`가 작은 쪽이 항상 조상이다. 그래서 역방향 간선으로 갈 수 있는 가장 낮은 `disc`만 기억하면 서브트리가 얼마나 위로 탈출하는지 완전히 요약된다. 간선마다 탈출 여부를 따로 검사하는 방식은 서브트리를 매번 다시 훑어야 하지만, `low`는 자식 값을 한 번 올려 받는 것만으로 계산되므로 전체가 정점과 간선을 각각 한 번씩 보는 O(V+E)에 끝난다. 이 한 번의 순회가 E가 100만인 입력을 1초 안에 처리하게 해 주는 차이이고, 순진한 방식의 O(E(V+E))는 최악에 약 10^12 단위 연산이라 통과할 수 없다.

DFS를 도는 동안 자식 v의 탐색이 끝나면 `low[u] = min(low[u], low[v])`로 값을 끌어올리고, 이미 방문한 정점 w를 만나면(역방향 간선) `low[u] = min(low[u], disc[w])`로 갱신한다. 부모 p로 되돌아가는 간선은 역방향 간선이 아니라 방금 내려온 트리 간선이므로 건너뛴다. 입력에 중복 간선이 없다는 보장이 있으므로 정점 번호만 비교하는 `nxt == parent`로 충분하다. 중복 간선(병렬 간선)이 허용되는 그래프라면 같은 쌍의 간선 하나는 사실상 역방향 간선 역할을 하므로, 정점이 아니라 간선 ID로 부모 간선을 구분해야 한다.

### 샘플 추적

입력이 7개 정점과 8개 간선, 간선 목록이 (1,4) (4,5) (5,1) (1,6) (6,7) (2,7) (7,3) (2,3)인 그래프를 1번에서 시작해 인접 리스트 입력 순서대로 DFS하면 값은 아래와 같다.

| 정점 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| disc | 1 | 6 | 7 | 2 | 3 | 4 | 5 |
| low | 1 | 5 | 5 | 1 | 1 | 4 | 5 |

1번에서 4, 5로 내려간 뒤 5에서 1로 가는 역방향 간선이 있어 `low[5] = low[4] = 1`이다. 그래서 (1,4)는 `low[4] = 1 > disc[1] = 1`이 거짓이고, (4,5)도 `low[5] = 1 > disc[4] = 2`가 거짓이라 둘 다 단절선이 아니다. 1에서 6으로 내려간 간선은 `low[6] = 4 > disc[1] = 1`이므로 단절선이다. 6에서 7로 가는 간선도 `low[7] = 5 > disc[6] = 4`라서 단절선이다. 7 아래의 2, 3에서는 3에서 7로 가는 역방향 간선이 `low[3] = disc[7] = 5`를 만들고 2가 이를 올려 받는다. 그래서 (7,2)는 `low[2] = 5 > disc[7] = 5`가 거짓이라 단절선이 아니다. 결과는 2개이며 (1, 6)과 (6, 7)이다.

```mermaid
flowchart TD
    n1["1 (disc 1, low 1)"] --> n4["4 (disc 2, low 1)"]
    n4 --> n5["5 (disc 3, low 1)"]
    n5 -.->|"역방향"| n1
    n1 ==>|"단절선"| n6["6 (disc 4, low 4)"]
    n6 ==>|"단절선"| n7["7 (disc 5, low 5)"]
    n7 --> n2["2 (disc 6, low 5)"]
    n2 --> n3["3 (disc 7, low 5)"]
    n3 -.->|"역방향"| n7
```

## C++ 코드와 설명

인접 리스트는 정점 번호 최대 100,000에 맞춘 전역 배열로 잡았다. 단절선은 발견하는 즉시 `min`, `max`로 A < B 형태로 저장하고, DFS가 끝난 뒤 한 번만 정렬한다. 발견 순서는 DFS 순서이지 사전순이 아니므로 정렬을 빼먹으면 개수는 맞아도 오답이 된다. 그래프가 연결 그래프라 `dfs(1, 0)` 한 번이면 충분하지만, 모든 정점에서 시작하는 루프를 두면 연결성 가정이 깨진 입력에도 안전하다. 입출력은 `sync_with_stdio(false)`로 줄여 100만 줄 입력의 읽기 비용을 낮췄다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

const int MAX = 100000;            // 정점의 최대 개수
vector<int> graphList[MAX + 1];    // 인접 리스트
int disc[MAX + 1], lowv[MAX + 1];  // DFS 방문 순서와 서브트리 최소 방문 순서
bool visited[MAX + 1];             // 방문 여부 체크
int orderCnt;                      // 방문 순서 부여를 위한 전역 변수
vector<pair<int,int>> bridges;     // 단절선을 저장할 벡터

// DFS 함수: (curr: 현재 정점, parent: 부모 정점)
void dfs(int curr, int parent) {
    visited[curr] = true;               // 현재 정점 방문 표시
    disc[curr] = lowv[curr] = ++orderCnt; // 방문 순서 설정

    // 현재 정점과 인접한 다음 정점들 탐색
    for(int nxt : graphList[curr]) {
        if(nxt == parent) {
            // 부모 방향 간선은 무시
            continue;
        }
        if(!visited[nxt]) {
            // 방문하지 않은 정점이면 DFS 재귀 호출
            dfs(nxt, curr);
            // 서브트리에서 올라갈 수 있는 최소 방문 순서 갱신
            lowv[curr] = min(lowv[curr], lowv[nxt]);

            // 단절선 판별: lowv[nxt]가 disc[curr]보다 크다면 단절선
            if(lowv[nxt] > disc[curr]) {
                // 오름차순을 위해 min, max로 정렬해서 저장
                bridges.push_back({min(curr, nxt), max(curr, nxt)});
            }
        } else {
            // 이미 방문한 정점(역방향 간선) -> lowv[curr] 갱신
            lowv[curr] = min(lowv[curr], disc[nxt]);
        }
    }
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int V, E;
    cin >> V >> E;

    // 그래프 입력 받기
    for(int i=0; i<E; i++){
        int A, B;
        cin >> A >> B;
        graphList[A].push_back(B);
        graphList[B].push_back(A);
    }

    // 모든 정점을 순회하면서 DFS 수행
    for(int i = 1; i <= V; i++){
        if(!visited[i]) {
            dfs(i, 0);
        }
    }

    // 단절선 정보를 정렬
    sort(bridges.begin(), bridges.end());

    // 단절선 개수 출력
    cout << bridges.size() << "\n";
    // 단절선 목록 출력 (A < B)
    for(auto &b : bridges) {
        cout << b.first << " " << b.second << "\n";
    }

    return 0;
}
```

## Python 코드와 설명

C++과 구조가 같고, 재귀 깊이 문제를 `sys.setrecursionlimit`으로 올렸다. 정점이 일직선으로 이어진 최악의 입력에서는 재귀 깊이가 최대 V−1(약 10^5)까지 가고, 파이썬은 호출 스택이 커지면 한계 설정만으로는 비정상 종료될 수 있다. 환경에 따라 달라지는 문제이므로 안전하게 가려면 `threading.stack_size`를 키우거나 명시적 스택을 쓰는 반복형 DFS로 바꾸는 것이 좋다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
sys.setrecursionlimit(10**7)
input = sys.stdin.readline

MAX = 100000
graphList = [[] for _ in range(MAX + 1)]
disc = [0] * (MAX + 1)
lowv = [0] * (MAX + 1)
visited = [False] * (MAX + 1)
orderCnt = 0
bridges = []

def dfs(curr, parent):
    global orderCnt
    visited[curr] = True
    orderCnt += 1
    disc[curr] = orderCnt
    lowv[curr] = orderCnt

    for nxt in graphList[curr]:
        if nxt == parent:
            # 부모 정점은 무시
            continue
        if not visited[nxt]:
            # 방문하지 않은 정점이면 DFS
            dfs(nxt, curr)
            lowv[curr] = min(lowv[curr], lowv[nxt])
            # 단절선 판별
            if lowv[nxt] > disc[curr]:
                bridges.append((min(curr, nxt), max(curr, nxt)))
        else:
            # 이미 방문한 정점(역방향 간선)으로 최소 방문 순서 갱신
            lowv[curr] = min(lowv[curr], disc[nxt])

def main():
    V, E = map(int, input().split())
    for _ in range(E):
        A, B = map(int, input().split())
        graphList[A].append(B)
        graphList[B].append(A)

    for i in range(1, V + 1):
        if not visited[i]:
            dfs(i, 0)

    bridges.sort()
    print(len(bridges))
    for a, b in bridges:
        print(a, b)

if __name__ == "__main__":
    main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| 트리 입력 (E = V−1) | 모든 간선이 단절선이다 | 출력 개수가 V−1이 되는지 확인 |
| 하나의 큰 사이클 | 단절선이 0개다 | 개수 0만 출력하고 목록은 비움 |
| V = 2, E = 1 | 유일한 간선이 단절선이다 | `1 2` 한 줄 출력 |
| 일직선 체인 | 재귀 깊이가 최대(약 10^5)다 | C++은 대체로 문제없지만 Python은 스택 한계 주의 |
| 중복 간선이 있는 변형 | `nxt == parent` 스킵이 병렬 간선을 지운다 | 간선 ID로 부모 간선을 구분 |
| 출력 순서 | 사전순이 아니면 오답이다 | (min, max)로 저장 후 정렬 |

## 결론

단절선은 DFS 트리 간선 중 서브트리에서 부모 이상으로 탈출할 길이 없는 것이며, `low[v] > disc[u]` 한 줄이 이를 판정한다. 단절점은 같은 구조에 등호만 바뀐 `low[v] ≥ disc[u]`이고, 간선 이중 연결 요소 분해나 네트워크 취약 링크 탐지도 같은 값에서 파생된다. 이 문제에서는 중복 간선이 없다는 보장 덕분에 정점 기준 부모 스킵이 안전하다는 점, 그리고 V가 큰 입력에서 재귀 깊이를 신경 써야 한다는 점이 구현 시 실수 지점이다.

## 참고 문헌 및 출처

- R. E. Tarjan, "A note on finding the bridges of a graph", Information Processing Letters 2(6), 1974, pp. 160–161.
- Cormen et al., *Introduction to Algorithms* (CLRS), Chapter 22 (DFS의 간선 분류)와 Problem 22-2 (단절점, 다리, 이중 연결 요소).
- 문제 원문: [https://www.acmicpc.net/problem/11400](https://www.acmicpc.net/problem/11400)
