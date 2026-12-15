---
title: "[Algorithm] C++ / Python 백준 10266번: 시계 사진들"
description: "백준 10266번 시계 사진들 문제는 주어진 시계 바늘 각도를 정렬하여 인접한 각도 차이의 배열을 만든 뒤, KMP 등 문자열 매칭 알고리즘을 통해 두 시계의 상태가 회전 이동으로 같아질 수 있는지 빠르고 정확하게 판별하는 알고리즘 문제입니다. 대규모 데이터와 효율을 모두 고려합니다."
categories: 
- Algorithm
- String
- Pattern-Matching
tags:
- String(문자열)
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Problem-Solving(문제해결)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- C++
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Code-Quality(코드품질)
- Python
- Sorting(정렬)
- Hashing(해싱)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Debugging(디버깅)
- Refactoring(리팩토링)
- Clean-Code(클린코드)
- Performance(성능)
- Pitfalls(함정)
- Math(수학)
- Array(배열)
- Modular-Arithmetic(모듈러)
image: "index.png"
date: 2024-12-31
lastmod: 2024-12-31
---

시계 사진 두 장이 주어졌을 때, 두 사진이 가리키는 시각이 '같을 수 있는지'를 판별하는 문제이다. 각 사진 속 시계에는 숫자나 특별한 표기가 없고, 동일한 길이와 목적을 가진 바늘들이 여러 개 존재한다. 문제의 핵심은 이 바늘들의 상대적인 '간격'이 동일한지 확인하는 것이다. 시계는 원형 구조를 가지므로, 직선적인 관점이 아닌 원주상에서의 간격을 비교해 주어야 한다. 이를 위해 간격 배열을 문자열처럼 보고 KMP 같은 문자열 매칭 알고리즘으로 한 배열이 다른 배열의 회전인지 확인한다. 아래에서 문제와 풀이 과정을 상세히 살펴본다.

문제 : [https://www.acmicpc.net/problem/10266](https://www.acmicpc.net/problem/10266) (NCPC 2014 출처, 시간 제한 1초, 메모리 제한 256MB)

## 문제 설명

시계 사진의 각도 정보를 분석해 두 시계가 같은 시각을 나타낼 수 있는지 확인하는 문제이다.  
- 시계 바늘의 개수 \( n \)이 주어진다. 각 시계 바늘은 어떤 기준(12시 방향이라 가정 가능)을 중심으로 측정된 '시계 방향 각도' 값을 갖는다.  
- 하나의 시계 사진에는 \( n \)개의 바늘이 있고, 각 바늘의 각도는 서로 다르다.  
- 각도는 \( 0 \leq a_i < 360{,}000 \)으로 주어진다. 이는 360도를 1도 = 1000분으로 나눈 세분화(360 × 1000 = 360,000) 방식이다. 예를 들어, 180도는 180,000으로 표현된다.
- 이 문제에서 '두 사진의 시각이 동일하다'는 것은, '두 시계의 각도 배열을 어떤 기준으로 회전했을 때 동일한 분포를 갖게 되는가'로 해석할 수 있다. 시계가 원형 구조이므로 한 장의 시계 사진을 특정 각도만큼 돌려서 다른 시계 사진과 동일하게 맞출 수 있다면, 두 사진은 같은 시각을 나타내는 것이다.
- 그러나 수천 분의 1도 단위까지 고려되므로, 모든 가능한 각도 회전을 일일이 시도하는 것은 비효율적이다. \( n \)이 최대 200,000까지 가능하므로 \( O(n^2) \) 수준의 알고리즘은 시간 내에 불가능하다.
- 따라서, 각 시계의 바늘들 사이 '인접 각도 차'를 구하여 이를 문자열로 보고, 첫 번째 시계의 차분 배열을 2번 이어붙인 뒤 두 번째 시계의 차분 배열이 그 안에 연속 부분 배열로 등장하는지를 KMP 알고리즘으로 확인함으로써 문제를 해결한다.

위 문제를 다시 요약하면, **정렬된 각도들 사이의 간격(차분) 배열이 순환 구조에서 동일한지**를 판별하는 것이다. 시계가 원형이기 때문에, '처음 각도'부터 '마지막 각도'까지의 거리도 고려해야 하며, 이를 연결하여 문자열 매칭 알고리즘을 활용하게 된다.

본 문제에서 요구하는 상세 사항:
- 입력:  
  1) 첫 줄: 바늘의 수 \( n \)  
  2) 둘째 줄: 첫 번째 시계 사진의 각도 \( n \)개  
  3) 셋째 줄: 두 번째 시계 사진의 각도 \( n \)개  
