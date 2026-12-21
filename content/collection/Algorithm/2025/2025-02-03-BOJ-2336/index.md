---
title: "[Algorithm] C++/Python 백준 2336번 : 굉장한 학생"
description: "백준 2336번 굉장한 학생을 r1 정렬과 Fenwick Tree 접두 최솟값으로 O(N log N)에 푸는 방법을 정당성 증명, 입력 예제 추적, 복잡도 분석, 대안 비교, C++·Python 구현과 함께 정리한다."
categories: 
- Algorithm
- Platinum II
- Data Structures
- Binary Indexed Tree
tags:
- BIT(Binary Indexed Tree)
- Time-Complexity(시간복잡도)
- Competitive-Programming(경쟁프로그래밍)
- Implementation(구현)
- Algorithm(알고리즘)
- BOJ(백준)
- Problem-Solving(문제해결)
- C++
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Python
- Sorting(정렬)
- Tree(트리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Fenwick-Tree(펜윅트리)
- Dominance(지배관계)
- Prefix-Minimum(접두최솟값)
- Offline-Query(오프라인쿼리)
- Segment-Tree(세그먼트트리)
- Divide-and-Conquer(분할정복)
- Sorting-Based-Reduction(정렬기반차원축소)
- Proof(증명)
- Platinum
- Dominance-Counting
- 3D-Dominance
- Pareto-Front
- Coordinate-Compression
- Data-Structure-Selection(자료구조선택)
image: "index.png"
date: 2025-02-03
lastmod: 2025-02-03
---

본 글에서는 백준 문제 [2336번: 굉장한 학생](https://www.acmicpc.net/problem/2336)에 대해 상세하게 설명하고 풀이 과정을 소개하고자 한다. 세 번의 시험에서 학생들의 순위가 주어졌을 때, 모든 시험에서 다른 학생보다 우월한 학생이 존재하지 않는 학생을 '굉장한 학생'이라 정의하는 본 문제는, 단순한 구현 문제로 보일 수 있으나 N이 최대 500,000까지 가능하므로 효율적인 자료 구조와 알고리즘을 필요로 한다. 특히, 첫 번째 시험 순위 기준으로 정렬한 뒤 Fenwick Tree(또는 Binary Indexed Tree)를 활용하여 두 번째와 세 번째 시험의 성적을 효과적으로 관리하는 방식이 핵심이다. 본 글에서는 C++과 Python 두 가지 언어로 정확성 중심의 구현 코드를 제시하고, 각 코드의 세부 동작 원리를 상세하게 분석할 것이다.

## 문제 설명

문제 정보: 시간 제한 2초, 메모리 제한 192MB, 1 ≤ N ≤ 500,000이며 링크는 [백준 2336번](https://www.acmicpc.net/problem/2336)이다.

N명의 학생이 참여하여 세 번의 시험을 치른다. 모든 학생은 세 번의 시험에 응시하며, 각 시험에서는 동일한 등수를 가진 학생이 단 한 명도 없도록 순위가 매겨진다. 여기서 학생 A가 학생 B보다 세 번의 시험 모두에서 더 좋은 성적을 거두었다면, A는 B보다 '대단하다'고 정의된다. 반대로, 자신보다 '대단한' 학생이 존재하지 않는 학생을 '굉장한 학생'이라고 부른다. 문제의 목표는 주어진 세 시험의 순위 정보를 바탕으로 '굉장한 학생'의 총 수를 계산하는 것이다.  
문제의 입력은 첫 줄에 학생 수 N이 주어지며, 이후 세 개의 줄에 걸쳐 각 시험의 등수 순서대로 학생 번호가 주어진다. 예를 들어, 첫 번째 시험에서는 1등부터 N등까지 학생 번호가 주어지고, 마찬가지로 두 번째와 세 번째 시험에 대한 정보가 순서대로 주어진다.  
학생의 번호는 1부터 N까지 매겨지며, 각 시험의 결과는 서로 다른 순위를 보장한다. 문제를 해결하기 위해서는 세 시험의 결과를 어떻게 효율적으로 비교할 수 있을지, 그리고 특정 학생보다 더 좋은 성적을 가진 학생이 존재하는지 여부를 빠르게 판단할 수 있는 자료 구조를 설계하는 것이 중요하다.  
이 문제는 N이 최대 500,000까지 가능하기 때문에 단순한 중첩 반복문(Brute Force) 방식으로는 시간 초과가 발생할 수 있다. 따라서, 첫 번째 시험을 기준으로 학생들을 순회하며, 이미 처리된 학생들 중 두 번째 시험과 세 번째 시험의 정보를 Fenwick Tree를 이용하여 관리하고, 현재 학생보다 좋은 순위(작은 값)를 가진 학생들의 최소 세 번째 시험 성적을 빠르게 조회하는 방법을 사용한다. 이를 통해 각 학생에 대해 O(log N)의 시간 내에 비교를 수행할 수 있으며, 전체 알고리즘은 O(N log N)의 시간 복잡도를 갖게 된다.

## 접근 방식

세 시험 중 첫 번째 시험 결과로 학생들을 먼저 정렬한다. 정렬 뒤에는 앞에서 처리된 학생이 모두 r1에서 현재 학생보다 앞서므로, 세 축 비교 중 한 축이 이미 해결된 상태에서 나머지 두 축만 판정하면 된다.

남은 두 축은 Fenwick Tree가 맡는다. 두 번째 시험 순위를 인덱스로, 세 번째 시험 순위를 값으로 삼아 지금까지 처리된 학생들의 r3 최솟값을 구간별로 관리하면, 현재 학생보다 r2가 좋은 학생들 중 r3가 가장 좋은 값을 한 번의 접두 질의로 얻을 수 있다.

그 최솟값이 현재 학생의 r3보다 작으면 이미 모든 시험에서 앞선 학생이 존재하는 것이므로 탈락이고, 그렇지 않으면 '굉장한 학생'으로 카운트한다. 어느 쪽이든 현재 학생의 r3를 트리에 반영한다.

## 풀이 흐름

```mermaid
flowchart LR
    A["세 시험 순위 입력"] --> B["r1 오름차순 정렬"]
    B --> C["학생 x 순회"]
    C --> D["query(r2-1): 처리된 학생의 r3 최솟값"]
    D --> E{"최솟값 > r3 ?"}
    E -->|"예"| F["굉장한 학생 +1"]
    E -->|"아니오"| G["지배당함"]
    F --> H["update(r2, r3)"]
    G --> H
    H --> C
```

## C++ 코드와 설명

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>
#include <vector>
#include <algorithm>
#include <climits>
using namespace std;

// 학생 정보를 저장하는 구조체
struct Student {
    int id;   // 학생 번호
    int r1, r2, r3;  // 각각 첫 번째, 두 번째, 세 번째 시험 순위
};

// Fenwick Tree (Binary Indexed Tree)를 구현하여 구간 내 최소값을 관리한다.
struct Fenw {
    int n;
    vector<int> tree;
    
    // 생성자: n 크기의 트리를 초기값(INT_MAX)으로 초기화
    Fenw(int n) : n(n), tree(n + 1, INT_MAX) {}
    
    // update 함수: index i부터 n까지 최소값을 갱신
    void update(int i, int val) {
        for (; i <= n; i += i & -i)
            tree[i] = min(tree[i], val);
    }
    
    // query 함수: 1부터 i까지의 구간에서 최소값을 반환
    int query(int i) {
        int res = INT_MAX;
        for (; i > 0; i -= i & -i)
            res = min(res, tree[i]);
        return res;
    }
};

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    
    int N;
    cin >> N;
    
    // 학생 번호는 1부터 N까지, 각 학생의 시험 결과를 저장할 배열
    vector<Student> students(N + 1);
    
    // 첫 번째 시험 순위 입력 처리
    for (int i = 1; i <= N; i++){
        int id;
        cin >> id;
        students[id].id = id;
        students[id].r1 = i; // i번째 입력은 i등
    }
    
    // 두 번째 시험 순위 입력 처리
    for (int i = 1; i <= N; i++){
        int id;
        cin >> id;
        students[id].r2 = i;
    }
    
    // 세 번째 시험 순위 입력 처리
    for (int i = 1; i <= N; i++){
        int id;
        cin >> id;
        students[id].r3 = i;
    }
    
    // 첫 번째 시험 순위를 기준으로 학생들을 정렬
    vector<Student> arr;
    arr.reserve(N);
    for (int id = 1; id <= N; id++){
        arr.push_back(students[id]);
    }
    sort(arr.begin(), arr.end(), [](const Student &a, const Student &b){
        return a.r1 < b.r1;
    });
    
    // Fenwick Tree 초기화: 두 번째 시험의 순위 범위를 인덱스로 사용
    Fenw fenw(N);
    
    int cntGreat = 0;  // 굉장한 학생 수를 카운트하는 변수
    
    // 첫 번째 시험 순위가 좋은 순서대로 학생들을 처리
    for (auto &st : arr) {
        // 현재 학생의 두 번째 시험 순위보다 더 좋은 학생들(인덱스 1부터 r2-1)의 최소 세 번째 시험 순위를 조회
        int bestThird = fenw.query(st.r2 - 1);
        
        // 만약 조회된 최소 세 번째 시험 순위가 현재 학생의 r3보다 큰 경우,
        // 현재까지 처리된 학생들 중 어떤 학생도 모든 시험에서 현재 학생을 능가하지 않았음을 의미한다.
        if (bestThird > st.r3) {
            cntGreat++;  // 굉장한 학생으로 카운트
        }
        // 현재 학생의 세 번째 시험 순위를 Fenwick Tree에 업데이트
        fenw.update(st.r2, st.r3);
    }
    
    cout << cntGreat << "\n";
    return 0;
}
```

### C++ 코드 동작 설명

입력 단계에서는 각 시험의 i번째 줄 값이 곧 i등이므로 `students[id].rK = i`로 학생 번호를 인덱스로 하는 순위표를 만든다. 이후 r1 오름차순으로 정렬하는 이유는 정렬 뒤에 앞에서 처리된 학생이 모두 첫 번째 시험에서 현재 학생보다 앞서 있다는 사실을 보장하기 위해서다. 이 순서 덕분에 세 번째 축 비교 하나가 이미 해결되고, 남은 문제는 r2·r3 두 축의 판정으로 줄어든다.

순회 중 `fenw.query(st.r2 - 1)`은 r2가 현재 학생보다 작은 학생들이 가진 r3의 최솟값을 돌려준다. 그 값이 현재 학생의 r3보다 크면 r1·r2·r3 세 축에서 모두 앞선 학생이 없다는 뜻이므로 카운트한다. 판정 결과와 무관하게 `fenw.update(st.r2, st.r3)`는 항상 실행해야 하는데, 지배당한 학생도 이후 학생을 지배할 수 있는 후보이기 때문이다. 다만 지배당한 학생을 지배하는 학생이 이미 트리에 들어 있으므로 결과가 달라지지는 않는다.

## Python 코드와 설명

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

# 빠른 입력을 위한 sys.stdin.readline 사용
input = sys.stdin.readline
INT_MAX = 10**9

# Fenwick Tree (Binary Indexed Tree) 클래스 구현
class Fenw:
    def __init__(self, n):
        self.n = n
        self.tree = [INT_MAX] * (n + 1)
    
    # update 함수: index i부터 n까지 최소값을 갱신
    def update(self, i, val):
        while i <= self.n:
            self.tree[i] = min(self.tree[i], val)
            i += i & -i
    
    # query 함수: 1부터 i까지의 구간에서 최소값을 반환
    def query(self, i):
        res = INT_MAX
        while i > 0:
            res = min(res, self.tree[i])
            i -= i & -i
        return res

def main():
    N = int(input())
    
    # 학생의 시험 결과를 저장할 리스트. index 0은 사용하지 않음.
    students = [[0, 0, 0] for _ in range(N + 1)]
    
    # 첫 번째 시험 순위 입력 처리
    order = list(map(int, input().split()))
    for i, id in enumerate(order, start=1):
        students[id][0] = i  # 첫 번째 시험 순위
    
    # 두 번째 시험 순위 입력 처리
    order = list(map(int, input().split()))
    for i, id in enumerate(order, start=1):
        students[id][1] = i  # 두 번째 시험 순위
    
    # 세 번째 시험 순위 입력 처리
    order = list(map(int, input().split()))
    for i, id in enumerate(order, start=1):
        students[id][2] = i  # 세 번째 시험 순위
    
    # 첫 번째 시험 순위를 기준으로 학생 번호를 정렬
    arr = []
    for id in range(1, N + 1):
        # 각 원소는 (r1, r2, r3, id)의 튜플이다.
        arr.append((students[id][0], students[id][1], students[id][2], id))
    arr.sort(key=lambda x: x[0])
    
    fenw = Fenw(N)  # Fenwick Tree 초기화 (두 번째 시험 순위 범위 사용)
    cntGreat = 0  # 굉장한 학생 수 카운트
    
    # 첫 번째 시험 순위 순으로 학생들을 처리
    for r1, r2, r3, id in arr:
        # 현재 학생보다 두 번째 시험에서 좋은 학생들의 최소 세 번째 시험 순위를 조회
        bestThird = fenw.query(r2 - 1)
        
        # 조회 결과가 현재 학생의 r3보다 크면, 굉장한 학생임
        if bestThird > r3:
            cntGreat += 1
        # Fenwick Tree에 현재 학생의 r3를 업데이트
        fenw.update(r2, r3)
    
    sys.stdout.write(str(cntGreat) + "\n")

if __name__ == "__main__":
    main()
```

### Python 코드 동작 설명

알고리즘 흐름은 C++ 구현과 같고 차이는 입력과 정렬 방식에 있다. `sys.stdin.readline`으로 한 줄씩 읽어 `enumerate(order, start=1)`로 순위를 부여하며, 학생은 `(r1, r2, r3, id)` 튜플로 묶어 `arr.sort(key=lambda x: x[0])`로 정렬한다. 파이썬에서는 N=500,000일 때 클래스 메서드 호출 비용이 크므로 제한 시간이 빠듯하면 `Fenw`의 메서드를 지역 함수로 풀어 쓰는 최적화가 필요하다. 이 글의 코드는 정확성을 위주로 한 구현이며 파이썬 실행 시간은 직접 측정하지 않았다.

## 정당성

핵심 주장은 "r1 순서로 처리하면 트리에 들어 있는 학생은 모두 r1에서 현재 학생보다 앞선다"이다. 각 시험의 등수가 모두 다르므로 r1이 같은 학생은 없고, 정렬 후 앞쪽 학생은 r1이 엄밀히 작다. 따라서 현재 학생 x를 모든 시험에서 이기는 학생 y가 존재할 필요충분조건은 y가 먼저 처리되었고 r2(y) < r2(x) 이며 r3(y) < r3(x)라는 것이다. 트리의 `query(r2(x)-1)`은 r2(y) < r2(x)인 처리된 학생 y들의 r3 최솟값이므로, 이 최솟값이 r3(x)보다 작다면 조건을 만족하는 y가 하나 이상 존재한다. 반대로 최솟값이 r3(x)보다 크면(등수가 겹치지 않아 같을 수는 없다) 그런 y가 없다. 한 축을 정렬로 제거하면 3차원 지배 판정이 2차원 접두 최솟값 질의로 환원되는 것이다.

## 입력 예제 추적

N=4이고 세 시험의 입력이 `1 2 3 4`, `2 1 4 3`, `3 2 1 4`라고 하자. 학생별 순위는 학생 1이 (r1,r2,r3)=(1,2,3), 학생 2가 (2,1,2), 학생 3이 (3,4,1), 학생 4가 (4,3,4)다. r1 순으로 처리하는 과정은 다음과 같다.

| 처리 순서 | 학생 | (r2, r3) | query(r2-1) | 판정 | update 후 갱신된 칸 |
|---|---|---|---|---|---|
| 1 | 1 | (2, 3) | INF | 굉장함(1) | tree[2]=3, tree[4]=3 |
| 2 | 2 | (1, 2) | INF | 굉장함(2) | tree[1]=2, tree[2]=2, tree[4]=2 |
| 3 | 3 | (4, 1) | tree[3], tree[2] 중 최솟값 2 | 2 > 1이므로 굉장함(3) | tree[4]=1 |
| 4 | 4 | (3, 4) | tree[2]=2 | 2 > 4가 아니므로 탈락 | tree[3]=4, tree[4]는 그대로 1 |

학생 4는 학생 2에게 세 시험 모두 뒤처지므로(2<4, 1<3, 2<4) 탈락이 맞고, 정답은 3이다.

## 복잡도 분석

정렬이 O(N log N)이고, 학생마다 query와 update가 각각 O(log N)이므로 전체 시간 복잡도는 O(N log N)이다. N=500,000이면 log2 N이 약 19이므로 질의·갱신 합계가 약 2천만 회 안팎의 기본 연산이다. 공간은 학생 배열과 트리를 합쳐 O(N)이다. 접두 최솟값은 값이 갱신될 때 작아지기만 하므로 Fenwick Tree로 처리할 수 있고, 이 단조성이 깨지는 문제(값을 키우거나 구간 최솟값이 필요한 경우)에는 Segment Tree가 필요하다.

## 대안과 선택 기준

같은 문제는 Segment Tree로도 풀 수 있지만 이 문제의 질의가 항상 접두 구간이고 갱신이 최솟값 감소뿐이어서 구현이 짧고 상수가 작은 Fenwick Tree가 적합하다. 분할 정복(CDQ) 방식은 r1 정렬 후 r2로 병합하며 r3를 비교하는 구조로 O(N log^2 N)이 되어 이 문제에서는 이점이 없지만, 갱신이 섞인 일반적인 3차원 부분순서 문제에 확장하기 쉽다.

## 이 글을 읽은 후 달성할 목표

- 정렬로 한 축을 소거해 3차원 지배 판정을 2차원 접두 질의로 환원하는 과정을 설명할 수 있다.
- 갱신이 값의 감소뿐이고 질의가 접두 구간일 때 Fenwick Tree가 Segment Tree보다 적합한 이유를 설명할 수 있다.
- 입력 예제를 손으로 추적해 query·update 값을 검증할 수 있다.

## 결론

이 환원은 질의가 접두 구간이고 갱신이 최솟값 감소뿐일 때 성립하며, 이 조건이 깨지면 Segment Tree나 CDQ 분할 정복이 필요하다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **N=1** | 학생이 한 명이면 비교 대상이 없으므로 답은 1이다 | `query(0)`이 반복 없이 INT_MAX를 반환해 자연히 처리된다 |
| **세 시험 순서가 동일** | 학생 1이 모두를 이기므로 답은 1이다 | 첫 학생만 카운트되는지 확인한다 |
| **세 시험 순서가 서로 완전 역순에 가까움** | 서로 지배하지 않아 답이 N에 근접한다 | 답은 최대 N=500,000이므로 `int`로 충분하다 |
| **비교 부호** | `bestThird > r3`에서 등호는 발생하지 않는다 | 등수가 모두 다르므로 `>`와 `>=`가 같은 결과를 낸다 |
| **query 인덱스** | `r2 - 1`이 0이면 질의 구간이 비어 있다 | 반복문이 `i > 0` 조건으로 즉시 종료되어 INF를 반환한다 |

## 흔한 오해

"지배당한 학생은 트리에 넣을 필요가 없다"는 오해가 흔하다. 코드가 항상 update를 하는 이유는 구현을 단순하게 하기 위함이며, 넣어도 결과가 달라지지 않는다. 지배당한 학생 y를 지배하는 학생 z가 이미 트리에 있고, z는 y가 지배할 수 있는 모든 학생을 마찬가지로 지배하기 때문이다. 반대로 "r1이 같으면 비교가 어렵다"는 걱정은 등수가 모두 다르므로 필요 없다.

## 참고 자료

- [백준 2336번: 굉장한 학생](https://www.acmicpc.net/problem/2336)
- [Fenwick tree - Wikipedia](https://en.wikipedia.org/wiki/Fenwick_tree): Fenwick, "A new data structure for cumulative frequency tables" (1994)에서 유래한 자료구조 개요
