---
title: "[Algorithm] C++/Python 백준 5544번: 리그"
description: "백준 5544번 리그는 N팀 풀리그 결과로 승점(승 3, 무 1)을 집계하고 자신보다 승점이 높은 팀 수에 1을 더해 순위를 구하는 구현 문제다. O(N²) 풀이와 정렬·계수 방식 비교, 공동 순위 코너 케이스를 C++·Python으로 정리한다."
categories: 
- Algorithm
- Implementation
tags:
- Implementation(구현)
- Brute-Force(완전탐색)
- Array(배열)
- Problem-Solving(문제해결)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- C++
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Code-Quality(코드품질)
- Python
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Clean-Code(클린코드)
- Performance(성능)
- Pitfalls(함정)
- Simulation(시뮬레이션)
- Math(수학)
- Combinatorics(조합론)
- Prefix-Sum
- Comparison(비교)
- IO(Input/Output)
image: "wordcloud.png"
date: 2024-10-25
lastmod: 2024-10-25
---

풀리그 결과를 승점으로 바꾼 뒤 팀별 순위를 매기는 구현 문제다. 핵심은 "공동 순위"의 정의를 식 하나로 옮기는 것이며, 그 식을 잡으면 정렬이나 동점 처리 분기 없이 풀린다.

## 문제 정보