- 출력:  
  - 두 시계가 같은 시각을 나타낼 수 있다면 "possible"  
  - 아니라면 "impossible"  

위 요건을 만족하는 동시에 빠른 시간 안에 해답을 구해야 한다. 시계의 모든 바늘 위치를 비교하려면, 원을 펼친 뒤 문자열 매칭으로 접근하는 방식이 가장 효율적이다.

## 접근 방식

핵심 관찰은 회전이 각도 값은 바꾸지만 **인접한 바늘 사이의 간격은 바꾸지 않는다**는 것이다. 각도를 오름차순으로 정렬하고 인접 간격을 순서대로 늘어놓으면 시계 하나는 길이 \( n \)의 정수 배열(차분 배열)이 되는데, 이 배열의 합은 항상 360,000이다. 시계를 \( r \)만큼 돌리면 바늘이 원 위를 한 칸씩 밀려 가므로, 새 차분 배열은 원래 배열을 **순환 이동(cyclic shift)** 한 것과 같다. 반대로 두 차분 배열이 서로의 순환 이동이면, 첫 바늘끼리 맞추는 회전량이 존재해 두 시계가 일치한다. 따라서 문제는 "배열 B가 배열 A의 순환 이동인가"로 바뀐다.

순환 이동 판별에는 A를 두 번 이어붙인 \( AA \)를 쓴다. A의 순환 이동 중 시작 위치가 \( k \)인 것은 \( AA \)의 \( k \)번째부터 길이 \( n \)만큼의 연속 구간과 정확히 같고, \( k \)는 \( 0 \)부터 \( n-1 \)까지 모든 시작점을 덮는다. 즉 \( AA \) 안에서 B를 찾는 일은 \( n \)개의 순환 이동을 한 번에 검사하는 것과 같다. 길이 \( n \)짜리 패턴이 \( 2n \)짜리 텍스트에서 찾아질 때 각 시작점이 서로 다른 순환 이동에 대응하므로 중복이나 누락이 없다.

```mermaid
flowchart LR
    A["두 시계의 각도 입력"] --> B["각각 오름차순 정렬"]
    B --> C["인접 간격 차분 배열 생성<br/>(마지막→처음 간격 포함)"]
    C --> D["diff1을 두 번 이어붙임"]
    D --> E{"KMP로 diff2 탐색"}
    E -->|"발견"| F["possible"]
    E -->|"미발견"| G["impossible"]
```

| 단계 | 시간 복잡도 | 공간 복잡도 |
|---|---|---|
| 정렬 (2회) | \( O(n \log n) \) | \( O(n) \) |
| 차분 배열 생성 | \( O(n) \) | \( O(n) \) |
| KMP (텍스트 \( 2n \), 패턴 \( n \)) | \( O(n) \) | \( O(n) \) |
| 전체 | \( O(n \log n) \) | \( O(n) \) |

정렬이 병목이므로 \( n \)이 최대 200,000인 이 문제에서 충분히 여유가 있다. 모든 각도 회전을 직접 시도하는 \( O(n^2) \) 방식은 약 \( 4 \times 10^{10} \)번의 비교가 필요해 1초 제한을 넘는다.

차분 배열 값은 모두 360,000 미만이고 \( n \)개의 합이 360,000이므로 `int`로 충분하다. 각도가 서로 다르다는 조건 덕분에 \( n \geq 2 \)이면 간격이 모두 양수가 되어 0 간격으로 인한 모호함이 없다.

### 대안 비교와 흔한 오개념

배열 비교를 해시로 대신하는 Rolling Hash는 구현이 짧지만 충돌 가능성이 있어 확정 판정이 필요한 곳에서는 KMP나 Z-algorithm 같은 결정적 알고리즘이 안전하다. Z-algorithm은 \( B \)와 \( AA \)를 구분자로 이어붙여 계산하면 같은 \( O(n) \)에 풀리며, KMP와 선택 기준은 구현 취향에 가깝다. 반대로 정렬된 각도 자체를 비교하는 것은 틀린 접근이다. 회전하면 각도 값이 모두 바뀌고 360,000에서 되감기는 지점도 달라지므로, 회전에 불변인 값은 각도가 아니라 간격뿐이다.

## C++ 코드와 설명

