---
title: "[Concurrency] dav1d 1.6.0 스레드 풀 - 덜 깨워서 빨라진 이유"
description: "AV1 디코더 dav1d 1.6.0이 태스크 스케줄러를 대부분 lock-free로 바꾼 내용을 소스와 병합 요청으로 확인하고, 깨우기 정책 두 가지를 Rust로 재현해 빈 깨움과 실행 시간을 실측한다. 공개 수치의 조건 차이와 내 프로그램에 적용할 판단 기준까지 정리한다."
date: 2026-12-30T00:00:00+09:00
lastmod: 2026-12-30
draft: false
categories:
  - Concurrency
  - Performance
tags:
  - Concurrency(동시성)
  - Thread(스레드)
  - Thread-Pool(스레드풀)
  - Lock(락)
  - Mutex
  - Memory-Order
  - Scheduling(스케줄링)
  - Performance(성능)
  - Optimization(최적화)
  - Benchmark(벤치마크)
  - Profiling(프로파일링)
  - Latency(지연시간)
  - Throughput
  - CPU(중앙처리장치)
  - Cache(캐시)
  - Memory(메모리)
  - Memory-Management(메모리관리)
  - C
  - Rust
  - Open-Source(오픈소스)
  - Data-Structures(자료구조)
  - Stack(스택)
  - Implementation(구현)
  - System-Design(시스템설계)
  - OS(운영체제)
  - Windows(윈도우)
  - Case-Study
  - Deep-Dive
image: "wordcloud.png"
---

