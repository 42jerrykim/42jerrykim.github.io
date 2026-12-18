---
title: "[Algorithm] C++/Python 백준 2166번 : 다각형의 면적"
description: "백준 2166번 다각형의 면적을 Shoelace 공식으로 푼다. 공식이 외적과 삼각형 분해에서 나오는 이유, 시계·반시계 입력에 따른 절댓값 처리, 64비트 오버플로우 계산, 자기교차 다각형에서의 한계를 C++/Python 코드와 함께 정리한다."
categories: 
- Algorithm
- Gold5
- Geometry
- Implementation
tags:
- Implementation(구현)
- Convex-Hull
- Optimization(최적화)
- Time-Complexity(시간복잡도)
- Array(배열)
- Math(수학)
- Geometry
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Code-Quality(코드품질)
- Python
- Floating-Point(부동소수점)
- Precision(정밀도)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Testing(테스트)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Computational-Geometry
image: "wordcloud.png"
date: 2025-01-10
lastmod: 2025-01-10
---

다각형의 꼭지점이 순서대로 주어질 때 넓이를 O(N)에 구하는 방법이 Shoelace(신발끈) 공식이다. 이 글은 백준 2166번 "다각형의 면적"을 풀면서, 공식을 외우는 데서 멈추지 않고 왜 성립하는지, 어디서 깨지는지, 출력에서 무엇을 조심해야 하는지까지 정리한다.

문제 : [https://www.acmicpc.net/problem/2166](https://www.acmicpc.net/problem/2166)

## 학습 목표

이 글을 읽고 나면 다음을 할 수 있다. 첫째, Shoelace 공식을 외적(cross product)과 삼각형 분해로 유도한다. 둘째, 절댓값을 언제 취해야 하는지와 시계·반시계 입력 방향이 결과에 미치는 영향을 설명한다. 셋째, 주어진 제약에서 누적합의 최댓값을 계산해 정수 자료형을 근거 있게 고른다. 넷째, 자기교차 다각형처럼 공식이 의미를 잃는 경우를 구별한다.

## 문제 설명

2차원 평면 위의 N개 정점이 다각형을 이루는 순서대로 주어지고, 이 다각형의 면적을 구한다. 3 ≤ N ≤ 10,000이고 좌표는 절댓값 100,000 이하의 정수다. 볼록·오목 다각형 모두 가능하며, 면적은 소수점 둘째 자리에서 반올림해 첫째 자리까지 출력한다.

## 공식이 성립하는 이유

두 벡터 \((x_i, y_i)\), \((x_{i+1}, y_{i+1})\)의 외적 \(x_i y_{i+1} - x_{i+1} y_i\)는 원점과 이 두 점이 만드는 삼각형 넓이의 두 배에 부호를 붙인 값이다. 원점에서 볼 때 반시계 방향으로 이동하면 양수, 시계 방향이면 음수다. 다각형의 모든 변에 대해 이 부호 있는 삼각형을 더하면, 다각형 바깥쪽으로 겹쳐 잡힌 부분은 반대 부호의 삼각형이 상쇄하고 다각형 내부만 남는다. 이것이 원점 위치와 무관하게 공식이 성립하는 이유이며, 원점이 다각형 밖에 있어도 결과가 같다.

\[
\text{면적} = \frac{1}{2} \Biggl|\sum_{i=1}^{N} (x_i \cdot y_{i+1} - x_{i+1} \cdot y_i)\Biggr|, \quad (x_{N+1}, y_{N+1}) = (x_1, y_1)
\]

정점이 반시계 순서면 합이 양수, 시계 순서면 음수가 된다. 문제는 입력 방향을 보장하지 않으므로 절댓값을 취해야 하고, 이 절댓값을 빠뜨리는 것이 가장 흔한 오답 원인이다. 마지막 점에서 첫 점으로 되돌아오는 변을 빼먹는 것이 두 번째로 흔하다. 두 실수 모두 샘플 하나로는 드러나지 않을 수 있으므로 시계 방향 입력과 N=3 입력을 직접 넣어 확인한다.

## 구현 선택: 정수 누적과 출력

좌표가 정수이므로 합 S는 항상 정수이고, 면적은 S/2라서 소수부는 .0 또는 .5뿐이다. 따라서 둘째 자리 반올림이 결과를 바꾸는 일이 없고, 실수 연산 없이 정수 S로 계산한 뒤 마지막에 2로 나누면 정밀도 문제를 원천적으로 피할 수 있다. 한 항 \(x_i y_{i+1} - x_{i+1} y_i\)의 절댓값은 최대 \(2 \times 10^{10}\)이고 N개를 더하면 \(2 \times 10^{14}\) 수준이므로 32비트 정수로는 넘치지만 `long long`에는 여유가 있다. Python의 정수는 임의 정밀도라 이 걱정이 없다.

## 복잡도 분석

| 구분 | 복잡도 | 근거 |
|---|---|---|
| 시간 | O(N) | 변 N개를 한 번씩 순회하며 외적 한 항을 더한다 |
| 공간 | O(N) | 좌표를 모두 저장한다. 읽으면서 누적하면 O(1)로 줄지만 N ≤ 10,000이라 이득이 없다 |

## 풀이 흐름

```mermaid
flowchart LR
    A["정점 N개 입력"] --> B["i번째 변마다<br/>외적 항 x_i*y_next - x_next*y_i 누적"]
    B --> C["마지막 변(N번째→1번째) 포함"]
    C --> D["절댓값 후 2로 나눔"]
    D --> E["소수 첫째 자리로 출력"]
```

## 입출력 예제

```text
입력
4
0 0
10 0
10 10
0 10

출력
100.0
```

한 변이 10인 정사각형이므로 합 S = 200이고 면적은 200/2 = 100.0이다.

## C++ 코드

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N;
    cin >> N;  // 점의 개수 입력

    vector<long long> x(N), y(N);
    for (int i = 0; i < N; i++) {
        cin >> x[i] >> y[i];  // 각 점의 (x, y)좌표 입력
    }

    long long sum = 0;
    // Shoelace 공식 적용:
    // (x_i * y_{i+1}) - (x_{i+1} * y_i) 의 누적 합을 구한다.
    for (int i = 0; i < N - 1; i++) {
        sum += x[i] * y[i + 1] - x[i + 1] * y[i];
    }
    // 마지막 점과 첫 번째 점도 이어준다.
    sum += x[N - 1] * y[0] - x[0] * y[N - 1];

    // 면적 = 절댓값(sum) / 2
    long double area = fabsl((long double)sum) / 2.0;

    // 소수점 둘째 자리에서 반올림하여 첫째 자리까지 출력
    cout << fixed << setprecision(1) << area << "\n";

    return 0;
}
```

마지막 변 처리는 루프 밖의 한 줄이다. `(long double)`로 바꿔 나누는 대신 `sum`을 `long long`으로 유지하다가 절댓값만 취해도 같은 결과가 나온다.

## Python 코드

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다.
import sys

def main():
    input = sys.stdin.readline
    
    N = int(input().strip())  # 점의 개수 입력
    coords = []
    
    for _ in range(N):
        x, y = map(int, input().split())
        coords.append((x, y))  # (x, y) 좌표를 리스트에 저장

    sum_area = 0
    # 0번 인덱스부터 N-2번 인덱스까지 반복
    for i in range(N - 1):
        sum_area += coords[i][0] * coords[i+1][1] - coords[i+1][0] * coords[i][1]
    # 마지막 점과 첫 번째 점 연결
    sum_area += coords[-1][0] * coords[0][1] - coords[0][0] * coords[-1][1]

    # Shoelace 공식으로 면적 계산
    area = abs(sum_area) / 2.0

    # 소수점 둘째 자리에서 반올림하여 첫째 자리까지 출력
    # round(값, 자릿수)를 사용해도 되나, 문제의 출력 방식(예: 100.0) 유지를 위해 format 사용
    print(f"{area:.1f}")

if __name__ == "__main__":
    main()
```

