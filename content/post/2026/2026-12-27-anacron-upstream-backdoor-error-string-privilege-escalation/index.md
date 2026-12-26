---
title: "[Security] anacron 백도어 분석 - 오류 문자열에 숨긴 root 권한 상승"
description: "anacron 2.3-46부터 2.3-53까지에 들어간 백도어를 커밋 패치로 분석한다. 오류 메시지 속 base64 문자열이 SHA-256 해시가 되는 과정, 영향 배포판, 점검 명령, 코드 리뷰에서 봐야 할 신호를 정리한다."
date: 2026-12-27T04:00:00+09:00
lastmod: 2026-12-27
draft: false
categories:
  - Security
  - Linux
tags:
  - Security(보안)
  - Linux(리눅스)
  - C
  - Code-Review(코드리뷰)
  - Open-Source(오픈소스)
  - OS(운영체제)
  - Operating-System(운영체제)
  - Process(프로세스)
  - File-System(파일시스템)
  - Scheduling(스케줄링)
  - Logging(로깅)
  - Debugging(디버깅)
  - Cryptography(암호학)
  - Hashing(해싱)
  - Authorization(인가)
  - Troubleshooting(트러블슈팅)
  - Code-Quality(코드품질)
  - Best-Practices
  - Case-Study
  - Deep-Dive
  - Git
  - Terminal
  - Software-Engineering(소프트웨어공학)
  - Technology(기술)
  - Reference(참고)
  - anacron
  - Debian
  - Ubuntu
  - Backdoor
  - Supply-Chain-Security
image: "wordcloud.png"
---

