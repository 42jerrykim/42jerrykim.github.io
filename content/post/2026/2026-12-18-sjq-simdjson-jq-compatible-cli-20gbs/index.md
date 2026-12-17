---
title: "[CLI] sjq: simdjson 기반 jq 호환 JSON 처리기, 37배 빠른 이유"
description: "Daniel Lemire가 공개한 sjq는 jq 필터를 그대로 읽고 simdjson 위에서 실행한다. 1GB NDJSON에서 jq 대비 37배(병렬 210배)라는 측정과 빠른 이유, 호환성 한계, 입력 검증 함정을 정리한다."
date: 2026-12-18T04:30:00+09:00
lastmod: 2026-12-18
draft: false
image: "wordcloud.png"
categories:
  - Tools
tags:
  - JSON(JavaScript Object Notation)
  - NDJSON
  - jq
  - sjq
  - simdjson
  - CLI
  - Command-Line
  - Performance(성능)
  - Optimization(최적화)
  - SIMD(단일명령다중데이터)
  - Parallel-Computing(병렬컴퓨팅)
  - Multithreading
  - Throughput
  - Benchmark(벤치마크)
  - Parsing
  - Parser
  - On-Demand-API
  - Streaming
  - Logging(로깅)
  - Log-Analysis
  - Data-Processing
  - Open-Source(오픈소스)
  - C++
  - Apache
  - MIT-License
  - Linux(리눅스)
  - macOS
  - Windows(윈도우)
  - PowerShell
  - Shell(셸)
  - Homebrew
  - Scoop
  - Compatibility
  - Validation
  - Productivity(생산성)
  - DevOps
  - Daniel-Lemire
  - FracturedJson
  - Test-Suite
---

로그를 JSON 한 줄씩 쌓는 환경에서 `jq`는 거의 기본 도구다. 그런데 1GB짜리 NDJSON에서 필드 하나만 뽑는 데도 10초 넘게 걸리는 순간이 온다. 2026-11-25 Daniel Lemire가 소개한 **sjq**는 이 문제를 "jq 언어는 그대로, 실행기는 simdjson"으로 푼 명령행 도구다. 이 글은 sjq가 무엇이고 왜 빠른지, 어디까지 jq와 같고 어디서 다른지, 도입 전에 알아야 할 함정을 정리한다.

---

## sjq란 무엇인가

**sjq**는 jq 언어(필터)를 읽어서 **simdjson**(SIMD 명령어로 초당 기가바이트급 JSON 파싱을 하는 C++ 라이브러리) 위에서 실행하는 명령행 JSON 처리기다. 기존에 쓰던 jq 필터가 그대로 동작하는 것을 목표로 하며, 라이선스는 Apache 2.0 또는 MIT 중 선택이다. Linux(x86-64·ARM64 정적 바이너리), macOS(유니버설), Windows(x64·ARM64) 바이너리가 있다.

```bash
# jq와 같은 문법으로 호출한다
sjq -r '.user.screen_name' tweets.ndjson
```

| 설치 방법 | 명령 |
|---|---|
| Homebrew(macOS·Linux) | `brew install simdjson/tap/sjq` |
| Scoop(Windows) | `scoop bucket add sjq https://github.com/simdjson/sjq` 후 `scoop install sjq/sjq` |
| PyPI | `pip install simdjson-jq` 또는 `uv tool install simdjson-jq` |

설치 스크립트(`install.sh`, `install.ps1`)도 제공되지만, 인터넷에서 받은 스크립트를 바로 셸에 파이프하는 방식이라 패키지 관리자를 쓰거나 릴리스 페이지에서 체크섬을 확인하고 받는 편이 안전하다.

## 측정 결과: 무엇을 어떻게 쟀나

Lemire의 측정은 트윗 한 줄이 한 레코드인 1GB NDJSON(230,138건)에서 `.user.screen_name`을 뽑는 작업이다. 아래 수치는 저자 측정이며, 서버는 64코어 머신이다.

| 구성 | 시간 | 처리량 | jq 대비 |
|---|---|---|---|
| jq 1.8.2 | 11.5초 | 0.1GB/s 미만 | 1배 |
| sjq (단일 스레드, 기본) | 0.31초 | 약 3.5GB/s | 약 37배 |
| sjq `-P` (32스레드) | 0.05초 | 약 20GB/s | 약 210배 |

레코드가 한 줄씩 독립인 NDJSON에서는 병렬화 효과가 크지만, 840MB짜리 단일 거대 문서는 코어 하나만 쓰므로 12–18배 수준에 머문다. 저장소 README는 "단일 스레드 10–40배, `-P` 사용 시 대형 NDJSON에서 최대 240배"라고 적는다. 즉 배수는 필터와 입력 형태에 따라 크게 달라지므로, 자기 데이터로 다시 재야 한다.

## 왜 빠른가: 세 가지 이유

```mermaid
flowchart TD
    input["NDJSON 파일"] --> split["-P: 파일을 조각으로 분할"]
    split --> w1["워커 1: 파싱 + 필터"]
    split --> w2["워커 2: 파싱 + 필터"]
    split --> wn["워커 N: 파싱 + 필터"]
    w1 --> writer["메인 스레드: 순서대로 출력"]
    w2 --> writer
    wn --> writer
```

