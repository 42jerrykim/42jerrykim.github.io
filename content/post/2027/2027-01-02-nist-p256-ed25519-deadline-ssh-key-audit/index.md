---
title: "[Security] Ed25519·P-256 SSH 키 시한: NIST는 2027년 말까지"
description: "NIST가 P-256·Ed25519 등 384비트 미만 타원곡선을 2027년 12월 31일 이후 금지하기로 했습니다. 시한표와 과거 서명 검증 예외, OpenSSH 10.7의 ssh-keygen 기본값 변경, 내 SSH 키를 분류하는 점검 스크립트와 교체 순서를 정리합니다."
date: 2027-01-02T05:00:00+09:00
lastmod: 2027-01-02T05:00:00+09:00
draft: false
categories:
  - Security
tags:
  - Security(보안)
  - Cryptography(암호학)
  - Post-Quantum(양자내성암호)
  - PQC
  - NIST
  - NIST-P-256
  - NSA
  - CISA
  - SSH(Secure Shell)
  - OpenSSH
  - Ed25519
  - ECDSA
  - ECC
  - Elliptic-Curve(타원곡선)
  - ML-KEM
  - ML-DSA
  - FIPS
  - Public-Key(공개키)
  - Digital-Signature(디지털서명)
  - Encryption(암호화)
  - Authentication(인증)
  - Network-Security(네트워크보안)
  - Migration(마이그레이션)
  - Compliance
  - Standard(표준)
  - Cryptographic-Agility
  - Risk-Assessment(위험평가)
  - Linux(리눅스)
  - Shell(셸)
  - Git
  - DevOps
  - Troubleshooting(트러블슈팅)
  - Checklist
  - Guide(가이드)
image: "wordcloud.png"
---

