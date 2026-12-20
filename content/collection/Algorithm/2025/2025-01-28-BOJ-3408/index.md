---
title: "[Algorithm] C++/Python 백준 3408번 : Non-boring sequences"
description: "백준 3408 Non-boring sequences 풀이. 모든 연속 부분 수열에 한 번만 나오는 원소가 있는지를 이전·다음 등장 위치와 양끝 탐색 분할 정복으로 O(n log n)에 판정합니다. 정당성과 복잡도 증명, C++·Python 코드를 담았습니다."
categories:
- Algorithm
- Platinum III
- Divide and Conquer
tags:
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- Coding-Test(코딩테스트)
- C++
- Python
- Implementation(구현)
- Divide-and-Conquer(분할정복)
- Recursion(재귀)
- Stack(스택)
- Array(배열)
- Hash-Map
- Two-Pointers
- Data-Structures(자료구조)
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Complexity-Analysis(복잡도분석)
- Optimization(최적화)
- Performance(성능)
- Edge-Cases(엣지케이스)
- Pitfalls(함정)
- Brute-Force(완전탐색)
- Education(교육)
- Tutorial(튜토리얼)
- Comparison(비교)
- Guide(가이드)
date: 2024-06-19
lastmod: 2024-06-19
image: "wordcloud.png"
---

**모든 연속 부분 수열에 한 번만 나오는 원소가 있는지 판정하는 문제**

