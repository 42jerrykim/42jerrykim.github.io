---
title: "[Algorithm] C++ / Python 백준 7523번: Gauß"
description: "백준 7523번 Gauß는 n부터 m까지의 정수 합을 구하는 문제다. 첫 항과 끝 항을 짝짓는 등차수열 합 공식의 유도, 32비트 곱셈 오버플로와 나눗셈 순서의 함정, 음수 구간 코너 케이스를 C++·Python 코드로 정리한다."
categories: 
- Algorithm
- Mathematics
- Arithmetic
tags:
- Math(수학)
- Implementation(구현)
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- C
- Coding-Test(코딩테스트)
- Code-Quality(코드품질)
- Python
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- IO(Input/Output)
- Stdin
- Stdout
- Comparison(비교)
- Brute-Force(완전탐색)
- Prefix-Sum
- Readability
- Type-Safety
- Gauss
- Arithmetic-Series
image: "wordcloud.png"
date: 2024-10-25
lastmod: 2024-10-25
---

연속한 정수의 합을 닫힌 식으로 구하는 수학·구현 문제다. 공식 자체는 익숙하지만, 이 글에서는 공식이 음수 구간에서도 성립하는 이유와 입력이 `int`에 들어가는데도 64비트 정수가 필요한 이유를 확인한다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/7523](https://www.acmicpc.net/problem/7523)

**문제 요약**: 테스트 케이스마다 두 정수 `n`, `m`이 주어지면 `n` 이상 `m` 이하인 모든 정수의 합을 구한다. 첫 줄에는 테스트 케이스의 개수가 주어진다. 각 케이스는 `Scenario #i:` 한 줄(i는 1부터)과 합 한 줄로 출력하고, 케이스 사이에는 빈 줄을 둔다.

**제한 조건**:
- 시간 제한: 1초
- 메모리 제한: 128MB
- 입력 범위: $-10^9 \le n \le m \le 10^9$

## 입출력 예제

**입력 1**:

```text
3
1 100
-11 10
-89173 938749341
```

**출력 1**:

```text
Scenario #1:
5050

Scenario #2:
-11

Scenario #3:
440625159107385260
```

두 번째 케이스는 $-10$부터 $10$까지가 서로 상쇄되어 $-11$만 남는다. 세 번째 케이스의 답은 32비트 정수의 범위를 훨씬 넘는다.

## 접근 방식

### 짝짓기로 공식 유도하기

반복문으로 더하면 한 케이스에서 최대 $2 \times 10^9 + 1$개의 항을 처리해야 한다. 1초 제한에서는 기대하기 어려운 규모이고, 테스트 케이스 수의 상한도 문제에 명시되어 있지 않으므로 항의 개수와 무관한 식이 필요하다.

합 $S$를 한 번은 `n`부터 `m` 방향으로, 한 번은 `m`부터 `n` 방향으로 적어 같은 자리끼리 더해 보자. 왼쪽에서 한 칸 갈 때 값이 1 늘면 반대 방향의 값은 1 줄기 때문에, 모든 자리의 합이 $n+m$으로 같다. 자리의 수는 $c = m-n+1$이므로 $2S = c(n+m)$이다.

$$
S = \frac{(m-n+1)(n+m)}{2}
$$

이 논증은 항의 부호를 가정하지 않으므로 음수 구간이나 0을 걸치는 구간에도 그대로 적용된다. `n=1`, `m=4`라면 아래처럼 네 자리의 합이 모두 5이고, $S = 4 \times 5 / 2 = 10$이다.

| 방향 | 1번째 | 2번째 | 3번째 | 4번째 |
|:---:|:---:|:---:|:---:|:---:|
| 정방향 | 1 | 2 | 3 | 4 |
| 역방향 | 4 | 3 | 2 | 1 |
| 자리별 합 | 5 | 5 | 5 | 5 |

2로 나누는 연산은 항상 나누어떨어진다. 항의 개수 $c$와 $n+m$을 더하면 $2m+1$로 홀수이므로 둘 중 정확히 하나가 짝수이고, 따라서 곱은 짝수다.

```mermaid
flowchart TD
    A["T 입력"] --> B["케이스마다 n, m 입력"]
    B --> C["항의 개수 c = m - n + 1"]
    C --> D["S = c * (n + m) / 2"]
    D --> E["Scenario 번호와 S 출력"]
    E --> F{"남은 케이스가 있는가"}
    F -->|"예"| B
    F -->|"아니오"| G["종료"]
```

### 64비트 정수가 필요한 지점

흔한 오해는 "`n`과 `m`이 $\pm 10^9$ 이내라 `int`에 들어가니 `int`로 계산해도 된다"는 것이다. 입력값은 물론 `c`(최대 $2 \times 10^9+1$)와 `n+m`(절댓값 최대 $2 \times 10^9$)도 32비트 `int`에 들어가지만, **둘의 곱**은 들어가지 않는다. 결과를 `long long` 변수에 담아도 피연산자가 모두 `int`이면 곱셈은 `int`로 먼저 수행되며, [부호 있는 정수의 오버플로는 정의되지 않은 동작](https://en.cppreference.com/w/cpp/language/operator_arithmetic)이다. 그래서 `n`과 `m`부터 `long long`으로 선언한다.

`long long`으로는 충분하다. 입력 범위에서 곱의 절댓값은 최대 $10^9(10^9+1)$, 약 $10^{18}$이며 부호 있는 64비트의 상한인 약 $9.2 \times 10^{18}$보다 작다. Python의 `int`는 [정밀도 제한이 없어](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex) 별도 처리가 필요 없다.

또 하나의 함정은 나눗셈 순서다. 중간값을 줄이려고 `(n + m) / 2 * c`처럼 먼저 나누면 `n+m`이 홀수일 때 소수 부분이 버려진다. `n=1`, `m=2`에서 정답은 3이지만 이 식은 2를 낸다. 곱한 뒤에 나눠야 한다.

### 다른 방법과의 비교

$P(k) = k(k+1)/2$를 정의하면 $P(k) - P(k-1) = k$가 모든 정수 `k`에서 성립한다. 따라서 누적합의 차 $P(m) - P(n-1)$로도 답을 구할 수 있고, 음수를 위한 분기가 필요 없다.

| 방법 | 케이스당 시간 | 판단 |
|---|---|---|
| 반복문으로 직접 합산 | $O(m-n+1)$ | 구간이 짧거나, 항이 규칙 없는 값이라 식이 없을 때만 쓴다 |
| 누적합의 차 $P(m)-P(n-1)$ | $O(1)$ | `P`를 이미 함수로 갖고 있을 때 편하다 |
| 짝짓기 공식 | $O(1)$ | 식 하나로 끝나므로 이 문제에서 선택한다 |

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(T)$ | 케이스당 $O(1)$ |
| **추가 공간 (C++)** | $O(1)$ | 케이스를 하나씩 읽고 바로 출력한다 |
| **추가 공간 (Python)** | $O(T)$ | 입력 전체를 한 번에 읽어 토큰 목록으로 보관한다 |

## 구현 코드

### C++

출력 형식의 빈 줄은 각 케이스 뒤에 `\n\n`을 붙여 만든다. 이렇게 하면 마지막 케이스 뒤에도 빈 줄이 하나 남는다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>
using namespace std;

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    cin >> T;
    for(int tc = 1; tc <= T; tc++){
        long long n, m;
        cin >> n >> m;
        long long count = m - n + 1;
        long long sum = count * (n + m) / 2;
        cout << "Scenario #" << tc << ":\n" << sum << "\n\n";
    }
}
```

### C 스타일 입출력 버전

같은 계산을 `<stdio.h>`의 `scanf`와 `printf`로 작성한 버전이다. `long long`의 서식 지정자는 `%lld`이며, `%d`를 쓰면 형식과 인자 타입이 어긋난다. C 컴파일러로도 빌드할 수 있다.

```c
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <stdio.h>

int main(void){
    int T;
    scanf("%d", &T);
    for(int tc = 1; tc <= T; tc++){
        long long n, m;
        scanf("%lld %lld", &n, &m);
        long long count = m - n + 1;
        long long sum = count * (n + m) / 2;
        printf("Scenario #%d:\n%lld\n\n", tc, sum);
    }
    return 0;
}
```

### Python

정수 나눗셈 `//`를 써야 한다. `/`는 `float`를 반환하므로 세 번째 예제처럼 큰 답에서는 정밀도가 손실되고 출력 형식도 달라진다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

def main():
    data = sys.stdin.read().split()
    t = int(data[0])
    for tc in range(1, t + 1):
        n = int(data[2 * tc - 1])
        m = int(data[2 * tc])
        total = (m - n + 1) * (n + m) // 2
        print(f"Scenario #{tc}:\n{total}\n")

if __name__ == "__main__":
    main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 입력 예 | 기대값 | 확인할 점 |
|---|---|---|---|
| 항이 하나 | `7 7` | 7 | `count`에 `+1`이 빠지면 0이 된다 |
| 음수 구간 | `-5 -3` | -12 | 음수에도 같은 식을 쓴다 |
| 0에 대칭 | `-1000000000 1000000000` | 0 | `n+m`이 0이다 |
| 최댓값 쪽 | `0 1000000000` | 500000000500000000 | 32비트 곱셈이면 틀린다 |
| 최솟값 쪽 | `-1000000000 0` | -500000000500000000 | 부호가 유지되어야 한다 |

## 이 글을 읽은 후 달성해야 할 목표

- 정방향과 역방향의 짝짓기로 $2S = (m-n+1)(n+m)$을 설명할 수 있다.
- 곱이 항상 짝수인 이유를 홀짝성으로 설명할 수 있다.
- 입력은 `int` 범위인데 계산에는 `long long`이 필요한 이유를 최댓값으로 보일 수 있다.
- 먼저 나누는 식이 틀리는 반례를 제시할 수 있다.
- 반복 합산과 닫힌 식 중 어느 것을 쓸지 항의 규칙성과 구간 길이로 판단할 수 있다.

## 참고 문헌 및 출처

- [백준 7523번 문제](https://www.acmicpc.net/problem/7523)
- [Arithmetic progression (Wikipedia)](https://en.wikipedia.org/wiki/Arithmetic_progression) — 등차수열의 합 공식
- [Arithmetic operators (cppreference)](https://en.cppreference.com/w/cpp/language/operator_arithmetic) — 정수 오버플로 규칙
- [Numeric Types (Python 문서)](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex) — `int`의 무제한 정밀도
