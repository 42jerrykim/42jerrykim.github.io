---
title: "[Algorithm] C++/Python 백준 16975번: 수열과 쿼리 21"
description: "백준 16975번 '수열과 쿼리 21' 문제는 구간에 수를 더하고 특정 위치의 값을 빠르게 조회하는 효율적 자료구조 설계가 핵심입니다. 누적합과 차분, Fenwick Tree(BIT) 활용으로 O(log N) 복잡도 내에서 대용량 쿼리를 모두 빠르게 처리하는 방법을 다룹니다."
categories: 
- Algorithm
- Platinum IV
- FenwickTree
- RangeQuery
tags:
- Implementation(구현)
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Complexity-Analysis(복잡도분석)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- Coding-Test(코딩테스트)
- C++
- Python
- Data-Structures(자료구조)
- Tree(트리)
- BIT(Binary Indexed Tree)
- Fenwick-Tree(펜윅트리)
- Segment-Tree(세그먼트트리)
- Range-Query
- Prefix-Sum
- Difference-Array(차분배열)
- Point-Query
- Array(배열)
- Math(수학)
- Edge-Cases(엣지케이스)
- Pitfalls(함정)
- Performance(성능)
- IO(Input/Output)
- Comparison(비교)
- Tutorial(튜토리얼)
image: "wordcloud.png"
date: 2025-02-07
lastmod: 2025-02-08
---

구간 전체에 값을 더하는 갱신과 원소 하나를 읽는 질의가 섞여 들어오는 문제다. 구간을 하나씩 순회하지 않고 양 끝 두 지점만 고치는 차분(difference) 관점을 익히는 것이 이 글의 목표이며, 그 차분 배열을 Fenwick Tree(Binary Indexed Tree, BIT)에 얹으면 두 연산이 모두 O(log N)이 된다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/16975](https://www.acmicpc.net/problem/16975)

**문제 요약**: 길이 N인 수열 A에 두 종류의 쿼리 M개가 주어진다. `1 i j k`는 A[i]부터 A[j]까지 모든 원소에 k를 더하고, `2 x`는 현재의 A[x]를 출력한다.

**제한 조건**:
- 시간 제한: 2초
- 메모리 제한: 512MB
- 입력 크기: $1 \le N, M \le 100,000$, $1 \le A_i \le 1,000,000$, $-1,000,000 \le k \le 1,000,000$

## 입출력 예제

**입력**:

```text
5
1 2 3 4 5
4
1 3 4 6
2 3
1 1 3 -2
2 3
```

**출력**:

```text
9
7
```

첫 갱신으로 A[3]과 A[4]에 6이 더해져 A[3]은 9가 되고, 두 번째 갱신으로 A[1]부터 A[3]까지 2가 빠져 A[3]은 7이 된다.

차분 배열로 보면 첫 갱신 뒤에는 D[3]=6, D[5]=-6이고, 두 번째 갱신 뒤에는 D[1]=-2, D[4]=2가 더해진다. 마지막 질의에서 읽는 D[1]부터 D[3]까지의 합은 -2+0+6=4이며, 처음 값 3에 더하면 7이다. D[4]와 D[5]는 x=3의 접두사 밖에 있어 답에 관여하지 않는다.

## 접근 방식 및 로직 설계

가장 단순한 풀이는 갱신마다 구간 원소를 전부 순회하는 것이다. 갱신 한 번이 O(N)이므로 최악의 경우 $10^{10}$번의 연산이 필요해 2초 안에 끝낼 수 없다.

핵심은 값 자체가 아니라 값의 변화량을 저장하는 것이다. 모두 0인 배열 D를 두고, 구간 [i, j]에 k를 더할 때 D[i]에 k를, D[j+1]에 -k를 더한다. 그러면 D[1]부터 D[x]까지의 누적합은 x가 i보다 작으면 이 갱신의 영향이 0이고, i 이상 j 이하이면 +k만 포함하며, j를 넘으면 +k와 -k가 상쇄되어 다시 0이 된다. 누적합은 갱신에 대해 선형이므로 여러 갱신을 겹쳐 적용해도 각각의 효과가 그대로 더해진다. 따라서 현재의 A[x]는 처음 값 A[x]에 D의 x까지 누적합을 더한 것이다.

이제 필요한 연산은 D의 한 점 갱신과 접두사 합뿐이고, 이것이 Fenwick Tree가 제공하는 연산이다. BIT의 idx번 칸은 idx를 포함해 왼쪽으로 `idx & -idx`개(idx의 최하위 1비트 크기)의 합을 담당한다. 접두사 합은 이 비트를 하나씩 지우며 겹치지 않는 블록들을 모으고, 갱신은 비트를 더하며 해당 지점을 포함하는 블록들로 올라간다. 두 과정 모두 비트 수만큼, 즉 O(log N)번 반복한다.

```mermaid
flowchart TD
    start["수열 A 읽기, BIT를 0으로 초기화"] --> query{"쿼리 유형"}
    query -->|"1 i j k"| upd["BIT의 i에 +k, j+1에 -k"]
    query -->|"2 x"| ask["A[x] + BIT 접두사 합(x) 출력"]
    upd --> more{"남은 쿼리가 있는가"}
    ask --> more
    more -->|"예"| query
    more -->|"아니오"| done["종료"]
```

초기 수열을 BIT에 넣지 않고 따로 보관하는 것도 의도적인 선택이다. 원소 N개를 삽입하는 과정이 사라지고, BIT는 "지금까지 더해진 양"만 담당한다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| 시간 복잡도 | $O(N + M \log N)$ | 입력 O(N), 쿼리당 BIT 연산 최대 두 번 |
| 공간 복잡도 | $O(N)$ | 원본 배열과 BIT |

## 구현 코드

### C++

`update`는 `idx <= N`인 동안만 돌기 때문에 j가 N일 때 `update(N+1, -k)`를 호출해도 아무 일도 하지 않는다. 아래의 `j+1 <= N` 검사는 그 의도를 드러내기 위한 것이다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>
#include <vector>
using namespace std;

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;
    vector<long long> arr(N+1, 0LL);

    for(int i = 1; i <= N; i++){
        cin >> arr[i];
    }

    vector<long long> BIT(N+1, 0LL);

    auto update = [&](int idx, long long val){
        while(idx <= N){
            BIT[idx] += val;
            idx += (idx & -idx);
        }
    };

    auto fenwickSum = [&](int idx){
        long long result = 0LL;
        while(idx > 0){
            result += BIT[idx];
            idx -= (idx & -idx);
        }
        return result;
    };

    int M;
    cin >> M;

    while(M--){
        int type;
        cin >> type;

        if(type == 1){
            int i, j;
            long long k;
            cin >> i >> j >> k;
            update(i, k);
            if(j+1 <= N) { // j=N이면 상쇄 지점이 없음
                update(j+1, -k);
            }
        }
        else{
            int x;
            cin >> x;
            long long answer = arr[x] + fenwickSum(x);
            cout << answer << "\n";
        }
    }
    return 0;
}
```

### Python

Python은 입력이 최대 10만 줄이므로 `input()` 대신 `sys.stdin.readline`을 써서 입출력 비용을 줄인다. 로직과 1-index 사용은 C++ 코드와 같다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys
input = sys.stdin.readline

def update(BIT, idx, val, N):
    while idx <= N:
        BIT[idx] += val
        idx += (idx & -idx)

def fenwick_sum(BIT, idx):
    result = 0
    while idx > 0:
        result += BIT[idx]
        idx -= (idx & -idx)
    return result

def main():
    N = int(input().strip())
    arr = [0] + list(map(int, input().split()))
    
    BIT = [0] * (N+1)
    
    M = int(input().strip())
    for _ in range(M):
        query = list(map(int, input().split()))
        
        if query[0] == 1:
            _, i, j, k = query
            update(BIT, i, k, N)
            if j+1 <= N:
                update(BIT, j+1, -k, N)
        
        else:
            _, x = query
            print(arr[x] + fenwick_sum(BIT, x))

if __name__ == "__main__":
    main()
```