난이도 Platinum III의 분할 정복 문제입니다. 부분 수열 $O(n^2)$개를 하나씩 확인하는 대신, "한 번만 나오는 원소 하나를 찾으면 그 원소를 포함하는 구간은 모두 통과"라는 성질로 문제를 둘로 쪼갭니다. 이때 그 원소를 구간의 양끝에서 동시에 찾는 것이 $O(n \log n)$을 보장하는 핵심입니다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/3408](https://www.acmicpc.net/problem/3408)

**문제 요약**: 정수 수열의 모든 연속 부분 수열에, 그 부분 수열 안에서 같은 값이 다시 나오지 않는 원소가 하나 이상 있으면 `non-boring`, 그렇지 않으면 `boring`입니다. 첫 줄에 테스트 케이스 수 T가 주어지고, 각 케이스는 길이 n과 n개의 원소로 이루어집니다.

**제한 조건**: 시간 제한은 5초, 메모리 제한은 128MB입니다. 길이 n은 1 이상 200,000 이하이고 원소는 $10^9$ 미만의 음이 아닌 정수입니다. 모든 부분 수열을 직접 확인하면 구간만 약 $2 \times 10^{10}$개라서 시간 안에 끝낼 수 없습니다.

## 입출력 예제

**입력 1**:

```text
4
5
1 2 3 4 5
5
1 1 1 1 1
5
1 2 3 2 1
5
1 1 2 1 1
```

**출력 1**:

```text
non-boring
boring
non-boring
boring
```

세 번째 수열 `1 2 3 2 1`은 3이 가운데에서 한 번만 나오고, 양옆의 `1 2`와 `2 1`도 각각 통과합니다. 네 번째 수열 `1 1 2 1 1`은 부분 수열 `1 1`에 한 번만 나오는 원소가 없으므로 `boring`입니다.

## 접근 방식

### 고유 원소를 O(1)에 판정하기

각 위치 i에 대해 같은 값이 직전에 나온 위치 `prev[i]`(없으면 -1)와 다음에 나오는 위치 `nxt[i]`(없으면 n)를 미리 구합니다. 그러면 구간 [l, r] 안에서 `a[i]`가 한 번만 나온다는 조건은 `prev[i] < l`이고 `nxt[i] > r`인 것과 같습니다. 값의 범위가 $10^9$까지라서 마지막 등장 위치는 해시맵에 저장합니다.

### 왜 분할해도 옳은가

구간 [l, r]에 고유한 원소의 위치 p가 있다면, p를 포함하는 모든 부분 구간에서도 `a[p]`는 한 번만 나옵니다. 따라서 그런 부분 구간은 더 볼 필요가 없고, 아직 확인하지 않은 것은 p를 포함하지 않는 부분 구간뿐입니다. 이들은 전부 [l, p-1] 안이나 [p+1, r] 안에 있으므로 두 구간을 재귀적으로 확인하면 됩니다. 반대로 고유한 원소가 하나도 없으면 [l, r] 자체가 반례이므로 곧바로 `boring`입니다. 고유한 원소가 여럿일 때 어느 것을 골라도 결과는 같습니다.

```mermaid
flowchart TD
    A["구간 [l, r]을 스택에서 꺼냄"] --> B{"길이가 1 이하인가"}
    B -->|"예"| F{"스택이 비었는가"}
    B -->|"아니오"| C["양끝에서 안쪽으로 고유 원소 탐색"]
    C --> D{"위치 p를 찾았는가"}
    D -->|"아니오"| X["boring 출력"]
    D -->|"예"| E["[l, p-1]과 [p+1, r]을 스택에 넣음"]
    E --> F
    F -->|"아니오"| A
    F -->|"예"| Y["non-boring 출력"]
```

### 왜 양끝에서 찾는가

왼쪽에서만 찾으면 `1 2 1 3 2 4 3 5 4`처럼 유일한 고유 원소가 끝에서 두 번째에 있는 모양이 반복되는 입력에서, 분할할 때마다 구간 길이에 가깝게 훑고 큰 쪽 구간은 2밖에 줄지 않아 $O(n^2)$이 됩니다. 양끝에서 번갈아 찾으면, 길이 m인 구간이 크기 k와 m-1-k로 나뉠 때 탐색 비용이 $O(\min(k, m-1-k)+1)$입니다. 이 비용을 작은 쪽 구간의 원소에 하나씩 나눠 매기면, 어떤 원소가 비용을 낼 때마다 그 원소가 속한 구간은 절반 이하로 줄어듭니다. 원소 하나는 많아야 $\log_2 n$번 비용을 내므로 전체는 최악의 경우에도 $O(n \log n)$입니다.

고유 원소를 찾을 때 재귀 함수 대신 명시적 스택을 쓰는 이유는 분할이 한쪽으로 치우치면 깊이가 n까지 늘 수 있기 때문입니다. 특히 Python은 기본 재귀 한도가 1000이라 재귀로 작성하면 긴 입력에서 실패합니다.

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(n \log n)$ | 전처리 $O(n)$(해시 평균) + 분할 탐색 최악 $O(n \log n)$ |
| **공간 복잡도** | $O(n)$ | `prev`, `nxt`, 해시맵, 구간 스택 |

## 구현 코드

### C++

전처리로 `prev`와 `next`를 채운 뒤, 스택에서 구간을 하나씩 꺼내 양끝 탐색을 합니다. `pos`가 -1로 남으면 그 구간이 반례이므로 즉시 `false`를 반환합니다. 길이 1인 구간은 항상 통과하므로 `l >= r`이면 건너뜁니다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

bool isNonBoring(const vector<int>& arr, int n) {
    vector<int> prev(n, -1); // 각 위치의 이전 등장 인덱스
    vector<int> next(n, n);  // 각 위치의 다음 등장 인덱스
    unordered_map<int, int> last;

    // prev 배열 채우기
    for (int i = 0; i < n; ++i) {
        auto it = last.find(arr[i]);
        if (it != last.end()) prev[i] = it->second;
        last[arr[i]] = i;
    }

    // next 배열 채우기
    last.clear();
    for (int i = n - 1; i >= 0; --i) {
        auto it = last.find(arr[i]);
        if (it != last.end()) next[i] = it->second;
        last[arr[i]] = i;
    }

    stack<pair<int, int>> segments; // 분할 검증할 구간 저장
    segments.push({0, n - 1});

    while (!segments.empty()) {
        auto [l, r] = segments.top();
        segments.pop();
        if (l >= r) continue;

        int a = l, b = r, pos = -1;
        while (a <= b) { // 양 끝에서 고유 원소 탐색
            if (prev[a] < l && next[a] > r) {
                pos = a;
                break;
            }
            if (prev[b] < l && next[b] > r) {
                pos = b;
                break;
            }
            a++, b--; // 좁혀가며 탐색
        }

        if (pos == -1) return false; // 고유 원소 없음

        segments.push({l, pos - 1}); // 왼쪽 구간 분할
        segments.push({pos + 1, r}); // 오른쪽 구간 분할
    }
    return true;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    cin >> T;
    while (T--) {
        int n;
        cin >> n;
        vector<int> arr(n);
        for (int i = 0; i < n; ++i) cin >> arr[i];
        cout << (isNonBoring(arr, n) ? "non-boring\n" : "boring\n");
    }
}
```

### Python

구조는 C++과 같습니다. 입력이 크므로 전체를 한 번에 읽고, 내장 함수 `next`를 가리지 않도록 배열 이름은 `nxt`를 씁니다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

def is_non_boring(arr):
    n = len(arr)
    prev = [-1] * n
    nxt = [n] * n
    last = {}

    # prev 배열 계산
    for i in range(n):
        if arr[i] in last:
            prev[i] = last[arr[i]]
        last[arr[i]] = i

    # next 배열 계산
    last = {}
    for i in range(n-1, -1, -1):
        if arr[i] in last:
            nxt[i] = last[arr[i]]
        last[arr[i]] = i

    stack = [(0, n-1)]
    
    while stack:
        l, r = stack.pop()
        if l >= r:
            continue
        
        pos = -1
        a, b = l, r
        while a <= b:
            if prev[a] < l and nxt[a] > r:
                pos = a
                break
            if prev[b] < l and nxt[b] > r:
                pos = b
                break
            a += 1
            b -= 1
        
        if pos == -1:
            return False
        
        stack.append((l, pos-1))
        stack.append((pos+1, r))
    
    return True

data = sys.stdin.buffer.read().split()
idx = 0
T = int(data[idx])
idx +=1
for _ in range(T):
    n = int(data[idx])
    idx +=1
    arr = list(map(int, data[idx:idx+n]))
    idx +=n
    print("non-boring" if is_non_boring(arr) else "boring")
```

## 코너 케이스 및 실수 포인트

틀리기 쉬운 지점은 입력의 모양에 따라 분할이 달라진다는 데서 나옵니다. 모든 값이 같으면 첫 구간에서 바로 끝나지만, 모든 값이 다르면 분할이 n번 가까이 일어나고 매번 왼쪽 끝에서 고유 원소를 찾습니다. 아래 경우를 직접 넣어 확인하면 구현 실수를 대부분 걸러낼 수 있습니다.

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **n = 1** | 원소 하나는 항상 고유 | `l >= r`에서 건너뛰어 `non-boring` |
| **모든 값이 동일** | n ≥ 2면 고유 원소가 없음 | 첫 구간에서 `boring` |
| **치우친 분할** | 고유 원소가 늘 끝 근처에 있음 | 양끝 탐색으로 비용을 작은 쪽에 비례하게 유지 |
| **여러 테스트 케이스** | 해시맵이 케이스 간에 남으면 오답 | 케이스마다 새로 생성 |

## 자주 하는 오해

"문제의 조건은 모든 원소가 서로 달라야 한다는 뜻"이라고 읽기 쉽지만, 부분 수열마다 **한 번만 나오는 원소가 하나**만 있으면 됩니다. 예제의 `1 2 3 2 1`이 `non-boring`인 이유입니다. 또한 이 분할 정복은 중앙에서 자르는 일반적인 분할 정복과 달리 분할 위치가 입력에 따라 정해지므로, $O(n \log n)$의 근거는 균등 분할이 아니라 위의 "작은 쪽에 비용 매기기"입니다.

## 이 기법을 쓸 수 있는 조건

분할점을 하나 찾았을 때 그 점에 걸친 구간 전부가 한꺼번에 해결되어야 이 기법을 쓸 수 있습니다. 여기서는 고유 원소를 포함한 구간이 모두 통과하므로 남은 두 조각이 서로 독립입니다. 반면 "합이 가장 큰 부분 구간"처럼 분할점에 걸친 구간의 값을 따로 계산해 비교해야 하는 문제는, 분할점을 입력에 맡기는 이 방식만으로는 풀리지 않습니다.

## 학습 목표

이 글을 읽은 뒤에는 다음을 할 수 있어야 합니다.

- `prev`·`nxt` 배열로 구간 내 고유 원소 여부를 O(1)에 판정하는 조건을 설명할 수 있다.
- 고유 원소 위치에서 분할해도 모든 부분 구간이 검사되는 이유를 증명할 수 있다.
- 한쪽 탐색과 양끝 탐색의 최악 복잡도를 비교할 수 있다.
- 분할 위치를 입력이 정하는 문제에 같은 기법을 적용할지 판단할 수 있다.

## 참고 문헌 및 출처

- [백준 3408번 Non-boring sequences](https://www.acmicpc.net/problem/3408)
- [CERC 2012 대회 자료(문제 원문·데이터)](https://cerc.tcs.uj.edu.pl/2012/data.html)
