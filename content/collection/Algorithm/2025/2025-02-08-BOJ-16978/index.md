---
title: "[Algorithm] C++/Python 백준 16978번: 수열과 쿼리 22"
description: "백준 16978번 수열과 쿼리 22를 영속 세그먼트 트리의 경로 복사로 O(N + M log N)에 푸는 C++·Python 풀이입니다. 버전별 루트 관리, 노드 수 계산, 오프라인 펜윅 트리 대안과 선택 기준을 정리합니다."
categories: 
- Algorithm
- Platinum IV
- DataStructure
- SegmentTree
tags:
- Tree(트리)
- Segment-Tree(세그먼트트리)
- Persistent-Structure
- Offline-Query
- BIT(Binary Indexed Tree)
- Range-Query
- Prefix-Sum
- Recursion(재귀)
- Data-Structures(자료구조)
- Array(배열)
- Pointer(포인터)
- Immutability(불변성)
- Memory(메모리)
- Space-Complexity(공간복잡도)
- Time-Complexity(시간복잡도)
- Complexity-Analysis(복잡도분석)
- Optimization(최적화)
- Implementation(구현)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- Coding-Test(코딩테스트)
- Edge-Cases(엣지케이스)
- Pitfalls(함정)
- C++
- Python
image: "wordcloud.png"
date: 2025-02-08
lastmod: 2025-02-08
---