2026년 12월 30일 NIST는 암호 알고리즘 전환 일정을 앞당겼다. [새 전환 페이지](https://csrc.nist.gov/projects/crypto-transitions)는 P-256과 Ed25519를 포함한 384비트 미만 타원곡선이 지금부터 <strong>deprecated(사용 자제)</strong> 상태이고, 2027년 12월 31일이 지나면 <strong>disallowed(금지)</strong>가 된다고 적었다. 같은 날 미국 정보·보안 기관 다섯 곳도 [합동 성명](https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography)을 냈다.

많은 개발자가 `ssh-keygen -t ed25519`를 "요즘 쓰는 안전한 키"로 알고 있다. 그래서 질문은 단순하다. 내 SSH 키를 언제까지 써도 되고, 무엇으로 바꿔야 하는가? 이 글은 시한표를 정확히 읽고, OpenSSH가 지금 무엇을 제공하는지 확인한 뒤, 내 키를 점검하는 순서를 정리한다.

---

## 무엇이 발표됐나

NIST는 전환을 앞당긴 이유로 암호 해독이 가능한 규모의 양자컴퓨터를 향한 진전과, 미국 프런티어 AI 연구소들이 최근 공개한 전통 공개키 암호분석 성과를 함께 들었다. 양자내성암호(PQC) 표준인 ML-KEM, ML-DSA, SLH-DSA의 안전성은 계속 신뢰한다고 밝혔다. 이 일정과 상태는 기존 전환 지침인 SP 800-131A와 IR 8547의 내용을 대체한다.

| 시점 | 대상과 상태 |
|---|---|
| 지금(2026-12-30부터) | P-256·Ed25519 등 384비트 미만 타원곡선은 deprecated, FIPS 186형 파라미터의 유한체 DH·MQV는 disallowed |
| 2027-12-31 이후 | 384비트 미만 타원곡선 disallowed |
| 2028-12-31 이후 | RSA, P-384 이상 타원곡선 등 나머지 양자 취약 공개키 알고리즘 deprecated |
| 2032-12-31 이후 | 양자 취약 공개키 알고리즘 전반을 disallowed로 할 계획 |

표의 마지막 줄은 NIST가 "계획"이라고 표현한 항목이다. NIST는 새 연구 결과와 위험을 평가하면서 페이지를 갱신하겠다고 했으므로 날짜가 다시 바뀔 수 있다.

합동 성명은 우선순위를 따로 제시했다. 먼저 옮길 대상으로 DSA, 폐기된 Diffie-Hellman 그룹(IKE 22·23·24 등), 페어링 기반 타원곡선 암호, 그리고 P-384·P-521이 아닌 소수체 타원곡선(ECDH P-256, ECDSA P-256, Ed25519)을 들었다. 앞의 셋은 즉시 완화하라고 했고, 타원곡선은 "빠르게 전환"하라고 했다.

---

## "금지"가 실제로 뜻하는 것

disallowed는 그 날짜에 기존 데이터가 모두 무효가 된다는 뜻이 아니다. [NIST 상태 정의](https://csrc.nist.gov/projects/crypto-transitions/timelines)에는 <strong>legacy use(과거 데이터 처리용)</strong>라는 구분이 있다. 새로 보호를 적용하는 것은 막되, 이미 보호된 정보를 처리하는 것은 허용하는 상태다. 단, 보호를 적용할 당시에 그 알고리즘이 acceptable이나 deprecated였어야 한다.

| 용도 | 2027년 말까지 | 2028년부터 |
|---|---|---|
| 새 서명 생성(SSH 인증, 커밋 서명, 인증서 발급) | deprecated | disallowed |
| 새 키 합의(ECDH) | deprecated | disallowed |
| 과거 서명 검증, 과거 키 재계산 | deprecated | legacy use |

SSH 사용자에게 이 구분은 분명하다. 로그인할 때마다 클라이언트는 새 서명을 만든다. 그러므로 Ed25519 사용자 키로 2028년 이후에 접속하는 것은 "과거 검증"이 아니라 새 서명에 해당한다. 반면 2027년 안에 만든 커밋 서명을 나중에 검증하는 일은 legacy use 범위에 들어간다.

두 가지 예외도 적혀 있다. 첫째, 서명이 금지된 뒤에도 해당 알고리즘은 <strong>이중 서명(dual signature)의 한 구성요소</strong>로 남을 수 있다. 다른 구성요소 중 하나 이상이 승인된 알고리즘이어야 한다. 둘째, 키 합의에서도 ML-KEM처럼 승인된 방식과 결합한 <strong>하이브리드 구성의 한 입력</strong>으로 쓸 수 있다. 다만 이 역시 다른 입력이 승인된 키 합의 방식에서 나와야 한다.

## 이 시한이 나에게도 적용되나

NIST 페이지는 적용 대상을 따로 적지 않았다. 합동 성명은 민간 부문에는 우선순위 지침을 제시하고, 국가안보시스템 소유자에게는 CNSA 2.0(구현이 불가능한 동안에는 CNSA 1.0)으로 옮기라고 했다. 여기서부터는 이 글의 판단이다. 미국 연방 조달이나 FIPS 140 검증에 걸린 시스템이라면 날짜를 그대로 요구사항으로 봐야 한다. 개인 서버나 국내 일반 서비스라면 법적 금지일로 보기는 어렵다. 그래도 고객 보안 심사나 감사 기준이 NIST를 참조하는 곳이라면 2027년 안에 같은 질문을 받을 수 있다.

NIST 표는 알고리즘별 보안 강도가 얼마나 줄었는지는 설명하지 않는다. 이 점을 두고 [Symbolic Software의 해설](https://symbolic.software/blog/2026-12-31-usg-post-quantum-follow-up/)은 근거가 공개되지 않았다고 비판했다. 작년 12월의 [P-256 세제곱근 공격 루머](/post/2026-12-19-nist-p256-cube-root-attack-rumor-nonuniform-cracks/)처럼 확인되지 않은 수치가 돌 수 있으므로, 이번 시한을 "Ed25519가 이미 깨졌다"로 읽어서는 안 된다.

---

## OpenSSH는 지금 무엇을 제공하나

SSH에는 성격이 다른 두 가지 공개키 사용처가 있다. <strong>키 합의</strong>는 세션을 암호화할 키를 만드는 단계이고, <strong>서명</strong>은 서버와 사용자가 자신을 증명하는 단계다. 키 합의가 깨지면 지금 녹음해 둔 통신을 나중에 복호화할 수 있다. 서명은 공격자가 접속 시점에 위조해야 하므로 과거 트래픽이 풀리지는 않는다.

그래서 OpenSSH는 키 합의를 먼저 옮겼다. [OpenSSH의 PQ 안내](https://www.openssh.org/pq.html)와 [릴리스 노트](https://www.openssh.org/releasenotes.html)에 따르면 흐름은 다음과 같다.

| 버전 | 날짜 | 변화 |
|---|---|---|
| 9.0 | 2022-04 | 하이브리드 PQ 키 합의(sntrup761x25519)를 기본으로 사용 |
| 10.0 | 2025-04 | 기본 키 합의를 mlkem768x25519-sha256으로 변경 |
| 10.1 | 2025-10 | PQ가 아닌 키 합의로 연결되면 경고(`WarnWeakCrypto`) |
| 10.6 | 2026-10 | 하이브리드 서명 `ssh-mldsa44-ed25519` 활성화, 서버에도 `WarnWeakCrypto` 추가 |
| 10.7 | 2026-12-28 | `ssh-mldsa87-p384` 추가, `ssh-keygen` 기본 키를 Ed25519에서 ECDSA P-384로 변경 |

10.7의 기본값 변경이 가장 눈에 띈다. 옵션 없이 `ssh-keygen`을 실행하면 이제 P-384 키가 만들어진다. 릴리스 노트는 이번 버전을 고전 암호, 특히 유한체 암호와 256비트 소수체 타원곡선에 대한 불확실성에 대한 첫 대응이라고 설명한다. 같은 노트는 다음 릴리스에서 서버가 384비트 미만 소수체의 타원곡선 Diffie-Hellman을 기본으로 끄겠다고 예고했다.

P-384는 <strong>양자내성 키가 아니다</strong>. 고전 알고리즘 중 여유가 더 큰 쪽으로 옮기는 중간 단계이며, NIST 일정에서도 2028년 말 이후 deprecated가 된다. PQ 서명까지 가려면 `ssh-mldsa44-ed25519`나 `ssh-mldsa87-p384` 같은 하이브리드 키가 필요하고, 서버와 클라이언트가 모두 지원해야 한다.

---

## 내 키 점검하기

### 버전과 지원 알고리즘 확인

먼저 내 클라이언트가 무엇을 지원하는지 본다. 서버도 따로 확인해야 한다. 배포판은 보안 수정만 옛 버전에 반영하는 경우가 많아, 버전 번호와 지원 알고리즘을 함께 보는 편이 안전하다.

```bash
ssh -V
ssh -Q kex | grep -E "mlkem|sntrup"   # PQ 키 합의 지원
ssh -Q sig                            # 서명 알고리즘 목록
ssh -vv user@host exit 2>&1 | grep "kex: algorithm"   # 실제 협상 결과
```

마지막 명령의 결과가 `mlkem768x25519-sha256`이나 `sntrup761x25519-sha512`라면 그 연결의 키 합의는 PQ 하이브리드다. 참고로 NIST 전환 페이지의 표에서는 X25519를 이름으로 찾지 못했다. FIPS 검증이 필요한 환경이라면 `mlkem768x25519` 조합이 승인 요건을 채우는지 모듈 공급사에 확인하는 것이 안전하다.

### 공개키 분류 스크립트

다음 스크립트는 공개키와 `authorized_keys`만 읽고 NIST 일정 기준으로 분류한다. 비밀키는 열지 않는다. 다른 계정의 파일까지 보려면 경로를 인자로 넘기면 된다.

```bash
#!/usr/bin/env bash
# 공개키 파일을 읽어 NIST 전환 시한 기준으로 분류한다(비밀키는 읽지 않는다).
# 사용법: bash ssh-key-audit.sh [파일...]   인자가 없으면 아래 기본 경로를 본다.
if [ "$#" -eq 0 ]; then
  set -- "$HOME"/.ssh/*.pub "$HOME"/.ssh/authorized_keys /etc/ssh/ssh_host_*_key.pub
fi

for file in "$@"; do
  [ -r "$file" ] || continue
  # ssh-keygen -l 출력 형식: "<비트> <지문> <주석> (<종류>)"
  ssh-keygen -lf "$file" | while read -r bits fingerprint rest; do
    type=${rest##*\(}
    type=${type%\)}
    case "$type" in
      *MLDSA*|*ML-DSA*) verdict="PQ 하이브리드" ;;
      DSA*)             verdict="지금 서명 금지" ;;
      ED25519*)         verdict="2027년 말 이후 금지" ;;
      ECDSA*)
        if [ "$bits" -lt 384 ]; then verdict="2027년 말 이후 금지"
        else verdict="2028년 말 이후 deprecated"; fi ;;
      RSA*)
        if [ "$bits" -lt 2048 ]; then verdict="지금 서명 금지"
        else verdict="2028년 말 이후 deprecated"; fi ;;
      *)                verdict="직접 확인" ;;
    esac
    printf '%-22s %-10s %5s  %s  %s\n' "$verdict" "$type" "$bits" "$fingerprint" "$file"
  done
done
```

OpenSSH 10.6p1에서 시험용으로 만든 키 다섯 개를 넣은 결과는 다음과 같다(지문과 파일 이름은 생략했고 열 간격을 맞췄다).

```text
2027년 말 이후 금지         ECDSA             256
2028년 말 이후 deprecated   ECDSA             384
2027년 말 이후 금지         ED25519           256
2028년 말 이후 deprecated   RSA              3072
PQ 하이브리드               MLDSA44-ED25519   512
```

분류는 키의 종류와 길이만 본다. 키가 실제로 쓰이는지, 하드웨어 보안키인지, 어떤 시스템이 의존하는지는 사람이 따로 확인해야 한다.

### 교체 순서

아래 순서도는 키 하나를 어디로 옮길지 정하는 흐름이다. 이 글이 NIST 일정과 OpenSSH 10.7의 선택지를 조합해 제안하는 것이며, 공식 절차는 아니다.

```mermaid
flowchart TD
    startNode["점검 대상 키"] --> pqCheck{"클라이언트와 서버가 </br> PQ 하이브리드 서명을 지원하나"}
    pqCheck -->|"예"| hybridNode["ssh-mldsa44-ed25519 또는 </br> ssh-mldsa87-p384 키 추가"]
    pqCheck -->|"아니오"| curveCheck{"384비트 미만 타원곡선인가"}
    curveCheck -->|"예"| interimNode["ECDSA P-384 키를 </br> 중간 단계로 추가"]
    curveCheck -->|"아니오"| trackNode["목록에 기록하고 </br> 2028년 전에 재점검"]
    hybridNode --> verifyNode["새 키로 접속 확인 후 </br> 옛 공개키 제거"]
    interimNode --> verifyNode
```

핵심은 <strong>추가한 뒤 제거</strong>하는 것이다. 새 공개키를 `authorized_keys`에 넣고 접속을 확인하기 전에 옛 키를 지우면 잠길 수 있다. 새 키는 다음처럼 만든다.

```bash
# 중간 단계: 대부분의 기존 서버가 이해하는 P-384
ssh-keygen -t ecdsa -b 384 -f ~/.ssh/id_ecdsa_p384

# PQ 하이브리드: 양쪽 모두 지원할 때(OpenSSH 10.6 이상에서 mldsa44-ed25519)
ssh-keygen -t mldsa44-ed25519 -f ~/.ssh/id_mldsa44_ed25519
```

2026년 7월 10.4에 들어간 실험용 ML-DSA 키(`@openssh.com` 접미사)를 만든 적이 있다면 10.6에서 형식이 바뀌었으므로 다시 만들어야 한다. Git 호스팅 서비스나 네트워크 장비가 새 키 형식을 받는지는 서비스마다 다르다. 이 글에서는 확인하지 않았으니 교체 전에 해당 문서를 확인하기 바란다.

---

## 2027년에 할 일

첫 번째 시한까지 남은 시간은 <strong>올해 말</strong>까지다. SSH 키는 교체가 쉬운 편이고, TLS 인증서나 코드 서명, 펌웨어에 박힌 공개키가 더 오래 걸린다. 다음 순서를 권한다.

- SSH 키와 `authorized_keys`, 호스트 키를 위 스크립트로 목록화한다.
- 키 합의가 PQ 하이브리드인지 확인하고, 경고가 뜨는 서버부터 업그레이드한다.
- 교체할 수 없는 장비는 담당자와 예외 사유, 재점검 날짜를 남긴다.
- TLS 인증서와 코드·커밋 서명에서 P-256·Ed25519를 쓰는 곳을 따로 찾는다.
- FIPS 검증 대상이면 사용 중인 모듈의 지원 일정을 공급사에 묻는다.

---

## 참고 및 출처

- [NIST CSRC: Cryptographic Algorithm Transitions](https://csrc.nist.gov/projects/crypto-transitions)
- [NIST CSRC: Transition Timelines](https://csrc.nist.gov/projects/crypto-transitions/timelines)
- [NIST: USG Follow-up Joint Statement on Post-Quantum Cryptography](https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography)
- [OpenSSH: Post-Quantum Cryptography](https://www.openssh.org/pq.html)
- [OpenSSH Release Notes](https://www.openssh.org/releasenotes.html)
- [OpenBSD ssh-keygen(1) 매뉴얼](https://man.openbsd.org/ssh-keygen.1)
- [Symbolic Software: follow-up 해설](https://symbolic.software/blog/2026-12-31-usg-post-quantum-follow-up/)
