---
title: "[Algorithm] C++/Python 백준 4792번 : 레드 블루 스패닝 트리"
description: "백준 4792번 레드 블루 스패닝 트리 문제를 Kruskal 두 번과 Union-Find로 푸는 방법을, 파란 간선 수의 최소·최대 구간 안의 모든 k가 가능한 이유(교환 논증)와 함께 C++/Python 코드로 정리한다."
categories: 
- Algorithm
- GraphTheory
- MinimumSpanningTree
tags:
- MST(Minimum Spanning Tree)
- Graph(그래프)
- Greedy(그리디)
- DSU(Disjoint Set Union)
- Implementation(구현)
- Graph-Theory(그래프이론)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Code-Quality(코드품질)
- Python
- Sorting(정렬)
- Tree(트리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Union-Find(유니온파인드)
- Math(수학)
- Combinatorics(조합론)
image: "wordcloud.png"
date: 2024-12-12
lastmod: 2024-12-12
---

문제 4792번은 주어진 무방향, 무가중치 연결 그래프에서 스패닝 트리를 구성하되, 트리에 포함된 파란색 간선의 수가 정확히 k개가 되는지 판별하는 문제이다. 이 문제는 MST(Minimum Spanning Tree) 변형 문제로서, 간선 색깔(빨간/파란)을 활용한 조건 판정이 핵심이다. 일반적인 MST 문제에서는 간선 가중치를 기준으로 최소 스패닝 트리를 구하지만, 여기서는 간선 색상을 기준으로 "가능한 스패닝 트리들 중 파란 간선의 최소 개수 및 최대 개수를 구한 뒤, 주어진 k가 그 범위 안에 포함되는지를 확인"하는 방식으로 문제를 접근한다. 이러한 방식으로 k가 만족 가능한지 빠르게 판정할 수 있다.

문제 : [https://www.acmicpc.net/problem/4792](https://www.acmicpc.net/problem/4792)

## 문제 설명

정점 n개, 간선 m개의 무방향 연결 그래프가 주어지고 각 간선은 빨강(R) 또는 파랑(B)이다. 스패닝 트리, 즉 모든 정점을 연결하면서 사이클이 없는 n-1개 간선의 집합 중에서 파란 간선이 정확히 k개인 것이 존재하면 1, 아니면 0을 출력한다. 제약은 2 ≤ n ≤ 1000, 0 ≤ k < n이고 입력은 `0 0 0`으로 끝난다. 그래프가 연결이라는 보장이 문제에 명시되어 있지만, 아래 코드는 방어적으로 비연결 입력도 0으로 처리한다.

예를 들어 n=3, m=3이고 간선이 B(1-2), B(2-3), R(3-1)이면 스패닝 트리는 세 개다. {B(1-2), B(2-3)}은 파란 간선 2개, {B(1-2), R(3-1)}과 {B(2-3), R(3-1)}은 각각 1개를 가진다. 가능한 파란 간선 수는 1과 2이므로 k=2이면 답은 1이고 k=0이면 0이다.

## 접근 방식

핵심은 "정확히 k개짜리 트리를 직접 찾지 않고, 파란 간선 수가 가질 수 있는 최솟값 minBlue와 최댓값 maxBlue만 구한 뒤 k가 그 구간에 속하는지 본다"는 것이다. 색을 가중치로 보면 두 값은 Kruskal 알고리즘 두 번으로 얻는다. 파란 간선을 먼저 정렬해 Kruskal을 돌리면 사이클을 만들지 않는 한 파란 간선을 가능한 많이 고르므로 maxBlue가 나오고, 빨간 간선을 먼저 정렬하면 빨간 간선이 최대한 선택되어 파란 간선이 최소화되어 minBlue가 나온다. 사이클 판정은 Union-Find가 맡는다.

이 구간 안의 모든 k가 실제로 달성 가능한 이유는 교환 논증으로 설명된다. 빨강 우선 트리 T1(파란 minBlue개)에서 파랑 우선 트리 T2(파란 maxBlue개)로 가는 과정을 생각하자. T2에 있고 T1에 없는 간선 e를 T1에 더하면 사이클이 하나 생기고, 그 사이클 위의 T1 간선 f를 제거하면 다시 스패닝 트리가 된다. 이 교환 한 번으로 파란 간선 수는 e와 f의 색에 따라 +1, 0, -1 중 하나만 변한다. T1과 T2의 차이가 되는 간선을 하나씩 이렇게 교환하면 T2에 도달하고, 한 번에 최대 1씩만 변하므로 minBlue에서 maxBlue 사이의 정수는 하나도 건너뛰지 않는다. 이 성질은 스패닝 트리가 매트로이드의 기저라는 구조에서 나온다. 반면 간선 가중치 합까지 최소화하면서 파란 간선이 정확히 k개이어야 하는 변형 문제에는 이 논증이 그대로 통하지 않으며, 라그랑주 완화(Aliens trick) 같은 다른 기법이 필요하다.

흔한 오해가 두 가지 있다. 첫째, 파란 우선 정렬이 minBlue를 준다고 착각하기 쉽지만 정반대로 maxBlue를 준다. 코드에서는 이 오해를 피하려고 두 값을 `min`과 `max`로 정리한 뒤 비교한다. 둘째, 연결성 확인을 빼먹는 것이다. 선택한 간선이 n-1개에 못 미치면 스패닝 트리 자체가 없으므로 0을 출력해야 한다.

```mermaid
flowchart TD
    A["간선 입력(색, 정점 두 개)"] --> B["파랑 우선 정렬"]
    A --> C["빨강 우선 정렬"]
    B --> D["Kruskal + Union-Find"]
    C --> E["Kruskal + Union-Find"]
    D --> F["파란 간선 수 val1 (최대)"]
    E --> G["파란 간선 수 val2 (최소)"]
    F --> H{"min ≤ k ≤ max ?"}
    G --> H
    H -->|"예"| I["1 출력"]
    H -->|"아니오"| J["0 출력"]
```

시간 복잡도는 정렬이 지배하는 O(M log M)이고, Union-Find 연산은 사실상 상수이다. n ≤ 1000이라 제한 시간 안에 충분하다.

| 항목 | 복잡도 | 근거 |
|---|---|---|
| 시간 | O(M log M) | 간선 정렬 2회, Kruskal 2회(Union-Find는 거의 상수) |
| 공간 | O(N + M) | 간선 벡터 2개와 Union-Find 배열 |

## C++ 코드와 설명

간선을 파랑 우선(B=0, R=1)과 빨강 우선(R=0, B=1)으로 두 번 정렬해 각각 Kruskal을 수행하고, 얻은 두 파란 간선 수의 작은 값과 큰 값으로 k를 판정한다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

struct UnionFind {
    vector<int> p, rankv;
    UnionFind(int n) : p(n+1), rankv(n+1,0){
        for(int i=1; i<=n; i++) p[i] = i;
    }
    int findp(int x){
        return (p[x]==x) ? x : (p[x]=findp(p[x]));
    }
    bool unite(int a,int b){
        a=findp(a);b=findp(b);
        if(a==b) return false;
        if(rankv[a]<rankv[b]) swap(a,b);
        p[b]=a;
        if(rankv[a]==rankv[b]) rankv[a]++;
        return true;
    }
};

int main(){
    ios::sync_with_stdio(false);
    cin.tie(NULL);
    while(true){
        int n,m,k; 
        cin >> n >> m >> k;
        if(!cin || (n==0 && m==0 && k==0)) break;
        
        // 파란우선: B=0, R=1 / 빨강우선: R=0, B=1
        vector<tuple<int,int,int>> edgesBlueFirst; 
        vector<tuple<int,int,int>> edgesRedFirst;   
        for(int i=0; i<m; i++){
            char c; int f,t;
            cin >> c >> f >> t;
            if(c=='B'){
                edgesBlueFirst.push_back({0,f,t});
                edgesRedFirst.push_back({1,f,t});
            } else {
                edgesBlueFirst.push_back({1,f,t});
                edgesRedFirst.push_back({0,f,t});
            }
        }
        
        sort(edgesBlueFirst.begin(), edgesBlueFirst.end());
        sort(edgesRedFirst.begin(), edgesRedFirst.end());
        
        auto kruskalCountBlue = [&](vector<tuple<int,int,int>> &E, bool blueFirst) {
            UnionFind uf(n);
            int cntEdge=0, blueCount=0;
            for (auto &ed : E){
                int c = get<0>(ed);
                int f = get<1>(ed);
                int t = get<2>(ed);
                if(uf.unite(f,t)){
                    cntEdge++;
                    // blueFirst == true이면 c=0일 때 파란간선
                    // blueFirst == false이면 c=1일 때 파란간선
                    if(blueFirst && c==0) blueCount++;
                    if(!blueFirst && c==1) blueCount++;
                    if(cntEdge==n-1) break;
                }
            }
            if(cntEdge<n-1) return -1; // MST 불가능
            return blueCount;
        };
        
        int val1 = kruskalCountBlue(edgesBlueFirst,true);
        int val2 = kruskalCountBlue(edgesRedFirst,false);
        
        if(val1 == -1 || val2 == -1) {
            cout << 0 << "\n";
        } else {
            int minBlue = min(val1,val2);
            int maxBlue = max(val1,val2);
            cout << ((k>=minBlue && k<=maxBlue) ? 1 : 0) << "\n";
        }
    }
    return 0;
}
```

구현에서 눈여겨볼 점은 색을 0과 1로 인코딩해 `tuple`의 기본 사전식 정렬에 맡긴 것이다. 파랑 우선 벡터에서는 파란 간선이 0이므로 앞쪽에 오고, 빨강 우선 벡터에서는 파란 간선이 1이라 뒤로 밀린다. 그래서 같은 `kruskalCountBlue` 함수라도 `blueFirst` 플래그로 "어느 값이 파란색인가"를 구분해 세어야 하며, 이 플래그를 빠뜨리면 두 번째 실행에서 빨간 간선 수를 세어 버리는 실수가 난다. 또한 선택된 간선이 n-1개에 도달하면 즉시 반복을 끝내므로 나머지 간선은 훑지 않고, 반복이 끝났는데도 n-1개에 못 미치면 그래프가 연결되지 않았다는 뜻이라 -1을 돌려 최종 출력을 0으로 만든다. 마지막으로 두 결과의 대소 관계는 입력에 따라 같을 수도 있으므로(예: 모든 간선이 같은 색) 반드시 `min`과 `max`로 정리한 뒤 비교한다.

## Python 코드와 설명

접근은 C++과 동일하며 Union-Find를 직접 구현한다. 단계 구성도 C++ 코드와 같으므로 주석으로 차이가 나는 부분만 표시했다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
input=sys.stdin.readline

def findp(p, x):
    if p[x]!=x:
        p[x]=findp(p,p[x])
    return p[x]

def unite(p, rankv, a, b):
    a=findp(p,a)
    b=findp(p,b)
    if a==b:
        return False
    if rankv[a]<rankv[b]:
        p[a]=b
    else:
        p[b]=a
        if rankv[a]==rankv[b]:
            rankv[a]+=1
    return True

def kruskalCountBlue(edges, n, blueFirst):
    p=[i for i in range(n+1)]
    rankv=[0]*(n+1)
    cntEdge=0
    blueCount=0
    for c,f,t in edges:
        if unite(p, rankv, f, t):
            cntEdge+=1
            # blueFirst==True -> c=0일 때 파란간선
            # blueFirst==False -> c=1일 때 파란간선
            if blueFirst and c==0:
                blueCount+=1
            if (not blueFirst) and c==1:
                blueCount+=1
            if cntEdge==n-1:
                break
    if cntEdge<n-1:
        return -1
    return blueCount

while True:
    n,m,k= map(int,input().split())
    if n==0 and m==0 and k==0:
        break
    edgesBlueFirst=[]
    edgesRedFirst=[]
    for _e in range(m):
        line=input().split()
        c=line[0]
        f=int(line[1])
        t=int(line[2])
        if c=='B':
            edgesBlueFirst.append((0,f,t)) # 파란우선: B=0
            edgesRedFirst.append((1,f,t))  # 빨강우선: B=1
        else:
            edgesBlueFirst.append((1,f,t)) # 파란우선: R=1
            edgesRedFirst.append((0,f,t))  # 빨강우선: R=0
    
    edgesBlueFirst.sort(key=lambda x:(x[0],x[1],x[2]))
    edgesRedFirst.sort(key=lambda x:(x[0],x[1],x[2]))
    
    val1=kruskalCountBlue(edgesBlueFirst,n,True)
    val2=kruskalCountBlue(edgesRedFirst,n,False)
    
    if val1==-1 or val2==-1:
        print(0)
    else:
        minBlue=min(val1,val2)
        maxBlue=max(val1,val2)
        print(1 if minBlue<=k<=maxBlue else 0)
```

## 결론

이 문제의 풀이는 "정확히 k개"라는 존재 문제를 "가능한 개수의 구간" 문제로 바꾸는 데 있다. 가중치와 색 개수 조건이 함께 걸리는 변형은 구간 판정만으로 풀리지 않으므로 라그랑주 완화 같은 기법을 따로 살펴야 한다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **최소 입력** | n=2, m=1 | 간선 하나가 곧 트리이므로 그 색에 따라 k=0 또는 k=1만 1 |
| **경계 k** | k=0 또는 k=n-1 | 파란 간선 수의 극값과 정확히 비교(≤, ≥ 포함) |
| **비연결 그래프** | 선택된 간선이 n-1개 미만 | -1을 반환해 0 출력 |
| **정렬 방향 혼동** | 파란 우선이 min이라는 착각 | 두 값을 구한 뒤 `min`/`max`로 정리 |

## 이 글을 읽은 후 달성할 목표

이 글을 읽고 나면 파란 간선 수의 최솟값과 최댓값을 정렬 기준만 바꾼 Kruskal 두 번으로 구하는 이유를 설명할 수 있어야 한다. 또한 구간 안의 모든 k가 가능하다는 사실을 간선 교환 논증으로 증명하고, 비연결 입력과 경계 k를 올바르게 처리하는 코드를 직접 구현할 수 있어야 한다.

## 참고 문헌 및 출처

- [백준 4792번 문제](https://www.acmicpc.net/problem/4792)
- [Kruskal's algorithm - Wikipedia](https://en.wikipedia.org/wiki/Kruskal%27s_algorithm)
- [Matroid - Wikipedia](https://en.wikipedia.org/wiki/Matroid)
