---
title: "[Compiler] 바이트 일치 디컴파일: Borland C++ 2.0을 바이너리에서 복원"
description: "borland-reborn은 1991년 Borland C++ 2.0의 실행 파일 22개를 원본 도구 체인으로 바이트 단위까지 똑같이 다시 빌드되는 소스로 복원했다. 6단계 방법론과 SHA-256 검증 게이트, 수정용 빌드, 한계와 저작권 주의점을 정리한다."
date: 2026-12-10T05:00:00+09:00
lastmod: 2026-12-10
draft: false
image: "wordcloud.png"
categories:
  - Compiler
tags:
  - Compiler(컴파일러)
  - Software-Engineering(소프트웨어공학)
  - Open-Source(오픈소스)
  - Debugging(디버깅)
  - History(역사)
  - Assembly(어셈블리)
  - Python
  - Memory(메모리)
  - Embedded(임베디드)
  - C++
  - GitHub
  - Testing(테스트)
  - Low-Level(로우레벨)
  - Computer-Science(컴퓨터과학)
  - Matching-Decompilation
  - Decompilation
  - Reverse-Engineering
  - Software-Preservation
  - Borland
  - Borland-C++
  - Turbo-C
  - TASM
  - TLINK
  - DOS
  - Byte-Identical
  - SHA-256
  - Verification
  - Toolchain
  - Linker
  - Overlay
  - Relocation
  - Legacy-Software
  - Retro-Computing
  - Claude-Code
  - Exhume
  - borland-reborn
  - 디컴파일
  - 역공학
  - 소프트웨어보존
  - 컴파일러
  - 링커
  - 도구체인
  - 검증게이트
---

디컴파일 결과물이 "원래 소스와 같다"는 것을 어떻게 증명할 수 있을까요. 보통은 증명할 수 없고, 테스트를 몇 개 돌려 비슷하게 동작하면 만족합니다. **borland-reborn** 프로젝트는 반대 방향으로 기준을 잡았습니다. 복원한 C·어셈블리 소스를 원래 Borland 도구로 다시 빌드했을 때 **원본 실행 파일과 바이트 하나까지 같아야** 통과로 칩니다. 이 글은 1991년 Borland C++ 2.0의 컴파일러 `BCC.EXE`를 이 방식으로 되살린 과정을 따라가며, "바이트가 같다"가 왜 반박할 수 없는 검증 게이트인지, 그리고 그 게이트가 보증하지 못하는 것은 무엇인지 정리합니다.

---

## 바이트 일치 디컴파일이란

