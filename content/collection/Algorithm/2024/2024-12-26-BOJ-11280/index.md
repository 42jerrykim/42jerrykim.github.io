---
title: "[Algorithm] C++/Python 백준 11280번: 2-SAT - 3"
description: "백준 11280번 2-SAT - 3을 함의 그래프와 SCC로 푼다. 절을 두 간선으로 바꾸는 방법, x와 ¬x가 같은 SCC일 때 모순인 이유, 해가 존재하는 충분 조건 증명, O(N+M) 구현을 C++/Python으로 다룬다."
categories: 
- Algorithm
- Graph
- SCC
tags:
- Graph(그래프)
- Implementation(구현)
- Complexity-Analysis(복잡도분석)
- DFS(Depth-First Search)
- Problem-Solving(문제해결)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- C++
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Code-Quality(코드품질)
- Python
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Testing(테스트)
- Best-Practices
- Debugging(디버깅)
- Clean-Code(클린코드)
- Performance(성능)
- Pitfalls(함정)
- Graph-Theory(그래프이론)
- Recursion(재귀)
- Stack(스택)
- Math(수학)
image: "wordcloud.png"
date: 2024-12-26
lastmod: 2024-12-26
---

2-SAT은 불리언 변수가 여러 개 주어졌을 때 2개의 리터럴을 OR로 묶는 절들의 AND로 이루어진 논리식을 만족하도록 변수들을 배정할 수 있는지 판별하는 문제이다. 본 문제인 2-SAT - 3(백준 11280번)은 N개의 불리언 변수와 여러 개의 절이 주어졌을 때, 논리식을 만족하는 변수 배정이 존재하면 1을, 그렇지 않으면 0을 출력하는 문제이다.

