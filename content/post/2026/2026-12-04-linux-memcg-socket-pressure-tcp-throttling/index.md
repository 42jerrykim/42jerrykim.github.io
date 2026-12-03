---
title: "[Linux] 메모리가 남아도 TCP가 느려질 때: memcg 소켓 압박"
description: "CDN77이 추적한 nginx 다운로드 속도 급락의 원인은 cgroup 메모리 컨트롤러의 소켓 압박이었다. rcv_ssthresh 추적부터 vmpressure 계산식, 임시 조치와 sock_throttled 관측법, 적용 전 판단 기준까지 정리한다."
date: 2026-12-04T09:00:00+09:00
lastmod: 2026-12-04
draft: false
categories:
  - Linux
  - Networking
tags:
  - Linux(리눅스)
  - Kernel
  - Networking(네트워킹)
  - TCP-IP
  - Socket(소켓)
  - Memory(메모리)
  - Memory-Management(메모리관리)
  - Nginx
  - Systemd
  - CDN
  - Latency
  - Throughput
  - Performance(성능)
  - Debugging(디버깅)
  - Troubleshooting(트러블슈팅)
  - Observability
  - Profiling(프로파일링)
  - Container(컨테이너)
  - DevOps
  - Backend(백엔드)
  - Open-Source(오픈소스)
  - Case-Study
  - Deep-Dive
  - Best-Practices
  - Production
  - Reliability
  - Guide(가이드)
  - How-To
  - Technology(기술)
  - Review(리뷰)
image: "wordcloud.png"
---

서버에 RAM이 수백 GB 남아 있는데도 nginx 다운로드 속도만 몇 시간씩 주저앉았다가 저절로 돌아오는 일이 있다. CDN77의 성능 엔지니어 Daniel Sedlak이 이 현상을 추적해 원인을 **cgroup 메모리 컨트롤러의 소켓 압박(socket pressure)** 에서 찾았다. 이 글은 그 추적 과정과 커널 메커니즘, 그리고 같은 증상을 만났을 때 어떤 순서로 확인할지를 정리한다.

---

## 증상: 느려지고, 저절로 낫고, 재부팅하면 한동안 사라진다

CDN77 글에 따르면 증상은 네 가지로 요약된다. 상태가 시간에 따라 변했고(dynamic), 사람이 손대지 않아도 회복했고(self-healing), nginx 프로세스에만 나타났고, HTTP 캐시 miss, 즉 상위 계층에서 콘텐츠를 받아오는 연결에서만 나타났다. 한 사례에서는 새벽 3시 직전에 속도가 떨어져 5시간 동안 낮게 유지되다가 오전 8시쯤 돌아왔다.

먼저 흔한 용의자를 하나씩 지웠다. ISP·피어링 문제는 여러 지역에서 동시에 나타나 배제됐다. `tcp_rmem`·`tcp_wmem`·`tcp_mem` 같은 sysctl, nginx 설정, nginx와 커널 버전은 정상 서버와 같았다. CPU·메모리 사용률과 커널 로그에도 차이가 없었다. 결정적 단서는 같은 서버에서 curl로 같은 파일을 받으면 빠르다는 점이었다. 네트워크 경로와 디스크가 아니라 **nginx 소켓만** 느리다는 뜻이다.

## 추적: 사용자 공간에서 커널로

처음에는 nginx가 read를 늦게 하거나 너무 적게 읽는 것을 의심해 read·epoll 계열 시스템 콜의 인자, 반환값, 소요 시간을 잡았다. 결과는 이상 없음이었다. nginx는 `EAGAIN`이 나올 때까지 읽을 수 있는 만큼 읽고 있었다.

그래서 bpftrace로 `tcp_rcv_established`에 kprobe를 걸고 `struct tcp_sock`의 필드를 출력했다. 수신 윈도우가 주 용의자였기 때문에 `rcv_ssthresh`, `advmss`, `snd_cwnd`, `app_limited`, `rcv_wnd` 같은 필드를 봤다. 패턴이 보인 것은 `rcv_ssthresh`였다. 이 값이 광고 MSS(`advmss`)의 정확히 4배로 눌려 있었다.