<strong>Matching Decompilation(바이트 일치 디컴파일)</strong>은 바이너리에서 소스를 추정한 뒤, 그 소스를 원래 컴파일러·옵션으로 컴파일해 원본과 같은 기계어가 나오는지 확인하는 접근입니다. 일반적인 디컴파일러는 기계어를 읽기 쉬운 C 비슷한 코드로 바꿔 줄 뿐, 그 코드가 원본과 같은 결과를 낸다는 보증이 없습니다. 바이트 일치 방식은 컴파일러를 결정론적 함수로 보고, 출력이 같으면 입력(소스)도 원본을 충실히 반영한다고 판단합니다. 게임 보존 커뮤니티의 [Super Mario 64 디컴파일 프로젝트](https://github.com/n64decomp/sm64)가 대표적인 사례로 알려져 있습니다.

borland-reborn은 이 아이디어를 컴파일러 자체에 적용했습니다. 저장소 설명에 따르면 Borland C++ 2.0(1991)의 `BCC.EXE`, `CPP`, `TLINK`, `TASM`, `TLIB`, `MAKE`, 보호 모드 도구와 유틸리티까지 모두 22개 실행 파일이 원본과 바이트 단위로 같게 다시 빌드됩니다. 런타임 라이브러리 모듈과 컴파일러의 네이티브 포트도 함께 들어 있습니다([저장소 README](https://github.com/abedegno/borland-reborn)).

## 복원 파이프라인

저자들이 [방법 문서](https://github.com/abedegno/borland-reborn/blob/main/docs/HOW-IT-WORKS.md)에 밝힌 절차는 여섯 단계입니다. 앞 다섯 단계가 "같은 바이트를 만드는" 과정이고, 마지막 단계가 "사람이 읽을 수 있게 만드는" 과정입니다.

```mermaid
flowchart TD
    identify["1. 도구 체인 식별"] --> mapProgram["2. 프로그램 지도 작성"]
    mapProgram --> matchFile["3. 파일 단위 일치"]
    matchFile --> verifyReloc["4. 재배치·이름 검증"]
    verifyReloc --> linkAll["5. 전체 링크 + SHA-256 비교"]
    linkAll --> readable["6. 가독화"]
    readable -->|"매 단계 전체 검사"| linkAll
```

### 1단계: 도구 체인 식별

함수 하나가 일치하려면 컴파일러, 버전, 스위치가 모두 맞아야 합니다. `BCC.EXE`는 Borland C++ 2.0 자신과 TASM 2.51, TLINK 4.0(오버레이 관리자 VROOMM 포함)으로 빌드됐고, 스위치는 `-mm -G -O -Z -p`, 오버레이 코드에는 `-Y`가 붙었습니다. 흥미로운 대목은 런타임 라이브러리 모듈 29개가 더 오래된 **Turbo C 2.01**로 빌드됐다는 발견입니다. 이 모듈들은 far 포인터를 `es:bx`로 복사하고 push 전에 `dx:ax`를 만드는데, BC 2.0은 그렇게 코드를 생성하지 않습니다. 즉 코드 생성 습관 자체가 어떤 컴파일러로 만들었는지를 알려 주는 지문이 됩니다.

### 2단계: 프로그램 지도

실행 파일을 세그먼트와 오버레이, 프로시저로 쪼개고, 모듈 경계의 증거가 있으면 원래 소스 파일 단위로 나눕니다. 증거는 모듈 사이의 패딩, 재배치 순서, 세그먼트 이름입니다. 각 조각에는 "이 소스 파일이 재현해야 하는 원본 바이트"를 적은 목표 표가 붙습니다.

### 3단계: 파일 단위 일치

파일마다 C(또는 TASM) 소스를 쓰고, DOS에서 원래 컴파일러로 컴파일한 뒤 모든 함수를 원본과 비교합니다. 명령어 차이를 읽고 차이가 없어질 때까지 소스를 고칩니다. 여기서 컴파일러의 습관이 소스 작성 방식을 결정합니다. 예를 들어 BC 2.0은 공통 꼬리 코드를 병합하기 *전에* 도달 불가능한 점프를 제거하기 때문에, 사람이라면 한 번만 썼을 문장을 반복하거나 이른 `return`을 넣어야만 일치하는 함수가 있습니다. 이런 곳에는 `match:` 주석이 붙습니다. 두 가지 규칙이 끝까지 유지됐습니다.

- **원본의 언어를 지킨다**: 원래 손으로 쓴 어셈블리는 TASM으로, 컴파일된 C는 C로 둡니다. 어셈블리가 쉬워 보여도 C 모듈을 어셈블리로 바꾸지 않습니다.
- **꼼수 금지**: 컴파일된 코드를 인라인 어셈블리로 대신하거나 바이트를 패치하지 않습니다. 원본에 죽은 대입이나 중복 검사 같은 이상한 코드가 있으면 그대로 재현하고 그렇다고 적습니다.

### 4단계: 일치 비교가 보지 못하는 것 검증

바이트 비교는 링커가 나중에 채워 넣는 **재배치(relocation)** 자리를 가려서 봅니다. 그래서 `verify` 단계가 따로 있어서, 모든 외부 참조가 올바른 심볼과 주소로 풀리는지, 데이터와 BSS 배치가 같은지, 이름이 전역 심볼 표(`symbols.tsv`)와 일치하는지를 확인합니다. 이 표는 전체 검사 때마다 처음부터 다시 만들어집니다.

### 5단계: 전체 링크

모든 오브젝트를 TLINK로 링크해 새 `BCC.EXE`를 만들고 Borland의 것과 비교합니다. 컴파일된 코드가 아닌 부분(시작 코드, 데이터 세그먼트, 오버레이 연결부)은 원래 배치를 담은 어셈블리 파일인 **link-group 소스**로 보관합니다. 최종 판정은 실행 파일 전체의 SHA-256 비교입니다.

### 6단계: 가독화

바이트가 증명된 뒤에야 사람을 위한 개선이 시작됩니다. 빌드 명령과 게이트 통일, 공유 헤더, 메시지·토큰·타입 종류·연산자의 상수화, 약 300개의 레코드 필드 이름(`FIELDS.H`)과 40개 레코드 레이아웃의 구조체화(`RECORDS.H`), 파일 이름과 디렉터리 트리, 모든 파일과 루틴의 주석 순서입니다. 각 단계마다 전체 검사를 돌려 일치가 깨지지 않았는지 확인하고, 이름에는 근거(`descriptive` 또는 `inferred`)를 기록해 추측으로 짓지 않았다고 밝힙니다. 주석은 주석을 제거한 토큰 스트림을 비교하는 방식으로 코드를 바꾸지 않았음을 검증합니다.

## 게이트가 보증하는 것과 아닌 것

이 프로젝트의 핵심 장치는 `gate.py check --all` 한 줄입니다. README에 따르면 이 명령은 298개 소스를 DOS에서 컴파일하고, 모든 함수를 원본과 바이트 단위로 비교하고, 모든 재배치와 이름을 검증한 뒤, 새 `BCC.EXE`를 링크해 Borland의 것과 동일함을 확인합니다. 통과는 "저장소의 소스를 원래 도구 체인으로 빌드하면 Borland의 `BCC.EXE`가 정확히 나온다"는 뜻입니다.

| 접근 | 정확성 보증 | 비용 |
|---|---|---|
| 일반 디컴파일 결과 읽기 | 없음, 도구의 추정 | 낮음 |
| 동작 테스트 기반 재작성 | 시험한 입력 범위까지만 | 중간 |
| 바이트 일치 디컴파일 | 원본 도구 체인에서 동일한 실행 파일 | 높음(컴파일러 습관까지 맞춰야 함) |

다만 한계도 분명합니다. 첫째, 일치는 소스가 원본을 충실히 반영한다는 것을 보일 뿐 **이름과 주석의 의미까지 보증하지는 않습니다.** 그래서 저자들은 이름마다 근거를 따로 기록합니다. 둘째, 원본 도구 체인이 필요합니다. 저장소에는 Borland 프로그램이 들어 있지 않아서 직접 재현하려면 [SETUP 문서](https://github.com/abedegno/borland-reborn/blob/main/docs/SETUP.md)에 따라 원본 Borland C++ 2.0과 Turbo C 2.01을 구해야 합니다. 셋째, 이 글은 빌드를 직접 재현하지 않았고 저장소가 밝힌 내용을 정리한 것입니다.

## 컴파일러를 고쳐 쓰기: 수정용 빌드

바이트 일치 빌드는 레이아웃이 원본에 고정되어 있어 함수 크기를 바꿀 수 없습니다. 그래서 저장소는 같은 소스를 TLINK가 배치를 정하게 해 링크하는 **수정용(modding) 빌드**를 따로 제공합니다. 이 빌드에서는 함수가 커지거나 작아질 수 있고, 데이터 항목 사이에 새 데이터를 넣을 수 있으며, 새 소스 파일도 추가할 수 있습니다. 수정이 안전한지는 Borland의 예제 프로그램과 오래된 GCC·cfront 테스트를 포함한 1,836개 컴파일을 원본 컴파일러와 수정 컴파일러로 각각 돌려 출력을 비교하는 방식으로 확인합니다. 추적 에뮬레이터로 컴파일러가 데이터의 어떤 워드를 주소로 쓰는지와 테스트가 컴파일러 코드의 얼마를 실행하는지(83%)도 측정합니다([MODDING 문서](https://github.com/abedegno/borland-reborn/blob/main/bc20/bcc/docs/MODDING.md), [COVERAGE 문서](https://github.com/abedegno/borland-reborn/blob/main/bc20/bcc/docs/COVERAGE.md)). 바이트 일치로 "이해"를 증명하고, 차분 테스트로 "수정"의 안전성을 확보하는 두 단계 구조입니다.

## 도구와 저작권

이 작업에는 DOS 프로그램과 일부 펌웨어를 위한 바이트 일치 디컴파일 도구 모음이자 Claude Code 스킬 묶음인 [Exhume](https://github.com/abedegno/Exhume)가 쓰였습니다. 법적으로는 [NOTICE](https://github.com/abedegno/borland-reborn/blob/main/NOTICE.md)가 요점을 밝힙니다. 복원 소스는 Borland의 저작권 프로그램에서 파생된 것으로, 권리는 현재 Embarcadero Technologies에 있으며, 프로젝트는 연구·보존 목적으로 제공되고 소스에 대한 어떤 권리도 주장하거나 부여하지 않습니다. 프로젝트 자체의 스크립트와 문서만 MIT 라이선스입니다. 이 점은 디컴파일 결과물을 다루는 다른 프로젝트에도 그대로 적용되는 주의점입니다.

## 정리

- 바이트 일치는 "같다"를 사람이 논쟁할 수 없는 형태로 만들어, 디컴파일 결과의 신뢰 문제를 원본 도구 체인 재현 문제로 바꿉니다.
- 컴파일러의 코드 생성 습관(`es:bx` 복사, 꼬리 병합 순서 등)이 도구 체인 식별과 소스 작성 방식을 동시에 결정합니다.
- 비교가 가리는 영역(재배치, 데이터·BSS 배치, 심볼)은 별도 검증이 필요하고, 최종 판정은 전체 실행 파일의 해시입니다.
- 일치는 이름과 주석의 정확성을 보증하지 않으므로, 가독화 단계는 근거를 기록하며 한 걸음씩 전체 검사를 반복합니다.
- 복원 소스는 파생물이므로 라이선스와 보존·연구 목적의 범위를 먼저 확인해야 합니다.

## 참고 및 출처

- abedegno/borland-reborn: <https://github.com/abedegno/borland-reborn>
- borland-reborn 방법 문서(HOW-IT-WORKS): <https://github.com/abedegno/borland-reborn/blob/main/docs/HOW-IT-WORKS.md>
- borland-reborn 수정용 빌드(MODDING): <https://github.com/abedegno/borland-reborn/blob/main/bc20/bcc/docs/MODDING.md>
- borland-reborn 커버리지(COVERAGE): <https://github.com/abedegno/borland-reborn/blob/main/bc20/bcc/docs/COVERAGE.md>
- borland-reborn NOTICE: <https://github.com/abedegno/borland-reborn/blob/main/NOTICE.md>
- abedegno/Exhume: <https://github.com/abedegno/Exhume>
- n64decomp/sm64: <https://github.com/n64decomp/sm64>