백준 16978번 "수열과 쿼리 22"는 값 갱신과 구간 합을 처리하되, 합을 물을 때 "몇 번째 갱신까지 반영한 수열인지"를 함께 지정하는 문제다. 일반 세그먼트 트리는 갱신하는 순간 이전 상태를 덮어쓰므로, 이 글은 바뀐 경로의 노드만 복사해 모든 버전을 남기는 영속 세그먼트 트리(Persistent Segment Tree)로 푼다. 질의를 미리 모두 읽을 수 있다는 점을 이용하면 영속 트리 없이도 풀 수 있으므로, 두 방법 중 무엇을 고를지도 함께 다룬다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/16978](https://www.acmicpc.net/problem/16978)

**문제 요약**: 길이 N인 수열에 두 가지 질의가 M개 주어진다. `1 i v`는 i번째 원소를 v로 바꾸고, `2 k i j`는 k번째 1번 질의까지만 적용된 수열에서 i번째부터 j번째까지의 합을 출력한다. k=0은 초기 수열이며, k는 그 시점까지 나온 1번 질의 수를 넘지 않는다.

**제한 조건**: 시간 제한 1초, 메모리 제한 512MB, 1 ≤ N, M ≤ 100,000, 1 ≤ A_i, v ≤ 1,000,000이다.

## 입출력 예제

**입력**:

```text
5
1 2 3 4 5
7
1 2 5
2 0 1 3
2 1 1 3
1 4 2
2 0 2 5
2 1 2 5
2 2 2 5
```

**출력**:

```text
6
9
14
17
15
```

첫 번째 갱신 뒤 수열은 [1, 5, 3, 4, 5](버전 1), 두 번째 갱신 뒤에는 [1, 5, 3, 2, 5](버전 2)가 된다. 그래서 같은 1–3번 구간이라도 버전 0에서는 6, 버전 1에서는 9이고, 두 번째 갱신 이후에 물어도 `2 0 2 5`는 여전히 초기 수열의 합 14를 답해야 한다.

## 접근 방식

### 갱신 한 번은 경로 하나만 바꾼다

세그먼트 트리에서 원소 하나를 바꾸면 합이 달라지는 노드는 루트에서 해당 리프까지의 경로뿐이고, 나머지 서브트리의 합은 그대로다. 따라서 새 버전은 그 경로의 노드만 새로 만들고, 경로를 벗어난 자식은 이전 버전의 노드를 그대로 가리키면 된다. 이렇게 하면 갱신마다 새 루트가 하나 생기고, `roots[k]`에서 내려가면 k번째 갱신 직후의 수열이 온전한 세그먼트 트리처럼 보인다. 한 번 만든 노드는 다시 수정하지 않는다는 불변식이 과거 버전의 정확성을 보장한다.

아래 그림은 N=5에서 2번 원소를 5로 바꿨을 때의 모습이다. 새로 만든 노드는 4개이고, `[4,5]`, `[3]`, `[1]`은 두 버전이 함께 쓴다.

```mermaid
flowchart TD
    R0["버전 0 루트 [1,5] = 15"] --> A0["[1,3] = 6"]
    R0 --> B["[4,5] = 9"]
    A0 --> C0["[1,2] = 3"]
    A0 --> D["[3] = 3"]
    C0 --> E["[1] = 1"]
    C0 --> F0["[2] = 2"]
    R1["버전 1 루트 [1,5] = 18"] --> A1["[1,3] = 9"]
    R1 --> B
    A1 --> C1["[1,2] = 6"]
    A1 --> D
    C1 --> E
    C1 --> F1["[2] = 5"]
```

`2 k i j` 질의는 `roots[k]`를 시작점으로 삼는 평범한 구간 합 질의다. 갱신은 항상 가장 최근 버전인 `roots.back()`을 바탕으로 만들어야 하며, 질의에 등장한 k를 바탕으로 삼으면 안 된다.

### 노드 수 계산

초기 트리는 노드가 2N−1개이고, 갱신 한 번은 트리 깊이만큼인 최대 18개(N=100,000)를 추가한다. 갱신이 100,000번이면 전체는 약 200만 개를 넘지 않는다. C++ 코드의 `MAX_NODES = 4,500,000`은 여유 있게 잡은 값이며, 노드 하나가 16바이트라 약 72MB로 메모리 제한 안에 든다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| 시간 | O(N + M log N) | 초기 구성 O(N), 갱신·질의당 O(log N) |
| 공간 | O(N + U log N) | U는 1번 질의의 수 |

## C++ 코드

`build`는 버전 0을 만들고, `update`는 이전 버전의 노드 번호를 받아 복사된 경로의 새 루트를 돌려준다. `query`는 일반 세그먼트 트리와 같고 시작 노드만 버전에 따라 달라진다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

// 충분한 노드 개수를 할당하였다.
const int MAX_NODES = 4500000;

// 노드 구조체: 구간 합(sum)과 왼쪽, 오른쪽 자식 인덱스를 저장한다.
struct Node {
    int l, r;
    long long sum;
};

Node tree[MAX_NODES];
int tot = 0;

// build: 구간 [s, e]에서 초기 수열 arr를 기반으로 세그먼트 트리를 구축한다.
int build(int s, int e, const vector<int>& arr) {
    int cur = tot++; 
    if(s == e){
        tree[cur].sum = arr[s-1]; // 배열은 0부터 시작하므로 s-1 사용
        tree[cur].l = -1; 
        tree[cur].r = -1;
        return cur;
    }
    int mid = (s + e) / 2;
    tree[cur].l = build(s, mid, arr);
    tree[cur].r = build(mid+1, e, arr);
    // 두 자식 노드의 합을 구한다.
    tree[cur].sum = tree[tree[cur].l].sum + tree[tree[cur].r].sum;
    return cur;
}

// update: 이전 버전 prev를 참조하여, 구간 [s, e]에서 pos를 val로 갱신한 새로운 버전을 만든다.
int update(int prev, int s, int e, int pos, int val) {
    int cur = tot++; 
    if(s == e){
        // 리프 노드에서 값을 갱신
        tree[cur].sum = val;
        tree[cur].l = -1;
        tree[cur].r = -1;
        return cur;
    }
    int mid = (s + e) / 2;
    if(pos <= mid) {
        // 왼쪽 서브트리를 업데이트
        tree[cur].l = update(tree[prev].l, s, mid, pos, val);
        // 오른쪽 서브트리는 이전 버전 그대로 참조
        tree[cur].r = tree[prev].r;
    } else {
        // 왼쪽 서브트리는 이전 버전 그대로 참조
        tree[cur].l = tree[prev].l;
        // 오른쪽 서브트리를 업데이트
        tree[cur].r = update(tree[prev].r, mid+1, e, pos, val);
    }
    // 자식들의 합을 통해 현재 노드 합 계산
    tree[cur].sum = tree[tree[cur].l].sum + tree[tree[cur].r].sum;
    return cur;
}

// query: 버전 cur에서, 구간 [lq, rq]의 합을 구한다.
long long query(int cur, int s, int e, int lq, int rq) {
    if(rq < s || e < lq) return 0; 
    if(lq <= s && e <= rq) return tree[cur].sum;
    int mid = (s + e) / 2;
    return query(tree[cur].l, s, mid, lq, rq) + query(tree[cur].r, mid+1, e, lq, rq);
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<int> arr(N);
    for(int i=0; i<N; i++){
        cin >> arr[i];
    }

    // 0번 버전(초기 버전) 트리 생성
    int root0 = build(1, N, arr);
    vector<int> roots;
    roots.push_back(root0);
    int updateCount = 0;

    int M;
    cin >> M;
    for(int i=0; i<M; i++){
        int type;
        cin >> type;
        if(type == 1){
            // 업데이트 쿼리
            int idx, val;
            cin >> idx >> val;
            // 가장 최근 버전을 기반으로 새로운 버전을 만든다.
            int newRoot = update(roots[updateCount], 1, N, idx, val);
            roots.push_back(newRoot);
            updateCount++;
        } else {
            // 합 쿼리
            int k, l, r;
            cin >> k >> l >> r;
            long long ans = query(roots[k], 1, N, l, r);
            cout << ans << "\n";
        }
    }
    return 0;
}
```

노드는 포인터 대신 전역 배열의 번호로 가리키며, `tot`가 다음에 쓸 빈 칸이다. `update`는 호출되자마자 새 칸 `cur`를 잡고, 내려가는 쪽 자식은 재귀 결과로, 반대쪽 자식은 `tree[prev]`의 번호를 그대로 채운다. 번호 하나를 복사하는 것만으로 서브트리 전체가 공유되는 셈이다. 합은 재귀가 돌아온 뒤 두 자식에서 다시 계산하므로, 새 경로의 노드만 값이 달라지고 이전 버전의 노드는 읽기만 한다. 메인 함수의 `updateCount`는 항상 `roots.size() - 1`과 같아서, 새 버전은 언제나 직전 버전 위에 쌓인다.

## Python 코드

구조는 C++와 같고 노드를 `(왼쪽, 오른쪽, 합)` 튜플로 저장한다. 튜플은 만든 뒤에 바꿀 수 없어서 "기존 노드는 수정하지 않는다"는 불변식이 자연스럽게 지켜진다. 재귀 깊이는 트리 높이인 18 정도라 재귀 한도를 늘릴 필요가 없다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
input = sys.stdin.readline

tree = []  # (왼쪽 자식, 오른쪽 자식, 구간 합)


def new_node(left, right, total):
    tree.append((left, right, total))
    return len(tree) - 1


def build(s, e, arr):
    if s == e:
        return new_node(-1, -1, arr[s - 1])
    mid = (s + e) // 2
    left = build(s, mid, arr)
    right = build(mid + 1, e, arr)
    return new_node(left, right, tree[left][2] + tree[right][2])


def update(prev, s, e, pos, val):
    if s == e:
        return new_node(-1, -1, val)
    left, right, _ = tree[prev]
    mid = (s + e) // 2
    if pos <= mid:
        left = update(left, s, mid, pos, val)
    else:
        right = update(right, mid + 1, e, pos, val)
    return new_node(left, right, tree[left][2] + tree[right][2])


def query(cur, s, e, lq, rq):
    if rq < s or e < lq:
        return 0
    left, right, total = tree[cur]
    if lq <= s and e <= rq:
        return total
    mid = (s + e) // 2
    return query(left, s, mid, lq, rq) + query(right, mid + 1, e, lq, rq)


def main():
    n = int(input())
    arr = list(map(int, input().split()))
    roots = [build(1, n, arr)]
    for _ in range(int(input())):
        q = list(map(int, input().split()))
        if q[0] == 1:
            roots.append(update(roots[-1], 1, n, q[1], q[2]))
        else:
            _, k, i, j = q
            print(query(roots[k], 1, n, i, j))


if __name__ == "__main__":
    main()
```

## 대안: 오프라인 처리와 선택 기준

이 문제는 입력을 끝까지 읽은 뒤 답해도 되므로, 2번 질의를 k 기준으로 정렬하는 방법도 있다. 갱신을 순서대로 펜윅 트리(BIT)에 적용하다가 k번 적용한 시점에 해당 k의 질의들에 답하고, 출력은 원래 질의 순서로 되돌린다. 시간은 같은 O(N + M log N)이고 공간은 O(N + M)이며, 코드와 상수 비용이 더 작다.

| 상황 | 선택 |
|---|---|
| 질의를 미리 모두 읽을 수 있음 | 오프라인 정렬 + 펜윅 트리 |
| 이전 답을 알아야 다음 질의가 정해지는 강제 온라인 | 영속 세그먼트 트리 |
| 과거 버전에서 다시 갱신해 버전이 갈라짐 | 영속 세그먼트 트리 |
| 메모리 제한이 빠듯함 | 오프라인 방식 우선 검토 |

그래도 이 문제는 영속 트리를 연습하기에 좋다. 온라인으로 그대로 풀리고, 버전이 한 줄로만 이어져 루트 배열 하나로 관리가 끝나기 때문이다. 경로 복사는 Driscoll, Sarnak, Sleator, Tarjan의 [Making Data Structures Persistent](https://doi.org/10.1016/0022-0000%2889%2990034-2)(1989)에서 영속화 방법의 하나로 다루는 기법이다. 이 논문은 과거 버전을 읽기만 하는 부분 영속과 과거 버전도 갱신할 수 있는 완전 영속을 구분한다. 여기 구현은 최신 버전만 갱신하지만, `update`에 과거 루트를 넘기면 버전을 분기할 수도 있다.

## 흔한 오해와 실수

"버전을 남기려면 갱신 때마다 트리를 통째로 복사해야 한다"는 생각은 틀렸다. 통째 복사는 갱신당 O(N)이라 최악의 경우 약 200억 개의 노드가 필요하지만, 경로 복사는 갱신당 O(log N)이다. 반대로 노드를 제자리에서 고치면 그 노드를 함께 쓰는 과거 버전의 합까지 바뀐다.

## 코너 케이스

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| N=1 | 루트가 곧 리프 | `s == e` 분기에서 바로 처리됨 |
| k=0 질의 | 초기 수열의 합 | `roots[0]`에 버전 0 루트를 저장 |
| 큰 합 | 최대 10^11로 32비트 정수 범위 초과 | C++에서 `long long` 사용 |
| 갱신 기준 버전 | 질의의 k와 무관 | 항상 `roots`의 마지막 루트에서 갱신 |

## 정리와 학습 목표

핵심은 바뀌는 경로만 복사하고 나머지는 공유하며, 버전마다 루트를 저장하는 것이다. 이 글을 읽은 뒤에는 갱신 한 번에 새로 만드는 노드가 왜 O(log N)개인지 설명하고, N과 갱신 횟수로 필요한 노드 수의 상한을 계산할 수 있어야 한다. 또한 같은 문제를 오프라인 펜윅 트리 풀이와 비교해, 어떤 조건에서 영속 트리가 실제로 필요한지 구분할 수 있어야 한다.
