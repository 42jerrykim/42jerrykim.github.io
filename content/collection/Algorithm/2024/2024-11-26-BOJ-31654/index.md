---
title: "[Algorithm] C++/Python 백준 31654번 : Adding Trouble"
description: "백준 31654번 Adding Trouble은 A+B가 C와 같은지 판정하는 구현 문제입니다. 입력 범위의 경계값을 계산해 32비트 int로 충분한 이유를 확인하고, C++·Python 풀이와 흔한 오해, 출력 형식 실수와 반례를 정리합니다."
categories:
- Algorithm
- Mathematics
- Implementation
tags:
- Algorithm(알고리즘)
- BOJ(백준)
- Baekjoon
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- Coding-Test(코딩테스트)
- Editorial(에디토리얼)
- Implementation(구현)
- Math(수학)
- C++
- Python
- Time-Complexity(시간복잡도)
- Space-Complexity(공간복잡도)
- Complexity-Analysis(복잡도분석)
- Edge-Cases(엣지케이스)
- Pitfalls(함정)
- Counterexample(반례)
- Precondition(전제조건)
- IO(Input/Output)
- Stdin
- Stdout
- Beginner
- Fundamentals(기초)
- Tutorial(튜토리얼)
- Guide(가이드)
- Programming-Language(프로그래밍언어)
- Static-Typing(정적타입)
- Dynamic-Typing(동적타입)
image: "wordcloud.png"
date: 2024-11-26
lastmod: 2024-11-26
---

