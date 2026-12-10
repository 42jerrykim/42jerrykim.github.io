---
title: "[Algorithm] C++/Python 백준 16163번 : #15164번_제보 (회문 부분 문자열 세기)"
description: "백준 16163번 #15164번_제보(회문 부분 문자열 세기)를 Manacher 알고리즘으로 푼다. 구분자 전처리, center·right 갱신이 왜 O(N)인지, ABCBA 손추적과 C++·Python 구현, 해시·접미사 배열과의 비교까지 정리한다."
categories: 
- Algorithm
- String
- Palindrome
tags:
- Implementation(구현)
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Data-Structures(자료구조)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- String(문자열)
- Coding-Test(코딩테스트)
- Code-Quality(코드품질)
- Python
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Hashing(해싱)
- Brute-Force(완전탐색)
- Binary-Search(이분탐색)
- Array(배열)
- Math(수학)
- Two-Pointers
- Suffix-Array
image: "index.png"
date: 2024-12-30
lastmod: 2024-12-30
---

문자열의 부분 문자열 중 회문(Palindrome)이 몇 개인지를 구하는 문제는 문자열 알고리즘에서 자주 볼 수 있는 중요한 유형이다. 특히 긴 문자열에 대해 효율적으로 풀기 위해서는 고전적인 O(N^2) 접근 대신, 복잡도를 줄일 수 있는 알고리즘을 활용해야 한다. 이번 포스팅에서는 ‘Manacher 알고리즘’을 통해 문제를 해결하는 방식을 소개하고자 한다. Manacher 알고리즘은 문자열 전처리를 통해 모든 중심에 대해 팰린드롬의 반경(길이)을 O(N) 시간에 구할 수 있기 때문에, 팰린드롬 부분 문자열의 개수를 빠르게 계산할 수 있다.