첫째, JSON 처리 시간의 대부분은 파싱이고 simdjson이 그 파싱을 SIMD로 매우 빠르게 한다. 둘째, 탐색·선택만 하는 필터(`.a.b`, `select(...)`, `{id, name}`)는 simdjson의 **On-Demand API**로 실행되어 필터가 읽는 부분만 파싱한다. `.user.screen_name`을 뽑을 때 트윗 본문이나 entities 같은 나머지 부분은 읽을 필요가 없다. 셋째, `-P`를 주면 워커가 파일 조각을 나눠 필터링하고 메인 스레드가 **입력 순서 그대로** 출력하므로 결과가 단일 스레드와 같다.

병렬화의 한계도 README에 명시되어 있다. 출력은 한 스레드가 쓰므로, `.id`처럼 레코드당 조금만 출력하는 필터는 스레드를 늘릴수록 빨라지지만 `-c .`처럼 읽은 만큼 출력하는 필터는 디스크나 다음 파이프 단계가 병목이 되어 몇 스레드 이상에서는 이득이 거의 없다.

## jq와 얼마나 같은가

sjq는 jq 1.8 언어의 경로, `select`, `map`, `reduce`, `foreach`, `def`, 문자열 보간, `@csv`·`@tsv`·`@base64`, 대입 연산자(`|=` 등), 정규식, 날짜, `--arg`·`--argjson`·`-s`·`-R` 같은 대부분의 옵션을 구현한다. jq 자체 테스트 781개 중 728개를 통과하고 jq 튜토리얼은 수정 없이 돌아간다.

실패하는 53개는 주로 다음 영역이다.

- 모듈 시스템
- 64비트를 넘는 큰 수
- 10,000단계를 넘는 중첩
- 일부 오류 메시지 문구

그 밖의 의도된 차이도 있다. 정규식은 C++ 표준 라이브러리 문법이고 날짜는 UTC다. 새 기능으로는 짧은 배열은 한 줄로, 비슷한 레코드 배열은 정렬된 표로 보여주는 `--fractured`(FracturedJson 레이아웃) 출력이 있다.

```bash
sjq --fractured '.statuses[:4] | map({id, lang, rt: .retweet_count, user: .user.screen_name})' twitter.json
```

## 도입 전에 알아야 할 함정

가장 중요한 것은 **입력 검증 범위**다. 탐색·선택만 하는 필터는 건너뛴 부분을 완전히 검증하지 않는다. README의 예시는 `{"a": 1, "b": tru}`에 `sjq .a`를 적용하면 오류 없이 `1`을 출력한다는 것이다. 잘못된 UTF-8, 닫히지 않은 문자열, 괄호 불균형은 어디서든 잡지만, 건너뛴 값 내부의 사소한 문법 오류는 통과할 수 있다. jq처럼 문서 전체를 검증하려면 `--no-od`를 쓴다. 데이터 품질 검사 용도라면 반드시 이 차이를 인지해야 한다.

Windows에서는 인용 처리가 까다롭다.

- cmd에서는 작은따옴표가 인용 부호가 아니므로 큰따옴표를 쓰고 안쪽은 `\"`로 이스케이프한다.
- Windows PowerShell 5는 인자 안의 큰따옴표를 제거해서 `'."année"'`가 `.année`로 전달된다.
- PowerShell 5의 `>` 리다이렉션은 UTF-16으로 쓴다.

세 문제 모두 `-f filter.jq`로 필터를 파일에 두고, 출력은 `-o out.json`으로 지정하면 피할 수 있다(sjq가 직접 UTF-8로 쓴다).

```powershell
sjq -f filter.jq -o out.json big.ndjson
```

마지막으로 출시 직후의 새 도구라는 점이다. Lemire도 jq와 결과가 다르면 보고해 달라고 요청한다. 운영 파이프라인에 넣기 전에는 jq와 결과를 비교하는 회귀 테스트를 한 번 돌려 보는 것이 좋다.

## 언제 쓰고 언제 쓰지 않나

| 상황 | 판단 |
|---|---|
| GB급 NDJSON 로그에서 필드 추출·필터 | sjq가 유리, `-P` 시험 |
| 수 KB–MB 입력, 스크립트 한 줄 | 차이가 체감되지 않음, 기존 jq 유지 |
| jq 모듈·초대형 정수·깊은 중첩에 의존 | 호환 목록 확인 후 jq 유지 |
| 입력이 유효한 JSON인지 검증해야 함 | `--no-od` 사용 또는 jq |
| 출력이 입력만큼 큰 변환(`-c .`) | 병렬 이득 제한적, 디스크·파이프가 병목 |

핵심은 sjq의 속도가 "더 영리한 알고리즘"이 아니라 파서 교체, 필요한 부분만 읽기, 순서 보존 병렬 처리라는 구조적 선택에서 나온다는 점이다. 그래서 이득이 큰 조건(큰 입력, 선택적 필드 접근, 줄 단위 문서)과 작은 조건이 분명하다.

## 참고 및 출처

- [Daniel Lemire, "Command-line JSON filtering at 20 GB/s" (2026-11-25)](https://lemire.me/blog/2026/11/25/command-line-json-filtering-at-20-gb-s/)
- [simdjson/sjq GitHub 저장소 README](https://github.com/simdjson/sjq)
- [simdjson GitHub 저장소](https://github.com/simdjson/simdjson)
- [jq 매뉴얼](https://jqlang.org/manual/)
