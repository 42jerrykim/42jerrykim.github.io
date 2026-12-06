---
title: "[Logitech] Logi Options+ 오프라인 설치 프로그램 - 설치·업그레이드 가이드"
description: "인터넷이 없거나 망 분리된 PC에도 Logi Options+를 설치하는 오프라인 설치 프로그램을 정리했다. 다운로드 위치, 설치와 덮어쓰기 업그레이드, 온라인판과의 기능 차이, 무인 설치 주의점까지 한눈에 확인해 보자."
date: 2026-12-06T00:10:00+09:00
lastmod: 2026-12-06
draft: false
categories:
  - Windows
  - Hardware
tags:
  - Windows(윈도우)
  - macOS
  - Deployment(배포)
  - Automation(자동화)
  - Security(보안)
  - Guide(가이드)
  - Tutorial(튜토리얼)
  - Troubleshooting(트러블슈팅)
  - Configuration(설정)
  - Hardware(하드웨어)
  - Keyboard(키보드)
  - System-Administration(시스템관리)
  - Productivity(생산성)
  - Network-Security(네트워크보안)
  - Gadget(가젯)
  - Privacy(프라이버시)
  - Tips
  - Logitech
  - Logi-Options-Plus
  - Offline-Installer
  - Air-Gapped
  - Mouse
  - Offline-Install
  - IT-Admin
  - Software-Update
  - Peripheral
  - Installer
image: "wordcloud.png"
---