문제 : [https://www.acmicpc.net/problem/16163](https://www.acmicpc.net/problem/16163)

## 문제 정보

| 항목 | 내용 |
|---|---|
| 문제 | 백준 16163번 “#15164번_제보”(이 글에서는 회문 부분 문자열 세기로 부른다) |
| 입력 | 알파벳 대문자로만 이루어진 문자열 하나(길이 1 이상 2,000,000 이하) |
| 출력 | 연속된 부분 문자열 중 회문인 것의 개수(위치가 다르면 내용이 같아도 따로 센다) |
| 시간·메모리 제한 | 1초, 512MB |

예제는 다음과 같다. 입력 `ABCBA`의 출력은 7이고(문제 페이지의 예제와 같다), 회문은 A, B, C, B, A, BCB, ABCBA이다. 직접 확인한 추가 예로 `AAA`의 출력은 6이다(A 3개, AA 2개, AAA 1개).

## 문제 설명

문제의 요구 사항은 간단해 보이지만, 문자열의 길이가 최대 2,000,000에 이를 수 있어 단순한 이중 반복문(O(N^2))으로는 시간 초과가 발생하기 쉽다. 구체적으로 문제에서 주어지는 문자열을 확인하고, 이 문자열 내의 ‘연속된’ 부분 문자열 중에서 회문이 되는 경우의 수를 전부 세어야 한다는 점이 핵심이다. 여기서 ‘부분 문자열(Substring)’은 문자열에서 연속된 위치를 차지하는 것으로, 부분 수열(Subsequence)과는 구분되는 개념임에 유의해야 한다.

실제 문제에서는 알파벳 대문자로만 구성된 긴 문자열이 주어질 수 있으므로, 우리가 고려해야 하는 후보 부분 문자열의 개수는 최대 \(\frac{N(N+1)}{2}\)개가 된다. 예를 들어 길이가 N인 문자열이 주어졌다면, 가능한 부분 문자열은 길이 1짜리 N개, 길이 2짜리 N-1개, ... 길이 N짜리 1개 등 총합이 \(\frac{N(N+1)}{2}\)개이다. 이 중 어떤 부분 문자열이 회문인지 판단하기 위해 매번 양끝에서부터 비교하게 되면 O(N^3)까지도 치솟을 수 있고, 이 방식으로는 대규모 데이터를 처리하기가 어렵다.

이에 대한 효율적인 해결책으로 Manacher 알고리즘이 등장한다. Manacher 알고리즘의 주요 아이디어는 문자열 사이에 구분자(예: ‘#’)를 삽입해 홀수 길이와 짝수 길이의 팰린드롬 처리를 통일시키고, 각 인덱스를 ‘중심’으로 하는 팰린드롬의 최대 ‘반지름’을 빠르게 구하는 방식이다. 이를 통해 모든 부분 문자열이 팰린드롬인지 확인하지 않고도, 각 위치별로 가능한 팰린드롬의 개수를 합산하여 결과를 얻을 수 있다. 

## 접근 방식

먼저 문자열의 각 문자 사이와 양 끝에 구분자(주로 ‘#’)를 삽입해 모든 팰린드롬을 ‘홀수 길이’ 형태로 통일한다. 짝수 길이 팰린드롬도 가운데 구분자를 중심으로 볼 수 있으므로 별도 분기가 필요 없다. 원본 길이가 N이면 변환 문자열 T의 길이는 n=2N+1이고, 중심 i의 반경 p[i]는 T[i-p[i]..i+p[i]]가 회문이 되는 최대 값이다.

핵심은 이미 구한 반경의 재활용이다. 지금까지 발견한 팰린드롬 중 오른쪽 끝(`right`)이 가장 먼 것의 중심을 `center`라 하면, i가 `right` 안에 있을 때 i의 거울 위치 `mirror = 2*center - i`의 반경이 대칭 때문에 그대로 성립한다. 다만 그 반경이 `right`를 넘어갈 수 있으므로 `p[i]`의 초기값은 `min(right - i, p[mirror])`로 둔다. 이 초기값 이후에만 문자를 직접 비교하며 확장한다.

O(N)인 이유는 `right`가 단조 증가하기 때문이다. 초기값 설정에서 `right` 안쪽 구간은 비교 없이 건너뛰므로, 확장 while문의 성공 비교는 항상 `right` 바깥의 새 문자를 확인하는 경우뿐이고 성공할 때마다 i+p[i]가 `right`를 1씩 전진시킨다. `right`는 최대 n까지만 증가하므로 전체 성공 비교는 O(n)이고, 실패 비교는 i마다 최대 1회이므로 총 O(n)=O(N)이다. 이 알고리즘은 Manacher의 1975년 논문(“A New Linear-Time On-Line Algorithm for Finding the Smallest Initial Palindrome of a String”, JACM 22(3))에서 나왔다.

반경 p[i]는 T에서 구분자가 양 끝에 붙어 있으므로 그 중심의 원본 회문 길이와 같다. 한 중심이 만드는 회문 부분 문자열은 그 최대 회문에서 양끝을 한 글자씩 줄여 가며 각각 하나씩 존재하므로 개수는 (p[i]+1)/2(정수 나눗셈)이다. 모든 i에 대해 이를 합하면 정답이다.

다음 흐름도는 한 중심을 처리하는 과정을 보여 준다.

```mermaid
flowchart TD
    A["i번째 중심"] --> B{"i < right ?"}
    B -->|"예"| C["p[i] = min(right-i, p[mirror])"]
    B -->|"아니오"| D["p[i] = 0"]
    C --> E["양쪽 문자가 같은 동안 p[i] 증가"]
    D --> E
    E --> F{"i + p[i] > right ?"}
    F -->|"예"| G["center = i, right = i + p[i]"]
    F -->|"아니오"| H["유지"]
    G --> I["result += (p[i]+1)/2"]
    H --> I
```

### ABCBA 손추적

원본 `ABCBA`의 T는 `#A#B#C#B#A#`(n=11)이다. 각 중심의 p는 다음과 같다.

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T[i] | # | A | # | B | # | C | # | B | # | A | # |
| p[i] | 0 | 1 | 0 | 1 | 0 | 5 | 0 | 1 | 0 | 1 | 0 |
| (p[i]+1)/2 | 0 | 1 | 0 | 1 | 0 | 3 | 0 | 1 | 0 | 1 | 0 |

i=5(C)에서 직접 확장해 p=5, right=10이 된다. i=6..9는 `right` 안쪽이라 `p[mirror]`가 초기값이 되고 추가 확장은 일어나지 않는다. i=10은 `right`와 같아 `i < right`가 거짓이므로 p=0으로 시작한다. 합계는 7이며 실제 회문 부분 문자열 A, B, C, B, A, BCB, ABCBA의 7개와 일치한다.

### 오개념과 대안

부분 문자열(연속)과 부분 수열(비연속)을 혼동하면 문제가 달라진다. 이 문제는 연속 구간만 센다. 또한 p[i]는 변환 문자열 기준 반경이지 원본 기준 회문 개수가 아니므로 반드시 (p[i]+1)/2로 환산해야 한다.

대안으로 문자열 해싱과 이분 탐색으로 각 중심의 반경을 구하면 O(N log N)이 되고 해시 충돌 위험이 있다. 접미사 배열과 LCP를 쓰면 구현이 훨씬 무겁다. 정확한 개수만 필요하고 N이 2,000,000이라면 Manacher가 가장 짧고 안전한 선택이다. 반대로 서로 다른 회문의 개수가 필요하면 Manacher 단독으로는 부족하고 팰린드롬 트리(Eertree) 같은 자료구조를 고려한다.

## C++ 코드와 설명

아래 코드는 Manacher 알고리즘을 적용해 문제를 해결한 최적화된 예시 C++ 코드이다. 각 라인에 주석을 달아 동작을 상세히 설명하겠다.

```cpp
// 출처: 42jerrykim.github.io, 백준 16163번 Manacher 풀이
#include <bits/stdc++.h>
using namespace std;

// Manacher 알고리즘을 사용해 문자열에서 부분 문자열 중
// 팰린드롬인 것의 총 개수를 O(N) 복잡도로 구하는 예시 코드이다.

// 문자열 s를 입력받아 회문 부분 문자열의 총 개수를 반환하는 함수이다.
long long countPalindromes(const string &s) {
    // 1. 구분자 '#'을 삽입한 문자열 T를 만든다.
    //    예: "ABC" -> "#A#B#C#"
    string T;
    T.push_back('#');
    for (char c : s) {
        T.push_back(c);
        T.push_back('#');
    }

    // 2. 변환 문자열 T의 길이 n과,
    //    각 위치에서의 팰린드롬 '반지름' 값을 저장할 p 배열을 선언한다.
    int n = (int)T.size();
    vector<int> p(n, 0);

    // 3. center와 right는 팰린드롬 중심과
    //    해당 중심 기준으로 가장 오른쪽으로 뻗어 있는 범위를 나타낸다.
    int center = 0, right = 0;
    long long result = 0;

    // 4. Manacher 알고리즘 메인 루프
    for (int i = 0; i < n; i++) {
        // mirror는 i에 대해 center 기준 반대편 인덱스이다.
        int mirror = 2 * center - i;

        // i가 right 범위 내에 있다면, p[i]의 초기값을
        // mirror의 p값과 (right - i) 중 작은 값으로 설정한다.
        if (i < right) {
            p[i] = min(right - i, p[mirror]);
        }

        // 5. i를 중심으로 좌우를 확장하며 팰린드롬 길이를 갱신한다.
        while (i - p[i] - 1 >= 0 && i + p[i] + 1 < n
               && T[i - p[i] - 1] == T[i + p[i] + 1]) {
            p[i]++;
        }

        // 6. 새로 구한 팰린드롬이 right 경계를 넘어선다면,
        //    center와 right를 갱신한다.
        if (i + p[i] > right) {
            center = i;
            right = i + p[i];
        }

        // 7. result에 (p[i] + 1) / 2를 더한다.
        //    (p[i] + 1) / 2는 원본 문자열에서의 팰린드롬 개수에 해당한다.
        result += (p[i] + 1) / 2;
    }

    // 8. 모든 중심에서의 값을 더한 result가 곧
    //    주어진 문자열 s에서의 회문 부분 문자열의 총 개수이다.
    return result;
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    cin >> s;

    cout << countPalindromes(s) << "\n";
    return 0;
}
```

## Python 코드와 설명

아래는 동일한 로직을 Python으로 구현한 최적화 버전이다. C++ 코드와 마찬가지로 Manacher 알고리즘을 활용해 O(N) 복잡도로 결과를 도출한다. 각 라인에 주석을 달아 동작을 상세히 설명하였다.

```python
# 출처: 42jerrykim.github.io, 백준 16163번 Manacher 풀이
def count_palindromes(s):
    # 1. 구분자 '#'을 삽입한 문자열 T를 만든다.
    #    예: "ABC" -> "#A#B#C#"
    T = '#' + '#'.join(s) + '#'
    
    n = len(T)
    p = [0] * n  # 각 위치에서 팰린드롬 '반지름'을 저장할 리스트
    center = 0
    right = 0
    result = 0
    
    # 2. Manacher 알고리즘으로 팰린드롬 길이 계산
    for i in range(n):
        mirror = 2 * center - i  # i에 대해 center 기준 반대편 인덱스

        if i < right:
            p[i] = min(right - i, p[mirror])
        
        # 3. 중심 i에서 좌우 확장
        while i - p[i] - 1 >= 0 and i + p[i] + 1 < n \
              and T[i - p[i] - 1] == T[i + p[i] + 1]:
            p[i] += 1
        
        # 4. 팰린드롬이 오른쪽 경계를 넘으면 center, right 업데이트
        if i + p[i] > right:
            center = i
            right = i + p[i]
        
        # 5. (p[i] + 1) // 2를 더해 원본 문자열에서의 회문 개수 반영
        result += (p[i] + 1) // 2
    
    return result

def main():
    import sys
    input_str = sys.stdin.readline().strip()
    print(count_palindromes(input_str))

if __name__ == "__main__":
    main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **최소 입력** | N=1 또는 빈 입력 | 반복문 범위·예외 처리 확인 |
| **오버플로우** | N=2,000,000이면 답이 약 2×10¹²로 $2^{31}$ 초과 | `long long` (C++) 사용, Python은 자동 확장 |

## 복잡도 분석

| 구분 | 복잡도 | 근거 |
|---|---|---|
| 시간 | O(N) | `right`의 단조 증가로 문자 비교 횟수가 변환 길이 2N+1에 비례 |
| 공간 | O(N) | 변환 문자열 T와 반경 배열 p |

## 결론

이 글을 읽은 뒤에는 다음을 스스로 설명할 수 있어야 한다. 구분자 삽입이 필요한 이유, `min(right - i, p[mirror])`가 안전한 이유, 전체가 O(N)인 이유, 해시·접미사 배열 대비 Manacher의 장단점이다.

## 참고 문헌 및 출처

- 문제: [백준 16163번](https://www.acmicpc.net/problem/16163)
- Manacher, G. (1975). A New Linear-Time On-Line Algorithm for Finding the Smallest Initial Palindrome of a String. Journal of the ACM 22(3).