문제 : [https://www.acmicpc.net/problem/11280](https://www.acmicpc.net/problem/11280)

## 문제 설명

2-SAT - 3 문제는 다음과 같은 상황으로 구성되어 있다. 우선, 변수의 개수가 N개 존재하고, 각 변수는 참(True) 혹은 거짓(False) 값을 가질 수 있다. 식은 2-CNF 형태이며, 이는 여러 절(Clause)의 AND 연산으로 구성되어 있다. 하나의 절은 두 개의 리터럴의 OR 연산으로 이루어져 있다. 예를 들어서, 절이 \((x \lor \lnot y)\)라면 이는 “x가 True이거나 y가 False이면 참이다”라는 의미이다. 즉, 어떤 변수는 양수 형태로 나타나고, 어떤 변수는 음수(부정) 형태로 나타날 수 있는데, 입력 형식에서는 양수 i가 \(x_i\), 음수 -i가 \(\lnot x_i\)에 해당한다.

문제의 입력으로는 첫째 줄에 N과 M이 주어진다. 여기서 N은 1부터 10,000 사이의 정수이고, M은 1부터 100,000 사이의 정수이다. 다음 M개의 줄에 걸쳐 절을 이루는 두 정수 i, j가 주어진다. 예를 들어 i와 j가 모두 양수이면 절은 \((x_i \lor x_j)\)가 되고, i 또는 j 중 하나가 음수이면 절에는 \(\lnot x_k\) 형태가 포함된다. 우리가 해야 할 일은 이 M개의 절들을 모두 만족하는 변수 배정이 가능한지 판별하는 것이다.

핵심 아이디어는 그래프 이론의 강한 연결 요소(SCC, Strongly Connected Component)다. 절을 함의 간선으로 바꾼 그래프에서 변수 \(x_i\)와 \(\lnot x_i\)가 같은 SCC에 속하면 식을 만족시킬 수 없고, 모두 다른 SCC에 속하면 해가 존재한다. 구체적인 변환과 증명은 아래 접근 방식 절에서 다룬다.

M이 최대 100,000이므로 O(N+M)의 SCC 알고리즘(Kosaraju 또는 Tarjan)이 필요하다. 변수마다 \(x_i\)와 \(\lnot x_i\)를 별도 정점으로 두므로 정점은 2N개가 된다.

## 문제 정보

| 항목 | 내용 |
|---|---|
| 입력 | 첫째 줄에 N(1 ≤ N ≤ 10,000), M(1 ≤ M ≤ 100,000). 다음 M줄에 절 하나당 정수 i, j (0이 아닌 정수, 절댓값 ≤ N) |
| 출력 | 모든 절을 동시에 참으로 만드는 배정이 있으면 1, 없으면 0 |
| 제한 | 1초, 256MB |
| 알고리즘 | 함의 그래프 + SCC(Tarjan) |
| 시간 복잡도 | O(N+M) — 정점 2N개, 간선 2M개 |
| 공간 복잡도 | O(N+M) |

## 이 글을 읽고 설명할 수 있어야 할 것

- 절 하나가 함의 그래프에서 왜 간선 두 개가 되는지
- x와 ¬x가 같은 SCC에 있으면 왜 해가 없는지, 그리고 반대 방향(다른 SCC면 해가 있다)이 왜 성립하는지
- SCC 크기가 아니라 "x와 ¬x가 같은 SCC인가"만 본다는 점

### 입출력 예제

```text
입력
3 4
-1 2
-2 3
1 3
3 2

출력
1
```

## 접근 방식

절 \((a \lor b)\)는 "a가 거짓이면 b가 참이어야 한다"는 뜻이므로 \((\lnot a \rightarrow b)\)이고, a와 b의 역할을 바꿔 \((\lnot b \rightarrow a)\)도 성립한다. 리터럴 \(x_i\)를 인덱스 \((i-1)\cdot 2\), \(\lnot x_i\)를 \((i-1)\cdot 2+1\)에 대응시키면 두 리터럴은 최하위 비트만 달라서 `x ^ 1` 한 번으로 부정 리터럴을 얻는다. 이렇게 만든 그래프에서 Tarjan으로 SCC를 구하고, 모든 i에 대해 두 리터럴의 SCC 번호가 같은지만 검사한다.

예시로 N=3, \((\lnot x_1 \lor x_2) \land (\lnot x_2 \lor x_3) \land (x_1 \lor x_3) \land (x_3 \lor x_2)\)의 함의 그래프는 다음과 같다. 절마다 간선이 두 개씩 생기므로 간선은 8개다.

```mermaid
flowchart LR
    x1["x1"] --> x2["x2"]
    nx2["¬x2"] --> nx1["¬x1"]
    x2 --> x3["x3"]
    nx3["¬x3"] --> nx2
    nx1 --> x3
    nx3 --> x1
    nx3 --> x2
    nx2 --> x3
```

x3에서 나가는 간선이 없으므로 모든 정점이 크기 1의 SCC이고, 어떤 변수도 x와 ¬x가 같은 SCC에 있지 않아 답은 1이다. 반대로 \((x_1 \lor x_1) \land (\lnot x_1 \lor \lnot x_1)\)은 \(\lnot x_1 \rightarrow x_1\)과 \(x_1 \rightarrow \lnot x_1\)이 모두 생겨 두 리터럴이 한 SCC에 묶이므로 답이 0이다.

### 판정이 성립하는 이유

필요 조건은 간단하다. x에서 ¬x로, ¬x에서 x로 가는 경로가 모두 있으면 x가 참이든 거짓이든 함의를 따라가면 반대 값이 강제되어 모순이다. 충분 조건은 이 그래프의 대칭성에서 나온다. 간선 \(u \rightarrow v\)가 있으면 반드시 \(\lnot v \rightarrow \lnot u\)도 있으므로, 어떤 리터럴 집합이 한 SCC를 이루면 그 부정들도 한 SCC를 이룬다. 따라서 SCC들을 위상 순서로 놓고, 변수마다 x와 ¬x 중 위상 순서에서 더 뒤에 있는 쪽을 참으로 두면 참인 리터럴에서 거짓인 리터럴로 향하는 간선이 생기지 않는다. Tarjan은 SCC 번호를 위상 순서의 역순으로 매기므로, `sccId[x] < sccId[¬x]`이면 x를 참으로 두면 된다. 이 글의 문제는 해의 존재 여부만 묻기 때문에 구성 단계를 쓰지 않으며, 실제 배정을 출력하는 BOJ 11281번(2-SAT - 4)에서 이 구성이 필요하다. 증명과 구현 비교는 [CP-Algorithms의 2-SAT 문서](https://cp-algorithms.com/graph/2SAT.html)가 자세하다. 2-SAT은 선형 시간에 풀리지만 절당 리터럴이 3개인 3-SAT은 NP-완전이라는 점이 "절당 리터럴 2개"라는 제약의 의미다. SCC를 구하는 방법으로는 Kosaraju도 있으나, DFS를 한 번만 도는 Tarjan이 코드가 짧아 이 글에서는 Tarjan을 쓴다.

### Tarjan과 Kosaraju 중 무엇을 쓸까

Kosaraju는 원래 그래프와 간선을 뒤집은 그래프에서 DFS를 두 번 돌려야 하므로 인접 리스트를 두 벌 유지해야 한다. Tarjan은 DFS 한 번과 스택 하나로 끝나서 메모리와 코드 양이 적다. 다만 두 알고리즘이 SCC 번호를 매기는 방향이 반대이므로, 해를 구성하는 문제에서 `sccId[x]`와 `sccId[¬x]`의 대소 비교 방향을 바꿔 쓰지 않도록 주의해야 한다. 이 문제는 같은지 다른지만 보기 때문에 어느 쪽을 써도 결과가 같다.

## C++ 코드와 설명

아래 코드는 <bits/stdc++.h>를 사용하여 필요한 라이브러리를 간단히 포함한 버전이다. 2-SAT 문제 해결에 초점을 맞추어 작성하였으며, 코사라주(Kosaraju) 알고리즘 혹은 타잔(Tarjan) 알고리즘을 이용해 SCC를 구할 수 있다. 여기서는 타잔 알고리즘을 예시로 들었다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

// (i > 0)  -> (i-1)*2
// (i < 0)  -> (|i|-1)*2 + 1
// 예: x1 -> 0, ¬x1 -> 1, x2 -> 2, ¬x2 -> 3 ...
int idx(int i) {
    if(i > 0) return (i - 1) << 1; 
    return ((-i) - 1) << 1 | 1;
}

// x의 부정 리터럴을 반환
int opp(int x) {
    return x ^ 1;
}

// 전역 변수
static const int MAXN = 20000 * 2; // N 최대 10,000 -> 인덱스는 2*N
vector<int> graphVec[MAXN];
int N, M;

int orderArr[MAXN], sccId[MAXN], orderCount, sccCount;
bool inStack[MAXN];
stack<int> st;

// 타잔 알고리즘을 이용해 SCC를 찾는 DFS
int dfs(int here) {
    orderArr[here] = ++orderCount;
    st.push(here);
    inStack[here] = true;

    int parent = orderArr[here];
    for (int nxt : graphVec[here]) {
        if (!orderArr[nxt]) {
            parent = min(parent, dfs(nxt));
        } else if (inStack[nxt]) {
            parent = min(parent, orderArr[nxt]);
        }
    }

    if (parent == orderArr[here]) {
        sccCount++;
        while(true) {
            int t = st.top();
            st.pop();
            inStack[t] = false;
            sccId[t] = sccCount;
            if (t == here) break;
        }
    }

    return parent;
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(NULL);

    cin >> N >> M;
    for(int i=0; i<M; i++){
        int a, b;
        cin >> a >> b;
        int A = idx(a), B = idx(b);
        // (a ∨ b)는 (¬a → b)와 (¬b → a)로 변환
        graphVec[opp(A)].push_back(B);
        graphVec[opp(B)].push_back(A);
    }

    // 모든 정점에 대해 타잔 알고리즘으로 SCC 계산
    for(int i=0; i<2*N; i++){
        if(!orderArr[i]) dfs(i);
    }

    // x_i와 ¬x_i가 같은 SCC에 있다면 모순
    for(int i=0; i<N; i++){
        if(sccId[i<<1] == sccId[i<<1|1]){
            cout << 0 << "\n";
            return 0;
        }
    }
    cout << 1 << "\n";
    return 0;
}
```

### 코드 동작 단계별 설명

1. **idx 함수**: 입력된 정수 i가 양수인지 음수인지 판단하여 변수의 인덱스를 구한다. 음수라면 해당 변수의 부정 리터럴을 나타낸다.  
2. **opp 함수**: 어떤 인덱스 x에 대해, x의 0/1 비트를 뒤집어 x의 부정 리터럴을 찾아낸다.  
3. **그래프 구성**: \((a \lor b)\) 절을 \((\lnot a \rightarrow b)\)와 \((\lnot b \rightarrow a)\) 형태로 그래프에 간선으로 추가한다.  
4. **타잔 알고리즘을 사용한 SCC 계산**: 각 정점을 DFS로 방문하면서, 방문 순서와 스택 내부 존재 여부를 체크한다. 가장 작은 방문 순서를 계속 추적하여, 루트가 발견되면 스택에서 추출하며 SCC를 형성한다.  
5. **결과 판별**: 모든 변수 i에 대해 \(x_i\)와 \(\lnot x_i\)가 같은 SCC에 속하는지 확인하고, 모순이면 0, 그렇지 않으면 1을 출력한다.

## Python 코드와 설명

아래는 Python으로 동일한 로직을 구현한 예시이다. 재귀 깊이가 최대 2N(20,000)이므로 `sys.setrecursionlimit`를 올려 두었지만, 환경에 따라 C 스택이 먼저 소진될 수 있어 코너 케이스 절에서 대안을 정리했다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
sys.setrecursionlimit(10**7)
input = sys.stdin.readline

def idx(i):
    # i>0 -> (i-1)*2, i<0 -> ((-i)-1)*2+1
    return (abs(i)-1)*2 + (1 if i<0 else 0)

def opp(x):
    return x^1

N, M = map(int, input().split())
graph = [[] for _ in range(2*N)]

for _ in range(M):
    a, b = map(int, input().split())
    A, B = idx(a), idx(b)
    graph[opp(A)].append(B)
    graph[opp(B)].append(A)

order = [0]*(2*N)
scc_id = [0]*(2*N)
visited = [False]*(2*N)
stack = []
order_count, scc_count = 0, 0

def dfs(here):
    global order_count, scc_count
    order_count += 1
    order[here] = order_count
    stack.append(here)
    visited[here] = True

    parent = order[here]
    for nxt in graph[here]:
        if order[nxt] == 0:
            parent = min(parent, dfs(nxt))
        elif visited[nxt]:
            parent = min(parent, order[nxt])

    if parent == order[here]:
        scc_count += 1
        while True:
            t = stack.pop()
            visited[t] = False
            scc_id[t] = scc_count
            if t == here:
                break

    return parent

for i in range(2*N):
    if order[i] == 0:
        dfs(i)

for i in range(N):
    if scc_id[i*2] == scc_id[i*2 + 1]:
        print(0)
        sys.exit(0)

print(1)
```

### 코드 동작 단계별 설명

1. **인덱스 변환**: abs 함수와 부호를 이용해 변수 i가 양수인지 음수인지 구분한다.  
2. **그래프 구성**: \((\lnot A \rightarrow B)\)와 \((\lnot B \rightarrow A)\)의 논리를 그대로 Python 리스트에 저장한다.  
3. **DFS를 통한 SCC 탐색**: order 배열에 방문 순서를 저장하며, parent를 갱신해가면서 루트 노드를 찾는다. 루트 노드가 정해지면 스택에서 해당 SCC를 모두 꺼낸다.  
4. **답 확인**: 각 변수 i의 양 리터럴(i*2)와 음 리터럴(i*2+1)이 같은 SCC에 있으면 불가능(0), 그렇지 않으면 가능(1)을 출력한다.


## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| 한 리터럴만 강제하는 절 | N=1, `1 1` 한 줄이면 \(x_1\)이 참이어야 하지만 해가 있다(출력 1). 여기에 `-1 -1`이 더해지면 출력 0 | 절 `(a a)`는 간선 \(\lnot a \rightarrow a\)가 두 번 들어가도 문제 없다. 중복 간선을 제거하지 않아도 된다 |
| 항상 참인 절 | `i -i` 형태는 \(\lnot i \rightarrow \lnot i\), \(i \rightarrow i\) 자기 루프만 만든다 | 자기 루프는 SCC 판정을 바꾸지 않는다. 별도 처리 없이 통과한다 |
| 인덱스 범위 | 정점이 2N개이므로 배열 크기는 2N 이상이어야 한다 | C++의 MAXN은 40,000으로 잡았다. N을 그대로 크기로 쓰면 런타임 에러가 난다 |
| 재귀 깊이 | 최악의 경우 DFS 깊이가 2N = 20,000에 이른다 | C++은 문제 없다. Python은 `setrecursionlimit`만으로는 C 스택이 모자라 비정상 종료할 수 있으므로 `threading.stack_size`를 키운 스레드에서 실행하거나 반복형 SCC로 바꾼다 |
| 음수 인덱스 변환 | `-i`를 그대로 인덱스로 쓰면 음수 접근이 된다 | 반드시 `idx()`로 `(|i|-1)*2 + (i<0)` 변환을 거친다 |

## 결론

2-SAT은 절을 함의 두 개로 바꾸면 SCC 문제가 된다. 구현의 핵심은 리터럴 인덱스를 `x ^ 1`로 뒤집을 수 있게 배치하는 것과, 모든 i에 대해 x와 ¬x의 SCC 번호만 비교하는 것이다. 해의 존재만 묻는 이 문제 다음에는 실제 배정을 출력하는 BOJ 11281번으로 이어서 풀어 볼 수 있다.

## 참고 문헌 및 출처

- [백준 11280번 문제](https://www.acmicpc.net/problem/11280)
- [2-SAT - CP-Algorithms](https://cp-algorithms.com/graph/2SAT.html)
- Aspvall, Plass, Tarjan, "A linear-time algorithm for testing the truth of certain quantified boolean formulas", Information Processing Letters 8(3), 1979
