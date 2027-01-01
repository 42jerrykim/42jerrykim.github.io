---
draft: true
title: "[Cube] 루빅스 큐브 07: CFOP 크로스"
slug: cross
collection_order: 7
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
description: "CFOP의 첫 단계인 크로스를 설명합니다. 흰 십자가를 아래에 만들며 옆 색 순서를 지키는 방법, 돌리기 전에 네 에지를 미리 계획하는 연습, 위층과 가운데 층에 있는 에지를 넣는 기본 동작을 3D 그림으로 확인합니다."
categories:
- Cube
tags:
- Gaming(게임)
- Tutorial(튜토리얼)
- Guide(가이드)
- Education(교육)
- Beginner
- Reference(참고)
- Quick-Reference
- Algorithm(알고리즘)
- Animation(애니메이션)
- Visual-Effects(시각효과)
- JavaScript
- Hugo
- Web(웹)
- Mobile(모바일)
- Blog(블로그)
- Open-Source(오픈소스)
- Documentation(문서화)
- Automation(자동화)
- Performance(성능)
- Testing(테스트)
- Frontend(프론트엔드)
- HTML(HyperText Markup Language)
- CSS(Cascading Style Sheets)
- Node.js
- Debugging(디버깅)
- CDN(Content Delivery Network)
image: "image.png"
---

크로스는 초급의 흰 십자가를 <strong>아래</strong>에서 만드는 것입니다. 아래에 두면 다음 단계에서 큐브를 뒤집지 않아도 되고, 위층의 F2L 조각이 잘 보입니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다. 따라서 흰색은 아래입니다.

## 이 편을 읽고 확인할 것

- 흰 에지의 옆 색 순서를 안다.
- 에지 하나를 넣으면서 이미 넣은 에지를 지킨다.
- 순서만 맞춰 넣고 마지막에 `D`로 한꺼번에 맞출 수 있다.

## 옆 색 순서

흰색이 아래이고 파랑이 앞일 때, 옆 센터는 <strong>파랑(앞) → 빨강(오른쪽) → 초록(뒤) → 주황(왼쪽)</strong> 순서입니다. 센터는 움직이지 않으므로 이 순서를 외우면 아랫면을 볼 필요가 줄어듭니다.

에지를 먼저 순서만 맞게 넣고 마지막에 `D`로 한꺼번에 돌려 센터에 맞춰도 됩니다. 에지마다 센터를 확인하는 것보다 동작이 줄어드는 경우가 많습니다.

## 기본 동작

회색은 신경 쓰지 않는 조각입니다. 공식을 외우기보다, 옆 에지를 건드리지 않고 목표 에지가 어디로 가는지를 3D 재생기로 확인하세요.

{{< cube-cases set="cross" >}}

세 번째 카드는 앞이 아니라 <strong>오른쪽</strong>의 흰색-빨강 에지를 넣는 예입니다. 가운데 층의 에지는 이렇게 옆면 한 번으로 바로 내려가는 경우가 많습니다. 에지가 아래층에 있는데 뒤집혔거나 순서가 틀렸다면, 그 면을 180° 돌려 위층으로 올린 뒤 첫 번째나 두 번째 카드처럼 다시 넣습니다.

## 한 번 따라 하기: 5동작 크로스

맞춘 큐브를 노랑이 위, 파랑이 앞이 되게 잡고 `D' L' B2 R F'`로 흩어 놓습니다. 아래 그림이 되면 이제 크로스를 만듭니다.

{{< cube-cases set="example" >}}

| 동작 | 아래층에 들어가는 에지 | 그때의 자리 |
|---|---|---|
| `F` | 흰색-빨강 | 앞 |
| `R'` | 흰색-초록 | 오른쪽 |
| `B2` | 흰색-주황 | 뒤 |
| `L` | 흰색-파랑 | 왼쪽 |
| `D` | 없음(아래층 전체를 맞춤) | 네 에지가 모두 자기 센터 아래로 |

`L`까지 끝났을 때 옆 색은 하나도 센터와 맞지 않습니다. 하지만 빨강, 초록, 주황, 파랑의 <strong>순서</strong>는 앞에서 외운 것과 같으므로 `D` 한 번에 모두 맞습니다. 또 `F`를 돌릴 때 초록과 파랑 에지가 함께 움직여 다음에 넣기 좋은 자리로 옵니다. 크로스의 계획이란 이렇게 한 동작이 다른 에지를 어디로 보내는지까지 보는 것입니다. 맞춘 큐브에서 시작했으므로, 다섯 동작을 바르게 했다면 큐브 전체가 다시 맞습니다.

## 몇 동작이면 되는가

크로스는 외우는 공식 없이 가장 짧은 길을 찾는 단계입니다. 네 에지가 놓일 수 있는 190,080가지를 프로그램으로 모두 따져 보면, 어떤 상태에서도 8동작 이하로 만들 수 있고 약 82%는 6동작 이하입니다(평균 5.8동작, 180° 회전도 한 동작으로 셈). 10동작이 넘는다면 이미 넣은 에지를 지키려고 돌아간 동작이 있는지 살펴봅니다.

대회(WCA 규정 A3a)에서는 돌리기 전 15초 미만 동안 큐브를 살펴볼 수 있습니다. 이 시간에 크로스 전체를 계획하는 것이 목표이고, 더 익숙해지면 첫 F2L 짝의 위치까지 봐 둡니다.

## 계획하는 연습

1. 돌리기 전에 흰 에지 네 개의 위치를 모두 찾습니다.
2. 첫 에지를 넣었을 때 두 번째 에지가 어디로 이동하는지 따라갑니다.
3. 처음에는 두 개까지만 계획하고, 익숙해지면 네 개로 늘립니다.

<strong>점검:</strong> 아랫면에 흰 십자가가 있고 옆 색이 센터와 모두 같아야 합니다.

다음은 [08편 F2L 원리와 기본 케이스](/post/rubiks-cube/f2l-basics/)입니다.

## 참고 자료

- [Ruwix: CFOP](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/)
- [Ruwix: White Cross](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/white-cross/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
