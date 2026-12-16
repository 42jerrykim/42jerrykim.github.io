---
title: "[Algorithm] C++/Python 백준 10999번 : 구간 합 구하기 2"
description: "세그먼트 트리와 Lazy Propagation(지연 갱신)을 활용해, 크기가 최대 1,000,000에 달하는 배열에 대하여 대규모 구간 덧셈 및 구간 합 쿼리를 O(log N) 시간 내에 빠르고 효율적으로 처리하는 방법을 구현하고 설명합니다."
categories: 
- Algorithm
- Segment Tree
- Range Query
tags:
- Implementation(구현)
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Data-Structures(자료구조)
- Math(수학)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Coding-Test(코딩테스트)
- Code-Quality(코드품질)
- Python
- Tree(트리)
- Segment-Tree(세그먼트트리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Lazy-Propagation
- Range-Query
- Divide-and-Conquer(분할정복)
- Recursion(재귀)
- Prefix-Sum
- Array(배열)
- Pitfalls(함정)
image: "index.png"
date: 2024-12-31
lastmod: 2024-01-01
---

최근에 세그먼트 트리(Segment Tree)와 Lazy Propagation을 이용한 문제를 접하게 되었고, 그 대표적인 예시 중 하나가 바로 백준 10999번 **구간 합 구하기 2**이다. 많은 범위를 빠르게 갱신하고, 특정 구간의 합을 빠르게 구해야 할 때 사용하기 좋은 알고리즘이다. 오늘은 이 문제를 어떻게 해결할 수 있는지 살펴보도록 한다.

문제 : [https://www.acmicpc.net/problem/10999](https://www.acmicpc.net/problem/10999)

---

## 문제 설명

이 문제는 \(N\)개의 수로 이루어진 배열이 주어지고, 총 \(M + K\)번의 연산을 수행하는 과정을 다룬다. 두 종류의 연산이 존재한다. 첫 번째는 특정 구간 \([b, c]\)에 동일한 값을 더하는 연산이고, 두 번째는 특정 구간 \([b, c]\)의 합을 구하는 연산이다. 이 과정에서 수의 크기는 매우 클 수도 있으며(문제에서 -2^63 이상, 2^63-1 이하의 정수라고 명시), \(N\) 또한 최대 1,000,000에 이를 수 있다. 따라서 단순하게 모든 연산을 반복문으로 처리하면 시간 초과가 발생하기 쉽다.

이를 좀 더 구체적으로 살펴보면, 예를 들어 배열이 \([1, 2, 3, 4, 5]\)로 시작한다고 할 때, “3번째부터 4번째 수에 6을 더한다”는 연산을 수행하면 배열은 \([1, 2, 9, 10, 5]\)가 된다. 그리고 “2번째부터 5번째 수의 합을 구한다”는 쿼리에 대해선 \(2 + 9 + 10 + 5 = 26\)이라는 결과를 얻게 된다. 그다음 “1번째부터 3번째 수에 -2를 더한다”면 배열은 \([-1, 0, 7, 10, 5]\)가 되고, 다시 “2번째부터 5번째 수의 합을 구한다”는 쿼리를 처리하면 \(0 + 7 + 10 + 5 = 22\)가 된다.

이렇게 **구간별로 대규모 업데이트**와 **구간 합 쿼리**가 빈번하게 일어나는 상황에서, 단순한 방법(매번 \([b, c]\) 범위를 순회하여 갱신하거나 합을 구하는 방식)으로는 시간 복잡도가 \(O(N)\)에 달하여, 대규모 입력에 대해서는 절대 시간 내에 해결하기 어렵다. 특히 \(N\)의 최댓값이 1,000,000, 그리고 쿼리 횟수 역시 최대 20,000에 달하므로, 이 둘을 곱하면 최악의 경우 \(2 \times 10^4 \times 10^6 = 2 \times 10^{10}\)번 연산이라는, 매우 큰 수를 처리해야 하는 문제가 발생한다.

따라서 구간 합(혹은 구간에 대한 연산)을 빠르게 처리하기 위한 자료 구조인 <strong>Segment Tree(세그먼트 트리)</strong>와, 구간 업데이트를 효율적으로 처리하는 **Lazy Propagation(지연 갱신) 기법**을 함께 사용하여 \(O(\log N)\) 시간 복잡도로 구간 연산을 처리할 수 있어야 한다. 이를 통해 최대 \(M + K\)번의 연산에도 충분히 빠른 시간 안에 답을 구할 수 있게 된다.

세그먼트 트리는 구간의 합을 노드마다 저장하고, Lazy 배열은 "아직 자식에게 반영하지 않은 구간 덧셈"을 보관한다. 핵심은 모든 노드를 매번 갱신하지 않고, 그 노드를 실제로 지나가야 하는 시점에야 자식에게 밀어 내리는(propagate) 것이다.

## 학습 목표

이 글을 읽고 나면 다음을 할 수 있다.

- 구간 덧셈과 구간 합이 섞인 문제에서 단순 순회가 왜 \(2 \times 10^{10}\) 수준으로 커지는지 설명한다.
- Lazy 값이 의미하는 불변식("이 노드의 `segtree` 값에는 아직 `lazy`가 반영되지 않았다")을 말하고, 이를 지키며 `propagate`·`update_range`·`query_range`를 구현한다.
- 같은 문제를 BIT나 sqrt 분할로 풀 수 있을 때와 Lazy 세그먼트 트리가 필요할 때를 구분한다.

## 접근 방식

먼저 길이 \(N\)인 배열을 이진 트리로 반복해서 반으로 나누고, 각 노드에 담당 구간의 합을 저장한다. 재귀 구조의 완전 이진 트리에 가깝게 인덱스를 쓰므로 배열 크기는 \(4N\)이면 충분하다.

구간 덧셈이 문제다. 구간 \([b, c]\) 안의 리프를 일일이 고치면 \(O(N)\)이므로, 구간을 정확히 덮는 소수의 노드에만 "이 구간 전체에 \(v\)를 더한다"는 표시를 남긴다. 이 표시가 `lazy`이며, 노드의 합을 곧바로 `구간 길이 × v`만큼 올리되 자식들에게는 표시만 넘긴다. 자식의 실제 값은 나중에 그 자식을 방문할 때 같은 방식으로 맞춘다.

쿼리도 같은 원리를 따른다. 방문한 노드에 밀린 `lazy`가 있으면 먼저 반영하고, 담당 구간이 쿼리와 겹치지 않으면 0, 완전히 포함되면 노드 값, 부분만 겹치면 두 자식에 나누어 합산한다. 아래 흐름도는 업데이트와 쿼리가 공유하는 이 판단 순서를 보여준다.

```mermaid
flowchart TD
    A["노드 방문"] --> B["lazy가 있으면 반영하고<br/>자식에게 전달"]
    B --> C{"담당 구간과<br/>[l, r]의 관계"}
    C -->|"겹치지 않음"| D["업데이트: 종료<br/>쿼리: 0 반환"]
    C -->|"완전히 포함"| E["업데이트: lazy 기록 후 반영<br/>쿼리: 노드 값 반환"]
    C -->|"부분 겹침"| F["두 자식으로 재귀"]
    F --> G["업데이트: 자식 합으로 노드 값 갱신<br/>쿼리: 두 결과를 더함"]
```

### 불변식으로 보는 정당성

`propagate(node)`가 끝난 시점의 노드는 "자신의 `segtree` 값이 담당 구간의 실제 합과 같고, `lazy`는 0이며, 아직 반영되지 않은 덧셈은 모두 자식의 `lazy`에 있다"는 상태가 된다. 업데이트가 완전 포함 노드에서 멈추더라도 그 위쪽 조상들은 재귀가 돌아오면서 `segtree[node] = 두 자식의 합`으로 다시 계산되므로, 조상의 합 역시 최신으로 유지된다. 쿼리가 어떤 노드의 자식으로 내려가기 전에 반드시 그 노드의 `propagate`를 먼저 부르기 때문에, 자식이 읽는 값에는 부모가 미뤄 둔 덧셈이 이미 얹혀 있다. 이 두 성질이 맞물려서 뒤늦은 전파가 결과를 바꾸지 못한다.

문제의 예제로 확인하면 이렇다. \(N = 5\)이면 루트 \([1, 5]\)는 \([1, 3]\)과 \([4, 5]\)로, \([1, 3]\)은 다시 \([1, 2]\)와 \([3, 3]\)으로 갈라진다. 구간 \([3, 4]\)에 6을 더하면 루트와 \([1, 3]\), \([4, 5]\)는 부분 겹침이라 자식으로 내려가고, 완전히 포함되는 리프 3과 리프 4에서 값이 3 → 9, 4 → 10으로 바뀐다. 돌아오는 길에 조상들의 합이 자식 합으로 다시 계산되어 \([2, 5]\) 합 26이 \(2 + 9 + 10 + 5\)로 맞춰진다. 이 크기에서는 Lazy가 리프에 머물러 효과가 드러나지 않지만, \(N\)이 커져 업데이트 구간이 한 내부 노드를 통째로 덮는 순간부터 그 노드의 합만 갱신하고 자식 전파를 미루는 이득이 생긴다.

### 복잡도

| 항목 | 값 | 이유 |
|---|---|---|
| 빌드 시간 | \(O(N)\) | 노드를 한 번씩 방문 |
| 업데이트·쿼리 시간 | \(O(\log N)\) / 연산 | 한 레벨에서 최대 4개 노드만 부분 겹침으로 내려감 |
| 공간 | \(O(N)\) | `segtree`와 `lazy`가 각 \(4 \times 10^6\)칸, `arr`가 \(10^6\)칸의 `long long`이라 약 72MB |

### BIT·sqrt 분할과의 선택 기준

구간 덧셈과 구간 합만 필요하다면 BIT(Fenwick Tree) 두 개로도 풀 수 있고, 상수와 메모리가 더 작다. 하지만 구간 대입, 구간 최솟값 같은 연산이 섞이면 BIT로는 표현이 어렵고, Lazy 세그먼트 트리는 `lazy`의 합성 규칙만 바꾸면 대응할 수 있다. sqrt 분할은 구현이 단순하지만 연산당 \(O(\sqrt{N})\)이어서 \(N = 10^6\)에서는 이 문제의 시간 제한에 불리하다.

---

## C++ 코드와 설명

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

typedef long long ll;

// 최대 N 크기(문제에서 최대 1,000,000)
static const int MAXN = 1000000;

// 세그먼트 트리 배열과 Lazy 배열
ll segtree[4 * MAXN];
ll lazy[4 * MAXN];

// 입력받을 원본 배열
ll arr[MAXN + 1];

// 세그먼트 트리를 구성하는 함수
// node: 현재 노드 번호
// start, end: arr에서 현재 노드가 담당하는 구간
void build_tree(int node, int start, int end) {
    if (start == end) {
        segtree[node] = arr[start];
        return;
    }
    int mid = (start + end) / 2;
    build_tree(node * 2, start, mid);
    build_tree(node * 2 + 1, mid + 1, end);
    segtree[node] = segtree[node * 2] + segtree[node * 2 + 1];
}

// Lazy 값을 자식에게 전파(propagate)하고, 현재 노드 정보를 갱신한다.
void propagate(int node, int start, int end) {
    if (lazy[node] != 0) {
        segtree[node] += (end - start + 1) * lazy[node];
        // 리프 노드가 아니면 자식 노드 lazy값에 누적
        if (start != end) {
            lazy[node * 2] += lazy[node];
            lazy[node * 2 + 1] += lazy[node];
        }
        lazy[node] = 0;
    }
}

// 구간 [l, r]에 val을 더해주는 함수
void update_range(int node, int start, int end, int l, int r, ll val) {
    // 이전에 남아있는 lazy가 있으면 우선 반영
    propagate(node, start, end);

    // 범위를 벗어난 경우
    if (r < start || end < l) {
        return;
    }
    // 현재 구간이 [l, r]에 완전히 포함되는 경우
    if (l <= start && end <= r) {
        lazy[node] += val;
        propagate(node, start, end);
        return;
    }
    // 부분적으로 겹치는 경우 자식 노드에 나누어서 업데이트
    int mid = (start + end) / 2;
    update_range(node * 2, start, mid, l, r, val);
    update_range(node * 2 + 1, mid + 1, end, l, r, val);
    // 자식 노드들을 업데이트한 뒤, 현재 노드 값 갱신
    segtree[node] = segtree[node * 2] + segtree[node * 2 + 1];
}

// 구간 [l, r]의 합을 구하는 함수
ll query_range(int node, int start, int end, int l, int r) {
    // lazy 값이 있으면 반영
    propagate(node, start, end);

    // 범위를 벗어난 경우
    if (r < start || end < l) {
        return 0LL;
    }
    // 현재 구간이 [l, r]에 완전히 포함
    if (l <= start && end <= r) {
        return segtree[node];
    }
    // 자식 노드에 쿼리를 나누어서 처리
    int mid = (start + end) / 2;
    ll left_sum = query_range(node * 2, start, mid, l, r);
    ll right_sum = query_range(node * 2 + 1, mid + 1, end, l, r);
    return left_sum + right_sum;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, M, K;
    cin >> N >> M >> K;

    for(int i = 1; i <= N; i++) {
        cin >> arr[i];
    }

    // 세그먼트 트리 빌드
    build_tree(1, 1, N);

    // 총 M+K 번의 연산 처리
    for(int i = 0; i < M + K; i++){
        ll a, b, c;
        cin >> a >> b >> c;

        if(a == 1) {
            // 구간 [b, c]에 값을 더함
            ll d; 
            cin >> d;
            if(b > c) swap(b, c);
            update_range(1, 1, N, b, c, d);
        }
        else {
            // 구간 [b, c] 합을 출력
            if(b > c) swap(b, c);
            cout << query_range(1, 1, N, b, c) << "\n";
        }
    }

    return 0;
}
```

### C++ 코드 동작 설명

`main`은 \(N, M, K\)와 배열을 읽고 `build_tree`로 합 트리를 만든 뒤, 총 \(M + K\)개의 연산을 순서대로 처리한다. 첫 값이 1이면 `update_range`, 2이면 `query_range`를 호출한다. 두 함수는 모두 첫 줄에서 `propagate`를 부르므로, 어떤 노드든 값을 읽거나 자식으로 내려가기 전에 밀린 Lazy가 먼저 반영된다. 이 순서가 "노드의 `segtree`는 자기 `lazy`를 반영한 뒤에만 믿는다"는 불변식을 지켜 준다.

---

## Python 코드와 설명

> **주의**: 이 Python 코드는 C++ 코드를 그대로 옮긴 것이다. 재귀 깊이는 \(\log N\) 수준이라 `setrecursionlimit`는 안전망일 뿐이지만, \(N = 10^6\)에서 리스트 두 개(각 \(4 \times 10^6\)칸)와 파이썬 재귀 호출 비용 때문에 BOJ 제한에서는 시간·메모리 초과가 날 수 있다. 제출 통과 여부는 직접 확인하지 않았다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
input = sys.stdin.readline
sys.setrecursionlimit(10**6)

# 최대 N
MAXN = 1000000

# 전역 세그먼트 트리와 Lazy 배열
segtree = [0] * (4 * MAXN)
lazy = [0] * (4 * MAXN)
arr = []

def build_tree(node, start, end):
    if start == end:
        segtree[node] = arr[start]
        return
    mid = (start + end) // 2
    build_tree(node*2, start, mid)
    build_tree(node*2 + 1, mid+1, end)
    segtree[node] = segtree[node*2] + segtree[node*2 + 1]

def propagate(node, start, end):
    if lazy[node] != 0:
        segtree[node] += (end - start + 1) * lazy[node]
        if start != end:
            lazy[node*2] += lazy[node]
            lazy[node*2 + 1] += lazy[node]
        lazy[node] = 0

def update_range(node, start, end, left, right, val):
    propagate(node, start, end)

    if right < start or end < left:
        return
    
    if left <= start and end <= right:
        lazy[node] += val
        propagate(node, start, end)
        return
    
    mid = (start + end) // 2
    update_range(node*2, start, mid, left, right, val)
    update_range(node*2 + 1, mid+1, end, left, right, val)
    segtree[node] = segtree[node*2] + segtree[node*2 + 1]

def query_range(node, start, end, left, right):
    propagate(node, start, end)

    if right < start or end < left:
        return 0
    
    if left <= start and end <= right:
        return segtree[node]
    
    mid = (start + end) // 2
    left_sum = query_range(node*2, start, mid, left, right)
    right_sum = query_range(node*2 + 1, mid+1, end, left, right)
    return left_sum + right_sum

def main():
    N, M, K = map(int, input().split())
    global arr
    arr = [0] + [int(input()) for _ in range(N)]  # 1-based index

    build_tree(1, 1, N)

    for _ in range(M + K):
        data = list(map(int, input().split()))
        if data[0] == 1:
            # update
            _, b, c, d = data
            if b > c:
                b, c = c, b
            update_range(1, 1, N, b, c, d)
        else:
            # query
            _, b, c = data
            if b > c:
                b, c = c, b
            print(query_range(1, 1, N, b, c))

if __name__ == "__main__":
    main()
```

### Python 코드 동작 설명

구조는 C++과 같다. `segtree`와 `lazy`를 \(4 \times\) `MAXN` 크기로 미리 할당하고, `propagate`가 현재 노드에 구간 길이만큼 Lazy를 더한 뒤 자식 노드의 Lazy에 같은 값을 누적하고 0으로 초기화한다. `main`은 입력을 받아 트리를 만들고 \(M + K\)번의 연산을 처리한다. 입력이 클 때는 `input = sys.stdin.readline`이 필수이며, 출력도 모아서 한 번에 내보내면 더 빠르다.

## 결론

구간 덧셈과 구간 합이 함께 오는 문제에서는 Lazy 세그먼트 트리가 연산당 \(O(\log N)\)을 보장하고, 같은 틀로 구간 최솟값이나 구간 대입까지 확장된다. 단, 구간 덧셈과 합만 필요하면 BIT 두 개가 더 가볍다. 재귀 대신 반복문 기반 구현이나 `ios::sync_with_stdio(false)` 같은 입출력 최적화는 C++에서 여유를 더 확보하는 수단이다.

## 흔한 오해와 함정

- **"업데이트 때 자식까지 전부 고쳐야 한다"**: 아니다. 완전히 포함된 노드에서 멈추고 표시만 남긴다.
- **`propagate` 없이 쿼리하면?** 부모의 `lazy`가 자식에게 내려가지 않아 부분 겹침 구간의 합이 과거 값으로 계산되어 틀린 답이 나온다.
- **\(b > c\)로 들어오는 구간**: 입력 구간이 뒤집혀 올 수 있으므로 코드처럼 `swap`한다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **최소 입력** | N=1 (리프만 존재) | `build_tree(1, 1, 1)`에서 바로 리프 처리되는지 확인 |
| **오버플로우** | 원소가 \(\pm 2^{63}\) 범위이고 구간 합은 이를 넘을 수 있다 | `long long` 사용, 문제의 보장 범위 안에서 합이 표현된다는 점 확인 |

## 참고 자료

- [백준 10999번 구간 합 구하기 2](https://www.acmicpc.net/problem/10999)
