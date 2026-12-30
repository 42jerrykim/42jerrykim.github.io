---
title: "[Security] 모리스 웜 원본 소스 복원 - 1/7 재감염 통설 다시 보기"
description: "38년 만에 공개된 1988년 모리스 웜 원본 소스의 입수 경위와 새로 드러난 개발 과정, 1/7 재감염 확률 통설에 대한 저자의 반론을 정리하고, 종료 지연만으로 웜이 호스트에 쌓이는 조건을 작은 Python 모델로 직접 확인한다."
date: 2026-12-31T00:00:00+09:00
lastmod: 2026-12-31
draft: false
categories:
  - Security
  - History
tags:
  - Security(보안)
  - History(역사)
  - Networking(네트워킹)
  - Network-Security(네트워크보안)
  - Simulation(시뮬레이션)
  - Concurrency(동시성)
  - Open-Source(오픈소스)
  - C
  - Python
  - OS(운영체제)
  - Operating-System(운영체제)
  - Process(프로세스)
  - Debugging(디버깅)
  - Cryptography(암호학)
  - Authentication(인증)
  - Memory(메모리)
  - Queue(큐)
  - Software-Engineering(소프트웨어공학)
  - System-Design
  - Performance(성능)
  - Code-Review(코드리뷰)
  - Case-Study
  - Deep-Dive
  - Technology(기술)
  - Education(교육)
  - Reference(참고)
  - Morris-Worm
  - Buffer-Overflow
  - Malware
  - Unix
image: "wordcloud.png"
---

