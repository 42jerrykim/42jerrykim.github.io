---
title: "[Algorithm] C++/Python 백준 2673번 : 교차하지 않는 원의 현들의 최대집합"
description: "원 위의 현 N개(N≤50)에서 서로 교차하지 않는 최대 부분집합을 구합니다. 충돌 그래프의 최대 독립 집합을 백트래킹으로 풀고, 구간 DP로 O(점 수²) 대안까지 비교합니다. 교차 판정 조건, 중첩 현 처리, 코너 케이스를 함께 정리합니다."
categories: 
- Algorithm
- Graph
- Backtracking
tags:
- Backtracking
- Graph(그래프)
- Implementation(구현)
- Geometry
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Code-Quality(코드품질)
- Python
- Dynamic-Programming(동적계획법)
- DFS(Depth-First Search)
- Sorting(정렬)
- Recursion(재귀)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Testing(테스트)
- Documentation(문서화)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Debugging(디버깅)
- Refactoring(리팩토링)
- Clean-Code(클린코드)
- Performance(성능)
- Pitfalls(함정)
image: "index.png"
date: 2024-12-31
lastmod: 2024-12-31
---

원 위에 일정 간격으로 찍힌 점들을 잇는 여러 현(Chord)이 주어졌을 때, 서로 교차하지 않도록 고른 현들의 최대 개수를 구하는 문제이다. 이 글을 읽으면 현 사이의 교차 조건을 네 점의 순서만으로 판정하는 방법, 충돌 그래프에서 최대 독립 집합을 백트래킹으로 구하는 방법, 그리고 같은 문제를 구간 DP로 풀 때 복잡도가 어떻게 달라지는지 비교할 수 있다.

