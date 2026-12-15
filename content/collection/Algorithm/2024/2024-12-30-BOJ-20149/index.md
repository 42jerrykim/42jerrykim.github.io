---
title: "[Algorithm] C++/Python 백준 20149번 : 선분 교차 3"
description: "이 글에서는 백준 20149번 '선분 교차 3' 문제를 C++과 Python으로 해결하는 방법을 다룹니다. CCW, 교차점 판정, 교차점 출력, 일직선 상 겹침 등 기하학 알고리즘의 필수 테크닉과 각종 예외처리 방법을 자세하게 설명합니다."
categories: 
- Algorithm
- Geometry
- Implementation
tags:
- Computational-Geometry
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Geometry
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Coding-Test(코딩테스트)
- Optimization(최적화)
- Python
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Math(수학)
- Numerical-Computing(수치계산)
- Baekjoon
- Reference(참고)
- Floating-Point(부동소수점)
- Precision(정밀도)
- Error-Handling(에러처리)
image: "index.png"
date: 2024-12-30
lastmod: 2024-12-30
---

본 글에서는 백준 20149번 "선분 교차 3" 문제를 다루어보려고 한다.  
2차원 평면 위에 주어진 두 선분의 교차 여부와, 교차한다면 교차점을 구하는 문제로, 기하학(Geometry)에서 자주 등장하는 주제이다.  
직선의 교차 공식(Line Intersection Formula)과 CCW(Counter Clockwise) 연산 등을 종합적으로 사용하기에, 기하 알고리즘 연습에 좋은 예제라 할 수 있다.