망 분리된 사내 PC나 보안 때문에 외부 통신을 막아 둔 장비에 Logitech 마우스·키보드를 연결하면 곤란해진다. 기본 설치 프로그램은 설치 중에 필요한 구성 요소를 내려받는 온라인 방식이라서 인터넷이 없으면 끝까지 진행되지 않는다. Logitech은 이 상황을 위해 **Logi Options+ 오프라인 설치 프로그램**을 따로 제공한다. 이 글은 Logitech 지원 문서 [What is the Logi Options+ offline installer, and how do I install or upgrade it?](https://support.logi.com/hc/en-my/articles/11570501236119-What-is-the-Logi-Options-offline-installer-and-how-do-I-install-or-upgrade-it)를 바탕으로, 무엇이고 언제 쓰며 어떻게 설치·업그레이드하는지를 정리한다.

---

## 오프라인 설치 프로그램이란

<strong>Logi Options+(로지 옵션스 플러스)</strong>는 Logitech 주변기기의 버튼 할당, 포인터 속도, 제스처, 배터리 확인 같은 설정을 다루는 공식 소프트웨어다. 오프라인 설치 프로그램은 이 소프트웨어를 설치에 필요한 파일을 모두 담은 단일 파일로 배포한 것이며, 지원 문서에 따르면 소매용 온라인판과 같은 기능을 공유한다. 대상은 인터넷에 연결할 수 없는 컴퓨터를 관리하는 일반 사용자와 IT 관리자다.

지원 문서가 꼽는 사용 이유는 두 가지다.

1. **망 분리 환경**: 설치 중에 추가 콘텐츠를 내려받을 필요가 없다.
2. **보안**: 오프라인 빌드는 분석 정보나 펌웨어 상태 같은 데이터를 보내거나 받지 않고, 네트워크상의 서버에서 데이터를 받지도 않는다. 보안 구조 자체는 온라인판과 같다고 안내한다.

## 다운로드와 설치

공식 문서가 안내하는 파일은 운영체제별로 하나씩이다.

| 운영체제 | 파일 | 문서에 적힌 크기 |
|---|---|---|
| Windows | [logioptionsplus_installer_offline.exe](https://download01.logi.com/web/ftp/pub/techsupport/optionsplus/logioptionsplus_installer_offline.exe) | 약 406 MB |
| macOS | logioptionsplus_installer_offline.zip | 약 483 MB |

macOS 링크는 `.zip`인데 같은 문서의 크기 안내에는 `.pkg`로 적혀 있어 문서 안에서도 표기가 엇갈린다. 받은 뒤 압축을 풀어 나오는 파일 형식을 확인하면 된다. 설치 과정은 두 운영체제 모두 최신 오프라인 설치 프로그램을 내려받아 실행한 뒤 화면 안내를 따르는 것이 전부다. 온라인판처럼 설치 중 파일을 받아오는 단계가 없고, 번들에 담긴 빌드를 꺼내 설치한다는 점이 화면에서 다르게 보일 뿐이다.

설치는 온라인판과 마찬가지로 **관리자 권한**이 필요하다. 지원 문서가 지원 운영체제 버전을 따로 명시하지 않으므로, 사내에 배포하기 전에는 [지원 기기 목록](https://www.logitech.com/software/logi-options-plus.html#supported-devices)과 [릴리스 노트](https://support.logi.com/hc/articles/17032567939351)를 함께 확인하는 편이 안전하다. 파일 크기는 지원 기기가 늘수록 커진다고 하니, 과거에 받아 둔 파일을 재사용하지 말고 배포 시점에 새로 받는 것이 좋다.

## 업그레이드 방법

이미 오프라인판이 깔려 있다면 지우고 다시 설치할 필요가 없다. 더 최신의 오프라인 설치 프로그램을 같은 컴퓨터에서 그대로 실행하면 덮어쓰기(overinstall) 방식으로 업그레이드되고, 문서에 따르면 설정과 페어링된 기기는 유지된다.

반대 방향은 다르다. 오프라인판에서 온라인판으로의 직접 업그레이드는 지원되지 않고, 오프라인판을 제거한 뒤 온라인판을 새로 설치해야 한다. 아래 흐름도는 상황별로 어떤 경로를 타야 하는지 요약한 것이다.

```mermaid
flowchart TD
    start["Logi Options+ 설치 필요"] --> net{"인터넷 연결 가능?"}
    net -->|"예"| online["온라인판 설치"]
    net -->|"아니오"| offline["오프라인 설치 프로그램 실행"]
    offline --> installed{"이미 오프라인판 설치됨?"}
    installed -->|"예"| over["새 오프라인판 덮어쓰기 업그레이드</br>설정·기기 유지"]
    installed -->|"아니오"| fresh["신규 설치"]
    over --> later{"나중에 온라인판으로 전환?"}
    fresh --> later
    later -->|"예"| remove["오프라인판 제거 후</br>온라인판 새로 설치"]
```

## 온라인판과의 차이

기능이 같다고는 하지만 서버와 통신해야 동작하는 기능은 빠진다. 문서가 밝힌 차이를 정리하면 다음과 같다.

| 항목 | 오프라인판 |
|---|---|
| Logi 계정 연동 | 없음 |
| Flow | 없음 |
| Logi Voice(중국) | 없음 |
| 설정 백업·복원 | 없음 |
| Smart Actions | 없음 |
| 자동 업데이트 | 없음, 새 오프라인 설치 프로그램을 직접 실행해야 함 |
| 피드백·블루투스 제출 | 없음 |

기기가 여러 대인 환경에서 Flow로 PC 사이를 오가며 쓰거나 계정에 설정을 백업해 두는 사용 패턴이라면 오프라인판으로는 대체할 수 없다. 반대로 단일 PC에서 버튼 매핑과 포인터 속도만 조정하는 정도라면 빠지는 기능의 영향은 작다.

## 선택 기준과 주의점

오프라인판이 맞는 경우는 인터넷이 막혀 있거나, 장비가 외부와 데이터를 주고받는 것 자체가 정책 위반인 환경이다. 반대로 인터넷이 되는 개인 PC라면 자동 업데이트와 백업이 되는 온라인판이 낫다. 업데이트가 수동이라는 점은 운영 부담이기도 하다. 새 기기를 사거나 펌웨어 이슈가 생길 때마다 관리자가 새 설치 파일을 받아 배포해야 한다.

지원 문서에는 "Silent installation notes"라는 항목이 있지만 무인 설치용 스위치나 명령줄 옵션은 적혀 있지 않고, 스크립트 기반 DFU 도구와 함께 쓸 수 있다는 언급만 있다. 따라서 대량 배포 자동화가 목적이라면 문서만으로는 부족하며, 테스트 PC에서 직접 검증하거나 Logitech 지원에 문의해야 한다.

문서 하단에는 구형 Logitech Options가 지원 종료되었고 Logi Options+로 옮기라는 안내가 있다. 아직 구형 소프트웨어를 쓰고 있다면 오프라인 환경이라도 이 설치 프로그램으로 갈아타는 것이 방향이다.

## 정리

- 인터넷이 없거나 외부 통신을 막아야 하는 PC에는 오프라인 설치 프로그램을 쓴다. 기능은 온라인판과 같지만 계정·Flow·백업·Smart Actions·자동 업데이트는 빠진다.
- 업그레이드는 새 오프라인 설치 프로그램을 덮어 실행하면 된다. 온라인판으로의 전환은 제거 후 재설치다.
- 관리자 권한이 필요하고, 파일은 배포 시점에 최신 버전을 받는다.
- 무인 설치 옵션은 공식 문서에 없으므로 대량 배포 전 직접 검증한다.

## 참고 및 출처

- [What is the Logi Options+ offline installer, and how do I install or upgrade it? (Logitech Support)](https://support.logi.com/hc/en-my/articles/11570501236119-What-is-the-Logi-Options-offline-installer-and-how-do-I-install-or-upgrade-it)
- [Logi Options+ 릴리스 노트](https://support.logi.com/hc/articles/17032567939351)
- [Logi Options+ 소개 및 지원 기기](https://www.logitech.com/software/logi-options-plus.html)