1988년 11월 인터넷을 마비시킨 모리스 웜은 보안 교과서의 첫 장에 나오지만, 지금까지의 설명은 대부분 바이너리를 역컴파일한 결과에 기대고 있었다. Stratosphere Laboratory의 Sebastian Garcia가 2026년 12월 [원본 소스 코드를 확보해 공개했다고 발표](https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm)했고, 코드와 바이너리, 관련 파일은 [Internet Archive](https://archive.org/details/morris_worm_source_code_release)에 올라왔으며 [40C3 발표 영상](https://media.ccc.de/v/40c3-3056-hunting-for-the-worm-the-recovery-of-the-morris-worm-s-original-source-code-after-38-years)도 공개돼 있다.

발표에서 가장 눈에 띄는 대목은 "7분의 1 확률로 재감염 검사를 건너뛴 실수 때문에 인터넷이 멈췄다"는 익숙한 설명에 대한 반론이다. 이 글은 원본이 어떻게 발견됐는지, 무엇이 새로 드러났는지를 정리한 뒤, 저자의 설명이 성립하려면 어떤 조건이 필요한지를 작은 모델로 확인한다. 아래의 코드 내용과 시뮬레이션 결과는 저자의 발표를 옮긴 것이며, 필자가 원본 코드를 분석하거나 실행하지는 않았다.

## 모리스 웜은 무엇을 했나

1989년에 나온 [RFC 1135](https://datatracker.ietf.org/doc/html/rfc1135)는 사건 직후의 분석들을 종합한 문서다. 이에 따르면 웜은 4.2·4.3 BSD 계열을 돌리는 VAX와 Sun-3을 감염시켰고, sendmail의 debug 명령과 fingerd의 `gets` 버퍼 오버플로(이 경로는 4.3BSD VAX만 해당)를 악용했다. 여기에 `rsh`·`rexec`의 신뢰 호스트 설정과, `/etc/passwd`의 정보 및 432개 단어 사전을 이용한 비밀번호 추측을 결합했다. 자원 고갈의 원인은 파괴 기능이 아니라 확산 그 자체였고, 대학 연구진의 대응으로 48–72시간 안에 제거됐다.

## 원본은 어디에 있었나

Garcia는 1988년 당시 분석에 관여한 사람 30명 이상에게 메일을 보냈지만 원본을 가진 사람이 없었다. Gene Spafford는 테이프에 보관해 둔 사본을 약 15년 전부터 읽을 수 없게 됐다고 답했고, Phil Lapsley가 가진 것은 프로그램 코드 영역이 빠진 메모리 덤프 세 개였다. 실마리는 재판 자료를 보관하던 기관(권한이 없어 이름을 밝히지 않았다)의 목록에 적힌 자기 테이프 두 개였고, 기관은 누군가 만들어 둔 테이프 사본을 내려받을 수 있게 해 줬다.

받은 묶음에는 약 300개의 파일이 있었고, 그 안에 Robert Morris가 개발 중에 tar로 남긴 백업 여섯 벌(1988년 10월 15일 – 11월 2일)이 들어 있었다. 백업은 Unix `crypt`로 암호화돼 있었지만, 1988년 11월에 이미 Cornell의 Dean Krafft가 "C 소스는 `#include`로 시작할 것"이라는 알려진 평문을 이용해 암호를 모른 채 풀어 두었다. 파일 앞부분의 형식이 뻔하면 약한 암호는 그 자체가 단서가 된다는 고전적인 사례다.

## 원본에서 새로 드러난 것

저자에 따르면 그동안 온라인에서 볼 수 있던 역컴파일본은 사실상 [Purdue CERIAS의 것](http://ftp.cerias.purdue.edu/pub/doc/morris_worm/) 하나뿐이었고, 다른 사본도 여기서 파생됐다. 이 판본은 `crypt()`와 일부 함수가 저작권을 우려해 의도적으로 비워졌고, 비밀번호 해시를 모두 버리며 내장 비밀번호 432개 중 11개가 빠져 있고, sendmail 공격은 동작할 수 없게 돼 있었다. 원본에는 주석과 디버그 코드, 그리고 수사 밖에서는 아무도 본 적 없는 파일(Makefile, 일부 바이너리와 소스)이 남아 있다.

백업 여섯 벌은 개발 순서를 보여 준다. 10월 15일의 가장 이른 사본은 가까운 게이트웨이를 `rsh`와 fingerd로 공격하는 수준이었고, 19일에 주변 네트워크 무작위 탐색이 들어갔다. 비밀번호 크래킹, sendmail 공격, 1/7 검사는 10월 29일 이후의 대대적인 재작성에서 추가됐고, 모든 기능이 동작하고 디버그가 꺼진 것은 11월 2일 판이었다. 방출 당일에야 전체가 맞물린 셈이다.

저자는 작성자 분석도 했다. 제어문 1,318개의 스타일은 한 사람의 것으로 보이지만, 표준보다 10% 이상 빠른 `crypt()` 구현(`don.o`)의 내부 루프만은 이력이 이상해서 다른 작성자가 있었을 가능성을 열어 둔다. 저자 스스로 "알 수 없다"고 적었으므로 결론이 난 문제는 아니다.

## 1/7 확률 통설에 대한 반론

널리 알려진 설명은 이렇다. 웜은 대상에 이미 다른 복사본이 있으면 물러나게 돼 있었지만, 관리자가 가짜 응답으로 웜을 속이지 못하도록 7번 중 1번은 검사를 무시했고, 이 비율이 너무 높아 컴퓨터마다 웜이 쌓였다는 것이다.

Garcia 팀은 약 6만 호스트 규모의 1988년 인터넷을 모사하고 웜의 모든 기능을 구현한 뒤, 실제 사건(감염 규모와 위치, 시점)에 맞도록 보정했다. 그 상태에서 비율을 0/7, 즉 항상 검사하도록 바꿔도 <strong>인터넷은 여전히 마비됐다</strong>는 것이 저자의 결과다. 이유는 종료의 지연이다. 두 웜이 만나면 한쪽이 "종료 예정"으로 표시되지만 바로 죽지 않고, 그동안 계속 공격하고 비밀번호를 푼다. 저자의 대략적인 추정으로 그 시간은 약 23분이다. 주 루프의 대기 약 15.5분에 비밀번호 크래킹 시간(당시 흔한 기종에서 계정 271개 기준 약 7분)을 더한 값이다. 저자는 "웜이 오래 걸리는 일을 너무 많이 하는 동안 다른 웜이 들어와 호스트를 포화시킨 것"이 진짜 결함이라고 설명한다.

```mermaid
sequenceDiagram
    participant Old as "상주 웜"
    participant New as "새로 들어온 웜"
    New->>Old: 이미 실행 중인지 확인
    Old-->>New: 있음
    Note over Old,New: 둘 중 하나를 종료 예정으로 표시
    Note over New: 표시된 쪽은 약 23분 동안</br>공격과 크래킹을 계속
    New->>New: 작업을 마친 뒤에야 종료
```

발표 글에는 시뮬레이션의 구체적인 수치(감염 수, 반복 횟수)가 없고, 동료 검토를 거쳤다는 언급도 없다. 따라서 "통설이 뒤집혔다"보다는 "원본 코드를 근거로 한 강한 반론이 나왔다"고 읽는 편이 정확하다.

## 직접 확인: 종료 지연만으로도 웜이 쌓이는가

저자의 주장이 구조적으로 가능한지 보려고, 호스트 한 대만 놓고 아주 단순한 모델을 만들었다. 저자의 시뮬레이션을 재현한 것이 아니고 실제 웜의 감염률을 쓰지도 않았다. 웜 하나가 1분에 평균 `a`번 재감염을 일으키고, 재감염으로 생긴 여분은 확률 `p`로 영구히 남으며 나머지는 `D = 23`분 뒤에 끝난다고 가정했다.

```python
D = 23  # 종료 결정 뒤 실제로 끝나기까지(분)

def worms(aD, p, minutes):
    """감염된 평균 호스트 한 대에 동시에 떠 있는 웜 수(기댓값)."""
    a = aD / D                 # 웜 하나가 1분에 만드는 평균 재감염 수
    marked = []                # 분 단위로 들어온 '종료 예정' 웜
    immortal = 0.0
    n = 1.0                    # 처음 감염시킨 웜 하나
    for _ in range(minutes):
        arrivals = a * n
        immortal += p * arrivals
        marked.append((1 - p) * arrivals)
        n = 1 + immortal + sum(marked[-D:])
    return n

for aD in (0.5, 0.9, 1.5):
    for p in (0, 1 / 7):
        row = [worms(aD, p, t) for t in (60, 240, 720)]
        print(f"aD={aD} p={p:.3f} " + " ".join(f"{v:,.1f}" for v in row))
```

`aD`는 웜 하나가 죽기까지의 23분 동안 만들어 내는 재감염 수다. 실행 결과는 다음과 같다(값은 호스트 한 대의 웜 수).

| aD | 검사 생략 p | 1시간 | 4시간 | 12시간 |
|---|---|---|---|---|
| 0.5 | 0 | 1.9 | 2.0 | 2.0 |
| 0.5 | 1/7 | 2.2 | 5.6 | 67.4 |
| 0.9 | 0 | 4.5 | 8.8 | 10.0 |
| 0.9 | 1/7 | 5.2 | 89.2 | 약 16만 |
| 1.5 | 0 | 21.7 | 약 1.6만 | 약 5,500억 |
| 1.5 | 1/7 | 24.8 | 약 6.8만 | 약 9.4×10¹³ |

큰 숫자는 메모리와 CPU 한계, 재부팅을 넣지 않았기 때문이고, 실제로는 그 전에 호스트가 멈춘다. 읽어야 할 것은 방향이다.

- `p = 0`이어도 웜 수는 1로 유지되지 않는다. `aD < 1`이면 `1 / (1 − aD)` 근처에서 멈추고, `aD`가 1을 넘으면 항상 검사하는 설계에서도 끝없이 늘어난다.
- `p = 1/7`이면 죽지 않는 웜이 누적되므로 `aD`가 작아도 결국 늘어난다. 다만 `aD = 1.5`에서는 4시간 시점의 차이가 4배 남짓이라, 1/7을 없애도 파국의 시점만 조금 밀린다.

즉 저자의 결론은 당시 조건에서 `aD`가 1에 가깝거나 그보다 컸다면 자연스럽고, 훨씬 작았다면 1/7이 중요한 변수로 남는다. 어느 쪽이었는지는 저자의 보정된 시뮬레이션이 답해야 하며, 이 장난감 모델로는 판정할 수 없다.

## 지금의 시스템에 남는 교훈

이 사건은 중복 방지 장치의 유무보다 "종료를 결정한 뒤 실제로 끝날 때까지"가 부하를 좌우할 수 있음을 보여 준다. 여기서부터는 필자의 해석이다. 리더 선출에서 진 인스턴스가 하던 작업을 마저 처리하는 워커, 취소 신호를 긴 작업 사이에서만 확인하는 잡 스케줄러, 타임아웃 뒤에도 백그라운드에서 계속 도는 요청, 중단 지시 후에도 하위 작업이 남는 에이전트 루프가 같은 모양이다. 점검할 때는 다음을 확인해 볼 만하다.

| 점검 항목 | 확인할 것 |
|---|---|
| 취소 지연 | 취소 신호부터 자원 해제까지 걸리는 시간을 측정하는가 |
| 유입률 | 그 시간 동안 새 작업이 몇 개 들어오는가 (곱이 1에 가까우면 위험) |
| 종료 예정 작업의 행동 | 새 작업 생성이나 외부 호출을 계속하는가 |
| 상한 | 검사 로직이 실패해도 막아 주는 동시 실행 상한이 있는가 |

마지막 항목이 특히 중요하다. 중복 검사는 속거나 늦을 수 있지만, 호스트당 동시 실행 수의 하드 상한은 위 모델의 모든 경우에서 누적을 막는다. 유입률과 지속 시간의 곱으로 동시 실행 수를 어림하는 방식은 대기열 이론의 리틀의 법칙과 같은 발상이어서, 용량 산정에도 그대로 쓸 수 있다.

## 참고 자료

- Sebastian Garcia, Stratosphere Laboratory, [Hunting for the Worm: the recovery of the Morris Worm's original source code, after 38 years](https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm)
- Internet Archive, [Morris Worm source code release](https://archive.org/details/morris_worm_source_code_release)
- 40C3, [Hunting for the Worm 발표 영상](https://media.ccc.de/v/40c3-3056-hunting-for-the-worm-the-recovery-of-the-morris-worm-s-original-source-code-after-38-years)
- J. Reynolds, [RFC 1135: The Helminthiasis of the Internet](https://datatracker.ietf.org/doc/html/rfc1135) (1989)
- Purdue CERIAS, [역컴파일본 보관소](http://ftp.cerias.purdue.edu/pub/doc/morris_worm/)