문제 : [https://www.acmicpc.net/problem/20149](https://www.acmicpc.net/problem/20149)

## 문제 설명

백준 20149번 "선분 교차 3" 문제는, 2차원 좌표 평면상 두 선분이 주어졌을 때 이들이 교차하는지 판정하고, 만약 교차한다면 교차점을 출력하는 과정을 요구하는 문제이다.

구체적인 입력으로, 첫 번째 줄에 선분 \( L_1 \)의 양 끝점 \((x_1, y_1), (x_2, y_2)\), 두 번째 줄에 선분 \( L_2 \)의 양 끝점 \((x_3, y_3), (x_4, y_4)\)가 주어진다. 모든 좌표는 \(-1,000,000 \le x_i, y_i \le 1,000,000\) 범위를 만족하는 정수이다. 문제에서 ‘선분의 길이는 0보다 크다’고 명시되어 있으므로, 실제 입력된 선분이 ‘점’인 경우는 고려하지 않아도 된다.

출력은 먼저 두 선분이 교차한다면 1, 아니면 0을 한 줄에 출력한다. 만약 교차한다면, 그 교차점이 하나뿐인 경우(즉, 점 교차)에는 교차점의 \( x \)좌표와 \( y \)좌표를 10^-9 오차 범위 내에서 출력한다. 만약 두 선분이 일직선 상에 놓여 있어 선분 구간이 겹치되, 그 겹치는 구간이 한 점을 넘어서는 경우(즉, 무한히 많은 교집합)에는 교차점 좌표를 따로 출력하지 않는다.

이 문제가 까다로운 이유는 교차의 형태가 여러 가지라는 점이다. 서로 다른 직선 위에서 내부가 만나는 일반 교차, 한 선분의 끝점이 다른 선분 위에 놓이는 끝점 접촉, 평행해서 만나지 않는 경우, 같은 직선 위에서 구간이 겹치거나 한 점에서만 닿거나 떨어져 있는 경우가 모두 출력 규칙을 다르게 만든다. 출력 형식도 교차 여부 한 줄과 교차점 한 줄로 나뉘어 있어, 판정 단계와 좌표 계산 단계를 분리해서 설계해야 한다.

## 입출력 예제

공식 예제 가운데 분기를 가장 잘 보여 주는 세 개를 고른다. 두 선분은 각각 첫째 줄과 둘째 줄에 주어진다.

```text
입력 1        출력 1
1 1 5 5       1
1 5 5 1       3 3

입력 3        출력 3
1 1 5 5       1
5 5 1 1

입력 10       출력 10
2 8 9 23      1
1 10 9 8      2.7313432835820897 9.5671641791044770
```

예제 1은 일반 교차라 교차점을 출력하고, 예제 3은 같은 직선 위에서 선분이 완전히 겹쳐 1만 출력한다. 예제 10은 교차점이 정수가 아닌 경우로, 출력 자릿수가 달라도 오차 10<sup>-9</sup> 이내면 정답으로 처리된다.

## 학습 목표

이 글을 읽고 나면 외적 부호로 방향을 판정하는 CCW를 직접 구현하고, 선분 교차 판정에서 일반 교차와 끝점 접촉·collinear를 구분해 처리할 수 있어야 한다. 또한 교차점 공식을 정수 분자·분모로 계산해 오버플로 한계를 판단하고, 출력 정밀도가 문제 조건(오차 10<sup>-9</sup>)을 만족하는지 근거를 들어 설명할 수 있어야 한다.

## 접근 방식

기본 도구는 CCW다. 세 점 A, B, C에 대해 외적 \((B - A) \times (C - A)\)의 부호가 양수면 반시계, 음수면 시계, 0이면 일직선이다. 두 선분 AB와 CD가 교차하려면 C와 D가 직선 AB의 서로 반대편에 있고, 동시에 A와 B가 직선 CD의 서로 반대편에 있어야 한다. 즉 \(\text{CCW}(A,B,C) \times \text{CCW}(A,B,D) < 0\)이고 \(\text{CCW}(C,D,A) \times \text{CCW}(C,D,B) < 0\)이면 내부에서 만나는 일반 교차다.

곱이 0이 되는 경우는 일반 교차 조건만으로는 판정할 수 없다. CCW가 0이라는 것은 그 점이 상대 선분의 연장선 위에 있다는 뜻일 뿐, 선분 위에 있다는 뜻은 아니기 때문이다. 그래서 끝점이 직선 위에 있을 때는 그 점이 상대 선분의 x·y 범위 안에 들어오는지를 추가로 확인한다. 이 범위 검사가 연장선 위에 있지만 선분 밖인 점을 걸러내는 역할을 한다. 네 CCW가 모두 0이면 두 선분이 같은 직선 위에 있으므로, 두 선분의 x 범위 교집합과 y 범위 교집합이 한 점으로 줄어드는 경우에만 그 점을 출력하고 구간이 겹치면 좌표를 출력하지 않는다. 네 점이 한 직선 위에 있으면 CCW 곱이 항상 0이라 떨어진 선분도 0 이하 조건을 통과하므로, collinear를 곱 판정에 맡기지 않고 범위 비교로 분리하는 것이다.

일반 교차일 때의 좌표는 두 직선의 교차점 공식으로 구한다. 선분 AB를 \((x_1,y_1),(x_2,y_2)\), CD를 \((x_3,y_3),(x_4,y_4)\)라 하면 분모는 \(\text{denom} = (x_1 - x_2)(y_3 - y_4) - (y_1 - y_2)(x_3 - x_4)\)이고, 분자는 \(x = \frac{(x_1 y_2 - y_1 x_2)(x_3 - x_4) - (x_1 - x_2)(x_3 y_4 - y_3 x_4)}{\text{denom}}\), \(y = \frac{(x_1 y_2 - y_1 x_2)(y_3 - y_4) - (y_1 - y_2)(x_3 y_4 - y_3 x_4)}{\text{denom}}\)이다. 이 공식은 두 직선의 일반형 방정식을 연립해 푼 결과이며 Cramer 공식으로도 유도된다. 분자와 분모를 모두 정수로 계산하고 마지막에 한 번만 나눗셈을 하므로, 중간 단계의 반올림 오차가 쌓이지 않는다.

## 판정 흐름과 케이스별 출력

```mermaid
flowchart TD
    S["입력: 선분 AB, CD"] --> Q{"일반 교차 조건<br/>CCW 곱 둘 다 &lt; 0"}
    Q -->|"예"| G["출력 1 + 교차점 공식 좌표"]
    Q -->|"아니오"| E{"끝점이 상대 선분의<br/>x·y 범위 안에 있는가"}
    E -->|"아니오"| N["출력 0"]
    E -->|"예"| C{"네 CCW가 모두 0인가"}
    C -->|"아니오"| T["출력 1 + 교차점 공식 좌표"]
    C -->|"예"| R{"x·y 범위 교집합이<br/>한 점인가"}
    R -->|"예"| P["출력 1 + 그 점 좌표"]
    R -->|"아니오"| O["출력 1만 (구간 겹침)"]
```

| 케이스 | 예시 | 출력 |
|---|---|---|
| 일반 교차 | (0,0)-(2,2)와 (0,2)-(2,0) | 1, 교차점 (1, 1) |
| 끝점 접촉 | (0,0)-(1,1)와 (1,1)-(2,0) | 1, 교차점 (1, 1) |
| 같은 직선, 한 점 접촉 | (0,0)-(1,1)와 (1,1)-(2,2) | 1, 교차점 (1, 1) |
| 같은 직선, 구간 겹침 | (0,0)-(2,2)와 (1,1)-(3,3) | 1만 출력 |
| 같은 직선, 떨어짐 | (0,0)-(1,1)와 (2,2)-(3,3) | 0 |
| 평행 | (0,0)-(1,0)와 (0,1)-(1,1) | 0 |

## C++ 코드와 설명

아래는 문제 해결을 위한 C++ 코드이다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <bits/stdc++.h>
using namespace std;

// 점을 표현하는 구조체이다.
struct Point {
    long long x, y;
};

// CCW 함수: 세 점 A, B, C에 대한 외적 결과의 부호를 반환한다.
long long ccw(const Point& A, const Point& B, const Point& C) {
    // (B - A) x (C - A)
    long long cross = (B.x - A.x) * (C.y - A.y)
                    - (B.y - A.y) * (C.x - A.x);
    if (cross > 0) return 1;   // 반시계
    if (cross < 0) return -1;  // 시계
    return 0;                  // 일직선
}

// 두 선분(AB, CD)의 교차 여부를 ccw 로 확인하는 함수이다.
bool isIntersect(const Point &A, const Point &B,
                 const Point &C, const Point &D) {
    long long ccwAB_C = ccw(A, B, C);
    long long ccwAB_D = ccw(A, B, D);
    long long ccwCD_A = ccw(C, D, A);
    long long ccwCD_B = ccw(C, D, B);

    // 일직선 아닌 경우
    if (ccwAB_C * ccwAB_D < 0 && ccwCD_A * ccwCD_B < 0) {
        return true;
    }

    // 이하 ccw = 0인 경우(끝점이 걸치는지)
    // 선분 AB 위에 C가 있는지
    if (ccwAB_C == 0 &&
        min(A.x,B.x) <= C.x && C.x <= max(A.x,B.x) &&
        min(A.y,B.y) <= C.y && C.y <= max(A.y,B.y)) {
        return true;
    }
    // 선분 AB 위에 D가 있는지
    if (ccwAB_D == 0 &&
        min(A.x,B.x) <= D.x && D.x <= max(A.x,B.x) &&
        min(A.y,B.y) <= D.y && D.y <= max(A.y,B.y)) {
        return true;
    }
    // 선분 CD 위에 A가 있는지
    if (ccwCD_A == 0 &&
        min(C.x,D.x) <= A.x && A.x <= max(C.x,D.x) &&
        min(C.y,D.y) <= A.y && A.y <= max(C.y,D.y)) {
        return true;
    }
    // 선분 CD 위에 B가 있는지
    if (ccwCD_B == 0 &&
        min(C.x,D.x) <= B.x && B.x <= max(C.x,D.x) &&
        min(C.y,D.y) <= B.y && B.y <= max(C.y,D.y)) {
        return true;
    }
    return false;
}

// 두 직선(AB, CD)의 교차점을 구한다(선분 아님).
// 평행하지 않다고 가정했을 때만 이 함수를 호출해야 안전하다.
bool getLineIntersection(const Point &A, const Point &B,
                         const Point &C, const Point &D,
                         long double &x, long double &y) {
    long long denom = (A.x - B.x) * (C.y - D.y)
                    - (A.y - B.y) * (C.x - D.x);
    if (denom == 0) {
        // 평행 or 일치
        return false;
    }
    long long numeratorX = ( (A.x * B.y - A.y * B.x) * (C.x - D.x)
                           - (A.x - B.x) * (C.x * D.y - C.y * D.x) );
    long long numeratorY = ( (A.x * B.y - A.y * B.x) * (C.y - D.y)
                           - (A.y - B.y) * (C.x * D.y - C.y * D.x) );

    x = (long double)numeratorX / (long double)denom;
    y = (long double)numeratorY / (long double)denom;
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    Point A,B,C,D;
    cin >> A.x >> A.y >> B.x >> B.y;
    cin >> C.x >> C.y >> D.x >> D.y;

    // 교차 여부 먼저 판정한다.
    bool intersect = isIntersect(A, B, C, D);

    // 교차 여부 출력
    if(!intersect) {
        cout << 0 << "\n";
        return 0;
    } 
    cout << 1 << "\n";

    // 교차한다면 점 하나에서 만나는지(=교차점이 유일한지), 아니면 선분 일부가 겹치는지 판단한다.
    // ccw 값을 다시 구해 collinear 여부를 확인한다.
    long long ccwAB_C = ccw(A, B, C);
    long long ccwAB_D = ccw(A, B, D);
    long long ccwCD_A = ccw(C, D, A);
    long long ccwCD_B = ccw(C, D, B);

    bool collinear = (ccwAB_C == 0 && ccwAB_D == 0 && ccwCD_A == 0 && ccwCD_B == 0);

    if (collinear) {
        // 일직선상에 놓여 있음: x,y 범위가 겹치는지 확인한다.
        long long leftX  = max(min(A.x,B.x), min(C.x,D.x));
        long long rightX = min(max(A.x,B.x), max(C.x,D.x));
        long long bottomY= max(min(A.y,B.y), min(C.y,D.y));
        long long topY   = min(max(A.y,B.y), max(C.y,D.y));

        // 만약 한 점에서만 만난다면(즉, x범위와 y범위가 정확히 일치하는 1점)
        if (leftX == rightX && bottomY == topY) {
            cout << fixed << setprecision(9) 
                 << (long double)leftX << " " << (long double)bottomY << "\n";
        }
        // 그 외 여러 점 겹침이면 추가 출력 없음
    } else {
        // 일직선이 아닌 상황 → 직선 교차점은 최대 1개임
        long double ix, iy;
        if (getLineIntersection(A, B, C, D, ix, iy)) {
            cout << fixed << setprecision(9) << ix << " " << iy << "\n";
        }
    }
    return 0;
}
```

## Python 코드와 설명

다음은 동일한 로직을 Python으로 옮긴 예시이다. 실수 연산은 float를 쓰지만, 파이썬은 내부적으로 double 정밀도를 가지므로 적절히 계산 가능하다. 필요한 경우 `decimal` 모듈을 사용할 수도 있다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
import sys

input = sys.stdin.readline

class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

def ccw(A, B, C):
    # (B - A) x (C - A)
    cross = (B.x - A.x)*(C.y - A.y) - (B.y - A.y)*(C.x - A.x)
    if cross > 0:
        return 1   # 반시계
    elif cross < 0:
        return -1  # 시계
    else:
        return 0    # 일직선

def isIntersect(A, B, C, D):
    ccwAB_C = ccw(A, B, C)
    ccwAB_D = ccw(A, B, D)
    ccwCD_A = ccw(C, D, A)
    ccwCD_B = ccw(C, D, B)

    # 두 선분이 일직선이 아닌 경우
    if ccwAB_C*ccwAB_D < 0 and ccwCD_A*ccwCD_B < 0:
        return True
    
    # 일직선 or 끝점이 맞닿을 때
    if ccwAB_C == 0 and min(A.x,B.x) <= C.x <= max(A.x,B.x) and min(A.y,B.y) <= C.y <= max(A.y,B.y):
        return True
    if ccwAB_D == 0 and min(A.x,B.x) <= D.x <= max(A.x,B.x) and min(A.y,B.y) <= D.y <= max(A.y,B.y):
        return True
    if ccwCD_A == 0 and min(C.x,D.x) <= A.x <= max(C.x,D.x) and min(C.y,D.y) <= A.y <= max(C.y,D.y):
        return True
    if ccwCD_B == 0 and min(C.x,D.x) <= B.x <= max(C.x,D.x) and min(C.y,D.y) <= B.y <= max(C.y,D.y):
        return True

    return False

def getLineIntersection(A, B, C, D):
    denom = (A.x - B.x)*(C.y - D.y) - (A.y - B.y)*(C.x - D.x)
    if denom == 0:
        return None  # 평행 or 일치
    numeratorX = ((A.x*B.y - A.y*B.x)*(C.x - D.x) 
                  - (A.x - B.x)*(C.x*D.y - C.y*D.x))
    numeratorY = ((A.x*B.y - A.y*B.x)*(C.y - D.y)
                  - (A.y - B.y)*(C.x*D.y - C.y*D.x))

    x = numeratorX/denom
    y = numeratorY/denom
    return (x, y)

def main():
    x1,y1,x2,y2 = map(int, input().split())
    x3,y3,x4,y4 = map(int, input().split())

    A, B, C, D = Point(x1,y1), Point(x2,y2), Point(x3,y3), Point(x4,y4)

    intersect = isIntersect(A,B,C,D)
    if not intersect:
        print(0)
        return
    print(1)

    ccwAB_C = ccw(A,B,C)
    ccwAB_D = ccw(A,B,D)
    ccwCD_A = ccw(C,D,A)
    ccwCD_B = ccw(C,D,B)

    collinear = (ccwAB_C == 0 and ccwAB_D == 0 and ccwCD_A == 0 and ccwCD_B == 0)

    if collinear:
        leftX  = max(min(A.x,B.x), min(C.x,D.x))
        rightX = min(max(A.x,B.x), max(C.x,D.x))
        bottomY= max(min(A.y,B.y), min(C.y,D.y))
        topY   = min(max(A.y,B.y), max(C.y,D.y))

        if leftX == rightX and bottomY == topY:
            print(f"{float(leftX):.9f} {float(bottomY):.9f}")
    else:
        res = getLineIntersection(A,B,C,D)
        if res is not None:
            print(f"{res[0]:.9f} {res[1]:.9f}")

if __name__ == "__main__":
    main()
```

## 복잡도와 정밀도

시간 복잡도와 공간 복잡도는 모두 O(1)이다. CCW 4회와 범위 비교, 교차점 계산 1회로 끝나며 점 네 개와 상수 개의 변수만 쓰기 때문이다. 오버플로 관점에서 가장 위험한 값은 교차점 분자다. \(\lvert x_1 y_2 - y_1 x_2\rvert\)가 최대 2×10<sup>12</sup>이고 \(\lvert x_3 - x_4\rvert\)가 최대 2×10<sup>6</sup>이므로 각 항은 최대 4×10<sup>18</sup>이고, 두 항의 차는 8×10<sup>18</sup> 이내다. long long 한계인 약 9.22×10<sup>18</sup> 안에 들어오므로 C++에서 안전하지만 여유가 두 배가 안 되어, int나 float로 바꾸면 곧바로 깨진다.

CCW 외적은 좌표 차이(최대 2×10<sup>6</sup>)의 곱이라 최대 약 8×10<sup>12</sup>로 long long에 충분하다. 교차점 좌표는 정수 분자·분모를 `long double`로 바꿔 한 번 나누므로 오차가 문제의 허용 오차 10<sup>-9</sup>보다 훨씬 작다. Python은 큰 정수를 자동 처리하지만 마지막 나눗셈이 `float`(double)라서 좌표가 최대 10<sup>6</sup> 부근일 때 상대 오차 약 10<sup>-16</sup>, 절대 오차 약 10<sup>-10</sup> 수준이다. 이 문제에서는 허용 오차 이내이지만 여유가 크지는 않으므로, 더 엄격한 정밀도가 필요하면 `fractions.Fraction`으로 분수 그대로 계산하는 편이 안전하다. 일반적으로 정수 입력이면 판정은 전부 정수 연산으로 끝내고, 실수는 출력 직전 한 번만 쓰는 것이 기하 문제의 안전한 기본 원칙이다.

## 코너 케이스 및 실수 포인트

T자로 닿는 끝점 접촉에서 범위 검사 분기를 빠뜨리면 0을 출력하는 오답이 나온다. 수직 선분에서는 x 범위 교집합만 보면 한 점처럼 보이므로 y 범위까지 함께 확인해야 하고, 좌표가 ±10<sup>6</sup> 근처인 입력에서는 분자가 long long 한계에 근접하므로 int로 바꾸면 안 된다. 같은 직선 위의 한 점 접촉(예제 6, 8)과 구간 겹침(예제 3, 4)은 둘 다 1이지만 좌표 출력 여부가 다르다는 점도 놓치기 쉽다.

## 마치며

CCW 판정과 collinear 분리, 정수 분자·분모 교차점 계산은 다각형 교차나 볼록 껍질 같은 후속 기하 문제에서 그대로 재사용된다.

## 적용 판단과 흔한 오개념

입력이 정수 좌표이고 교차 여부와 교차점만 필요하다면 이 방식이 가장 단순하고 안전하다. 반대로 선분이 수만 개여서 모든 쌍을 비교할 수 없는 문제라면 쌍마다 O(1)인 이 판정을 스위프 라인 같은 구조 위에서 호출하는 방식으로 확장해야 한다. 가장 흔한 오개념은 두 선분의 바운딩 박스가 겹치면 교차한다고 보는 것이다. 박스는 필요조건일 뿐이라 대각선 방향으로 엇갈린 선분은 박스가 겹쳐도 만나지 않는다. 또 다른 오개념은 실수 기울기로 교차를 판정하면 충분하다는 생각인데, 수직 선분에서 기울기가 정의되지 않고 부동소수점 비교는 끝점 접촉처럼 경계에서 판정이 뒤집힌다. 외적 부호를 정수로 계산하면 이 두 문제가 모두 사라진다.

## 참고 문헌 및 출처

- [BOJ 20149 선분 교차 3](https://www.acmicpc.net/problem/20149) — 문제 정의와 공식 예제
- [Line–line intersection (Wikipedia)](https://en.wikipedia.org/wiki/Line%E2%80%93line_intersection) — 직선 교차점 공식
- [Cramer's rule (Wikipedia)](https://en.wikipedia.org/wiki/Cramer%27s_rule) — 연립방정식 해법