문제 : [https://www.acmicpc.net/problem/2673](https://www.acmicpc.net/problem/2673)

---

## 문제 설명

원주 위에는 1부터 100까지 번호가 붙은 점들이 일정 간격으로 놓여 있고, 이 중 두 점을 연결한 선분이 현이다. 현은 \(N\)개( \(1 \leq N \leq 50\) ) 주어지며, 문제는 각 점이 최대 한 현의 끝점이라고 보장한다. 따라서 서로 다른 두 현이 끝점을 공유하는 입력은 들어오지 않고, 충돌은 교차에서만 생긴다. 점 번호를 원주를 따라 읽을 때 두 현의 네 끝점이 번갈아 나타나면 두 현은 교차한다. 예를 들어 현 \((1, 50)\)과 \((20, 70)\)은 1, 20, 50, 70 순서로 번갈아 나타나므로 교차한다.

목표는 입력 현들 중 서로 교차하지 않는 부분집합을 골랐을 때 그 크기를 최대로 하는 것이다. 현 \((a,b)\)를 \(a<b\)로 정규화하면, 두 현 \((a,b)\), \((c,d)\)가 교차한다는 것은 \(a<c<b<d\) 또는 \(c<a<d<b\)가 성립한다는 뜻이다. 한쪽이 다른 쪽을 완전히 감싸거나(\(a<c<d<b\)) 구간이 겹치지 않으면(\(b<c\)) 교차하지 않는다.

이 교차 관계를 간선으로 삼은 충돌 그래프(Conflict Graph)를 만들면, 답은 간선으로 연결되지 않은 정점의 최대 집합, 즉 최대 독립 집합(Maximum Independent Set)의 크기가 된다. 일반 그래프에서 이 문제는 NP-hard이므로 입력 상한 \(N \le 50\)이 백트래킹을 허용하는 근거가 되지만, 현의 교차 그래프는 Circle Graph라는 특수한 구조를 가져서 다항 시간 풀이도 존재한다. 이 글은 두 풀이를 모두 다룬다.

## 접근 방식

먼저 현을 \(a<b\)로 정규화하고 모든 쌍의 교차 여부를 \(O(N^2)\)에 계산해 충돌 배열을 만든다. 그다음 현을 입력 순서대로 하나씩 보면서 "고르지 않는다"와 "고른다" 두 분기로 나눠 DFS를 돌린다. 고르는 분기는 이미 고른 현과 충돌이 없을 때만 허용하고(Pruning2), 현재까지 고른 수에 남은 현 수를 더해도 지금까지의 최고 기록 이상이 되지 못하면 그 분기를 버린다(Pruning1). 모든 현을 확인한 시점의 선택 개수가 후보 답이며, 그중 최댓값이 정답이다.

```mermaid
flowchart TD
    A["현 idx 확인"] --> B{"chosen + 남은 현 수 <= best ?"}
    B -->|"예"| X["가지치기: 반환"]
    B -->|"아니오"| C{"idx == N ?"}
    C -->|"예"| D["best 갱신 후 반환"]
    C -->|"아니오"| E["분기 1: idx를 고르지 않고 idx+1로"]
    E --> F{"고른 현과 충돌 없음?"}
    F -->|"예"| G["분기 2: idx를 고르고 idx+1로"]
    F -->|"아니오"| H["분기 2 생략"]
```

이 가지치기는 최악 입력에서 탐색 노드 수를 보장하지 못한다. 이론상 최악은 \(2^{50}\)이고, 두 가지치기 모두 이미 찾은 최고 기록에 의존하므로 좋은 해를 늦게 찾는 입력에서는 효과가 떨어진다. 직접 실험에서 점 100개 중 무작위로 현 50개를 뽑은 입력 300개를 돌려 보니 가장 큰 경우 탐색 노드가 약 1,270만 개였고, 모두 구간 DP의 답과 일치했다. 노드 수는 입력 분포에 따라 크게 달라지므로 "시간 안에 항상 가능하다"고 단정하지 않고, 아래 구간 DP를 안전한 대안으로 함께 제시한다.

## C++ 코드와 설명

백트래킹 구현이다. `isConflict`가 네 점의 순서로 교차를 판정하고, `dfs`가 위 흐름도대로 두 분기를 탐색한다. 끝점 공유 검사는 입력 보장상 항상 거짓이지만, 입력이 보장을 어겨도 오답 대신 보수적으로 동작하도록 남겨 두었다.

```cpp
// 42jerrykim.github.io 에서 더 많은 정보를 확인할 수 있다.
#include <bits/stdc++.h>
using namespace std;

static const int MAXN = 50;

int N;
// i번째 현의 양 끝점을 (항상 first<second가 되도록) 저장
pair<int,int> chord[MAXN];

// 두 현 간 충돌 여부 저장 (교차 또는 끝점 공유)
bool conflict_[MAXN][MAXN];  

int bestAnswer = 0;  // 최대 선택 가능한 현의 개수

// 두 현 (a,b), (c,d)가 '교차하거나 공유점이 있는지' 판별
bool isConflict(int a, int b, int c, int d) {
    // 끝점이 하나라도 같으면 무조건 충돌
    if(a == c || a == d || b == c || b == d) {
        return true;
    }
    // 교차 판별 : (a < c < b < d) or (c < a < d < b) 이면 교차
    if((a < c && c < b && b < d) || (c < a && a < d && d < b)) {
        return true;
    }
    return false;
}

// 백트래킹 (idx: 현재 확인 중인 현 인덱스, chosenCount: 지금까지 고른 현의 개수, used: 어떤 현을 골랐는지 표시)
void dfs(int idx, int chosenCount, vector<bool> &used) {
    // Pruning1: 남은 현 수 + 현재까지 고른 수 <= bestAnswer 이면 더 볼 가치 없음
    int remain = N - idx;
    if(chosenCount + remain <= bestAnswer) {
        return;
    }

    // 모든 현을 다 확인했다면, 답 갱신
    if(idx == N) {
        bestAnswer = max(bestAnswer, chosenCount);
        return;
    }

    // 1) 이 현(idx)을 "고르지 않는다"
    dfs(idx + 1, chosenCount, used);

    // 2) 이 현(idx)을 "고른다" -> 이미 고른 현과 충돌하는지 확인
    bool canPick = true;
    for(int i = 0; i < idx; i++){
        if(used[i] && conflict_[i][idx]) {
            canPick = false;
            break;
        }
    }
    if(canPick) {
        used[idx] = true;
        dfs(idx + 1, chosenCount + 1, used);
        used[idx] = false;
    }
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> N;
    for(int i = 0; i < N; i++){
        int x, y;
        cin >> x >> y;
        if(x > y) swap(x, y);
        chord[i] = {x, y};
    }

    // conflict 배열 초기화
    memset(conflict_, false, sizeof(conflict_));
    // 모든 현 쌍(i, j)에 대해 충돌 여부 계산
    for(int i = 0; i < N; i++){
        for(int j = i+1; j < N; j++){
            if(isConflict(chord[i].first, chord[i].second, 
                          chord[j].first, chord[j].second))
            {
                conflict_[i][j] = conflict_[j][i] = true;
            }
        }
    }

    vector<bool> used(N, false);
    dfs(0, 0, used);

    cout << bestAnswer << "\n";
    return 0;
}
```

코드의 실행 순서는 입력과 정규화, 충돌 배열 계산, `dfs(0, 0, used)` 호출, `bestAnswer` 출력이다. `dfs`는 `idx`번째 현을 먼저 고르지 않는 분기를 탐색하고, 이후 앞에서 고른 현(`used[i]`)과 `conflict_`가 겹치지 않을 때만 고르는 분기를 탐색한 뒤 `used[idx]`를 원상 복구한다.

## Python 코드와 설명

C++과 같은 구조의 백트래킹이다. 파이썬은 재귀 호출 비용이 커서, 위 실험의 노드 수 수준이면 느릴 수 있다는 점에 유의한다.

```python
# 42jerrykim.github.io 에서 더 많은 정보를 확인할 수 있다.
import sys
input = sys.stdin.readline

N = int(input())
chords = []
for _ in range(N):
    x, y = map(int, input().split())
    if x > y:
        x, y = y, x
    chords.append((x, y))

# 충돌 여부를 저장할 2차원 리스트
conflict = [[False]*N for _ in range(N)]

# 충돌 판별 함수
def is_conflict(a, b, c, d):
    # 끝점을 공유하면 True
    if a == c or a == d or b == c or b == d:
        return True
    # (a < c < b < d) or (c < a < d < b) 형태이면 교차
    if (a < c < b < d) or (c < a < d < b):
        return True
    return False

# 모든 현 쌍에 대해 충돌 여부 계산
for i in range(N):
    for j in range(i+1, N):
        a, b = chords[i]
        c, d = chords[j]
        if is_conflict(a, b, c, d):
            conflict[i][j] = True
            conflict[j][i] = True

best_answer = 0
used = [False]*N

def dfs(idx, chosen_count):
    global best_answer
    
    # Pruning1
    remain = N - idx
    if chosen_count + remain <= best_answer:
        return
    
    # 모든 현을 확인했다면, 최대값 갱신
    if idx == N:
        best_answer = max(best_answer, chosen_count)
        return
    
    # 1) 이 현을 "안 고른다"
    dfs(idx+1, chosen_count)
    
    # 2) 이 현을 "고른다"
    can_pick = True
    for i in range(idx):
        if used[i] and conflict[i][idx]:
            can_pick = False
            break
    
    if can_pick:
        used[idx] = True
        dfs(idx+1, chosen_count+1)
        used[idx] = False

dfs(0, 0)
print(best_answer)
```

## 구간 DP 대안

백트래킹은 최악 입력에서 시간을 보장하지 못하므로, 문제가 주는 구조를 활용하는 쪽이 더 안전하다. 현이 원주 위의 구간 구조를 이루고 교차하지 않는 집합은 중첩 또는 분리 관계만 허용하므로, 큰 구간의 최적해를 더 작은 구간의 최적해로 나누는 구간 DP가 자연스럽게 적용된다.

각 점이 최대 한 현의 끝점이므로 점 \(r\)의 짝 `partner[r]`이 유일하다. 구간 \([l, r]\) 안에서 고를 수 있는 교차 없는 현의 최대 개수를 \(f(l,r)\)이라 하면, 점 \(r\)을 끝점으로 쓰지 않는 경우 \(f(l,r-1)\), 쓰는 경우(짝 \(k\)가 \(l \le k < r\)일 때) \(f(l,k-1) + 1 + f(k+1,r-1)\)이다. 현 \((k,r)\)을 고르면 그 안쪽 \((k,r)\)과 바깥쪽 \([l,k)\)이 독립적으로 풀리기 때문이다. 둘 중 큰 값이 \(f(l,r)\)이고 답은 \(f(1,100)\)이다.

```python
# 42jerrykim.github.io 에서 더 많은 정보를 확인할 수 있다.
import sys
input = sys.stdin.readline

N = int(input())
partner = [0] * 102
for _ in range(N):
    x, y = map(int, input().split())
    partner[x] = y
    partner[y] = x

f = [[0] * 103 for _ in range(103)]
for length in range(2, 101):
    for l in range(1, 101 - length + 1):
        r = l + length - 1
        best = f[l][r - 1]
        k = partner[r]
        if l <= k < r:
            best = max(best, f[l][k - 1] + 1 + f[k + 1][r - 1])
        f[l][r] = best
print(f[1][100])
```

이 풀이는 위 무작위 입력 300개에서 백트래킹과 같은 답을 냈고, 현이 50개 서로 모두 교차하는 입력(답 1)과 모두 중첩된 입력(답 50)에서도 정답이었다. 입력 분포와 무관하게 상태 수가 고정이라는 점이 백트래킹과의 핵심 차이다.

## 복잡도 분석

| 풀이 | 시간 | 공간 | 적합한 상황 |
|---|---|---|---|
| 충돌 그래프 + 백트래킹 | 최악 \(O(2^N)\), 실제는 입력 분포에 의존 | \(O(N^2)\) | 현 수가 작고 끝점 공유 가능성이 있는 변형 문제 |
| 구간 DP | \(O(P^2)\), \(P\)는 점 수(여기서는 100) | \(O(P^2)\) | 각 점이 최대 한 현의 끝점일 때, 최악 입력에서도 안정적 |

## 흔한 오개념

교차를 "구간이 겹치면 교차"로 판정하면 틀린다. 한 현이 다른 현을 완전히 감싸는 중첩은 교차가 아니며, 위의 모두 중첩된 입력에서 답이 50이 되는 이유가 이것이다. 또 Greedy로 끝점이 빠른 현부터 고르는 방법은 구간 스케줄링과 달리 중첩을 허용하기 때문에 최적이 되지 않는다.

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| 최소 입력 | N=1 | 답은 1이다. 반복문 범위를 확인한다. |
| 중첩된 현 | \(a<c<d<b\) | 교차가 아니므로 함께 선택할 수 있다. |
| 입력 순서 | \(x>y\)로 주어지는 현 | 읽자마자 swap으로 정규화한다. |
| 답의 범위 | 답은 \(N\) 이하(최대 50) | `int`로 충분하다. |

## 참고 자료

- [백준 2673번 문제 페이지](https://www.acmicpc.net/problem/2673): 문제 조건과 입출력 형식의 1차 출처.
