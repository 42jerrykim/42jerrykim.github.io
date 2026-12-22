---
title: "[Algorithm] C++/Python 백준 8217번 : 유성"
description: "백준 8217번 유성 문제는 원형 궤도 구간에 쌓이는 운석을 추적해 회원국별 목표 달성일을 구합니다. Binary Indexed Tree와 Parallel Binary Search로 대규모 입력을 빠르게 처리하는 효율적인 알고리즘과 구현방법을 소개합니다."
categories: 
- Algorithm
- Diamond IV
- Segment Tree
- Binary Search
tags:
- BIT(Binary Indexed Tree)
- Simulation(시뮬레이션)
- Binary-Search(이분탐색)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Data-Structures(자료구조)
- Optimization(최적화)
- Code-Quality(코드품질)
- Python
- Tree(트리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Best-Practices
- Complexity-Analysis(복잡도분석)
- Debugging(디버깅)
- Performance(성능)
- Pitfalls(함정)
- Offline-Query
- Segment-Tree(세그먼트트리)
- Parallel-Binary-Search
- Fenwick-Tree
- Range-Update
- Point-Query
- Difference-Array
image: "wordcloud.png"
date: 2025-02-03
lastmod: 2025-02-03
---

이번 포스트에서는 백준 8217번 **유성** 문제를 해결하는 과정을 소개한다. 원형 궤도에 내리는 운석을 추적해 각 회원국이 목표량을 채우는 최소 날짜를 구하는 문제다. 입력이 커서 국가마다 날짜를 처음부터 따라가는 방식은 시간 초과가 난다. 여기서는 <strong>Binary Indexed Tree(Fenwick Tree)</strong>의 구간 업데이트와 <strong>Parallel Binary Search</strong>를 결합한다. C++ 풀이를 중심으로 설명하고, 같은 알고리즘의 Python 구현과 그 한계도 함께 적는다.

문제 : [https://www.acmicpc.net/problem/8217](https://www.acmicpc.net/problem/8217)

## 문제 설명

행성의 원형 궤도는 1번부터 M번까지의 구역으로 나뉘고, 각 구역은 N개 회원국 중 하나가 소유한다. 회원국 j는 목표 운석 수 p_j를 가진다. Q일 동안의 유성우 예보는 날짜순으로 (l, r, a)가 주어진다. l ≤ r이면 구역 l부터 r까지, l > r이면 l부터 M까지와 1부터 r까지의 각 구역에 a개씩 운석이 내린다. 회원국마다 소유 구역에 쌓인 합이 p_j 이상이 되는 가장 이른 날을 출력하고, 끝까지 못 채우면 `NIE`를 출력한다.

| 항목 | 범위 |
|---|---|
| N, M, Q | 1 이상 300,000 이하 |
| p_j, a | 1 이상 10^9 이하 |
| 제한 | 시간 5초, 메모리 256MB |

### 입출력 예제

```text
입력
3 5
1 3 2 1 3
10 5 7
3
4 2 4
1 3 1
3 5 2

출력
3
NIE
1
```

첫날은 (4, 2)가 원형으로 감겨 구역 4, 5, 1, 2에 4개씩 내린다. 3번 국가(구역 2, 5)는 8개가 되어 첫날 목표 7을 넘는다. 1번 국가(구역 1, 4)는 1일 8개, 2일 9개, 3일 11개로 셋째 날 목표 10을 채운다. 2번 국가(구역 3)는 끝까지 3개뿐이라 `NIE`다.

## 접근 방식

### 왜 이분 탐색이 가능한가

a가 항상 양수이므로 한 국가가 모은 운석의 누적합은 날짜가 지날수록 줄지 않는다. 따라서 "d일까지 목표를 채웠는가"는 어느 시점부터 계속 참이 되는 단조 조건이고, 처음 참이 되는 날을 이분 탐색으로 찾을 수 있다. 문제는 국가마다 따로 탐색하면 확인 한 번에 업데이트를 처음부터 다시 적용해야 해서, 비용에 국가 수 N이 곱해진다는 점이다.

### Parallel Binary Search

모든 국가의 이분 탐색을 한 라운드씩 동시에 진행한다. 라운드마다 국가별 중간 날짜를 버킷에 담고, 업데이트를 1일부터 Q일까지 **한 번만** 흘려보내면서 해당 날짜의 버킷에 든 국가만 검사한다. 업데이트 전체를 라운드당 한 번 적용하고 그 결과를 모든 국가가 공유하므로 N배의 중복이 사라진다.

구간에 더하고 한 점을 읽는 연산은 차분 배열을 Fenwick Tree에 올리면 각각 O(log M)이다. l에 +a, r+1에 −a를 넣으면 한 점의 값은 접두사 합이 된다. 원형 구간은 두 개의 일반 구간으로 나눠 처리한다. r+1이 M+1이 될 수 있어 트리 크기는 M+1로 잡는다.

```mermaid
flowchart TD
    Start["국가별 lo=1, hi=Q+1"] --> Check{"lo가 hi보다 작은</br>국가가 있는가"}
    Check -->|"없음"| Output["hi 출력, Q+1이면 NIE"]
    Check -->|"있음"| Bucket["mid 날짜 버킷에 국가 배정"]
    Bucket --> Reset["Fenwick Tree 초기화"]
    Reset --> Sweep["1일부터 Q일까지 업데이트 적용"]
    Sweep --> Judge["그날 버킷의 국가만 구역 합 확인"]
    Judge --> Shrink["채웠으면 hi=mid, 아니면 lo=mid+1"]
    Shrink --> Check
```

### 언제 쓰고 언제 피할까

이 기법은 질의가 여러 개이고, 각 답이 단조성을 가지며, 업데이트를 모두 미리 알 수 있는 오프라인 문제에 맞다. 질의에 답해야 다음 업데이트를 알 수 있는 온라인 문제에는 쓸 수 없고, 값을 빼는 업데이트가 섞여 단조성이 깨져도 쓸 수 없다. 대안은 날짜별 버전을 남기는 영속 세그먼트 트리로, 국가마다 독립적으로 이분 탐색할 수 있고 온라인 질의에도 대응하지만, 노드를 버전별로 저장해야 해서 메모리 부담이 크다. 이 문제처럼 업데이트가 모두 주어지고 메모리가 256MB라면 병렬 이분 탐색이 더 단순하다.

## 복잡도 분석

이분 탐색 라운드는 약 log Q번(Q=300,000이면 19번 안팎)이다. 라운드마다 Q개의 업데이트를 O(log M)에 적용하고, 구역 M개를 각각 최대 한 번씩 O(log M)에 읽는다. 버킷 정리와 배정에는 O(N + Q)가 든다.

| 구분 | 복잡도 | 근거 |
|---|---|---|
| 시간 | O(((Q + M) log M + N + Q) log Q) | 라운드 log Q회 × (업데이트 Q, 점 쿼리 M, 버킷 N+Q) |
| 공간 | O(N + M + Q) | 트리, 업데이트, 구역 목록, 버킷 |

## C++ 코드와 설명

`BIT`는 구간 업데이트를 두 번의 점 갱신으로 바꿔 받는다. `main`의 바깥 `while` 루프 한 번이 이분 탐색 한 라운드에 해당한다. 구역 합은 목표에 도달하는 즉시 멈추는데, 이는 속도뿐 아니라 overflow 방지에도 필요하다. 한 구역의 값은 최대 3×10^14이라 끝까지 더하면 `long long` 범위(약 9.2×10^18)를 넘을 수 있다.

```cpp
// 출처: https://www.acmicpc.net/problem/8217 (유성) 풀이
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
 
typedef long long ll;
 
// Binary Indexed Tree (Fenwick Tree)를 구현한다.
// BIT는 구간 업데이트와 점 쿼리를 O(log n) 시간에 수행한다.
struct BIT {
    int n;
    vector<ll> tree;
    BIT(int n) : n(n), tree(n+1, 0) { }
    
    // BIT에 delta 값을 더한다. i부터 n까지 영향을 준다.
    void update(int i, ll delta) {
        for(; i <= n; i += i & -i)
            tree[i] += delta;
    }
    
    // BIT의 1부터 i까지의 합을 반환한다.
    ll query(int i) {
        ll sum = 0;
        for(; i; i -= i & -i)
            sum += tree[i];
        return sum;
    }
    
    // BIT를 초기화한다.
    void clear() {
        fill(tree.begin(), tree.end(), 0);
    }
};
 
// 각 유성우 업데이트 정보를 저장하는 구조체
struct Update {
    int l, r;
    ll a;
};
 
int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    
    int N, M;
    cin >> N >> M;
    
    // 1번부터 M번 구역의 소유국 정보를 입력받는다.
    vector<int> owner(M+1);
    for (int i = 1; i <= M; i++){
        cin >> owner[i];
    }
    
    // 각 회원국의 목표 운석 샘플 수량을 입력받는다.
    vector<ll> target(N+1);
    for (int i = 1; i <= N; i++){
        cin >> target[i];
    }
    
    int Q;
    cin >> Q;
    // 유성우 업데이트 정보를 입력받는다.
    vector<Update> updates(Q+1);
    for (int i = 1; i <= Q; i++){
        int l, r;
        ll a;
        cin >> l >> r >> a;
        updates[i] = {l, r, a};
    }
    
    // 각 회원국이 소유한 구역 인덱스를 저장한다.
    vector<vector<int>> zonesByCountry(N+1);
    for (int i = 1; i <= M; i++){
        zonesByCountry[owner[i]].push_back(i);
    }
    
    // 각 회원국에 대해 이분 탐색을 위한 초기 범위를 설정한다.
    vector<int> lo(N+1, 1), hi(N+1, Q+1);
    
    // candidate day(중간값)를 기준으로 처리할 회원국 번호를 모아둘 bucket
    vector<vector<int>> bucket(Q+2);
    
    BIT bit(M+1);
    
    // Parallel Binary Search 진행
    while (true) {
        bool progress = false;
        // 각 날짜에 해당하는 bucket을 초기화
        for (int d = 1; d <= Q; d++){
            bucket[d].clear();
        }
        
        // 아직 결정되지 않은 회원국에 대해 candidate day를 계산하여 bucket에 추가한다.
        for (int i = 1; i <= N; i++){
            if (lo[i] < hi[i]) {
                progress = true;
                int mid = (lo[i] + hi[i]) / 2;
                bucket[mid].push_back(i);
            }
        }
        if (!progress) break;
        
        // BIT를 초기화
        bit.clear();
        
        // 1일부터 Q일까지 유성우 업데이트를 적용하며, candidate day에 해당하는 회원국의 검증을 수행한다.
        for (int day = 1; day <= Q; day++){
            int l = updates[day].l, r = updates[day].r;
            ll a = updates[day].a;
            if (l <= r) {
                // 일반 구간 [l, r] 업데이트
                bit.update(l, a);
                bit.update(r+1, -a);
            } else {
                // wrap-around인 경우: [l, M]과 [1, r] 업데이트
                bit.update(l, a);
                bit.update(M+1, -a);
                bit.update(1, a);
                bit.update(r+1, -a);
            }
            
            // candidate day가 현재 day와 같은 회원국에 대해 목표 달성 여부 확인
            if (!bucket[day].empty()){
                for (int country : bucket[day]) {
                    ll sum = 0;
                    // 해당 회원국이 소유한 모든 구역에 대해 BIT 쿼리를 수행
                    for (int pos : zonesByCountry[country]){
                        sum += bit.query(pos);
                        if(sum >= target[country])
                            break;
                    }
                    // 목표 달성 여부에 따라 이분 탐색 범위를 조정
                    if(sum >= target[country])
                        hi[country] = day;
                    else
                        lo[country] = day + 1;
                }
            }
        }
    }
    
    // 결과 출력: 목표 달성 불가능한 경우 "NIE" 출력
    for (int i = 1; i <= N; i++){
        if(hi[i] == Q+1)
            cout << "NIE\n";
        else
            cout << hi[i] << "\n";
    }
    
    return 0;
}
```

이 코드는 MSVC 2019(`/O2 /std:c++17`)로 컴파일해 무작위 소형 입력 1,500건에서 완전탐색과 결과가 같았고, 최대 크기 무작위 입력은 약 1.5초에 끝났다(로컬 PC 측정이며 채점 서버 시간과는 다르다).

## Python 코드와 설명

같은 알고리즘을 Python으로 옮기고, 함수 호출을 줄이려고 Fenwick Tree 연산을 루프 안에 펼쳐 썼다. 다만 <strong>이 코드는 최대 크기 입력에서 제한 시간을 넘길 가능성이 높다</strong>. CPython 3.13 로컬 측정에서 무작위 최대 입력에 약 32초, 국가가 하나뿐인 최대 입력에 약 16초가 걸렸다. 실제 채점 서버와 PyPy에서는 확인하지 않았으므로, 제출용으로는 C++ 코드를 사용하고 아래는 로직을 읽는 참고용으로 보기 바란다.

```python
import sys
def main():
    # 빠른 입력을 위해 sys.stdin.buffer.read() 사용
    data = sys.stdin.buffer.read().split()
    it = iter(data)
    N = int(next(it))
    M = int(next(it))
    # 1-indexed로 구역의 소유국 정보를 저장
    owner = [0] * (M + 1)
    for i in range(1, M + 1):
        owner[i] = int(next(it))
    # 각 회원국의 목표 운석 샘플 수량 (1-indexed)
    target = [0] * (N + 1)
    for i in range(1, N + 1):
        target[i] = int(next(it))
    Q = int(next(it))
    # 업데이트 정보: (l, r, a) 튜플을 1-indexed로 저장
    updates = [None] * (Q + 1)
    for i in range(1, Q + 1):
        l = int(next(it)); r = int(next(it)); a = int(next(it))
        updates[i] = (l, r, a)
    
    # 각 회원국이 소유한 구역의 인덱스 리스트를 미리 저장 (1-indexed)
    zonesByCountry = [[] for _ in range(N + 1)]
    for pos in range(1, M + 1):
        zonesByCountry[ owner[pos] ].append(pos)
    
    # 각 회원국의 목표 달성 날짜를 찾기 위해 이분 탐색 범위를 설정
    # lo[i] ~ hi[i]-1 중 최소로 목표를 달성할 수 있는 날
    lo = [1] * (N + 1)
    hi = [Q + 1] * (N + 1)
    
    # candidate day(업데이트 날짜)를 기준으로 처리할 회원국 번호를 모아둘 bucket
    bucket = [[] for _ in range(Q + 2)]
    
    # BIT 배열 (1-indexed, 인덱스 1 ~ M+1 사용)
    size_BIT = M + 1
    BIT = [0] * (size_BIT + 1)
    m_val = size_BIT  # BIT의 최대 인덱스
    
    # Parallel Binary Search 진행
    while True:
        progress = False
        # bucket 초기화: 후보 날짜 1~Q
        for d in range(1, Q + 1):
            bucket[d].clear()
        # 아직 결정되지 않은 회원국에 대해 중간값(mid) 계산 후 bucket에 추가
        for i in range(1, N + 1):
            if lo[i] < hi[i]:
                progress = True
                mid = (lo[i] + hi[i]) >> 1  # (lo+hi)//2
                bucket[mid].append(i)
        if not progress:
            break

        # BIT 초기화: 모든 값을 0으로 재설정
        for i in range(m_val + 1):
            BIT[i] = 0

        # 1일부터 Q일까지 업데이트를 순차적으로 적용하며, candidate day에 해당하는 회원국 검증
        for day in range(1, Q + 1):
            l, r, a = updates[day]
            if l <= r:
                # 구간 [l, r] 업데이트
                i = l
                while i <= m_val:
                    BIT[i] += a
                    i += i & -i
                i = r + 1
                while i <= m_val:
                    BIT[i] -= a
                    i += i & -i
            else:
                # wrap-around인 경우: [l, m_val]과 [1, r] 업데이트
                i = l
                while i <= m_val:
                    BIT[i] += a
                    i += i & -i
                i = m_val
                while i <= m_val:
                    BIT[i] -= a
                    i += i & -i
                i = 1
                while i <= m_val:
                    BIT[i] += a
                    i += i & -i
                i = r + 1
                while i <= m_val:
                    BIT[i] -= a
                    i += i & -i

            # candidate day가 현재 day인 회원국들에 대해 목표 달성 여부 확인
            if bucket[day]:
                for country in bucket[day]:
                    tot = 0
                    for pos in zonesByCountry[country]:
                        s = 0
                        j = pos
                        while j:
                            s += BIT[j]
                            j -= j & -j
                        tot += s
                        if tot >= target[country]:
                            break
                    if tot >= target[country]:
                        hi[country] = day
                    else:
                        lo[country] = day + 1

        # 하루 단위 업데이트 for-loop 종료

    # 결과 출력: 목표 달성이 불가능하면 "NIE" 출력
    out_lines = []
    for i in range(1, N + 1):
        out_lines.append("NIE" if hi[i] == Q + 1 else str(hi[i]))
    sys.stdout.write("\n".join(out_lines))

if __name__ == '__main__':
    main()
```

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **원형 구간** | l > r이면 두 구간으로 갈라짐 | [l, M]과 [1, r]을 각각 갱신 |
| **경계 r = M** | r+1이 M+1이 됨 | 트리 크기를 M+1로 설정 |
| **누적합 overflow** | 구역 합을 끝까지 더하면 64비트 초과 가능 | 목표 이상이 되면 즉시 중단 |
| **달성 불가** | 마지막 날까지 목표 미달 | hi 초깃값 Q+1을 유지하면 `NIE` |
| **구역이 없는 국가** | 소유 구역이 0개면 합이 항상 0 | p_j ≥ 1이므로 자연히 `NIE` |

## 평가 기준

이 글을 읽은 뒤 다음을 할 수 있으면 된다.

- 누적합의 단조성이 왜 이분 탐색의 전제인지 설명할 수 있다.
- 국가별 이분 탐색과 병렬 이분 탐색의 비용 차이를 비교할 수 있다.
- 원형 구간 갱신을 차분 배열과 Fenwick Tree로 구현할 수 있다.
- 병렬 이분 탐색을 쓸 수 없는 조건(온라인 질의, 단조성 붕괴)을 구분할 수 있다.

## 참고 문헌 및 출처

- [백준 8217번: 유성](https://www.acmicpc.net/problem/8217)
- [cp-algorithms: Fenwick Tree](https://cp-algorithms.com/data_structures/fenwick.html)
