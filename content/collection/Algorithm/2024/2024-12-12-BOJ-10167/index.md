---
title: "[Algorithm] C++ 백준 10167번 : 금광"
description: "백준 10167 금광 문제는 2차원 평면에 흩어져 있는 금광들 중 특정 직사각형을 골라 그 내부 금광들의 이익의 합이 최대가 되도록 하는 방법을 구하는 알고리즘 문제입니다. 좌표 압축, 스위핑, 세그먼트 트리, 최대 부분합 알고리즘을 결합한 최적화를 요구합니다."
categories: 
- Algorithm
- Sweeping
- Segment-Tree
tags:
- Data-Structures(자료구조)
- Geometry
- Optimization(최적화)
- Algorithm(알고리즘)
- BOJ(백준)
- Competitive-Programming(경쟁프로그래밍)
- Problem-Solving(문제해결)
- C++
- Segment-Tree(세그먼트트리)
- Implementation(구현)
- Time-Complexity(시간복잡도)
- Coding-Test(코딩테스트)
- Code-Quality(코드품질)
- Tree(트리)
- Space-Complexity(공간복잡도)
- Edge-Cases(엣지케이스)
- Complexity-Analysis(복잡도분석)
- Performance(성능)
- Pitfalls(함정)
- Coordinate-Compression(좌표압축)
- Sweep-Line
- Divide-and-Conquer(분할정복)
- Prefix-Sum
- Range-Query
- Array(배열)
image: "wordcloud.png"
date: 2024-12-12
lastmod: 2024-12-12
---

금광 개발 문제를 다루는 백준 10167번 문제이다. 이 문제는 평면상에 주어진 금광들을 특정 직사각형 영역 안에 모두 포함시켰을 때의 이익(또는 손해)을 합산하고, 이 합이 최대가 되는 직사각형 영역을 찾는 문제이다. 직사각형의 변은 x축 또는 y축에 평행하도록 조건이 주어지고, 금광점 각각의 이익/손해 값이 주어진다. 이 문제는 모든 점을 포함할 수 있는 직사각형 중 최대 개발 이익을 내는 영역을 찾아야 하므로, 단순한 완전 탐색으로는 처리하기 어렵다. 본 글에서는 이 문제를 Segment Tree, 좌표 압축, 그리고 최대 부분합(Maximum Subarray) 알고리즘 등을 활용하여 효율적으로 해결하는 방법을 살펴본다.