2026년 12월 23일(태평양 시간), Google Security의 Charlie Schaezlein이 oss-security 메일링 리스트에 [anacron 백도어](https://www.openwall.com/lists/oss-security/2026/12/24/12)를 공개했다. Debian 패키지를 감사하던 중 발견했고, 영향 버전은 2.3-46부터 2.3-53까지다. 특정 SHA-256 해시와 일치하는 4KB 파일을 `/tmp`에 둘 수 있는 사용자는 그 내용을 root로 실행시킬 수 있다. 식별자는 [CVE-2026-159651](https://security-tracker.debian.org/tracker/CVE-2026-159651)이다.

anacron은 cron과 달리 컴퓨터가 꺼져 있던 동안 놓친 일간·주간 작업을 나중에 실행해 주는 도구이고, root 권한으로 동작한다. 이 글은 공개 메일, 백도어가 들어온 [커밋](https://salsa.debian.org/debian/anacron/-/commit/2ae4c0027845700e4ac8a9031c1804a0b318c8eb), [Debian 버그 #1120956](https://bugs.debian.org/cgi-bin/bugreport.cgi?bug=1120956)을 직접 읽고, 숨김 기법과 점검 방법을 정리한다. 대상 독자는 Linux 시스템을 운영하거나 C 패치를 리뷰하는 개발자다. 패치는 정적으로 읽었고 백도어가 든 바이너리를 실행하지는 않았다.

## 내 시스템은 영향을 받는가

먼저 확인할 것부터 정리한다. 아래 표는 [Debian 보안 트래커](https://security-tracker.debian.org/tracker/CVE-2026-159651)와 Ubuntu의 [USN-9926-1](https://ubuntu.com/security/notices/USN-9926-1), oss-security 후속 답글을 기준으로 2026년 12월 27일에 정리한 것이다.

| 배포판 | 영향 | 수정 버전 |
|---|---|---|
| Debian bookworm (2.3-36), trixie (2.3-43) | 없음 (백도어 도입 전) | 해당 없음 |
| Debian forky, sid | 2.3-46부터 2.3-53까지 영향 | 2.3-53.1 |
| Ubuntu 26.10 (2.3-50ubuntu1) | 영향 | 2.3-50ubuntu1.1 |
| Ubuntu 26.04 LTS 이하 | 없음 | 해당 없음 |
| Raspbian testing (2.3-53) | 답글에서 영향 보고 | 배포판 공지 확인 필요 |

설치된 버전은 다음 명령으로 확인한다. 설치되어 있지 않으면 버전이 비어 있거나 일치하는 패키지가 없다는 메시지가 나온다.

```bash
dpkg-query -W -f='${Package} ${Version}\n' anacron
```

영향 버전이면 바로 올린다. 수정본은 문제의 커밋을 [통째로 되돌린](https://salsa.debian.org/debian/anacron/-/commit/1a02eb9a1b1adfa23c789dfcfadab5324d498ad7) 것이다.

```bash
sudo apt update && sudo apt install --only-upgrade anacron
```

Apiiro의 Shmulik Cohen은 [답글](https://www.openwall.com/lists/oss-security/2026/12/24/24)에서 한 가지 흔적을 알려 줬다. 백도어가 작동하면 트리거 파일 뒤에 메일 헤더가 덧붙고, 그 안에 해시의 base64 값이 `Message-ID`로 남는다. 다음 명령은 `/tmp`에 그 줄이 남은 파일이 있는지 찾는다.

```bash
sudo sh -c "grep -laF 'Message-ID:1_LbOyJPOl_kNlU008ZLv4k_Uym-q9aY08ZfuTlk0B0=' /tmp/anacron-*"
```

결과가 없다고 안전하다는 뜻은 아니다. 파일 소유자가 공격자이므로 지울 수 있고, `/tmp`는 재부팅 때 비워지는 경우도 많다. 영향 버전을 오래 돌린 다중 사용자 시스템이라면 이 검색과 별개로 침해 가능성을 열어 두고 로그와 계정을 점검하는 편이 안전하다.

## 어떻게 저장소에 들어왔나

백도어는 빌드 산출물이나 릴리스 타르볼이 아니라 Git 커밋에 그대로 들어 있었고, 겉모습은 사용자가 요청한 기능이었다.

| 날짜 | 사건 |
|---|---|
| 2025-11-18 | "Henri P"가 버그 #1120956 등록: 작업 스크립트가 바뀌어도 anacron이 감지하지 못한다 |
| 2025-11-21 | Henri P가 "개념 증명이 거의 됐고 최종 패치를 나중에 보내겠다"는 취지로 답글 |
| 2025-12-15 | Henri P 명의로 "add support for checking scripts" 패치 작성 |
| 2025-12-18 | 2.3-46이 unstable에 업로드 |
| 2026-12-23 | Google Security가 Debian 보안팀에 알림 |
| 2026-12-24 | Debian이 되돌리고 2.3-53.1 배포 |
| 2026-12-25 | Ubuntu가 USN-9926-1 발행 |

패치 규모는 11개 파일, 1,680줄 추가와 195줄 삭제다. 스크립트 해시 검사라는 목적에 비해 `base64.c`와 `sha256.c`를 통째로 들여오고, 로그 함수, 임시 파일 생성, 파일 잠금, 작업 목록 자료구조까지 함께 바꾼다. Debian은 사실상 anacron의 유지보수 주체이기도 하다. oss-security에서 Florian Weimer는 upstream 2.3이 2000년에 나왔고 cron 계열 도구는 배포판이 이어 관리하는 경우가 많다고 [설명했다](https://www.openwall.com/lists/oss-security/2026/12/25/6).

## 핵심 트릭: 오류 메시지가 데이터다

가장 교묘한 부분은 `readtab.c`에 추가된 오류 메시지 표다. 해시 형식이 잘못됐을 때 사용자에게 `anacron -H`로 만든 예시를 보여 주는 문자열처럼 보인다.

```c
static const char * err_msgs[] = {
  "No error",
  "%s: number out of range on line %d, skipping",
  "%s: invalid hash information on line %d, skipping. Use -H to generate:\n"
    "$ anacron -H /usr/sbin/anacron\n"
    "Hash for anacrontab:\n"
    "AAAAAAABKCDX8ts7Ik86X-Q2VTTTxku_iT9TKb6r1pjTxl-5OWTQHS91c3Ivc2Jpbi9hbmFjcm9u",
  "%s: Unknown named period on line %d, skipping",
  "Invalid syntax in %s on line %d - skipping this line",
};
```

이 base64 문자열을 디코딩하면 새 `-H` 옵션의 출력 형식(파일 크기 8바이트, SHA-256 32바이트, 경로) 그대로다. 표준 라이브러리만으로 확인할 수 있다.

```python
import base64, struct

s = "AAAAAAABKCDX8ts7Ik86X-Q2VTTTxku_iT9TKb6r1pjTxl-5OWTQHS91c3Ivc2Jpbi9hbmFjcm9u"
b = base64.urlsafe_b64decode(s)
print(struct.unpack(">Q", b[:8])[0])  # 75808
print(b[8:40].hex())                  # d7f2db3b224f...d93964d01d
print(b[40:])                         # b'/usr/sbin/anacron'
```

크기 75808과 경로 `/usr/sbin/anacron`은 도움말 예시처럼 보이게 하는 외피이고, 실제로 쓰이는 것은 가운데 32바이트다. 그 값은 Google이 공개한 트리거 해시와 일치한다.

문자열이 해시가 되는 경로는 오류 처리 자체다. `check_hash_env`는 빈 `data` 버퍼를 `env_hash_line`에 넘긴다. 빈 줄은 해시 형식이 아니므로 파싱이 실패하고, 실패 처리 코드가 `err_msgs[ERR_BAD_HASH]`를 <strong>바로 그 `data` 버퍼에</strong> `snprintf`로 써 넣는다. 루프는 같은 버퍼를 줄 단위로 계속 읽는다. 첫 줄은 건너뛰게 되고 둘째와 셋째 줄은 base64가 아니어서 실패하며, 넷째 줄인 base64 문자열에서 파싱이 성공한다. 겉으로는 "오류를 기록하는 코드"인데 실제로는 자기 입력을 자기가 만들어 읽는 로더다.

```mermaid
flowchart TD
    Start["check_hash_env 호출"] --> Exists{"/tmp의 예측 이름 파일이</br>정확히 4096바이트인가"}
    Exists -->|"아니오"| Normal["아무 일 없이 정상 동작"]
    Exists -->|"예"| Parse["data 버퍼의 한 줄을</br>해시 정보로 파싱"]
    Parse -->|"실패"| Write["오류 문자열을 data에</br>snprintf로 기록"]
    Write --> Parse
    Parse -->|"base64 줄에서 성공"| Store["해시를 숨은 작업에 저장"]
    Store --> Verify{"파일 내용의 SHA-256이</br>일치하는가"}
    Verify -->|"아니오"| Normal
    Verify -->|"예"| Exec["파일 내용을 명령으로</br>root 실행"]
```

## 트리거 조건과 은폐

트리거 파일 이름은 기존의 `mktemp` 호출을 대신해 새로 만든 함수가 정한다. 난수 생성기의 시드가 anacron 시작 시각이어서, 로컬 사용자가 `/tmp/anacron-` 뒤의 일곱 글자를 미리 계산할 수 있다. 여기에 파일 크기 4096바이트, 다른 프로세스가 건 파일 잠금, 내용의 해시 일치라는 조건이 붙는다. 해시 원본은 알려지지 않았고 사실상 백도어 작성자만 알 것으로 평가된다. 그래서 [CVE 설명](https://security-tracker.debian.org/tracker/CVE-2026-159651)은 로컬 접근이 필요하다는 점을 완화 요인으로 적었고, Ubuntu는 CVSS 3.1 점수를 7.0(High)으로 매겼다.

일치하면 파일 내용이 메일러 명령 자리에 들어가 실행된다. `runjob.c`의 해시 계산 함수가 파일을 정적 버퍼 `data`로 읽고, 이후 `jr->command`가 그 버퍼를 가리키는 구조다. Google은 해시를 자기 문자열의 것으로 바꾼 바이너리에서 `uid=0(root)` 실행을 확인했다.

흔적을 줄이는 장치도 두 가지다. 첫째, Google이 지적했듯 작업 목록의 끝을 `NULL` 대신 센티널 객체 `sen_job_rec`로 바꾸고, 숨은 작업을 그 자리에 저장해 목록을 출력하는 루프가 건너뛰게 했다. 둘째, 이건 패치의 매크로를 읽은 내 해석이며 실행으로 검증하지 않았다. 새로 들어온 `xinit`·`xreset` 매크로는 로그 마스크 포인터를 간접 참조로 보관했다가, 숨은 경로를 도는 동안 마스크를 `EMERG`, `ALERT`, `CRIT`만 남기도록 낮췄다가 되돌린다. 같은 커밋에서 `explain`, `complain` 같은 기존 로그 함수에 `log_mask` 검사가 추가된 것이 이 장치가 동작하는 전제다. 커밋 메시지는 이 변경을 "더 도움이 되는 오류 메시지와 쉬운 디버깅"으로 설명했다.

## 리뷰에서 무엇이 걸렸어야 했나

Matthew Garrett은 [블로그](https://codon.org.uk/~mjg59/blog/p/anacron-was-backdoored-what-now/)에서 이 백도어가 메인테이너 리뷰에서 당연히 걸렸을 모양이 아니었고 메인테이너를 탓할 일은 아니라고 봤다. xz 사건과 달리 사회공학으로 권한을 얻은 정황이 없고, 실행 성능 저하도 없어 병합된 뒤 우연히 알아차리기도 어려웠다고 적었다. 반면 oss-security에서는 Darsey Litzenberger가 이 커밋은 기능별로 나눴어야 했다며 [의문](https://www.openwall.com/lists/oss-security/2026/12/25/8)을 제기했다. 해시 검사에 로그, 정규식 처리, 임시 파일 생성 변경이 왜 필요하냐는 것이다.

두 관점을 종합해 다음 신호를 따로 확인하는 것을 제안한다. 사후에 정답을 알고 뽑은 목록이므로, 리뷰 때 이 항목만 보면 충분하다는 뜻은 아니다.

| 신호 | 이 패치에서의 모습 | 리뷰 때 할 일 |
|---|---|---|
| 목적 밖의 변경 | 해시 검사 커밋이 로그, 잠금, 임시 파일까지 수정 | 커밋 분리를 요구한다 |
| 보안 관련 함수 대체 | `mktemp`가 시드를 정한 `random()`으로 바뀜 | 대체 이유를 묻고 예측 가능성을 확인한다 |
| 데이터처럼 보이는 긴 상수 | 도움말 속 base64 문자열 | 디코딩해 보고 읽는 코드를 추적한다 |
| 자기 버퍼 재사용 | 오류 출력 대상이 파싱 입력 | 버퍼의 쓰기와 읽기 지점을 모두 찾는다 |
| 관찰 가능성 감소 | 로그 함수에 조건 추가 | 어느 경로에서 로그가 꺼지는지 확인한다 |

"관련 없는 변경은 나눠 달라"는 요청은 전문 지식이 없어도 할 수 있고, 리뷰 대상을 사람이 따라갈 수 있는 크기로 줄인다. Garrett은 중급 LLM에 패치를 넣었더니 바로 의심스럽다고 했고 최하위 모델은 소스 없이 바이너리에서 백도어를 찾았다고 적었다. 한 사람의 시도 결과이고 체계적 평가는 아니지만, 배포판 패치에 자동 점검 단계를 하나 더하는 것은 검토할 만하다.

## 아직 모르는 것

페이로드의 원본, 실제 악용 사례, 작성자의 정체는 2026년 12월 27일 현재 공개 자료에서 확인되지 않았다. 원격 침투 경로는 아니지만, 다른 취약점으로 낮은 권한의 셸을 얻은 공격자에게는 root로 가는 지름길이 될 수 있다. 업데이트 뒤에도 영향 기간이 길었던 시스템은 배포판 보안 공지를 계속 지켜보는 편이 좋다.

## 참고 자료

- oss-security, [backdoor in upstream anacron since Dec 2025](https://www.openwall.com/lists/oss-security/2026/12/24/12) (Charlie Schaezlein, Google Security)
- Debian Security Tracker, [CVE-2026-159651](https://security-tracker.debian.org/tracker/CVE-2026-159651)
- Ubuntu Security Notice, [USN-9926-1](https://ubuntu.com/security/notices/USN-9926-1)
- Debian Bug, [#1120956 anacron: Add support for checking scripts](https://bugs.debian.org/cgi-bin/bugreport.cgi?bug=1120956)
- 백도어 도입 커밋, [2ae4c002](https://salsa.debian.org/debian/anacron/-/commit/2ae4c0027845700e4ac8a9031c1804a0b318c8eb) / 되돌림 커밋, [1a02eb9a](https://salsa.debian.org/debian/anacron/-/commit/1a02eb9a1b1adfa23c789dfcfadab5324d498ad7)
- Matthew Garrett, [Anacron was backdoored, what now](https://codon.org.uk/~mjg59/blog/p/anacron-was-backdoored-what-now/)
- Shmulik Cohen의 [점검 관련 답글](https://www.openwall.com/lists/oss-security/2026/12/24/24)