스레드를 늘렸는데 어느 지점부터 빨라지지 않거나 오히려 느려진다면, 원인은 일 자체가 아니라 <strong>일이 없는 스레드를 깨우는 정책</strong>일 수 있다. VideoLAN의 AV1 디코더 dav1d가 1.6.0에서 고친 것이 바로 이 부분이다. 릴리스를 소개한 [Jean-Baptiste Kempf의 글](https://jbkempf.com/blog/2026/dav1d-1.6.0/)(2026년 12월 26일)에 따르면 1080p 디코딩 처리량이 64스레드에서 약 40% 늘었고, 4·8스레드에서는 약 2–3%에 그쳤다.

이 글은 두 가지를 한다. 먼저 1.5.5와 1.6.0의 `thread_task.c`와 병합 요청 설명을 대조해 무엇이 바뀌었는지 확인한다. 그다음 같은 두 깨우기 정책을 100줄 남짓한 Rust 프로그램으로 옮겨, 언제 차이가 나고 언제 안 나는지 직접 잰다. 대상 독자는 조건 변수 기반 작업 큐를 쓰거나 만들어 본 개발자다.

## 1.5.5는 태스크를 가져갈 때마다 다른 스레드를 깨웠다

dav1d는 1.0부터 프레임·타일·필터 스레딩을 스레드 풀 하나로 합쳤다. 프레임을 작은 태스크로 쪼개고, 각 스레드는 지금 실행할 수 있는 다음 태스크를 가져간다. 사용자는 스레드 수만 정하면 된다.

문제는 태스크를 가져간 직후의 동작이었다. [1.5.5의 `thread_task.c`](https://code.videolan.org/videolan/dav1d/-/blob/1.5.5/src/thread_task.c)는 태스크를 큐에서 뺀 스레드가 남은 일이 있는지 확인하지 않고 조건 변수에 신호를 보낸다. 깨어난 스레드는 락을 잡고 큐를 확인한 뒤, 할 일이 없으면 다시 잠든다. 스레드가 4개면 눈에 띄지 않지만 64개면 이 헛걸음이 같은 락을 두고 줄을 선다.

[1.6.0의 같은 파일](https://code.videolan.org/videolan/dav1d/-/blob/1.6.0/src/thread_task.c)은 조건 두 개를 모두 만족할 때만 신호를 보낸다. 지금 실행 가능한 태스크가 남아 있고, 이미 깨우는 중인 스레드가 없어야 한다. 아래는 이 정책을 내 방식의 의사코드로 옮긴 것이다.

```text
take_task():
    task = pop()
    if 깨우는 중인 스레드 없음 and 실행 가능한 태스크가 더 있음:
        깨우는 중 = true
        signal()
    unlock()
    run(task)          # 끝나면 루프로 돌아와 다음 태스크를 직접 확인한다
```

신호를 생략해도 태스크가 큐에 묶이지 않는 이유는 마지막 줄에 있다. 태스크를 실행한 스레드는 반드시 큐로 돌아오므로, 아무도 깨우지 않아도 남은 일은 처리된다. 깨우기는 "일이 남아 있어 손이 더 필요하다"는 뜻일 때만 값어치가 있고, 깨어난 스레드가 다시 같은 검사를 하므로 필요하면 연쇄적으로 늘어난다.

```mermaid
flowchart TD
  takeTask["태스크를 큐에서 꺼냄"] --> inFlight{"이미 깨우는 중?"}
  inFlight -->|"예"| runTask["태스크 실행"]
  inFlight -->|"아니오"| moreWork{"실행 가능한 일이 남음?"}
  moreWork -->|"아니오"| runTask
  moreWork -->|"예"| signalOne["스레드 하나 깨움"]
  signalOne --> runTask
  runTask --> backToQueue["큐로 돌아와 다시 확인"]
  backToQueue --> takeTask
```

## 락 자체도 줄였다

깨우기 정책만 바뀐 것은 아니다. [1.6.0의 NEWS](https://code.videolan.org/videolan/dav1d/-/blob/1.6.0/NEWS)는 스케줄러를 대부분 lock-free로 다시 만들었다고 적는다. 진행 상황 추적에 메모리 순서를 명시했고, 대기 태스크 목록을 lock-free 스택으로 바꿨으며, 프레임별 뮤텍스를 없앴다.

대기 태스크 스택의 구조는 배워 둘 만하다. 넣는 쪽은 CAS(compare-and-swap) 루프로 head를 갱신하고(`release`), 빼는 쪽은 원소를 하나씩 꺼내지 않고 `exchange`로 목록 전체를 한 번에 가져간다(`acquire`). lock-free 스택의 고전적인 함정인 ABA 문제는 "head를 읽고, 그 다음 노드를 따라간 뒤, CAS로 하나만 빼는" 경로에서 생긴다. 전체를 통째로 가져가면 그 경로 자체가 없다. 꺼낸 목록을 정렬된 큐에 끼워 넣는 작업은 소비자가 기존 락 아래에서 한다.

릴리스에는 스케줄러 밖의 변경도 있다. 프레임 스레딩의 1패스(엔트로피 디코딩)는 이전 프레임 결과에 의존해 거의 순차적으로 돈다. 1.6.0은 여기서 만들던 루프 필터 마스크를 병렬화가 쉬운 2패스(복원)로 옮겨 다음 프레임이 더 일찍 출발하게 했다. 직렬 구간에서 일을 빼내는 것은 [암달의 법칙](https://en.wikipedia.org/wiki/Amdahl%27s_law) 관점에서 코어가 많을수록 값어치가 커진다.

## 공개된 수치는 측정 조건과 함께 읽어야 한다

여기서 주의할 점이 있다. 릴리스 소개 글의 수치와 [스케줄러 병합 요청 2040](https://code.videolan.org/videolan/dav1d/-/merge_requests/2040) 설명에 적힌 수치가 크게 다르다.

| 출처 | 처리량 | 컨텍스트 스위치 | 명시된 조건 |
|---|---|---|---|
| 릴리스 소개 글 | 32스레드 약 12%, 64스레드 약 40% 향상 | 64스레드에서 약 20배 감소 | 1080p 클립 (CPU 미기재) |
| 병합 요청 2040 설명 | 높은 스레드 수에서 "couple percent" | 30–70% 감소 | 16코어 32스레드 시스템, 샘플에 따라 다름 |

둘이 모순이라고 단정할 수는 없다. 병합 요청 작성자는 16C/32T 장비에서 잰 값이라 대단한 규모는 아니라고 스스로 밝혔고, 소개 글은 64스레드까지 늘린 결과다. 하지만 CPU 기종이 없는 40%라는 숫자를 내 장비의 기대치로 가져오면 안 된다. 16코어급에서는 "몇 퍼센트"가 더 현실적인 기대일 수 있다. 소개 글도 기기마다 결과가 다를 것이라고 적었다. 참고로 이 병합 요청 설명에는 Claude Code의 도움을 받았다는 표기가 있다.

## 직접 재현: 같은 일, 다른 깨우기 정책

디코더 전체가 아니라 깨우기 정책만 떼어 보면 원인이 분명해진다. 모델은 이렇다. <strong>체인</strong>은 순서대로 실행해야 하는 태스크 줄이고(한 프레임의 행 처리와 비슷하다), 동시에 실행할 수 있는 태스크 수는 체인 수를 넘지 못한다. 태스크 하나는 정해진 시간 동안 CPU를 돌린다. 비교 대상은 다음 두 가지다.

- `eager`: 태스크를 꺼낼 때마다, 그리고 다음 태스크를 넣을 때마다 `notify_one`
- `lazy`: 일이 남아 있고 깨우는 중인 스레드가 없을 때만 `notify_one`

```rust
// wake.rs - compare two wakeup policies of a condition-variable task pool
// build: rustc -O wake.rs
// run  : ./wake <eager|lazy> <threads> <chains> <tasks_per_chain> <work_us>
// out  : elapsed_ms  wakeups  empty_wakeups
use std::collections::VecDeque;
use std::sync::{Condvar, Mutex};
use std::time::{Duration, Instant};

struct State {
    ready: VecDeque<usize>, // each entry: id of a chain that can run
    left: Vec<u64>,         // tasks left in each chain
    remaining: u64,
    wakeups: u64,           // returns from condvar wait
    empty_wakeups: u64,     // woke up and found nothing to do
    in_flight: bool,        // lazy policy: a wakeup is already on the way
}

fn spin(us: u64) {
    let end = Instant::now() + Duration::from_micros(us);
    while Instant::now() < end {
        std::hint::spin_loop();
    }
}

fn worker(m: &Mutex<State>, cv: &Condvar, lazy: bool, work_us: u64) {
    let mut s = m.lock().unwrap();
    loop {
        while s.ready.is_empty() {
            if s.remaining == 0 {
                return;
            }
            s.in_flight = false;
            s = cv.wait(s).unwrap();
            s.in_flight = false;
            s.wakeups += 1;
            if s.ready.is_empty() && s.remaining != 0 {
                s.empty_wakeups += 1;
            }
        }
        let chain = s.ready.pop_front().unwrap();
        if !lazy {
            cv.notify_one(); // eager: every take wakes someone
        } else if !s.in_flight && !s.ready.is_empty() {
            s.in_flight = true;
            cv.notify_one(); // lazy: only if work is left over
        }
        drop(s);
        spin(work_us);
        s = m.lock().unwrap();
        s.left[chain] -= 1;
        if s.left[chain] > 0 {
            s.ready.push_back(chain); // next task of this chain
            if !lazy {
                cv.notify_one();
            }
            // lazy: no signal, this thread loops back and takes work itself
        }
        s.remaining -= 1;
        if s.remaining == 0 {
            cv.notify_all();
        }
    }
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let lazy = a[1] == "lazy";
    let threads: usize = a[2].parse().unwrap();
    let chains: usize = a[3].parse().unwrap();
    let per_chain: u64 = a[4].parse().unwrap();
    let work_us: u64 = a[5].parse().unwrap();

    let m = Mutex::new(State {
        ready: (0..chains).collect(),
        left: vec![per_chain; chains],
        remaining: chains as u64 * per_chain,
        wakeups: 0,
        empty_wakeups: 0,
        in_flight: false,
    });
    let cv = Condvar::new();

    let t0 = Instant::now();
    std::thread::scope(|sc| {
        for _ in 0..threads {
            sc.spawn(|| worker(&m, &cv, lazy, work_us));
        }
    });
    let ms = t0.elapsed().as_secs_f64() * 1000.0;
    let s = m.into_inner().unwrap();
    println!("{:.1} {} {}", ms, s.wakeups, s.empty_wakeups);
}
```

환경은 Intel Core i7-9700(8코어, 하이퍼스레딩 없음), Windows 11, rustc 1.100.1의 MSVC 타깃이다. 총 연산량은 400ms(태스크 수 × 태스크 시간)로 고정했고, 각 조건을 9번 실행해 중앙값을 적었다. 예를 들어 체인 4개, 5μs, 64스레드 조건은 `./wake eager 64 4 20000 5`다.

### 병렬도가 4인데 스레드가 많을 때

체인이 4개면 이상적인 실행 시간은 100ms다.

| 태스크 | 스레드 | eager 시간 | eager 빈 깨움 | lazy 시간 | lazy 빈 깨움 |
|---|---|---|---|---|---|
| 5μs | 4 | 103.9ms | 54 | 103.0ms | 0 |
| 5μs | 8 | 263.7ms | 136,663 | 103.0ms | 0 |
| 5μs | 32 | 261.4ms | 243,907 | 103.2ms | 0 |
| 5μs | 64 | 378.3ms | 349,600 | 103.7ms | 0 |
| 50μs | 4 | 101.0ms | 11 | 100.8ms | 0 |
| 50μs | 8 | 106.2ms | 15,914 | 100.7ms | 0 |
| 50μs | 32 | 110.6ms | 19,593 | 101.0ms | 0 |
| 50μs | 64 | 119.5ms | 26,706 | 101.3ms | 0 |

읽을 점은 세 가지다. 첫째, 스레드 수가 병렬도와 같은 4개일 때는 두 정책이 사실상 같다. 남는 스레드가 없으면 헛되이 깨울 대상도 없다. 둘째, 태스크가 5μs이고 스레드가 64개면 eager는 lazy보다 약 3.6배 느리다. 태스크가 8만 개인데 빈 깨움이 약 35만 번이므로 태스크당 4번 이상 헛걸음한 셈이다. 셋째, 태스크를 50μs로 키우면 같은 64스레드에서 손해가 약 18%로 줄어든다. 깨우기 비용은 태스크가 작을수록 크게 보인다.

eager의 빈 깨움 횟수는 `notify_one` 호출 수(최대 16만 번)보다도 많다. [Rust의 `Condvar` 문서](https://doc.rust-lang.org/std/sync/struct.Condvar.html)는 가짜 깨움(spurious wakeup)이 일어날 수 있다고 명시하므로, 대기 조건을 반드시 루프에서 다시 검사해야 한다. 다만 이번 측정의 초과분이 어디서 왔는지는 따로 분석하지 않았다.

### 일이 넉넉할 때

체인을 32개로 늘리면 8코어가 모두 바쁠 수 있어 이상적인 시간은 50ms다(4스레드는 100ms).

| 태스크 | 스레드 | eager 시간 | lazy 시간 |
|---|---|---|---|
| 5μs | 4 | 103.9ms | 102.8ms |
| 5μs | 8 | 53.2ms | 52.7ms |
| 5μs | 32 | 65.4ms | 55.3ms |
| 5μs | 64 | 71.4ms | 59.3ms |
| 50μs | 8 | 51.3ms | 56.8ms |
| 50μs | 32 | 54.3ms | 53.2ms |
| 50μs | 64 | 57.6ms | 56.4ms |

큐에 일이 많으면 격차는 작아진다. 50μs·8스레드처럼 lazy가 더 느리게 나온 칸도 있다. 이 칸의 lazy 실행은 51–59ms로 흔들림이 커서 이 차이를 정책의 효과라고 말하기 어렵다. dav1d의 4·8스레드 향상이 2–3%에 그친 것과 같은 방향이다. 깨우기 최적화는 <strong>스레드가 일보다 많은 상황</strong>을 고치는 것이지, 일이 밀려 있는 상황을 빠르게 만들지는 않는다.

### 이 실험이 말하지 않는 것

이 모델은 dav1d가 아니다. 태스크 우선순위, 프레임 간 의존성, lock-free 스택, 캐시 영향이 모두 빠져 있고, 태스크 시간은 균일한 busy-wait다. 초기 태스크가 스레드 시작 전에 큐에 들어 있어 lazy가 특히 유리하게 출발한다. Linux의 futex 기반 구현에서는 수치가 달라질 수 있으며 이번에는 측정하지 않았다. 따라서 3.6배는 dav1d의 성능이 아니라 "정책 하나만 바꿔도 이 정도까지 벌어질 수 있는 조건이 있다"는 근거로만 읽어야 한다.

## 메모리도 함께 줄었다

1.6.0의 또 다른 축은 메모리다. 프레임 스레딩은 두 패스 사이에 블록 정보를 보관하는데, 이전에는 큰 블록이어도 4x4 칸마다 구조체 하나를 잡았다. 이제 블록당 8·16·24바이트의 가변 길이 레코드를 이어 붙인다. [병합 요청 2085](https://code.videolan.org/videolan/dav1d/-/merge_requests/2085)의 표를 보면 최대 상주 메모리(peak RSS)가 샘플과 스레드 수에 따라 약 8–18% 줄었고, 실행 시간도 약 0.7–5.5% 짧아졌다. 작성자는 이를 캐시 미스와 페이지 폴트 감소로 설명한다. 소개 글이 적은 해상도별 감소폭(1080p 6–17%, 4K 4–13%, 8K 2.5–11%)은 이 표와 범위가 달라, 측정 시점이나 조건이 다른 것으로 보인다. 어느 쪽이든 버퍼 하나가 작아진 것이고 메모리 대부분은 픽처가 차지하므로 전체가 4분의 1이 되는 것은 아니다.

## 내 작업 큐에 적용하는 순서

dav1d처럼 lock-free로 다시 쓰는 것은 마지막 선택이다. 병합 요청의 커밋 목록만 봐도 메모리 순서 명시, 락 제거, lock-free 경로 수정이 여러 단계로 나뉘어 있다. 다음 순서를 권한다.

1. 스레드 수를 1, 2, 4, …로 늘리며 처리량 곡선을 그린다. 어느 지점에서 평평해지거나 꺾이는지가 출발점이다.
2. 빈 깨움 수를 센다. 위 프로그램처럼 `wait`에서 돌아왔는데 할 일이 없는 경우를 카운터 하나로 셀 수 있다. Linux에서는 `perf stat`의 context-switches를 함께 본다.
3. 빈 깨움이 태스크 수에 비례한다면 신호를 보내는 위치를 점검한다. "신호를 생략해도 누군가는 반드시 큐를 다시 본다"는 불변식을 세운 다음에만 생략한다. 이 불변식이 없으면 빨라지는 대신 가끔 멈추는 버그가 생긴다.
4. 태스크를 더 크게 묶을 수 있는지 본다. 위 실험에서는 태스크를 10배 키우는 것만으로 eager의 손해가 크게 줄었다.
5. 그래도 락 경합이 병목이면 그때 lock-free 구조를 검토하고, 꺼낼 때 통째로 `exchange`하는 방식처럼 단순한 형태부터 쓴다.

dav1d도 이번 릴리스에서 스케줄링이 드물게 멈추거나 교착되던 결함을 함께 고쳤다. 동시성 최적화는 처리량 그래프만큼이나 멈춤 테스트가 중요하다.

## 핵심 정리

| 상황 | 기대할 수 있는 것 |
|---|---|
| 스레드 수가 병렬도 이하 | 깨우기 정책 차이 거의 없음 |
| 스레드가 병렬도보다 많고 태스크가 작음 | 빈 깨움이 처리량을 크게 깎을 수 있음 |
| 태스크가 충분히 큼 | 손해가 줄지만 사라지지는 않음 |
| 공개 벤치마크의 고스레드 수치 | CPU와 측정 조건을 확인하기 전에는 내 기대치로 쓰지 않음 |

## 참고 및 출처

- [dav1d 1.6.0 "Concorde" 릴리스 소개 (Jean-Baptiste Kempf)](https://jbkempf.com/blog/2026/dav1d-1.6.0/)
- [dav1d NEWS (1.6.0 태그)](https://code.videolan.org/videolan/dav1d/-/blob/1.6.0/NEWS)
- [thread_task.c (1.5.5)](https://code.videolan.org/videolan/dav1d/-/blob/1.5.5/src/thread_task.c)
- [thread_task.c (1.6.0)](https://code.videolan.org/videolan/dav1d/-/blob/1.6.0/src/thread_task.c)
- [병합 요청 2040: 스레딩 효율 개선](https://code.videolan.org/videolan/dav1d/-/merge_requests/2040)
- [병합 요청 2085: 메모리 사용량 감소](https://code.videolan.org/videolan/dav1d/-/merge_requests/2085)
- [Rust std Condvar](https://doc.rust-lang.org/std/sync/struct.Condvar.html)
- [pthread_cond_signal (POSIX)](https://pubs.opengroup.org/onlinepubs/9699919799/functions/pthread_cond_signal.html)