백준 31654번 "Adding Trouble"은 덧셈 결과가 맞는지 판정하는 입문 수준의 구현 문제다. 풀이는 비교문 하나로 끝나지만, "입력이 $10^9$까지니까 `long long`이 필요한가"를 경계값으로 직접 따져 보는 연습에 알맞다. 결론부터 말하면 이 문제의 범위에서는 32비트 `int`로 충분하다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/31654](https://www.acmicpc.net/problem/31654)

**원 출처**: University of Alberta Programming Contest, UAPC 2023 Division 2 A번 ([Kattis: Adding Trouble](https://open.kattis.com/problems/addingtrouble))

**문제 요약**: 세 정수 $A$, $B$, $C$가 한 줄에 공백으로 구분되어 주어진다. $A + B = C$이면 `correct!`를, 그렇지 않으면 `wrong!`을 출력한다.

**제한 조건**:

- 시간 제한: 1초
- 메모리 제한: 1024MB
- 입력 범위: $-10^9 \le A, B, C \le 10^9$

## 입출력 예제

| 입력 | 출력 | 확인하는 내용 |
|---|---|---|
| `2 3 5` | `correct!` | 합이 일치하는 기본 경우 |
| `1 1 3` | `wrong!` | 합이 일치하지 않는 경우 |
| `-1 1 0` | `correct!` | 음수가 섞여 합이 0이 되는 경우 |

## 접근 방식

문제가 요구하는 것은 등식 $A + B = C$의 참·거짓뿐이다. 반복이나 자료구조가 필요 없으므로, 세 값을 읽고 합을 한 번 계산해 $C$와 비교하면 된다. 정답의 정당성도 정의에서 바로 나온다. 프로그램이 `correct!`를 출력하는 조건이 문제의 등식과 글자 그대로 같기 때문이다. 다만 이 말은 컴퓨터가 계산한 `A + B`가 수학의 $A + B$와 같을 때만 성립하므로, 남는 질문은 자료형 하나다.

```mermaid
flowchart TD
    InputNode["A, B, C 입력"] --> SumNode["A + B 계산"]
    SumNode --> CheckNode{"합이 C와 같은가"}
    CheckNode -->|"예"| CorrectNode["correct! 출력"]
    CheckNode -->|"아니오"| WrongNode["wrong! 출력"]
```

### 자료형 판단: 경계값으로 계산하기

자료형을 고를 때는 입력 하나의 크기가 아니라 <strong>중간 계산값이 가질 수 있는 최대 크기</strong>를 봐야 한다. $A$와 $B$가 모두 $10^9$이면 합은 $2 \times 10^9$이고, 모두 $-10^9$이면 $-2 \times 10^9$이다. 32비트 부호 있는 정수의 범위는 $-2{,}147{,}483{,}648$부터 $2{,}147{,}483{,}647$까지이므로, 가장 극단적인 합도 약 1억 4,700만의 여유를 두고 범위 안에 들어온다.

C++ 표준은 `int`의 크기를 최소 16비트로만 보장하고 정확한 폭은 구현에 맡긴다([cppreference: Fundamental types](https://en.cppreference.com/w/cpp/language/types)). 32비트라는 전제는 백준을 비롯한 일반적인 64비트 채점 환경의 데이터 모델에 기댄 것이다. Python의 `int`는 정밀도에 제한이 없어 이 고민 자체가 없다([Python 문서: Numeric Types](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex)).

| 상황 | 중간값의 최대 절댓값 | 32비트 `int` |
|---|---|---|
| 이 문제: 두 수의 합 | $2 \times 10^9$ | 충분 |
| 가정: 세 수의 합을 계산 | $3 \times 10^9$ | 부족, `long long` 필요 |
| 가정: 각 값이 $2 \times 10^9$까지 | $4 \times 10^9$ | 부족, `long long` 필요 |

아래 두 행은 문제를 바꿔 본 가정이다. C++에서 부호 있는 정수의 오버플로우는 정의되지 않은 동작이므로, 범위가 조금만 커져도 "값이 한 바퀴 돌 것"이라고 가정해서는 안 된다. `long long`을 써도 이 문제의 답은 같으며, 여유를 두는 습관으로 선택할 수는 있어도 정답의 필수 조건은 아니다.

## 복잡도 분석

입력 개수가 항상 세 개로 고정되어 있어 수행하는 연산 수도 일정하다. 저장하는 것도 정수 변수 세 개뿐이다.

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(1)$ | 덧셈 1회, 비교 1회 |
| **공간 복잡도** | $O(1)$ | 정수 변수 3개 |

## 구현 코드

### C++ (iostream)

가장 읽기 쉬운 형태다. 앞에서 계산한 대로 `int`를 사용하고, 조건 연산자로 두 출력 문자열 중 하나를 고른다. 출력이 한 번뿐이라 입출력 속도 설정은 필요하지 않다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>

int main() {
    int a, b, c;
    std::cin >> a >> b >> c;

    // |a + b| <= 2,000,000,000 이므로 32비트 int 범위 안이다
    std::cout << (a + b == c ? "correct!" : "wrong!") << '\n';
}
```

### C++ (C 스타일 입출력)

`<iostream>` 대신 `scanf`와 `puts`를 쓰는 변형이다. 알고리즘은 같고 입출력 함수만 다르다. `int`를 읽을 때의 서식 지정자는 `%d`이며, 타입을 `long long`으로 바꾼다면 `%lld`로 함께 바꿔야 한다. 둘이 어긋나면 정의되지 않은 동작이다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <cstdio>

int main() {
    int a, b, c;
    if (std::scanf("%d %d %d", &a, &b, &c) != 3) return 1;

    std::puts(a + b == c ? "correct!" : "wrong!");
}
```

### Python

한 줄 입력을 공백으로 나눠 정수로 바꾸면 된다. `input()`이 돌려주는 값은 문자열이므로 `int`로 변환하지 않으면 `+`가 덧셈이 아니라 문자열 연결이 되어, `2 3 5`가 `23`과 `5`의 비교로 바뀐다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
a, b, c = map(int, input().split())
print("correct!" if a + b == c else "wrong!")
```

## 코너 케이스 및 실수 포인트

이 문제에서 틀릴 만한 지점은 계산보다 형식과 전제에 있다. 출력 문자열에는 느낌표가 붙고 모두 소문자다. 또 $C$도 $10^9$ 이하이므로, $A$와 $B$의 합이 그보다 크면 어떤 $C$를 넣어도 답은 `wrong!`이다.

| 케이스 | 입력 | 기대 출력 | 주의할 점 |
|---|---|---|---|
| 양의 경계 | `1000000000 1000000000 1000000000` | `wrong!` | 합 $2 \times 10^9$을 `int`로 계산해도 안전 |
| 음의 경계 | `-1000000000 -1000000000 -1000000000` | `wrong!` | 합 $-2 \times 10^9$도 범위 안 |
| 경계에서 일치 | `1000000000 -1000000000 0` | `correct!` | 절댓값이 큰 두 수가 상쇄 |
| 모두 0 | `0 0 0` | `correct!` | 0을 별도 처리할 필요 없음 |
| 출력 형식 | `2 3 5` | `correct!` | `Correct!`나 `correct`는 오답 |

흔한 오해는 "제약에 $10^9$이 보이면 무조건 `long long`"이라는 규칙이다. 이 규칙은 안전한 쪽으로 틀리기 때문에 눈에 잘 띄지 않지만, 근거 없이 외우면 정작 세 수를 곱하는 문제처럼 `long long`으로도 부족한 경우를 놓친다. 필요한 것은 타입 암기가 아니라 최댓값 계산이다.

## 학습 목표 점검

이 글을 읽은 뒤에는 다음을 할 수 있어야 한다. 첫째, 입력 범위에서 중간 계산값의 최대 절댓값을 구해 `int`와 `long long` 중 무엇이 필요한지 설명할 수 있다. 둘째, C++ 표준이 보장하는 것과 채점 환경의 관례를 구분할 수 있다. 셋째, 문제의 범위를 바꿨을 때 같은 코드가 여전히 안전한지 판단할 수 있다.