문제 : [https://www.acmicpc.net/problem/10167](https://www.acmicpc.net/problem/10167)

**학습 목표**: 이 글을 읽고 나면 (1) 좌표 압축으로 점 집합 문제의 탐색 공간을 줄이는 이유를 설명할 수 있고, (2) 4필드 노드를 가진 세그먼트 트리가 최대 부분합을 병합하는 불변식을 직접 유도할 수 있으며, (3) Kadane 직접 적용과 세그먼트 트리 방식의 선택 기준을 복잡도로 판단할 수 있다.


## 문제 설명

이 문제는 "금광"에 관한 이야기이다. 황금의 땅으로 불리는 어떤 나라가 있고, 이 나라의 평면 상에는 아직 개발되지 않은 수많은 금광들이 점으로 존재한다고 한다. 각 금광은 (x, y) 좌표를 가지며, 해당 금광을 개발했을 때 얻는 이익 또는 손해값 w를 가지고 있다. w가 양수라면 그만큼 이익을, 음수라면 그만큼 손해를 뜻한다.

개발업자는 직사각형 모양의 땅 R을 사서 그 안에 포함된 모든 금광을 개발하고 싶어 한다. 직사각형 R의 변은 x, y축에 평행해야 하며, 그 안에 포함된 모든 금광들의 이익/손해 값을 합산한 것이 "개발 이익"이 된다. 개발업자의 목표는 개발 이익이 최대가 되는 직사각형 R을 찾는 것이다.

이 문제에서 주어진 입력은 다음과 같다.

- 금광의 개수 N (1 ≤ N ≤ 3,000)
- 각 금광의 좌표 (x, y), 그리고 이익 또는 손해 w (-10^9 ≤ w ≤ 10^9)
- 좌표 x, y는 0 ≤ x, y ≤ 10^9 범위를 가지며, w > 0인 금광이 최소 한 개 이상 존재한다.

출력은 최대 개발 이익을 나타내는 하나의 정수이다.

모든 직사각형을 직접 세어 보는 방식은 비현실적이다. 좌표가 10⁹까지 가능하지만 점은 최대 3,000개이므로, 직사각형의 경계는 점이 실제로 존재하는 좌표에서만 정해도 답이 달라지지 않는다. 이 관찰이 좌표 압축의 근거이고, 압축 후에는 x 방향 열 수 X와 y 방향 행 수 Y가 모두 N 이하가 된다.

압축된 열 [left, right]를 고정하면 문제는 1차원으로 줄어든다. 그 열 범위 안의 점들을 y 슬롯별로 w의 합으로 모으면 길이 Y의 배열이 되고, 직사각형의 y 범위를 고르는 일은 이 배열의 연속 구간 합을 최대화하는 일, 곧 최대 부분합 문제와 같다. 따라서 left를 0부터 X−1까지 움직이고, 각 left마다 right를 left부터 X−1까지 늘리며 열을 하나씩 추가하면(스위핑) 모든 (left, right) 쌍에 대한 y 배열이 점진적으로 갱신된다.

남은 문제는 right를 한 칸 늘릴 때마다 최대 부분합을 빠르게 다시 구하는 것이다. 매번 Kadane 알고리즘을 쓰면 쌍마다 O(Y)가 들어 전체가 O(N³)이 되어, N=3,000에서는 약 10¹⁰회 연산이라 3초 제한에 맞지 않는다. 대신 y 슬롯 하나가 바뀔 때 O(log Y)에 갱신되는 세그먼트 트리를 쓴다. 각 노드는 구간의 합(sum), 최대 접두 합(prefix), 최대 접미 합(suffix), 최대 부분합(maxSub)을 들고 있다. 두 자식 l, r을 합칠 때 sum은 단순 합이고, prefix는 max(l.prefix, l.sum + r.prefix), suffix는 max(r.suffix, r.sum + l.suffix)이며, maxSub는 왼쪽 안, 오른쪽 안, 두 구간에 걸치는 l.suffix + r.prefix 세 후보 중 최댓값이다. 최대 부분합은 어느 구간에서든 이 세 경우 중 하나이므로 병합 규칙이 빠짐없이 성립한다. 루트의 maxSub가 곧 현재 (left, right)에서의 최적 y 구간 합이다.

이 방식의 전체 시간은 O(N² log N)이다. 갱신 횟수가 left마다 최대 N회이고 각 갱신이 log Y번의 병합을 하므로, 계산 구조상 약 10⁸회 병합 규모가 된다. 다만 이 병합 규모와 시간 제한의 관계는 추정이고 직접 제출 결과로 측정한 값은 아니다. 이 문제에는 분할정복과 누적 합산을 쓰는 O(N²) 계열의 알고리즘도 있어 이론적으로는 더 빠르지만, 구현이 훨씬 까다로워 N=3,000에서는 위의 O(N² log N)으로도 충분하다는 것이 이 글의 판단이다.

## C++ 코드와 설명

아래 코드는 C++로 구현한 예시이다. 좌표 압축 후, 세그먼트 트리를 사용하여 O(N² log N)에 문제를 해결하는 전략을 보여준다.

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Point {
    long long x, y, w;
};

struct Node {
    long long sum;
    long long prefix;
    long long suffix;
    long long maxSub;
};

static Node mergeNode(const Node &l, const Node &r) {
    Node ret;
    ret.sum = l.sum + r.sum;
    ret.prefix = max(l.prefix, l.sum + r.prefix);
    ret.suffix = max(r.suffix, r.sum + l.suffix);
    ret.maxSub = max({l.maxSub, r.maxSub, l.suffix + r.prefix});
    return ret;
}

static Node makeNode(long long val) {
    Node ret;
    ret.sum = val;
    ret.prefix = val;
    ret.suffix = val;
    ret.maxSub = val;
    return ret;
}

struct SegmentTree {
    int size;
    vector<Node> tree;

    SegmentTree(int n) {
        size = 1;
        while (size < n) size <<= 1;
        tree.resize(size*2);
        init_zero();
    }

    void update(int pos, long long val) {
        pos += size;
        tree[pos] = makeNode(val);
        for (pos /= 2; pos > 0; pos /= 2) {
            tree[pos] = mergeNode(tree[pos*2], tree[pos*2+1]);
        }
    }

    Node query() {
        return tree[1];
    }

    void init_zero() {
        // 모든 리프를 0으로 두고 내부 노드를 다시 병합
        for (int i = size; i < size*2; i++) {
            tree[i] = makeNode(0);
        }
        for (int i = size-1; i >= 1; i--) {
            tree[i] = mergeNode(tree[i*2], tree[i*2+1]);
        }
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(NULL);

    int N; cin >> N;
    vector<Point> points(N);
    vector<long long> xs, ys;

    for (int i = 0; i < N; i++) {
        cin >> points[i].x >> points[i].y >> points[i].w;
        xs.push_back(points[i].x);
        ys.push_back(points[i].y);
    }

    // 좌표 압축
    sort(xs.begin(), xs.end());
    xs.erase(unique(xs.begin(), xs.end()), xs.end());
    sort(ys.begin(), ys.end());
    ys.erase(unique(ys.begin(), ys.end()), ys.end());

    for (auto &p : points) {
        p.x = (int)(lower_bound(xs.begin(), xs.end(), p.x) - xs.begin());
        p.y = (int)(lower_bound(ys.begin(), ys.end(), p.y) - ys.begin());
    }

    int X = (int)xs.size();
    int Y = (int)ys.size();

    // 각 x좌표별로 점 모으기
    vector<vector<pair<int,long long>>> cols(X);
    for (auto &p : points) {
        cols[p.x].push_back({p.y, p.w});
    }

    vector<long long> sumArray(Y, 0);
    SegmentTree seg(Y);
    long long ans = -1000000000000000000LL;

    // left를 고정하고 right를 확장하며 최대 부분합 탐색
    for (int left = 0; left < X; left++) {
        for (int i = 0; i < Y; i++) sumArray[i] = 0;
        seg.init_zero();

        for (int right = left; right < X; right++) {
            for (auto &pr : cols[right]) {
                int yidx = pr.first;
                sumArray[yidx] += pr.second;
                seg.update(yidx, sumArray[yidx]);
            }

            Node res = seg.query();
            ans = max(ans, res.maxSub);
        }
    }

    cout << ans << "\n";
    return 0;
}
```

### 코드 설명 (C++):

입력을 받은 뒤 x좌표와 y좌표를 각각 정렬하고 중복을 제거해 압축하고, 각 점을 `lower_bound`로 압축 인덱스에 대응시킨다. 이어서 `cols[x]`에 그 열에 속한 (y 인덱스, w) 쌍을 모은다. 본 루프는 `left`를 고정하고 `right`를 늘려 가며 `cols[right]`의 점을 `sumArray`에 누적하고, 바뀐 y 슬롯만 `update`로 트리에 반영한 뒤 루트 노드의 `maxSub`를 정답 후보로 취한다. `left`가 바뀔 때마다 `sumArray`와 트리를 0으로 되돌려야 이전 left의 점이 섞이지 않는다.

한 가지 짚어 둘 점은 `init_zero`가 생성자 초기화와 left 전환 시 재초기화를 함께 맡는다는 것이다. 트리를 매번 새로 만들지 않고 재사용하므로 left당 O(Y)의 초기화 비용만 들고, 이는 전체 O(N²) 항이어서 지배항 O(N² log N)에 가려진다.

## C++ without library 코드와 설명

아래 코드는 `stdio.h`와 `stdlib.h`만 사용하는 C 스타일 버전이다. `iostream`과 STL 컨테이너 없이 동적 메모리 할당(`malloc`)과 C 표준 입출력(`scanf`/`printf`)으로 같은 알고리즘을 구현해, 라이브러리 의존을 줄이고 싶을 때의 참고용으로 둔다.

```cpp
#include <stdio.h>
#include <stdlib.h>

// 간단한 compare 함수
int cmp_ll(const void *a, const void *b) {
    long long A = *(long long*)a;
    long long B = *(long long*)b;
    if (A < B) return -1;
    else if (A > B) return 1;
    return 0;
}

typedef struct {
    long long x, y, w;
} Point;

typedef struct {
    long long sum, prefix, suffix, maxSub;
} Node;

#define INF (-1000000000000000000LL)

static Node mergeNode(Node l, Node r) {
    Node ret;
    ret.sum = l.sum + r.sum;
    ret.prefix = (l.prefix > l.sum + r.prefix) ? l.prefix : (l.sum + r.prefix);
    ret.suffix = (r.suffix > r.sum + l.suffix) ? r.suffix : (r.sum + l.suffix);
    // maxSub = max(l.maxSub, r.maxSub, l.suffix + r.prefix)
    long long temp_max = l.maxSub;
    if (r.maxSub > temp_max) temp_max = r.maxSub;
    long long cross = l.suffix + r.prefix;
    if (cross > temp_max) temp_max = cross;
    ret.maxSub = temp_max;
    return ret;
}

static Node makeNode(long long val) {
    Node ret;
    ret.sum = val;
    ret.prefix = val;
    ret.suffix = val;
    ret.maxSub = val;
    return ret;
}

typedef struct {
    int size;
    Node* tree;
} SegmentTree;

static void seg_update(SegmentTree* seg, int pos, long long val) {
    pos += seg->size;
    seg->tree[pos] = makeNode(val);
    for (pos /= 2; pos > 0; pos /= 2) {
        seg->tree[pos] = mergeNode(seg->tree[pos*2], seg->tree[pos*2+1]);
    }
}

static void seg_init_zero(SegmentTree* seg) {
    for (int i = seg->size; i < seg->size*2; i++) {
        seg->tree[i] = makeNode(0);
    }
    for (int i = seg->size-1; i >= 1; i--) {
        seg->tree[i] = mergeNode(seg->tree[i*2], seg->tree[i*2+1]);
    }
}

static void seg_init(SegmentTree* seg, int n) {
    seg->size = 1;
    while (seg->size < n) seg->size <<= 1;
    seg->tree = (Node*)malloc(sizeof(Node)*seg->size*2);
    seg_init_zero(seg);
}

int main() {
    int N; 
    scanf("%d", &N);
    Point* points = (Point*)malloc(sizeof(Point)*N);
    long long* xs = (long long*)malloc(sizeof(long long)*N);
    long long* ys = (long long*)malloc(sizeof(long long)*N);

    for (int i = 0; i < N; i++) {
        scanf("%lld %lld %lld", &points[i].x, &points[i].y, &points[i].w);
        xs[i] = points[i].x;
        ys[i] = points[i].y;
    }

    // 좌표 압축
    qsort(xs, N, sizeof(long long), cmp_ll);
    int xlen = 0;
    for (int i = 0; i < N; i++) {
        if (i == 0 || xs[i] != xs[i-1]) {
            xs[xlen++] = xs[i];
        }
    }

    qsort(ys, N, sizeof(long long), cmp_ll);
    int ylen = 0;
    for (int i = 0; i < N; i++) {
        if (i == 0 || ys[i] != ys[i-1]) {
            ys[ylen++] = ys[i];
        }
    }

    for (int i = 0; i < N; i++) {
        long long *px = (long long*)bsearch(&points[i].x, xs, xlen, sizeof(long long), cmp_ll);
        long long *py = (long long*)bsearch(&points[i].y, ys, ylen, sizeof(long long), cmp_ll);
        int xi = (int)(px - xs);
        int yi = (int)(py - ys);
        points[i].x = xi;
        points[i].y = yi;
    }

    // cols 만들기: 열마다 점 개수를 먼저 센 뒤 할당
    int* colCount = (int*)calloc(xlen, sizeof(int));
    for (int i = 0; i < N; i++) colCount[points[i].x]++;
    int** colY = (int**)malloc(sizeof(int*)*xlen);
    long long** colW = (long long**)malloc(sizeof(long long*)*xlen);
    for (int i = 0; i < xlen; i++) {
        colY[i] = (int*)malloc(sizeof(int)*colCount[i]);
        colW[i] = (long long*)malloc(sizeof(long long)*colCount[i]);
    }
    for (int i = 0; i < xlen; i++) colCount[i] = 0;
    for (int i = 0; i < N; i++) {
        int cx = (int)points[i].x;
        int idx = colCount[cx]++;
        colY[cx][idx] = (int)points[i].y;
        colW[cx][idx] = points[i].w;
    }

    // sumArray
    long long* sumArray = (long long*)malloc(sizeof(long long)*ylen);
    for (int i = 0; i < ylen; i++) sumArray[i] = 0;

    SegmentTree seg;
    seg_init(&seg, ylen);
    long long ans = INF;

    for (int left = 0; left < xlen; left++) {
        for (int i = 0; i < ylen; i++) sumArray[i] = 0;
        seg_init_zero(&seg);

        for (int right = left; right < xlen; right++) {
            // cols[right] 반영
            for (int idx = 0; idx < colCount[right]; idx++) {
                int yidx = colY[right][idx];
                sumArray[yidx] += colW[right][idx];
                seg_update(&seg, yidx, sumArray[yidx]);
            }

            Node res = seg.tree[1];
            if (res.maxSub > ans) ans = res.maxSub;
        }
    }

    printf("%lld\n", ans);

    // 메모리 해제
    for (int i = 0; i < xlen; i++) {
        free(colY[i]);
        free(colW[i]);
    }
    free(colY);
    free(colW);
    free(colCount);
    free(points);
    free(xs);
    free(ys);
    free(sumArray);
    free(seg.tree);

    return 0;
}
```

### 코드 설명 (C++ without library):

표준 라이브러리 없이 같은 알고리즘을 옮긴 것이므로 구조는 앞 코드와 같고, STL이 하던 일을 C 함수가 대신한다. 정렬과 중복 제거는 `qsort`와 선형 스캔이, `lower_bound`는 `bsearch`가, `vector<vector<…>>`로 만든 열 목록은 `colCount`로 개수를 먼저 센 뒤 할당하는 이중 포인터 배열이 맡는다. 세그먼트 트리는 같은 병합 규칙을 구조체와 `malloc`으로 직접 구현했고, 종료 직전에 모든 할당을 해제한다.


## 병합 규칙 따라가 보기

노드 병합을 작은 예로 확인해 보자. y 슬롯 배열이 [3, −1, 4, −1]이면 왼쪽 자식 [3, −1]은 sum=2, prefix=3, suffix=2(−1과 3+(−1) 중 큰 값), maxSub=3이고, 오른쪽 자식 [4, −1]은 sum=3, prefix=4, suffix=3, maxSub=4이다. 루트의 maxSub는 max(3, 4, l.suffix + r.prefix = 2 + 4 = 6)이므로 6이 되고, 이는 실제 최대 부분합인 [3, −1, 4]의 합과 일치한다. 두 자식 안에서는 보이지 않던 답이 걸치는 후보에서 비로소 나타난다는 점이 prefix와 suffix를 따로 들고 다니는 이유다.

```mermaid
flowchart TD
    A["루트 [3, -1, 4, -1]<br/>maxSub = max(3, 4, 6) = 6"] --> B["왼쪽 [3, -1]"]
    A --> C["오른쪽 [4, -1]"]
    B --> D["maxSub = 3"]
    C --> E["maxSub = 4"]
    B --> F["suffix = 2"]
    C --> G["prefix = 4"]
    F --> H["걸치는 후보 = 2 + 4 = 6"]
    G --> H
```

위 도식은 루트가 세 후보(왼쪽 안, 오른쪽 안, 걸치는 구간)를 비교하는 구조를 보여 준다.

## 언제 쓰고 언제 피할까

세그먼트 트리 방식은 한 슬롯의 값만 바뀌는 갱신이 많고 그때마다 전체의 최대 부분합이 필요할 때 적합하다. 반대로 열 수가 작아 (left, right) 쌍이 몇만 개 이하이거나 Y가 수백 수준이면 쌍마다 Kadane를 O(Y)로 돌리는 편이 코드가 짧고 상수도 작다. 점이 아주 많아 N이 수만을 넘는다면 N² 항 자체가 부담이므로 더 빠른 접근을 따로 검토해야 한다. 이 문제는 N=3,000이라 중간 영역에 해당해 세그먼트 트리가 알맞다.

## 흔한 오개념

첫째는 "최대 부분합이니 Kadane면 충분하다"는 생각이다. Kadane는 고정된 1차원 배열에서 O(Y)에 답을 주지만, 이 문제는 right가 한 칸 늘 때마다 배열 일부가 바뀌므로 매번 처음부터 다시 돌리면 쌍마다 O(Y)가 들고 전체가 O(N³)이 된다. 세그먼트 트리는 바뀐 슬롯만 O(log Y)에 반영해 이 재계산을 없애는 것이 핵심이다.

둘째는 압축한 좌표 사이의 간격이 답에 영향을 줄 것이라는 걱정이다. 직사각형의 합은 그 안에 든 점의 w 합일 뿐 면적과 무관하므로, 점이 없는 좌표 구간은 아무 점도 추가하거나 제거하지 못한다. 따라서 점이 있는 좌표만 남겨도 최적해가 보존된다.

셋째는 maxSub를 빈 구간까지 허용하는 값으로 초기화하는 실수다. 이 문제는 w>0인 점이 하나 이상 있으므로 답은 항상 양수이지만, 트리의 빈 슬롯은 0으로 채워 두었기 때문에 최대 부분합이 0 이상으로 유지되고, 음수만 모인 열 범위에서도 답이 음수로 새지 않는다. 그 대신 ans의 초기값은 충분히 작은 −10¹⁸로 두어야 첫 후보가 항상 갱신된다.

## 복잡도 분석

| 항목 | 값 | 근거 |
|---|---|---|
| 시간 | O(N² log N) | (left, right) 쌍은 최대 약 4.5×10⁶개이고, 점 갱신은 left마다 최대 N번이며 각 갱신이 log Y(약 12)번의 노드 병합을 일으켜 전체 병합은 약 10⁸회 안팎이다 |
| 공간 | O(N) | 점·열 목록·세그먼트 트리(2·2^⌈log Y⌉ 노드)가 모두 N에 비례한다 |

## 코너 케이스 및 실수 포인트

| 케이스 | 설명 | 처리 방법 |
|---|---|---|
| **N=1** | 점이 하나뿐이고 w>0이 보장되므로 답은 그 점의 w | left=right=0에서 maxSub가 바로 w가 되는지 확인 |
| **같은 x에 점 여러 개** | 압축 후 한 열에 여러 y가 모인다 | right 열을 반영할 때 그 열의 점을 모두 순회 |
| **같은 y에 점 여러 개** | 서로 다른 열의 점이 같은 y 슬롯에 겹친다 | sumArray에 누적 합산한 뒤 갱신 |
| **음수가 대부분인 입력** | 최대 부분합이 단일 양수 점으로 제한된다 | 빈 구간을 허용하지 않는 maxSub 초기값(−10¹⁸)과 w>0 보장 확인 |
| **오버플로우** | 합이 최대 3,000×10⁹=3×10¹²로 32비트 초과 | `long long` 사용 |

## 정리

이 문제의 구조는 "2차원을 1차원으로 접고, 1차원의 갱신을 자료구조에 맡긴다"로 요약된다. 좌표 압축이 탐색 공간을 N×N 이하로 줄이고, x 방향 스위핑이 2차원 직사각형을 열 범위 [left, right]로 변환하며, 세그먼트 트리가 y 방향의 최대 부분합을 O(log Y)에 유지한다. 같은 틀은 "고정한 한 축 위에서 다른 축의 구간 최적화를 점진적으로 갱신"해야 하는 다른 2차원 구간 문제에도 그대로 옮겨 쓸 수 있다. 구현에서 가장 실수하기 쉬운 곳은 left가 바뀔 때의 초기화와 `long long` 사용이므로, 제출 전에 이 두 가지를 먼저 점검하면 된다. 마지막으로 이 글의 시간 추정은 연산 횟수를 세어 본 값이며 제출 결과로 측정한 것이 아니므로, 실제 채점 환경의 상수에 따라 달라질 수 있다.
