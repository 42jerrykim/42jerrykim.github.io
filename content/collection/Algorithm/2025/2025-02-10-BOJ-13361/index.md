---
title: "[Algorithm] C++ 백준 13361번 : 최고인 대장장이 토르비욘"
description: "백준 13361번 최고인 대장장이 토르비욘 풀이입니다. 철판을 두 폭을 잇는 간선으로 보고, 연결 컴포넌트가 트리인지 사이클을 갖는지에 따라 폭의 합을 최소화하는 근거를 증명하고 Union-Find C++ 코드로 구현합니다."
categories: 
- Algorithm
- Graph Theory
- Union-Find
tags:
- DSU(Disjoint Set Union)
- Graph-Theory(그래프이론)
- Greedy(그리디)
- Coordinate-Compression(좌표압축)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Sorting(정렬)
- Graph(그래프)
- Tree(트리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Math(수학)
- Array(배열)
- Graph-Representation
image: "wordcloud.png"
date: 2025-02-10
lastmod: 2025-02-10
---

백준 13361번 "최고인 대장장이 토르비욘"은 철판마다 어느 변을 너비로 쓸지 고르는 문제다. 겉보기에는 방향 선택을 탐색해야 할 것 같지만, 너비 값을 정점으로 두고 철판을 간선으로 두면 연결 컴포넌트마다 답이 바로 정해진다. 이 글은 그 모델링이 왜 성립하는지 증명하고 Union-Find로 구현한다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/13361](https://www.acmicpc.net/problem/13361)

**문제 요약**: 직사각형 철판 n개를 모두 사용해 한 줄로 용접하여 검을 만든다. 철판의 두 변 중 하나가 너비, 나머지 하나가 길이가 되며, 너비는 이어 붙일수록 반드시 줄어들어야 한다. 가능한 가장 긴 검의 길이를 구한다. 조건을 만족하는 배치가 존재하는 입력만 주어진다.

**제한 조건**:
- 시간 제한: 7초
- 메모리 제한: 512MB
- 입력 크기: $1 \le n \le 250{,}000$, $1 \le s \le t \le 10^9$

## 입출력 예제

**입력 1**:

```text
3
50000 160000
50000 100000
50000 100000
```

**출력 1**:

```text
200000
```

너비로 쓸 수 있는 값은 50000, 100000, 160000의 세 가지이고 철판도 3장이므로 세 값이 한 번씩 너비가 된다. 두 변의 합 전체는 510000이고 너비의 합 310000을 빼면 길이의 합 200000이 남는다.

## 접근 방식

너비가 점점 줄어들어야 한다는 조건은 결국 모든 철판의 너비가 서로 달라야 한다는 뜻이다. 너비만 서로 다르면 큰 것부터 정렬해 이어 붙이면 되기 때문이다. 철판 하나는 두 변 중 하나를 너비로 내놓고 나머지를 길이로 내놓으므로, 검의 길이는 다음과 같다.

$$\text{검의 길이} = \sum_{i=1}^{n} (s_i + t_i) - \sum_{i=1}^{n} w_i$$

여기서 $w_i$는 i번째 철판이 너비로 고른 값이다. 첫 번째 합은 입력만으로 정해지므로, 서로 다른 $w_i$를 고르면서 그 합을 가장 작게 만들면 된다.

### 그래프 모델링

서로 다른 변의 값을 정점으로 두고 철판 (s, t)를 두 정점 s, t를 잇는 간선으로 둔다. 그러면 너비를 고르는 일은 각 간선이 자기 양 끝점 중 하나를 차지하는 일이 되고, 한 정점은 최대 한 간선만 차지할 수 있다. 서로 다른 컴포넌트는 정점을 공유하지 않으므로 컴포넌트마다 따로 풀 수 있다.

예제 1은 정점 3개와 간선 3개로 이루어진 컴포넌트 하나다.

```mermaid
flowchart LR
    A(("50000")) ---|"철판 1"| C(("160000"))
    A ---|"철판 2"| B(("100000"))
    A ---|"철판 3"| B
```

### 왜 트리와 사이클 두 경우뿐인가

정점이 V개, 간선이 E개인 컴포넌트를 생각한다. 연결되어 있으므로 $E \ge V - 1$이다. 또 모든 간선이 서로 다른 정점을 차지하는 방법이 존재한다고 보장되므로 $E \le V$다. 따라서 가능한 경우는 둘뿐이다.

| 컴포넌트 | 조건 | 차지되는 정점 | 너비 합의 최솟값 |
|---|---|---|---|
| 트리 | $E = V - 1$ | 하나만 남는다 | 정점 값의 합 − 최댓값 |
| 사이클 1개 | $E = V$ | 전부 | 정점 값의 합 |

트리에서는 어떤 정점이든 남길 수 있다. 남기고 싶은 정점을 루트로 삼고 각 간선이 자식 쪽 끝점을 차지하면 되기 때문이다. 그러므로 가장 큰 값을 남기는 것이 최선이다. 간선 수와 정점 수가 같으면 선택의 여지 없이 모든 정점이 쓰인다. 이때의 사이클에는 s = t인 철판(자기 루프)과 같은 (s, t)를 가진 철판 두 장(중복 간선)도 포함된다.

흔히 하는 오해는 철판마다 작은 값 s를 너비로 고르면 최선이라는 것이다. 예제 1에서 그렇게 하면 세 장 모두 너비가 50000이 되어 조건을 어긴다. 한 철판의 선택이 같은 컴포넌트의 다른 철판을 제약하므로, 철판 단위가 아니라 컴포넌트 단위로 판단해야 한다.

### 구현 흐름

```mermaid
flowchart TD
    A["철판 입력"] --> B["값 좌표 압축"]
    B --> C["간선마다 Union-Find 병합"]
    C --> D{"이미 같은 컴포넌트인가"}
    D -->|"예"| E["사이클 표시"]
    D -->|"아니오"| F["합과 최댓값 갱신"]
    E --> G["컴포넌트별 너비 합 차감"]
    F --> G
    G --> H["검의 길이 출력"]
```

값이 최대 $10^9$이므로 정렬과 중복 제거로 좌표를 압축해 배열 인덱스로 쓴다. Union-Find의 루트에는 컴포넌트의 정점 값 합, 최댓값, 사이클 여부를 함께 저장한다. 이미 연결된 두 정점을 잇는 간선이 나오면 그 컴포넌트는 사이클을 가진다.

## C++ 코드

코드에서 `ans`는 모든 s + t의 합으로 시작해 컴포넌트별 너비 합을 빼 나간다. `mergeUF`가 `false`를 돌려주는 경우가 곧 사이클을 닫는 간선이다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;
#define int long long

typedef long long ll;
typedef pair<ll, ll> pll;

int n;
vector<pll> plates;
vector<ll> comp;
ll ans;

// 컴포넌트 루트가 최댓값, 합, 사이클 여부를 갖는다
int par[505050];
ll mx[505050];
ll sumVal[505050];
int cycle[505050];

void initUnionFind(int size) {
    for (int i = 0; i < size; i++) {
        par[i] = i;
        mx[i] = comp[i];
        sumVal[i] = comp[i];
        cycle[i] = 0;
    }
}

int findUF(int v) {
    while (par[v] != v) {
        par[v] = par[par[v]];
        v = par[v];
    }
    return v;
}

bool mergeUF(int u, int v) {
    u = findUF(u), v = findUF(v);
    if (u == v) return false;
    par[u] = v;
    mx[v] = max(mx[u], mx[v]);
    sumVal[v] += sumVal[u];
    cycle[v] = cycle[u] || cycle[v];
    return true;
}

int idx(ll x) {
    return lower_bound(comp.begin(), comp.end(), x) - comp.begin();
}

signed main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n;
    plates.resize(n);
    comp.reserve(n * 2);
    for (int i = 0; i < n; i++){
        cin >> plates[i].first >> plates[i].second;
        comp.push_back(plates[i].first);
        comp.push_back(plates[i].second);
    }
    sort(comp.begin(), comp.end());
    comp.erase(unique(comp.begin(), comp.end()), comp.end());

    initUnionFind(comp.size());

    for (int i = 0; i < n; i++){
        int u = idx(plates[i].first);
        int v = idx(plates[i].second);
        // 사이클을 닫는 간선
        if (!mergeUF(u, v)) {
            cycle[findUF(u)] = 1;
        }
    }

    ans = 0;
    for (int i = 0; i < n; i++){
        ans += plates[i].first + plates[i].second;
    }

    // 트리는 최댓값 정점 하나가 남는다
    for (int i = 0; i < (int)comp.size(); i++){
        if (findUF(i) != i) continue;
        if (cycle[i]) {
            ans -= sumVal[i];
        } else {
            ans -= (sumVal[i] - mx[i]);
        }
    }

    cout << ans << "\n";
    return 0;
}
```

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(n \log n)$ | 최대 2n개 값의 정렬과 이분 탐색, Union-Find 연산 |
| **공간 복잡도** | $O(n)$ | 압축 좌표와 정점별 배열 |

이 코드의 Union-Find는 경로 절반 압축(path halving)만 쓰고 랭크나 크기 기준 병합은 하지 않는다. 경로 절반 압축만으로도 연산당 분할 상환 $O(\log n)$이 보장되므로 전체 상한은 정렬과 같다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **n = 1** | 정점 2개짜리 트리 또는 자기 루프 | 트리면 큰 값이 길이가 되고, s = t면 길이도 s다 |
| **s = t** | 자기 루프 | 병합이 실패하므로 사이클로 처리된다 |
| **오버플로우** | 두 변의 합 전체가 최대 $5 \times 10^{14}$ | `long long` 사용 |
| **긴 부모 체인** | 랭크 없는 병합은 길이가 수십만인 체인을 만들 수 있다 | 재귀 대신 반복문 `findUF`로 스택 오버플로를 피한다 |

## 이 모델을 쓸 때와 쓰지 않을 때

"원소마다 두 후보 중 하나를 고르고, 같은 후보를 두 번 쓸 수 없다"는 구조라면 후보를 정점, 원소를 간선으로 두는 방법을 먼저 검토한다. 컴포넌트의 정점 수와 간선 수만으로 가능 여부와 남는 정점 수가 결정되기 때문이다. 반대로 후보가 세 개 이상이면 원소가 간선 하나로 표현되지 않으므로 이 판정은 성립하지 않고, 이분 매칭 같은 다른 방법이 필요하다. 배치가 존재한다는 보장이 없는 변형이라면 $E > V$인 컴포넌트를 찾아 불가능 처리를 추가해야 한다.

Union-Find 대신 DFS로 컴포넌트를 순회하며 정점 수와 간선 수를 세어도 결과는 같다. 인접 리스트를 만들 필요가 없다는 점에서 이 문제에는 Union-Find가 더 간단하다.

## 평가 기준

이 글을 읽은 뒤에는 다음을 할 수 있어야 한다.

1. 너비 선택 문제를 정점과 간선의 문제로 바꾸어 설명한다.
2. 유효한 컴포넌트가 트리와 사이클 1개짜리뿐인 이유를 $V - 1 \le E \le V$로 증명한다.
3. 트리에서 최댓값 정점을 남길 수 있는 이유를 루트 선택으로 설명한다.
4. 후보 수가 늘거나 존재 보장이 없는 변형에서 무엇이 달라지는지 구분한다.

## 참고 문헌 및 출처

- [백준 13361번: 최고인 대장장이 토르비욘](https://www.acmicpc.net/problem/13361)
- [cp-algorithms: Disjoint Set Union](https://cp-algorithms.com/data_structures/disjoint_set_union.html)
