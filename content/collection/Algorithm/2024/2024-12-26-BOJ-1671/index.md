---
title: "[Algorithm] C++/Python 백준 1671번 : 상어의 저녁식사"
description: "백준 1671번 상어의 저녁식사를 상어마다 왼쪽 노드를 2개로 복제한 이분 매칭으로 풀고, 동일 능력치 인덱스 규칙의 정당성, O(N^3) 복잡도, 유량과의 선택 기준, C++·Python 구현을 함께 정리하는 풀이입니다."
categories: 
- Algorithm
- BipartiteMatching
- MaximumFlow
tags:
- Bipartite-Matching
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Data-Structures(자료구조)
- Graph-Theory(그래프이론)
- Network-Flow
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Implementation(구현)
- Coding-Test(코딩테스트)
- Code-Quality(코드품질)
- Python
- Recursion(재귀)
- Brute-Force(완전탐색)
- Backtracking
- DFS(Depth-First Search)
- Graph(그래프)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
image: "wordcloud.png"
date: 2024-12-26
lastmod: 2024-12-26
---

상어들 사이에서 벌어지는 포식 관계를 다루는 문제이므로, 매우 흥미롭고 직관적인 발상이 요구되는 문제이다. 한 상어가 특정 조건을 만족하면 다른 상어를 먹을 수 있고, 그 과정에서 한 상어는 최대 두 번까지 다른 상어를 잡아먹을 수 있도록 제한된다. 이러한 제약 조건을 그래프 이론에서의 Bipartite Matching으로 적절히 변형해 풀 수 있다는 점이 흥미롭다. 상어가 서로를 잡아먹는 과정을 간선으로 표현하여 최대 매칭을 구하면, 생존 상어 수의 최솟값을 효율적으로 구할 수 있다.

