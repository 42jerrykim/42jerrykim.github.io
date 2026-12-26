---
title: "[Algorithm] C++/Python 백준 18251번: 내 생각에 A번인 단순 dfs 문제가 E번 (Easy)"
description: "백준 18251번 풀이입니다. 포화 이진트리를 중위 순회 순서의 x좌표로 펼치고, 깊이 구간 [d1, d2]를 고정한 뒤 카데인 알고리즘으로 최대 가중치 직사각형을 O(N log² N)에 구합니다. C++·Python 코드와 예제 해설을 담았습니다."
categories: 
- Algorithm
- Platinum IV
- Dynamic Programming
- Graph Theory
tags:
- DP(동적계획법)
- Tree(트리)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Python
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Sorting(정렬)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Array(배열)
- Math(수학)
- Geometry
- Prefix-Sum
- Recursion(재귀)
- Kadane-Algorithm
- Maximum-Subarray
- Binary-Tree
- In-Order-Traversal
- Bit-Manipulation
- Brute-Force(완전탐색)
image: "wordcloud.png"
date: 2025-02-08
lastmod: 2025-02-08
---

백준 18251번 "내 생각에 A번인 단순 dfs 문제가 이 대회에서 E번이 되어버린 건에 관하여 (Easy)"는 Good Bye, BOJ 2019!의 E번 문제다. 이름은 DFS 문제처럼 보이지만, 핵심은 트리를 평면에 펼친 뒤 2차원 직사각형 문제를 1차원 최대 부분합 문제로 줄이는 데 있다. 이 글에서는 왜 그렇게 줄일 수 있는지를 설명하고, C++와 Python 구현을 정리한다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/18251](https://www.acmicpc.net/problem/18251)

노드가 $N = 2^k - 1$개인 포화 이진트리가 있고, 1번이 루트이며 $i$번 노드의 자식은 $2i$와 $2i+1$이다. 트리는 왼쪽 서브트리가 부모보다 왼쪽에, 오른쪽 서브트리가 오른쪽에 오도록, 그리고 자식은 부모보다 아래에, 같은 깊이는 같은 높이에 오도록 그려진다. 각 노드에는 가중치가 있다. 축에 평행하고 경계가 노드와 겹치지 않는 직사각형 중, 내부 노드(1개 이상)의 가중치 합이 가장 큰 것의 합을 출력한다.

시간 제한은 2초, 메모리 제한은 512MB다. 입력 크기는 $1 \le N \le 262{,}143$이고 가중치는 $-10^9 \le W_i \le 10^9$ 범위다. 첫 줄에 $N$, 둘째 줄에 1번 노드부터 차례로 가중치가 주어진다.

## 입출력 예제

**입력 1**:

```text
15
-2 8 -3 -9 0 -6 3 4 -1 10 -1 7 -100 7 -1
```

**출력 1**:

```text
24
```

**입력 2**:

```text
7
10 -15 -1 4 3 -7 9
```

**출력 2**:

```text
14
```

예제 1을 왼쪽에서 오른쪽 순서(x)로 펼치면 아래 표가 된다. 정답 24는 깊이 2–4만 남기고 x가 4부터 9까지인 구간을 고를 때 나온다. 포함되는 값은 8, 10, 0, -1, 7이고, x=8인 루트(깊이 1, -2)는 위쪽 경계 밖이라 빠진다. 예제 2의 14는 깊이 1–3 전체에서 x=3–7을 골라 3 + 10 - 7 - 1 + 9로 얻는다.

| x | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 깊이 | 4 | 3 | 4 | 2 | 4 | 3 | 4 | 1 | 4 | 3 | 4 | 2 | 4 | 3 | 4 |
| 가중치 | 4 | -9 | -1 | 8 | 10 | 0 | -1 | -2 | 7 | -6 | -100 | -3 | 7 | 3 | -1 |

## 접근 방식

### 직사각형을 두 구간으로 분해하기

직사각형이 어떤 노드를 담는지는 가로 범위와 세로 범위가 각각 결정한다. 같은 깊이의 노드는 높이가 같으므로, 세로 범위가 담는 것은 언제나 연속한 깊이 $[d_1, d_2]$ 전체다. 위아래 경계선은 레벨 사이의 빈 공간에 두면 되므로 노드와 겹치지 않는다. 가로 범위는 x좌표의 연속 구간이다.

따라서 $[d_1, d_2]$를 하나 고정하면, 그 깊이에 속한 노드만 x순으로 늘어놓은 수열에서 연속 구간을 고르는 문제가 된다. 다른 깊이의 노드는 직사각형 밖이므로 수열에서 건너뛰면 그만이다. 이것은 최대 부분합 문제이고, 카데인(Kadane) 알고리즘으로 한 번 훑어 풀 수 있다. 깊이 구간의 모든 후보를 시도하므로 최적 직사각형은 반드시 그중 하나에서 발견된다.

### x좌표 구하기

x좌표는 중위 순회(in-order)에서의 순번이다. 순번은 노드마다 유일하므로 같은 x를 가진 노드는 없고, 동점 처리도 필요 없다. 아래 코드는 순회 대신 각 노드에서 루트까지 거슬러 올라가며 순번을 계산한다. 어떤 조상의 오른쪽 자식 쪽으로 내려온 것이라면 그 조상의 왼쪽 서브트리와 조상 자신이 모두 앞에 오므로, 그 개수를 더한다. 마지막으로 자기 왼쪽 서브트리 크기에 1을 더하면 순번이 된다. 높이가 $H$인 포화 이진트리의 왼쪽 서브트리 크기는 $2^{H-1} - 1$이라 계산이 상수 시간에 끝난다.

```mermaid
flowchart TD
    input["입력: N과 가중치"] --> coord["각 노드의 x순번과 깊이 계산"]
    coord --> order["x순으로 정렬"]
    order --> pick["깊이 구간 d1, d2 선택"]
    pick --> kadane["구간에 속한 노드만 카데인 적용"]
    kadane --> more{"남은 깊이 구간이 있는가"}
    more -->|"예"| pick
    more -->|"아니오"| output["최댓값 출력"]
```

### 언제 이 방법이 통하는가

이 풀이는 깊이의 종류 $H$가 $\log_2(N+1) \le 18$로 작다는 점에 기댄다. 그래서 깊이 구간을 전부 시도해도 171가지뿐이다. 일반 좌표의 점들에서 최대 가중치 직사각형을 찾는 문제라면 y의 종류가 $N$에 가까워져 같은 방법이 $O(N^3)$이 되므로, 세그먼트 트리로 최대 부분합을 관리하는 등의 다른 설계가 필요하다.

흔한 실수는 카데인의 초깃값을 0으로 두는 것이다. 문제는 직사각형이 노드를 1개 이상 포함하도록 요구하므로, 모든 가중치가 음수라면 정답은 0이 아니라 가장 큰 음수다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(N \log^2 N)$ | 깊이 구간 $O(H^2)$개 × 노드 $N$개, $H = \log_2(N+1)$ |
| **공간 복잡도** | $O(N)$ | 노드 배열 |

좌표 계산 $O(N \log N)$과 정렬 $O(N \log N)$은 이보다 작다. 최대 입력에서는 $171 \times 262{,}143$, 약 4,480만 번의 노드 확인이 일어난다.

## 구현 코드

### C++

구현은 세 단계다. 먼저 번호 $u$의 비트 길이로 깊이를 얻고, 루트까지 올라가며 오른쪽 자식이었던 지점마다 앞선 노드 수를 더해 x를 만든다. 다음으로 노드의 `(x, 깊이, 가중치)`를 x순으로 정렬한다. 마지막으로 깊이 구간마다 카데인을 적용하는데, `current_sum`은 지금 노드에서 끝나는 최대 합이고, 이 값이 0 이하이면 이전 구간을 버리고 새로 시작한다. 범위 밖 깊이의 노드는 `continue`로 건너뛰므로 누적합이 끊기지 않는다. 가중치 합은 $2^{31}$을 넘을 수 있어 `long long`을 쓴다. `__builtin_clz`는 GCC·Clang 내장 함수다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>
#include <vector>
#include <algorithm>
#include <climits>
using namespace std;

struct Node {
    int x, y, w;
    Node(int x, int y, int w) : x(x), y(y), w(w) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    
    vector<int> W(N);
    for (int i = 0; i < N; ++i) {
        cin >> W[i];
    }
    
    int H = 32 - __builtin_clz(N + 1) - 1;
    
    vector<Node> nodes;
    nodes.reserve(N);
    
    for (int u = 1; u <= N; ++u) {
        int depth_u = 32 - __builtin_clz(u);
        int sum_ancestors = 0;
        int current = u;
        while (current != 1) {
            int parent = current / 2;
            if (current % 2 == 1) {
                int depth_parent = 32 - __builtin_clz(parent);
                int h_a = H - (depth_parent - 1);
                int left_size_a = (1 << (h_a - 1)) - 1;
                sum_ancestors += left_size_a + 1;
            }
            current = parent;
        }
        
        int h_u = H - (depth_u - 1);
        int left_size_u = (1 << (h_u - 1)) - 1;
        int x = sum_ancestors + left_size_u + 1;
        int y = depth_u;
        nodes.emplace_back(x, y, W[u - 1]);
    }
    
    sort(nodes.begin(), nodes.end(), [](const Node& a, const Node& b) {
        return a.x < b.x;
    });
    
    long long max_sum = LLONG_MIN;
    
    for (int d1 = 1; d1 <= H; ++d1) {
        for (int d2 = d1; d2 <= H; ++d2) {
            long long current_sum = 0;
            long long best_sum = LLONG_MIN;
            for (const Node& node : nodes) {
                if (node.y < d1 || node.y > d2) continue;
                current_sum = (current_sum <= 0 ? node.w : current_sum + node.w);
                best_sum = max(best_sum, current_sum);
            }
            max_sum = max(max_sum, best_sum);
        }
    }
    
    cout << max_sum << "\n";
    
    return 0;
}
```

### Python

로직은 C++와 같고, 깊이는 `bit_length()`로 구한다. 작성 환경의 CPython 3.13에서 $N = 262{,}143$인 무작위 입력은 약 3.2초가 걸렸다. 채점 환경의 속도는 다를 수 있지만 2초 제한에는 여유가 없으므로, 제출용으로는 C++를 권한다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
import math

def main():
    input = sys.stdin.readline
    N = int(input())
    weights = list(map(int, input().split()))
    
    H = math.floor(math.log2(N + 1))
    
    nodes = []
    for u in range(1, N + 1):
        depth_u = u.bit_length()
        sum_ancestors = 0
        current = u
        while current != 1:
            parent = current // 2
            if current % 2 == 1:
                depth_parent = parent.bit_length()
                h_a = H - (depth_parent - 1)
                left_size_a = (1 << (h_a - 1)) - 1
                sum_ancestors += left_size_a + 1
            current //= 2
        
        h_u = H - (depth_u - 1)
        left_size_u = (1 << (h_u - 1)) - 1
        x = sum_ancestors + left_size_u + 1
        y = depth_u
        nodes.append((x, y, weights[u - 1]))
    
    nodes.sort(key=lambda node: node[0])
    
    max_sum = -10**18
    for d1 in range(1, H + 1):
        for d2 in range(d1, H + 1):
            current_sum = 0
            best_sum = -10**18
            for x, y, w in nodes:
                if y < d1 or y > d2:
                    continue
                current_sum = w if current_sum <= 0 else current_sum + w
                best_sum = max(best_sum, current_sum)
            max_sum = max(max_sum, best_sum)
    
    print(max_sum)

if __name__ == '__main__':
    main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **N=1** | 루트 하나뿐 | $H=1$, 답은 루트의 가중치 |
| **모두 음수** | 빈 직사각형은 허용되지 않음 | 카데인을 "원소 1개 이상"으로 구현 |
| **오버플로우** | 합의 절댓값이 $2^{31}$ 초과 가능 | `long long` 사용 |
| **깊이 필터** | 범위 밖 노드가 구간을 끊지 않음 | 건너뛰기만 하고 누적합은 유지 |

## 학습 목표와 참고 문헌

이 글을 읽은 뒤에는 2차원 직사각형 선택이 왜 "깊이 구간 고정 + 1차원 최대 부분합"이 되는지 설명하고, 차원 하나의 종류가 작을 때 그 차원을 완전 탐색하는 전략을 다른 문제에 적용할 수 있어야 한다.

- [백준 18251번 문제](https://www.acmicpc.net/problem/18251)
- [Maximum subarray problem (Wikipedia)](https://en.wikipedia.org/wiki/Maximum_subarray_problem)