`rcv_ssthresh`(수신 윈도우 확장의 상한선)를 이 수준으로 낮추는 쓰기는 `tcp_adjust_rcv_ssthresh()`에서만 일어나고, 이 경로는 `tcp_grow_window()` 안에서 `tcp_under_memory_pressure()`가 참일 때만 탄다. 그런데 `nstat`의 `TcpExtTCPMemoryPressures` 카운터는 0이었다. 전역 TCP 메모리 압박이 없는데 압박 함수는 참을 돌려주고 있었다.

## 원인: 압박 판정이 전역이 아니라 cgroup 단위다

`tcp_under_memory_pressure()`는 전역 `tcp_memory_pressure`만 보지 않는다. cgroup 메모리 컨트롤러가 로드되어 있으면 소켓이 속한 memcg의 압박(`mem_cgroup_under_socket_pressure`)도 함께 본다. 대부분의 배포판에서 systemd는 서비스마다 cgroup을 만들고 메모리 컨트롤러를 기본으로 붙인다. `memory.max` 같은 제한을 하나도 쓰지 않아도 컨트롤러가 로드된 것만으로 이 경로가 활성화된다.

압박 신호를 만드는 쪽은 메모리 회수(reclaim)다.

```mermaid
flowchart TD
    reclaim["cgroup 메모리 회수</br>(scanned, reclaimed 보고)"] --> win["약 2MB(512쪽) 스캔마다</br>vmpressure() 호출"]
    win --> ratio["회수 효율 계산"]
    ratio --> judge{"회수율 약 40% 미만?"}
    judge -->|"아니오"| ok["압박 없음"]
    judge -->|"예"| flag["memcg.socket_pressure =</br>jiffies + HZ"]
    flag --> tcp["tcp_under_memory_pressure() 참</br>→ cgroup 내 모든 소켓의 수신 윈도우 축소"]
    root["root cgroup"] -.->|"vmpressure()가 즉시 return"| ok
```

글에 실린 커널 코드 기준으로 `vmpressure()`는 스캔량과 회수량으로 압박 수준을 계산하고, 수준이 low를 넘으면 `memcg->socket_pressure`에 `jiffies + HZ`를 기록한다. 이 시각까지 해당 cgroup의 모든 소켓이 압박 상태로 취급되어 최소 1초간 수신 버퍼가 조여진다. 분석 단위도 문제다. 플래그는 소켓이 아니라 cgroup에 붙으므로 한 번의 회수 부진이 nginx가 가진 연결 전체를 동시에 느리게 만든다.

핵심은 **판정식에 남은 메모리 양이 들어가지 않는다**는 것이다. 약 2MB 창에서 40% 미만만 회수되면 압박이다. 페이지 캐시가 큰 캐시 서버에서는 회수가 훑는 페이지 대부분이 활발히 쓰이는 캐시여서 이 기준을 자주 못 넘는다. RAM이 수백 GB 비어 있어도 마찬가지다. 창 크기 512쪽은 당시 커널에서 하드코딩된 상수(`SWAP_CLUSTER_MAX * 16`)였고, 머신 크기에 맞춰 조정하자는 TODO 주석이 붙어 있었다.

## 대응: 임시 조치, 관측, 아직 오지 않은 근본 수정

| 구분 | 내용 | 비용·주의 |
|---|---|---|
| 임시 조치 | nginx 프로세스를 root cgroup으로 이동 | `vmpressure()`가 root에서는 즉시 반환하므로 압박이 사라진다. 저자 사례에서는 OOM kill이 없었다. 다만 메모리 격리와 제한을 함께 잃는다 |
| 관측 | Linux 6.19부터 `memory.events`의 `sock_throttled` 카운터 | CDN77이 업스트림에 기여한 패치. 이전에는 이 압박을 볼 방법이 없었다 |
| 근본 수정 | 저자가 후속 글을 예고 | 이 글 시점에는 없음 |