문제 : [https://www.acmicpc.net/problem/1671](https://www.acmicpc.net/problem/1671)

## 문제 설명

이 문제의 배경은 여러 마리의 상어들이 서로를 포식하는 상황에서, 상어들의 왕 김재홍이 “한 상어가 최대 두 마리의 상어만 잡아먹을 수 있다”는 제약을 건다는 설정이다. 각 상어는 (크기, 속도, 지능)이라는 세 가지 정수 능력치로 표현되며, 어떤 상어 A의 능력치가 상어 B의 능력치 이상(크거나 같음)일 경우 A가 B를 잡아먹을 수 있다. 능력치가 모두 같은 상어끼리도 서로 먹을 수 있다. 다만 먹힌 상어는 더 이상 먹을 수 없으므로, 풀이에서는 인덱스가 작은 상어만 큰 상어를 먹도록 방향을 정해 순환을 끊는다. 이 인덱스 규칙은 문제의 조건이 아니라 모델링 기법이다.

상어가 서로 먹는 과정에서 한 번에 한 상어만이 다른 상어를 잡아먹을 수 있으며, 이미 잡아먹힌 상어는 다른 상어를 잡아먹는 행위를 할 수 없다. 이렇게 제한된 환경에서 상어들은 서로에게 유리한 방식으로 최대한 많이 먹으려고 하며, 결국 남아 있는 상어가 최소가 되도록 행동하게 된다. 우리에게 주어진 목표는 이 최종 상황에서 살아남아 있는 상어의 최소 개수를 계산하는 것이다.

능력치(크기·속도·지능)는 각각 최대 2,000,000,000이지만 비교만 하므로 값의 크기는 계산에 영향을 주지 않는다. N은 최대 50이라 모든 쌍을 비교해도 2,500번이고, 이분 매칭은 O(N^3)으로 충분하다. 핵심은 "한 상어가 두 마리까지 먹을 수 있다"는 규칙을 매칭의 "한 노드는 한 번만 매칭된다"는 규칙으로 바꾸는 것이다. 왼쪽 노드를 상어마다 2개로 복제하면 용량 2가 일반 매칭 안에 들어간다.

### 복제 노드와 동일 능력치 규칙이 필요한 이유

왼쪽 노드 i와 i+N은 둘 다 상어 i를 뜻하므로 각각 서로 다른 먹이 하나씩을 가져가면 상어 i는 최대 두 마리를 먹는다. 오른쪽 노드 j는 한 번만 매칭되므로 상어 j는 한 번만 먹힌다. 따라서 매칭의 크기는 "먹힌 상어 수"와 같고, 답은 N에서 최대 매칭 크기를 뺀 값이다.

"능력치가 모두 같으면 인덱스가 작은 쪽만 먹을 수 있다"는 규칙은 순환을 막는다. 이 규칙이 없으면 능력치가 같은 두 상어 A, B가 서로를 먹는 간선을 모두 가지므로, 매칭이 A→B와 B→A를 동시에 고르는 상황이 생긴다. 먹힌 상어는 다른 상어를 먹을 수 없으므로 이런 선택은 실제로 불가능하다. 인덱스 규칙을 쓰면 먹는 관계가 사이클 없는 방향 그래프가 되어, 어떤 매칭이든 위상 순서대로 먹으면 먹는 시점에 먹는 쪽이 살아 있다. 그래서 매칭 크기가 곧 실현 가능한 포식 수가 된다.

```mermaid
flowchart LR
    subgraph L["왼쪽: 먹는 쪽 2N개"]
        L0["상어 0"]
        L0b["상어 0 복제"]
        L1["상어 1"]
        L1b["상어 1 복제"]
    end
    subgraph R["오른쪽: 먹히는 쪽 N개"]
        R0["상어 0"]
        R1["상어 1"]
    end
    L0 --> R1
    L0b --> R1
```

위 그림은 상어 0이 상어 1을 먹을 수 있을 때 두 복제 노드가 모두 오른쪽 상어 1에 간선을 갖는 모습이다. 오른쪽 노드는 한 번만 매칭되므로 상어 1은 한 번만 먹힌다.

## 입출력 예제

입력 첫 줄은 상어 수 N(1 ≤ N ≤ 50)이고 이어서 N줄에 각 상어의 크기, 속도, 지능이 주어진다. 출력은 살아남는 상어 수의 최솟값이다. BOJ 예제 두 개를 소개한다.

| 입력 | 출력 | 의미 |
|---|---|---|
| `3` / `1 2 1` / `4 3 5` / `3 1 2` | 1 | 둘째 상어가 첫째와 셋째를 모두 먹는다 |
| `4` / `4 3 8` ×4 | 1 | 능력치가 같아도 인덱스 규칙으로 사슬을 만든다: 0이 1, 2를 먹고 1이 3을 먹는다 |

두 번째 예제가 인덱스 규칙의 필요성을 보여 준다. 규칙 없이 서로 먹는 간선을 모두 두면 매칭이 4마리 모두를 먹힌 것으로 세어 답이 0이 될 수 있다.

## 접근 방식

그래프는 왼쪽 2N개, 오른쪽 N개로 만든다. 왼쪽은 상어 N마리를 각각 두 번 복제한 "먹는 쪽"이고, 오른쪽은 원본 N마리인 "먹히는 쪽"이다. 상어 i가 상어 j를 먹을 수 있으면 (i, j)와 (i+N, j) 두 간선을 모두 연결한다. 먹을 수 있는 조건은 세 능력치가 모두 j 이상인 것이며, 세 능력치가 완전히 같을 때만 i < j인 경우로 제한한다.

매칭은 DFS로 증가 경로를 찾는 Kuhn 알고리즘으로 구한다. 더 빠른 Hopcroft-Karp도 쓸 수 있지만 N ≤ 50에서는 차이가 없다. 매칭된 간선 하나는 먹힌 상어 한 마리이므로, 전체 N에서 최대 매칭 크기를 빼면 생존 상어 수의 최솟값이 된다.

## C++ 코드와 설명

아래는 C++ 코드 예시이다. 각 라인마다 주석을 달아, 코드가 어떤 식으로 동작하는지 명시하였다. N의 최댓값(50)에서 이분 매칭으로 충분히 해결 가능한 구조이다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

// 상어 정보 저장용 구조체
struct Shark {
    long long size;
    long long speed;
    long long intel;
};

// 전역 변수
int N;
vector<Shark> sharks;
// adj[i]: i번 왼쪽 노드가 연결될 수 있는 오른쪽 노드 목록
// 왼쪽 노드: 총 2N개 (각 상어 * 2), 오른쪽 노드: N개
vector<vector<int>> adj;
vector<int> matchR;   // 오른쪽 노드에 매칭된 왼쪽 노드 (없으면 -1)
vector<bool> visited; // 매칭 탐색 시 방문 여부

// 이분 매칭 시도 함수
bool tryMatch(int i) {
    for (int r : adj[i]) {
        // 이미 방문한 노드는 패스
        if (visited[r]) continue;
        visited[r] = true;
        // 매칭이 안 되어 있거나, 매칭된 다른 왼쪽 노드를 다른 곳으로 보낼 수 있다면
        if (matchR[r] == -1 || tryMatch(matchR[r])) {
            matchR[r] = i;
            return true;
        }
    }
    return false;
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> N;
    sharks.resize(N);

    // N마리 상어 정보 입력
    for(int i = 0; i < N; i++){
        cin >> sharks[i].size >> sharks[i].speed >> sharks[i].intel;
    }

    // 인접 리스트 초기화: 왼쪽 노드 2N개
    adj.assign(2*N, {});

    // i번 상어가 j번 상어를 먹을 수 있는지 판단 후, 간선 연결
    for(int i = 0; i < N; i++){
        for(int j = 0; j < N; j++){
            if(i == j) continue; // 자기 자신은 제외
            // i가 j를 먹을 수 있는지?
            bool canEat = false;

            // 능력치가 j 이상인지 체크
            if (sharks[i].size >= sharks[j].size &&
                sharks[i].speed >= sharks[j].speed &&
                sharks[i].intel >= sharks[j].intel) {
                // 능력이 모두 동일한 경우라면 i < j인지 확인
                if (sharks[i].size == sharks[j].size &&
                    sharks[i].speed == sharks[j].speed &&
                    sharks[i].intel == sharks[j].intel) {
                    if (i < j) {
                        canEat = true;
                    }
                } else {
                    // 적어도 하나가 strictly 크면 바로 canEat = true
                    canEat = true;
                }
            }

            // canEat이면, i와 i+N에서 j로 이어지는 간선을 각각 연결
            if(canEat) {
                adj[i].push_back(j);
                adj[i + N].push_back(j);
            }
        }
    }

    // 오른쪽 노드 매칭 상태를 -1로 초기화
    matchR.assign(N, -1);

    // 최대 매칭 계산
    int matchCount = 0;
    for(int i = 0; i < 2*N; i++){
        visited.assign(N, false);
        if (tryMatch(i)) {
            matchCount++;
        }
    }

    // matchCount가 먹힌 상어 수이므로, N - matchCount가 남은 상어의 최솟값
    cout << N - matchCount << "\n";
    return 0;
}
```

C++ 코드는 입력을 읽어 `sharks`에 저장하고, 모든 (i, j) 쌍에서 포식 가능 여부를 판단해 `adj[i]`와 `adj[i+N]`에 j를 넣는다. 이후 왼쪽 노드 2N개에 대해 `tryMatch`를 한 번씩 호출하며, 이미 점유된 오른쪽 노드는 점유한 왼쪽 노드를 다른 곳으로 옮길 수 있을 때만 빼앗는다. `visited`는 호출마다 초기화해야 한다. 성공한 호출 수가 먹힌 상어 수다.

## Python 코드와 설명

아래는 동일한 로직을 Python으로 옮긴 예시이다. Python에서도 N이 50이하이므로, DFS 기반의 이분 매칭 알고리즘으로 충분히 해결 가능하다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
sys.setrecursionlimit(10**7)
input = sys.stdin.readline

class Shark:
    def __init__(self, size, speed, intel):
        self.size = size
        self.speed = speed
        self.intel = intel

def try_match(i):
    for r in adj[i]:
        if visited[r]:
            continue
        visited[r] = True
        if matchR[r] == -1 or try_match(matchR[r]):
            matchR[r] = i
            return True
    return False

N = int(input().strip())
sharks = []
for _ in range(N):
    s, sp, it = map(int, input().split())
    sharks.append(Shark(s, sp, it))

# 이분 그래프 구성: 왼쪽 2N개, 오른쪽 N개
adj = [[] for _ in range(2*N)]

for i in range(N):
    for j in range(N):
        if i == j:
            continue
        canEat = False
        if (sharks[i].size >= sharks[j].size and
            sharks[i].speed >= sharks[j].speed and
            sharks[i].intel >= sharks[j].intel):
            # 능력치 동일 시, 인덱스 i < j인지 검사
            if (sharks[i].size == sharks[j].size and
                sharks[i].speed == sharks[j].speed and
                sharks[i].intel == sharks[j].intel):
                if i < j:
                    canEat = True
            else:
                canEat = True

        if canEat:
            adj[i].append(j)
            adj[i+N].append(j)

matchR = [-1] * N
match_count = 0

for i in range(2*N):
    visited = [False]*N
    if try_match(i):
        match_count += 1

print(N - match_count)
```

Python 코드는 같은 구조이며 `try_match`가 `tryMatch`에 해당한다. 재귀 깊이가 최대 오른쪽 노드 수 N까지 가므로 재귀 한도를 올려 두었다. N ≤ 50이라 제한 시간 안에 충분하다.

## 복잡도 분석

| 항목 | 값 | 근거 |
|---|---|---|
| 그래프 구성 | O(N^2) | 모든 (i, j) 쌍을 한 번씩 비교 |
| 최대 매칭 | O(V·E) = O(N^3) | 왼쪽 2N번 DFS, 간선은 최대 2N^2개 |
| 공간 | O(N^2) | 인접 리스트의 간선 수 |

N=50이면 DFS 100번에 간선 최대 5,000개이므로 약 50만 번 연산으로 끝난다.

## 언제 노드 복제를 쓰고 언제 유량으로 가는가

각 노드의 용량이 작은 상수(여기서는 2)이고 간선 용량이 모두 1이면 노드 복제 후 일반 이분 매칭이 가장 간단하다. 노드마다 용량이 크거나 서로 다르면 복제 노드 수가 폭증하므로, 소스에서 왼쪽 노드로 용량 k 간선을 두는 최대 유량(Dinic 등)이 맞다. 이 문제는 용량이 2로 고정되어 복제가 가장 짧은 구현이다. 이분 매칭의 정의와 Hopcroft-Karp는 [Matching (graph theory)](https://en.wikipedia.org/wiki/Matching_%28graph_theory%29)와 [Hopcroft–Karp algorithm](https://en.wikipedia.org/wiki/Hopcroft%E2%80%93Karp_algorithm)에서 확인할 수 있다.

## 학습 성과 목표

이 글을 읽고 나면 다음을 할 수 있어야 한다. 첫째, "한 노드가 k번까지 선택된다"는 제약을 노드 k개 복제로 바꿔 쓸 수 있다. 둘째, 동일 능력치 상어 쌍의 인덱스 규칙이 순환 포식을 막는 이유를 설명할 수 있다. 셋째, 최대 매칭 크기와 생존 수의 관계(N − 매칭)를 유도할 수 있다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **N=1** | 먹을 상대가 없다 | 간선이 없어 매칭 0, 답은 1 |
| **전원 동일 능력치** | 인덱스 규칙 때문에 i<j만 간선 | 인덱스 작은 상어가 큰 상어를 먹는 사슬이 되어, N=3이면 상어 0이 1과 2를 먹어 답은 1 |
| **값 범위** | 능력치 최대 2·10^9는 int 최댓값 2,147,483,647 이하 | 비교만 하므로 int도 가능하나 long long이면 안전하다 |
| **답의 범위** | 답은 1 이상 N 이하 | 오버플로우 걱정은 필요 없다 |

## 결론

용량 제약은 노드 복제로 일반 매칭에 흡수된다는 점이 이 문제의 핵심이며, 용량이 k인 노드는 k개로 복제하는 같은 방법이 다른 매칭 문제에도 통한다.

## 참고 문헌 및 출처

- [BOJ 1671 상어의 저녁식사](https://www.acmicpc.net/problem/1671)
- [Matching (graph theory)](https://en.wikipedia.org/wiki/Matching_%28graph_theory%29)
- [Hopcroft–Karp algorithm](https://en.wikipedia.org/wiki/Hopcroft%E2%80%93Karp_algorithm)