## 다른 자료구조와의 선택 기준

차분과 BIT의 조합은 "구간 갱신, 한 점 조회"에 맞춘 도구다. 질의가 구간 합으로 바뀌면 D만으로는 부족해 BIT를 두 개 써야 하고, 구간 최솟값 조회나 구간 대입이 섞이면 이 방법은 통하지 않는다. min과 대입에는 역연산이 없어서, 두 지점만 고치고 접두사 결과의 차로 구간 값을 복원할 수 없기 때문이다.

| 상황 | 적합한 선택 | 이유 |
|---|---|---|
| 구간 덧셈, 한 점 조회 (이 문제) | 차분 + BIT | 코드가 짧고 배열 하나로 끝남 |
| 구간 덧셈, 구간 합 조회 | BIT 2개 | $k$와 $k(i-1)$을 따로 누적해 접두사 합을 복원 |
| 구간 최솟값·최댓값, 구간 대입 | Lazy Propagation 세그먼트 트리 | 역연산이 없는 연산도 처리 가능 |
| 갱신이 모두 끝난 뒤 조회 | 차분 배열 + 누적합 한 번 | 트리 없이 O(N + M) |

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| N=1 | 갱신 구간이 [1, 1]뿐 | j+1=2는 범위 밖이므로 i에만 반영 |
| j=N | 상쇄 지점이 배열 밖 | `j+1 <= N` 검사로 건너뜀 |
| 오버플로우 | 값이 약 $10^{11}$까지 커져 $2^{31}$ 초과 | 원본 배열과 BIT 모두 `long long` |
| 음수 k | 원소가 음수가 될 수 있음 | 부호 있는 자료형 사용 |

흔한 오해는 "BIT는 구간 합 전용이라 구간 갱신에는 못 쓴다"는 것이다. BIT가 직접 지원하는 것은 한 점 갱신과 접두사 합이 맞지만, 저장하는 대상을 원본이 아닌 차분 배열로 바꾸면 접두사 합이 곧 한 점의 값이 된다. 반대로 초기 수열을 BIT에 그대로 넣고 위의 두 지점 갱신을 섞으면, 접두사 합이 "A의 누적합"과 "변화량"을 뒤섞어 틀린 답을 낸다.

## 평가 기준

이 글을 읽은 뒤에는 다음을 할 수 있어야 한다.

- 구간 덧셈이 차분 배열의 두 점 갱신과 같은 이유를 누적합으로 설명한다.
- `idx & -idx`가 BIT 칸의 담당 구간 길이라는 점에서 O(log N)을 설명한다.
- 질의 형태를 보고 차분 배열, BIT, BIT 2개, Lazy 세그먼트 트리 중 하나를 고른다.

## 참고 문헌 및 출처

- [백준 16975번 수열과 쿼리 21](https://www.acmicpc.net/problem/16975)
- Peter M. Fenwick, "A New Data Structure for Cumulative Frequency Tables", Software: Practice and Experience 24(3), 1994
- [cp-algorithms: Fenwick Tree](https://cp-algorithms.com/data_structures/fenwick.html)