**문제 링크**: [https://www.acmicpc.net/problem/5544](https://www.acmicpc.net/problem/5544)

**문제 요약**: 1번부터 N번까지의 팀이 서로 한 번씩, 총 N(N-1)/2번 경기를 한다. 각 줄 `A B C D`는 팀 A가 C점, 팀 B가 D점을 냈다는 뜻이다. 승리 팀은 승점 3점, 무승부면 두 팀 모두 1점, 패배 팀은 0점이다. 득실차는 고려하지 않으며, 승점이 같은 팀은 가능한 가장 높은 순위를 함께 받는다. i번째 줄에 팀 i의 순위를 출력한다.

**제한 조건**:
- 시간 제한: 1초
- 메모리 제한: 128MB
- 입력 크기: $2 \le N \le 100$

## 입출력 예제

**입력 1**:

```text
4
1 2 0 1
1 3 2 1
1 4 2 2
2 3 1 1
2 4 3 0
3 4 1 3
```

**출력 1**:

```text
2
1
4
2
```

팀별 승점을 계산하면 아래와 같다. 팀 1과 팀 4가 4점으로 같아 함께 2위가 되고, 그 아래의 팀 3은 3위가 아니라 4위다.

| 팀 | 승-무-패 | 승점 | 순위 |
|:---:|:---:|:---:|:---:|
| 1 | 1-1-1 | 4 | 2 |
| 2 | 2-1-0 | 7 | 1 |
| 3 | 0-1-2 | 1 | 4 |
| 4 | 1-1-1 | 4 | 2 |

## 접근 방식

관찰해야 할 불변식은 하나다. 공동 순위에 "가능한 가장 높은 순위"를 준다는 것은, 어떤 팀의 순위가 **자신보다 승점이 엄격히 높은 팀의 수 + 1**이라는 뜻이다. 같은 승점의 팀은 "엄격히 높은 팀"의 집합이 같으므로 자동으로 같은 순위가 되고, 공동 순위가 k팀이면 다음 순위는 k만큼 건너뛴다. 이 방식은 흔히 [표준 경쟁 순위(standard competition ranking, "1224" 방식)](https://en.wikipedia.org/wiki/Ranking)라고 부른다.

식이 맞는 이유는 순위표를 승점 내림차순으로 줄 세워 보면 드러난다. 어떤 팀 앞에는 승점이 더 높은 팀이 모두 서 있고, 같은 승점의 팀 묶음은 그 바로 뒤에서 시작한다. 앞에 h팀이 있으면 묶음이 차지할 수 있는 가장 높은 자리는 h+1위이며, 묶음 안의 어느 팀을 기준으로 세어도 h는 같다.

따라서 풀이는 두 단계다. 먼저 경기를 입력 순서대로 읽으며 승점을 누적한다. 각 줄이 A, B와 그 득점을 함께 주므로 A와 B의 번호 크기나 줄의 순서는 결과에 영향이 없다. 그다음 팀마다 나머지 팀의 승점과 비교해 순위를 센다.

```mermaid
flowchart TD
    A["N 입력"] --> B["경기 N(N-1)/2개 반복"]
    B --> C{"C와 D 비교"}
    C -->|"C가 큼"| D["A에 3점"]
    C -->|"D가 큼"| E["B에 3점"]
    C -->|"같음"| F["A, B에 1점씩"]
    D --> G["팀 i마다 승점이 더 높은 팀 수 세기"]
    E --> G
    F --> G
    G --> H["센 값 + 1 출력"]
```

## 복잡도 분석

| 항목 | 복잡도 | 비고 |
|---|---|---|
| **시간 복잡도** | $O(N^2)$ | 경기 입력 N(N-1)/2회 + 순위 비교 N²회 |
| **공간 복잡도** | $O(N)$ | 팀별 승점 배열 |

순위를 구하는 방법은 몇 가지가 있지만, 입력 자체가 $\Theta(N^2)$이므로 순위 단계를 빠르게 해도 전체 복잡도는 줄지 않는다. 정렬 방식은 승점의 복사본을 내림차순으로 정렬한 뒤, 원래 팀 번호 순서대로 자기 승점이 처음 나타나는 위치를 찾는다. 계수 방식은 승점별 팀 수를 세고 높은 승점부터 개수를 더해, 각 승점보다 위에 몇 팀이 있는지를 미리 구해 둔다.

| 순위 계산 방법 | 순위 단계 시간 | 선택 기준 |
|---|---|---|
| 이중 반복 비교 | $O(N^2)$ | 이 문제처럼 N이 100 이하일 때. 코드가 가장 짧고 동점 처리가 식에 포함된다 |
| 정렬 후 첫 등장 위치 찾기 | $O(N \log N)$ | 승점이 이미 집계된 상태로 주어지고 N이 클 때 |
| 승점별 개수의 뒤쪽 누적합 | $O(N + S)$ | 승점 범위 S가 작을 때. 여기서는 최대 $3 \times 99 = 297$ |

## 구현 코드

### C++

승점 배열은 팀 번호를 그대로 쓰도록 크기를 N+1로 잡고, 순위는 1에서 시작해 더 높은 팀을 만날 때마다 1씩 늘린다. 승점의 최댓값은 99경기를 모두 이긴 297점이고 순위의 최댓값은 100이므로 `int`로 충분하다. 자기 자신과의 비교는 "엄격히 높다"는 조건을 만족하지 않아 따로 건너뛸 필요가 없다.

```cpp
// 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
#include <iostream>
#include <vector>
using namespace std;

int main(){
    ios::sync_with_stdio(false);
    cin.tie(0);
    
    int N;
    cin >> N;
    
    // 팀의 점수를 저장하는 벡터 초기화 (1번부터 N번까지)
    vector<int> points(N+1, 0);
    
    // 총 경기 수는 N*(N-1)/2
    int total_matches = N*(N-1)/2;
    
    for(int i=0; i<total_matches; ++i){
        int A, B, C, D;
        cin >> A >> B >> C >> D;
        
        if(C > D){
            points[A] += 3; // 팀 A가 승리하여 3점 획득
        }
        else if(C < D){
            points[B] += 3; // 팀 B가 승리하여 3점 획득
        }
        else{
            points[A] +=1;  // 무승부로 팀 A에 1점 추가
            points[B] +=1;  // 무승부로 팀 B에 1점 추가
        }
    }
    
    // 각 팀의 순위를 계산하여 출력
    for(int i=1; i<=N; ++i){
        int rank = 1;
        for(int j=1; j<=N; ++j){
            if(points[j] > points[i]){
                rank++; // 팀 i보다 승점이 높은 팀의 수만큼 순위 증가
            }
        }
        cout << rank << "\n"; // 팀 i의 순위 출력
    }
    
    return 0;
}
```

### Python

입력이 최대 4,950줄이므로 전체를 한 번에 읽어 토큰 단위로 처리한다. 로직은 C++ 코드와 같다.

```python
# 42jerrykim.github.io에서 더 많은 정보를 확인할 수 있다
def main():
    import sys
    input = sys.stdin.read
    data = input().split()
    
    idx = 0
    N = int(data[idx])
    idx +=1
    
    points = [0]*(N+1)  # 팀의 점수를 저장할 리스트 초기화
    
    total_matches = N*(N-1)//2
    for _ in range(total_matches):
        A = int(data[idx])
        B = int(data[idx+1])
        C = int(data[idx+2])
        D = int(data[idx+3])
        idx +=4
        
        if C > D:
            points[A] +=3  # 팀 A 승리
        elif C < D:
            points[B] +=3  # 팀 B 승리
        else:
            points[A] +=1  # 무승부
            points[B] +=1
    
    for i in range(1, N+1):
        rank = 1
        for j in range(1, N+1):
            if points[j] > points[i]:
                rank +=1
        print(rank)

if __name__ == "__main__":
    main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 확인할 점 |
|---|---|---|
| **N=2** | 최소 입력, 경기 1개 | 승자 1위, 패자 2위. 비기면 둘 다 1위 |
| **전 경기 무승부** | 모든 팀의 승점이 같음 | 전원 1위 |
| **공동 순위 다음** | 2위가 두 팀 | 다음 팀은 3위가 아니라 4위 |
| **득실차** | 승점이 같고 득실차가 다름 | 득실차로 가르지 않고 같은 순위 |
| **출력 순서** | 순위순 출력으로 오해 | 팀 번호 순서대로 각 팀의 순위를 출력 |

가장 흔한 오해는 순위를 "서로 다른 승점 중 몇 번째인가"로 계산하는 것이다. 이는 공동 순위 뒤를 건너뛰지 않는 조밀 순위(dense ranking, "1223" 방식)라서 예제의 팀 3이 3위로 출력되어 틀린다. 중복 승점을 제거한 뒤 정렬하는 풀이를 쓰면 이 실수가 생긴다.

## 이 글을 읽은 후 달성해야 할 목표

- 공동 순위 규칙을 "자신보다 높은 승점의 팀 수 + 1"로 설명할 수 있다.
- 표준 경쟁 순위와 조밀 순위를 구분하고 같은 승점 목록에 각각 적용할 수 있다.
- N의 크기와 승점 범위에 따라 이중 반복, 정렬, 누적합 중 하나를 고를 수 있다.
