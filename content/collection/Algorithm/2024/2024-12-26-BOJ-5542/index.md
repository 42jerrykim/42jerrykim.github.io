---
title: "[Algorithm] C++ 백준 5542번 : JOI 국가의 행사"
description: "여러 도시와 도로가 연결된 JOI 국가에서 축제 도시와의 최단 거리를 활용해 최적의 경로를 찾는 문제입니다. 멀티 소스 다익스트라, MST, LCA 등 다양한 알고리즘 기법을 적용하고 경로의 특성을 극대화하여 Q개의 질의에 효과적으로 답하는 방법을 다룹니다."
categories: 
- Algorithm
- Graph
- ShortestPath
tags:
- Dijkstra
- DSU(Disjoint Set Union)
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Graph-Theory(그래프이론)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Graph(그래프)
- Implementation(구현)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Sorting(정렬)
- Tree(트리)
- Queue(큐)
- Math(수학)
- Memory(메모리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- LCA(Lowest Common Ancestor)
- MST(Minimum Spanning Tree)
- Bottleneck(병목)
- Kruskal
- Sparse-Table
- Multi-Source-Dijkstra
- JOI
image: "wordcloud.png"
date: 2024-12-26
lastmod: 2024-12-26
---

JOI 국에는 여러 개의 도시가 존재하고, 이 도시들을 잇는 양방향 도로가 설정되어 있다는 흥미로운 상황이 등장한다. 축제가 열리는 K개의 도시가 있고, 또 이 축제를 싫어하는 Q명의 사람들이 있다. 문제에서는 이 사람들이 어떤 특정 도시에서 다른 도시로 이동할 때, 이동 경로 상에 위치한 모든 도시가 축제를 여는 도시와 “가장 가까운 거리”의 최솟값을 최대로 만드는 경로를 찾는 것이 목표이다. 여기서 “가장 가까운 거리”는 각 도시에서 가장 가까운 축제 도시까지의 도로 가중치 합 최단거리이며, 이동 경로 자체의 길이는 답에 영향을 주지 않는다. 이 문제는 효과적으로 최단 거리 계산과 그래프의 MST(Minimum Spanning Tree) 변형 개념을 섞어서 해결해야 한다는 점이 관건이다. 문제에서 묻는 핵심은 “해당 경로에서 축제를 여는 도시와 거리가 가장 가깝게 되는 값을 최대한 크게 만들기”이며, 이러한 조건을 만족하는 이동 방법을 찾아서 그 최댓값을 구해 출력하는 형태이다.

문제 : [https://www.acmicpc.net/problem/5542](https://www.acmicpc.net/problem/5542)

---

## 문제 설명

JOI 국의 도시들은 모두 연결되어 있으며, M개의 양방향 도로가 있다. 각 도로에는 양 끝 도시와 그 거리(가중치)가 주어진다. K개의 도시는 현재 축제를 열고 있는데, 축제를 싫어하는 Q명의 사람들은 출발 도시에서 도착 도시로 이동할 때, “경로 위에 등장하는 어떤 도시가 축제 도시와의 거리가 가장 가깝게 되는 값”을 최대화하고 싶어 한다. 더 구체적으로 말하면, 경로에 포함된 임의의 도시 \(x\)에 대하여, \(x\)와 축제가 열리는 도시 사이의 최단거리 \(\mathrm{dist}(x)\)를 생각했을 때, 그 중 최솟값이 커지도록 이동하고 싶다는 것이다.

이때 도시 간 거리는 주어진 도로의 가중치 합으로 계산되는 최단 경로 거리이다. 예를 들어, 축제 도시가 1번과 6번이라면, 어떤 사람이 3번 도시에서 4번 도시로 이동할 때 고려해야 할 도시는 3, 5, 4 (만일 3→5→4로 이동했다면)이며, 이 각각이 1번 혹은 6번과 떨어진 거리(최단거리) 중에서 최솟값이 최대가 되는 경로를 찾아야 한다. 문제는 이러한 계산을 Q번의 질의마다 수행해야 하므로, 즉각적인 최단 경로 탐색을 Q번 반복하는 것은 비효율적일 수 있다.  
핵심은 “합의 최소화”가 아니라 “경로 위 최솟값의 최대화”라는 반전된 관점이다. 구체적인 해법은 아래 접근 방식에서 풀어 쓴다.

## 문제 정보

| 항목 | 내용 |
|---|---|
| 입력 | 도시 N, 도로 M, 축제 도시 K, 질의 Q |
| 제약 | 2 ≤ N ≤ 100,000, 각 질의 S≠T, M ≤ 200,000, Q ≤ 100,000, 도로 길이 ≤ 1,000 |
| 출력 | 각 질의의 “경로 위 축제 거리 최솟값”의 최댓값 |
| 시간 복잡도 | 다익스트라 \(O((N+M)\log N)\), 정렬 \(O(M\log M)\), 희소 테이블 \(O(N\log N)\), 질의 \(O(Q\log N)\) |
| 공간 복잡도 | \(O(N\log N)\) (희소 테이블 두 개) |

---

## 접근 방식

```mermaid
flowchart LR
    A["축제 도시 전체를</br>시작점으로 다익스트라"] --> B["간선 가중치를</br>min(dist(u), dist(v))로 재부여"]
    B --> C["크루스칼로</br>최대 스패닝 트리 구성"]
    C --> D["희소 테이블로</br>경로 최솟값 질의"]
```

첫 단계는 멀티소스 다익스트라다. 축제 도시를 모두 거리 0으로 우선순위 큐에 넣고 한 번 돌리면, 각 도시에서 가장 가까운 축제 도시까지의 거리 \(\mathrm{dist}\)가 \(O((N+M)\log N)\)에 구해진다. 도시마다 따로 다익스트라를 돌릴 필요가 없다는 점이 핵심이다.

둘째, 간선 \((u,v)\)에 \(\min(\mathrm{dist}(u), \mathrm{dist}(v))\)를 새 가중치로 준다. 어떤 경로의 답은 경로 위 도시들의 \(\mathrm{dist}\) 최솟값인데, 경로의 각 도시는 인접한 간선 중 적어도 하나의 끝점이므로 “경로 위 간선의 새 가중치 최솟값”이 곧 그 경로의 답이 된다. 이렇게 하면 도시 단위의 값이 간선 단위의 값으로 바뀌어 스패닝 트리 이론을 쓸 수 있다.

셋째, 새 가중치로 간선을 내림차순 정렬한 뒤 크루스칼을 돌려 최대 스패닝 트리를 만든다. 이것이 정확한 이유는 cut property로 설명된다. 임계값 \(x\) 이상의 간선만 남긴 그래프에서 s와 t가 연결되는 것과, 최대 스패닝 트리에서 s–t 경로의 최소 간선이 \(x\) 이상인 것은 동치다. 크루스칼은 큰 간선부터 연결 요소를 합치므로, 임계값 \(x\) 이상 간선으로 이미 연결되는 두 정점은 트리 안에서도 \(x\) 이상 간선만으로 이어진다. 따라서 가능한 모든 경로 중 최솟값이 가장 큰 경로의 값이 트리 경로의 최솟값과 같다. 흔한 오해는 “최단 경로를 먼저 구해 그 위에서 최솟값을 보면 된다”는 것인데, 이 문제에서 경로 길이는 답과 무관하므로 돌아가더라도 축제 도시에서 멀리 떨어진 도시만 거치는 편이 낫다.

마지막으로 트리를 루트 1에서 DFS해 깊이·부모·간선 값을 기록하고, 2^k번째 조상과 그 사이 구간의 최소 간선 값을 희소 테이블로 만든다. 질의는 두 정점의 깊이를 맞춘 뒤 함께 올리며 최솟값을 갱신하면 \(O(\log N)\)에 끝난다. 대안으로 답을 이진탐색하고 임계값마다 BFS로 연결성을 확인하는 방법은 질의당 \(O((N+M)\log 10^8)\)이라 Q가 클 때 시간 안에 풀리지 않고, 질의를 정렬해 DSU를 병합하며 처리하는 오프라인 방식은 정당하지만 구현이 더 복잡하다.

---

## C++ 코드와 설명

> 아래 코드는 위 접근 방식대로 구현한 예시이다. 컴파일 에러를 최소화하기 위해 C++17 이상에서 테스트를 권장함이다.

```cpp
#include <bits/stdc++.h>
using namespace std;

// DSU(Disjoint Set Union) 구조체
struct DSU {
    int n;
    vector<int> p, r;
    DSU(int n) : n(n), p(n+1), r(n+1, 0) {
        for(int i=1; i<=n; i++){
            p[i] = i; // 초기 부모는 자기 자신
        }
    }
    int findp(int x){
        // 경로 압축(Path Compression)
        if(p[x] == x) return x;
        return p[x] = findp(p[x]);
    }
    void unite(int a, int b){
        a = findp(a); 
        b = findp(b);
        if(a == b) return;
        // union by rank
        if(r[a] < r[b]) swap(a, b);
        p[b] = a;
        if(r[a] == r[b]) r[a]++;
    }
};

static const int MAXN = 100000;
vector<pair<int,int>> adjMST[MAXN+1]; 
// MST에서 인접 리스트: (다음 정점, 간선 가중치)

int parent[20][MAXN+1];   // parent[k][v] : v의 2^k번째 조상
int minEdge[20][MAXN+1];  // minEdge[k][v] : v -> parent[k][v] 까지의 경로 최소 간선 가중치
int depth[MAXN+1];

// MST에서 DFS로 깊이와 부모, 간선 최소값 테이블 초기화
// 트리가 체인형이면 재귀 깊이가 N(1e5)에 이르므로 스택이 작은 환경에서는 반복문으로 바꾼다
void dfs(int u, int par, int w, int d){
    parent[0][u] = par;
    minEdge[0][u] = (par == -1 ? INT_MAX : w);
    depth[u] = d;
    for(auto &nx : adjMST[u]){
        int v = nx.first;
        int w2 = nx.second;
        if(v == par) continue; // 부모로의 역방향 방지
        dfs(v, u, w2, d+1);
    }
}

// u, v 노드의 경로에서 최소 간선 가중치 구하기
int getMinEdge(int u, int v){
    int ret = INT_MAX;
    // 항상 depth[u] >= depth[v] 되도록 조정
    if(depth[u] < depth[v]) swap(u, v);

    // 1) u를 v의 깊이까지 끌어올림
    int diff = depth[u] - depth[v];
    for(int k=0; diff; k++){
        if(diff & 1){
            ret = min(ret, minEdge[k][u]);
            u = parent[k][u];
        }
        diff >>= 1;
    }

    // 만약 높이를 맞췄더니 둘이 같다면 결과 반환
    if(u == v) return ret;

    // 2) 최상단 조상 직전까지 같이 올리기
    for(int k=19; k>=0; k--){
        if(parent[k][u] != parent[k][v]){
            ret = min(ret, minEdge[k][u]);
            ret = min(ret, minEdge[k][v]);
            u = parent[k][u];
            v = parent[k][v];
        }
    }
    // 마지막으로 한 칸 더 올리기
    ret = min(ret, minEdge[0][u]);
    ret = min(ret, minEdge[0][v]);
    return ret;
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, M, K, Q;
    cin >> N >> M >> K >> Q;

    vector<vector<pair<int,int>>> graph(N+1);
    for(int i=0; i<M; i++){
        int a, b;
        int w;
        cin >> a >> b >> w;
        graph[a].push_back({b, w});
        graph[b].push_back({a, w});
    }

    vector<int> festival(K);
    for(int i=0; i<K; i++){
        cin >> festival[i];
    }

    vector<pair<int,int>> query(Q);
    for(int i=0; i<Q; i++){
        int s, t;
        cin >> s >> t;
        query[i] = {s, t};
    }

    // 1) 멀티소스 다익스트라로 dist[] 계산
    const long long INF = LLONG_MAX / 4;
    vector<long long> dist(N+1, INF);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<pair<long long,int>>> pq;

    // 축제 도시를 모두 큐에 넣음
    for(int c : festival){
        dist[c] = 0;
        pq.push({0, c});
    }

    while(!pq.empty()){
        auto [cd, u] = pq.top();
        pq.pop();
        if(cd > dist[u]) continue;
        for(auto &nx : graph[u]){
            int v = nx.first;
            int w = nx.second;
            if(dist[v] > dist[u] + w){
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }

    // 2) 간선 목록을 만들고, 가중치를 min(dist[u], dist[v])로 설정
    vector<tuple<long long,int,int>> edges;
    edges.reserve(M);
    for(int u=1; u<=N; u++){
        for(auto &nx : graph[u]){
            int v = nx.first;
            if(u < v){
                long long w = min(dist[u], dist[v]);
                edges.push_back({w, u, v});
            }
        }
    }

    // 3) 최대 스패닝 트리 구성 (내림차순 정렬 후 크루스칼)
    sort(edges.begin(), edges.end(), [&](auto &a, auto &b){
        return get<0>(a) > get<0>(b); 
    });

    DSU dsu(N);
    int used = 0;
    for(auto &e : edges){
        long long w; 
        int u, v;
        tie(w, u, v) = e;
        if(dsu.findp(u) != dsu.findp(v)){
            dsu.unite(u, v);
            adjMST[u].push_back({v, (int)w});
            adjMST[v].push_back({u, (int)w});
            used++;
            if(used == N-1) break;
        }
    }

    // 4) LCA 전처리
    dfs(1, -1, INT_MAX, 0);
    for(int k=1; k<20; k++){
        for(int v=1; v<=N; v++){
            int p2 = parent[k-1][v];
            if(p2 == -1){
                parent[k][v] = -1;
                minEdge[k][v] = INT_MAX;
            } else {
                parent[k][v] = parent[k-1][p2];
                minEdge[k][v] = min(minEdge[k-1][v], minEdge[k-1][p2]);
            }
        }
    }

    // 5) 쿼리 처리
    for(int i=0; i<Q; i++){
        auto [s, t] = query[i];
        int ans = getMinEdge(s, t);
        cout << ans << "\n";
    }

    return 0;
}
```

### 코드 설명

코드에서 눈여겨볼 부분은 두 곳이다. 하나는 루트의 부모 간선 값을 `INT_MAX`라는 센티널로 두는 점으로, 조상이 없는 위치(`parent = -1`)에서는 희소 테이블 값도 `INT_MAX`로 유지해 `min`에 영향을 주지 않게 한다. 다른 하나는 `getMinEdge`가 먼저 깊이를 맞추고 두 정점이 같아지면 바로 반환하며, 아니면 `parent[k][u] != parent[k][v]`인 동안 함께 올린 뒤 마지막 한 칸의 간선을 더해 LCA까지의 구간을 빠짐없이 포함한다는 점이다. 희소 테이블의 점화식은 `parent[k][v] = parent[k-1][parent[k-1][v]]`이고 `minEdge[k][v]`는 두 반쪽 구간의 최솟값 `min(minEdge[k-1][v], minEdge[k-1][parent[k-1][v]])`이다. 2^k칸 위로 올라가는 구간을 2^(k-1)칸짜리 두 구간으로 나누어 이어 붙이는 방식이므로, 질의에서 깊이 차이를 이진수로 분해해 필요한 k만 골라 쓰면 구간 최솟값이 \(O(\log N)\)에 모인다. N이 최대 10만이면 2^17 > 10^5이므로 k는 17까지면 충분하지만, 코드는 여유를 두어 20단계로 잡았다. 또한 트리 경로 최솟값은 구간이 겹쳐도 결과가 변하지 않는 성질(idempotent)이 있어 희소 테이블이 안전하게 쓰인다. 거리는 최대 약 \(10^8\)이라 `int`로 충분하지만, 다익스트라의 합산에는 `long long`을 써서 여유를 두었다.

## 참고 자료

- [Minimum spanning tree – Wikipedia](https://en.wikipedia.org/wiki/Minimum_spanning_tree): cut property와 스패닝 트리의 최적성.
- [Kruskal's algorithm – Wikipedia](https://en.wikipedia.org/wiki/Kruskal%27s_algorithm): 크루스칼 알고리즘과 DSU 사용.
- [Widest path problem – Wikipedia](https://en.wikipedia.org/wiki/Widest_path_problem): 최대 스패닝 트리가 bottleneck path를 보존하는 성질.

## 학습 목표

이 글을 읽은 뒤 다음을 할 수 있어야 한다.

- 도시 단위 최솟값을 간선 단위 가중치로 바꾸는 이유를 설명할 수 있다.
- 최대 스패닝 트리 경로가 bottleneck path를 보존하는 이유를 cut property로 설명할 수 있다.
- 멀티소스 다익스트라가 단일 소스 다익스트라 K번과 어떻게 다른지 비교할 수 있다.
- 이진탐색+BFS, 오프라인 DSU 병합, LCA 희소 테이블 방식의 비용을 비교할 수 있다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **최소 입력** | N=2처럼 트리 간선이 하나뿐인 경우 | 질의가 S≠T로 보장되므로 `INT_MAX` 센티널이 출력되지 않는지 확인 |
| **센티널 값** | 루트 위로는 조상이 없음 | `parent=-1`, `minEdge=INT_MAX`로 전파 |
| **자료형** | 거리 ≤ 약 1e8, 합산은 `long long`으로 여유 | 트리 가중치는 `int`로 충분 |
| **재귀 깊이** | 체인형 트리에서 DFS 깊이 1e5 | 스택 제한이 작으면 반복형 DFS 사용 |

실수가 잦은 지점은 센티널과 입력 형식이다. 질의가 S≠T로 보장되므로 `getMinEdge`가 `INT_MAX`를 그대로 반환하는 일은 없지만, 이 보장을 모르고 s=t를 가정해 따로 분기하면 오히려 불필요한 코드가 늘어난다. 또한 도로가 중복되거나 축제 도시가 질의의 출발·도착 도시와 겹쳐도 알고리즘은 그대로 동작한다. 축제 도시의 dist가 0이므로 그 도시를 지나는 간선의 새 가중치도 0이 되어, 크루스칼에서 가장 마지막에 합쳐지고 답이 0으로 수렴하기 때문이다. 이런 성질 덕분에 별도의 예외 처리 없이 모든 입력을 같은 흐름으로 다룰 수 있다.