## 한계와 확장

Shoelace 공식은 변이 서로 교차하지 않는 단순 다각형(simple polygon)을 전제로 한다. 변이 자기교차하는 별 모양 같은 입력에서는 부호가 상쇄되어 "기하학적 면적"이 아니라 와인딩 수로 가중한 값이 나오므로, 이 문제처럼 입력이 단순 다각형임을 보장하는 경우에만 쓴다. 같은 외적 합은 다각형 정점이 반시계인지 판정하는 데도 쓰이고, 선분 교차 판정이나 볼록 껍질(Convex Hull) 알고리즘의 방향 판정(CCW)에서도 같은 외적이 핵심 연산으로 쓰인다. 격자점 다각형이라면 Pick의 정리(\(A = I + B/2 - 1\))로 내부 격자점 수와도 연결된다. 공식의 출처는 [Wikipedia: Shoelace formula](https://en.wikipedia.org/wiki/Shoelace_formula)를 참고한다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **최소 입력** | 제약상 N ≥ 3이므로 가장 작은 입력은 삼각형 | N=3으로 마지막 변 처리를 검증 |
| **퇴화 입력** | 모든 점이 한 직선 위에 있으면 합이 0 | `0.0`이 출력되는지 확인 |
| **음수·0 좌표** | 좌표가 음수이거나 원점을 지나는 경우 | 부호 있는 외적이라 별도 처리 없이 동작 |