아래는 위 알고리즘을 C++로 구현한 코드이다. 불필요한 입출력 시간을 줄이기 위해 `ios::sync_with_stdio(false);`와 `cin.tie(nullptr);`를 사용하였고, KMP 알고리즘의 구현에는 접두사 함수(prefix function, 파이 함수) 계산 함수를 별도로 두었다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

/**
 * 접두사(prefix) 배열을 구하는 함수이다.
 * KMP에서 패턴 내에서의 겹치는 접두사와 접미사의 최대 길이를 pi 배열에 저장한다.
 */
vector<int> computePrefix(const vector<int>& pattern) {
    int m = pattern.size();
    vector<int> pi(m, 0);
    int j = 0;
    for (int i = 1; i < m; i++) {
        while (j > 0 && pattern[i] != pattern[j]) {
            j = pi[j - 1];
        }
        if (pattern[i] == pattern[j]) {
            pi[i] = ++j;
        }
    }
    return pi;
}

/**
 * KMP 알고리즘으로 text에서 pattern이 등장하는지 확인한다.
 * 등장하면 true, 아니면 false를 반환한다.
 */
bool kmpSearch(const vector<int>& text, const vector<int>& pattern) {
    int n = text.size();
    int m = pattern.size();
    if (m > n) return false;

    vector<int> pi = computePrefix(pattern);
    int j = 0;
    for (int i = 0; i < n; i++) {
        while (j > 0 && text[i] != pattern[j]) {
            j = pi[j - 1];
        }
        if (text[i] == pattern[j]) {
            j++;
            if (j == m) {
                return true;
            }
        }
    }
    return false;
}

/**
 * 각도 배열로부터 인접한 각도 차이를 계산하여 diff 배열을 만든다.
 * 마지막 각도와 첫 각도도 연결하여 원형 구조를 반영한다.
 */