root cgroup 이동이 안전한 것은 저자 환경에서 확인된 결과일 뿐이다. 같은 호스트에 다른 워크로드가 있다면 격리를 포기하는 대가를 따져야 한다.

`sock_throttled`는 커널 cgroup v2 문서에 해당 cgroup의 네트워크 소켓이 throttle된 횟수로 올라 있다. 아래처럼 의심 서비스의 `memory.events`를 주기적으로 읽어 증가 여부를 보면 된다. 경로의 서비스 이름은 환경에 맞게 바꾼다.

```bash
# 의심 서비스의 cgroup에서 소켓 throttle 횟수 확인 (Linux 6.19+)
cat /sys/fs/cgroup/system.slice/nginx.service/memory.events | grep sock_throttled

# 전역 TCP 메모리 압박 카운터 (이 사례에서는 0이었다)
nstat -z | grep Pressure
```

위 명령은 CDN77 글과 cgroup v2 문서의 설명을 바탕으로 정리한 것이며, 이 글 작성 중 직접 실행해 검증하지는 않았다.

## 현재 커널 코드는 글과 다를 수 있다

CDN77 글에 실린 코드와 이 글 작성 시점의 mainline `mm/vmpressure.c`는 같지 않을 수 있다. mainline 소스에는 소켓 압박을 거는 조건에 `order <= PAGE_ALLOC_COSTLY_ORDER` 검사가 포함되어 있다. 주석은 높은 order 할당의 회수 실패가 압박 지표로 부적절하다는 취지다. 따라서 "내 커널이 같은 동작을 하는가"는 글을 믿지 말고 사용 중인 배포판 커널 소스나 버전을 직접 확인해야 한다.

## 진단 순서

TCP 처리량이 간헐적으로 떨어지는데 전역 압박 카운터가 0이라면 다음 순서로 좁힌다.

1. 느린 연결이 특정 서비스(cgroup)에 몰려 있는지 확인한다. 같은 호스트의 curl처럼 다른 cgroup의 프로세스는 정상인지 대조한다.
2. 커널이 6.19 이상이면 해당 cgroup의 `memory.events`에서 `sock_throttled`가 증가하는지 본다.
3. 그 미만이라면 bpftrace로 `tcp_rcv_established`에서 `rcv_ssthresh`와 `advmss`를 찍어, 값이 `advmss`의 4배 근처로 눌려 있는지 본다. 이 방법은 CDN77이 쓴 것이며 커널 헤더나 BTF 같은 환경 요건이 따른다.
4. 확인되면 임시 조치로 root cgroup 이동을 검토하되, 같은 호스트의 다른 워크로드와 격리 요건을 먼저 따진다.

## 정리

- 메모리 제한을 쓰지 않아도, 메모리 컨트롤러가 로드되어 있으면 cgroup 단위의 소켓 압박이 TCP 수신 윈도우를 줄일 수 있다.
- 압박 판정은 회수 효율(약 2MB 창에서 약 40% 미만 회수)로 결정되며 남은 메모리 양을 보지 않는다. 페이지 캐시가 큰 서버에서 특히 잘 걸린다.
- 관측 수단은 Linux 6.19의 `sock_throttled`이고, 그 이전 커널에서는 `rcv_ssthresh` 추적 같은 우회가 필요하다.
- 임시 조치(root cgroup 이동)는 격리를 포기하는 선택이다. 커널 코드는 버전마다 다르니 자신의 커널에서 확인한다.

## 참고 및 출처

- [CDN77, Uncovering Hidden TCP Throttling in the Linux Kernel](https://www.cdn77.com/blog/debugging-nginx-linux-contribution)
- [Control Group v2 — The Linux Kernel documentation](https://docs.kernel.org/admin-guide/cgroup-v2.html)
- [torvalds/linux: mm/vmpressure.c](https://github.com/torvalds/linux/blob/master/mm/vmpressure.c)