vector<int> buildDiff(const vector<int>& angles) {
    int n = angles.size();
    vector<int> diff(n);
    for (int i = 0; i < n - 1; i++) {
        diff[i] = (angles[i + 1] - angles[i] + 360000) % 360000;
    }
    diff[n - 1] = (angles[0] + 360000 - angles[n - 1]) % 360000;
    return diff;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    vector<int> clock1(n), clock2(n);
    for (int i = 0; i < n; i++) cin >> clock1[i];
    for (int i = 0; i < n; i++) cin >> clock2[i];

    // 1. 각도 배열 정렬
    sort(clock1.begin(), clock1.end());
    sort(clock2.begin(), clock2.end());

    // 2. 차분 배열 만들기
    vector<int> diff1 = buildDiff(clock1);
    vector<int> diff2 = buildDiff(clock2);

    // 3. diff1을 2배로 늘려서 diff2가 연속 부분 배열로 등장하는지 확인
    //    KMP를 통해 확인한다.
    vector<int> doubledDiff1(diff1.begin(), diff1.end());
    doubledDiff1.insert(doubledDiff1.end(), diff1.begin(), diff1.end());

    bool canMatch = kmpSearch(doubledDiff1, diff2);

    if (canMatch) cout << "possible\n";
    else cout << "impossible\n";

    return 0;
}
```

### 코드 동작 설명

`buildDiff`는 정렬된 각도에서 인접 간격을 계산하고 마지막 바늘에서 첫 바늘로 되감기는 간격을 `360000`을 더해 맞춘다. `main`은 두 시계를 정렬해 차분 배열을 만든 뒤 `diff1`을 두 번 이어붙이고, `kmpSearch`로 `diff2`가 그 안에 등장하는지만 확인한다. `kmpSearch`는 패턴 전체가 맞는 즉시 `true`를 반환하므로 텍스트를 끝까지 읽지 않을 수 있다.

KMP가 선형 시간인 이유는 접두사 함수 `pi`가 "지금까지 맞은 길이 `j`에서 불일치가 났을 때, 패턴의 어느 길이부터 다시 비교하면 되는가"를 미리 알려 주기 때문이다. `pi[j-1]`은 패턴의 앞 `j`글자에서 접두사이면서 접미사이기도 한 가장 긴 길이이므로, 텍스트 포인터 `i`는 한 번도 뒤로 가지 않는다. `j`는 매칭이 성공할 때만 1씩 늘고 실패 때마다 줄어들기 때문에 `while` 반복 횟수의 총합이 `i`의 이동 횟수를 넘지 못하고, 텍스트 \( 2n \)과 패턴 \( n \) 전체가 \( O(n) \)에 처리된다. 이 문제에서는 원소가 문자가 아니라 정수 간격이라는 점만 다르며, `!=` 비교만 쓰므로 코드는 그대로 동작한다.

### 입출력 예제 추적

입력이 `n=3`, 첫 시계 `0 90000 180000`, 둘째 시계 `10000 100000 190000`이라고 하자. 정렬 후 첫 시계의 차분은 `[90000, 90000, 180000]`이고 둘째 시계도 `[90000, 90000, 180000]`으로 같다. `diff1+diff1`에 `diff2`가 처음부터 등장하므로 `possible`이다. 둘째 시계가 `0 90000 200000`이면 차분이 `[90000, 110000, 160000]`이 되어 어떤 순환 이동으로도 일치하지 않으므로 `impossible`이다.

## Python 코드와 설명

아래는 동일한 알고리즘을 Python으로 구현한 예시이다. Python은 정수가 임의 정밀도라 오버플로를 걱정할 필요가 없고, 대신 입력 처리와 정렬에서 시간 초과가 나지 않도록 `sys.stdin.readline`을 쓴다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

def compute_prefix(pattern):
    # KMP prefix 함수
    m = len(pattern)
    pi = [0] * m
    j = 0
    for i in range(1, m):
        while j > 0 and pattern[i] != pattern[j]:
            j = pi[j - 1]
        if pattern[i] == pattern[j]:
            j += 1
            pi[i] = j
    return pi

def kmp_search(text, pattern):
    n = len(text)
    m = len(pattern)
    if m > n:
        return False
    
    pi = compute_prefix(pattern)
    j = 0
    for i in range(n):
        while j > 0 and text[i] != pattern[j]:
            j = pi[j - 1]
        if text[i] == pattern[j]:
            j += 1
            if j == m:
                return True
    return False

def build_diff(angles):
    n = len(angles)
    diff = [0] * n
    for i in range(n - 1):
        diff[i] = (angles[i + 1] - angles[i] + 360000) % 360000
    diff[n - 1] = (angles[0] + 360000 - angles[n - 1]) % 360000
    return diff

def main():
    input = sys.stdin.readline

    n = int(input().strip())
    clock1 = list(map(int, input().split()))
    clock2 = list(map(int, input().split()))

    # 1. 정렬
    clock1.sort()
    clock2.sort()

    # 2. 차분 배열
    diff1 = build_diff(clock1)
    diff2 = build_diff(clock2)

    # 3. diff1 2회 반복
    doubled_diff1 = diff1 + diff1

    # 4. kmp 탐색
    if kmp_search(doubled_diff1, diff2):
        print("possible")
    else:
        print("impossible")

if __name__ == "__main__":
    main()
```

Python 코드는 C++과 단계가 같고, `sys.stdin.readline`으로 입력을 받는 점과 리스트 덧셈 `diff1 + diff1`으로 두 배 확장을 만드는 점만 다르다.

## 결론

원형 비교를 "배열을 두 배로 늘린 뒤 직선 문자열 매칭"으로 바꾸는 것이 이 문제의 전부다. 회전에 불변인 값(간격)을 찾아 비교 대상을 바꾸고, 순환 이동을 \( AA \)의 부분 배열 탐색으로 환원하면 \( O(n \log n) \)에 풀린다. 같은 환원은 회전 동형 문자열, 순환 패턴 판정 같은 문제에도 그대로 쓰인다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **최소 입력** | n=2(문제 제약 \( 2 \leq n \)): 간격이 `[x, 360000-x]` 두 개뿐 | 마지막 → 처음 간격 계산이 맞는지 확인 |
| **반복 패턴** | 바늘이 등간격이면 차분이 `[d, d, ..., d]` | KMP 실패 함수가 `n-1`까지 커져도 정상 동작 |
| **회전으로 일치** | 한 시계가 다른 시계를 돌린 것 | 두 배 확장 덕에 경계를 넘는 일치도 발견 |
| **불일치** | 합은 같고 간격 순서만 다름 | 합이 같아도 순환 이동이 아니면 `impossible` |
| **정렬 누락** | 입력이 정렬돼 있다고 가정 | 차분 계산 전에 반드시 정렬 |

## 참고 문헌 및 출처

- [BOJ 10266 시계 사진들](https://www.acmicpc.net/problem/10266) (NCPC 2014)
- Knuth, Morris, Pratt, "Fast Pattern Matching in Strings", SIAM Journal on Computing, 1977
