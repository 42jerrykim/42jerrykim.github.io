---
draft: true
title: "[Cube] 루빅스 큐브 07: CFOP 크로스"
slug: cross
collection_order: 7
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "CFOP의 첫 단계인 크로스를 설명합니다. 흰 십자가를 아래에 만들며 옆 색 순서를 지키는 방법, 돌리기 전에 네 에지를 미리 계획하는 연습, 윗층과 가운데 층에 있는 에지를 넣는 기본 동작을 3D 그림으로 확인합니다."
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

크로스는 초급의 흰 십자가를 <strong>아래</strong>에서 만드는 것입니다. 아래에 두면 다음 단계에서 큐브를 뒤집지 않아도 되고, 윗층의 F2L 조각이 잘 보입니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다. 따라서 흰색은 아래입니다.

## 이 편을 읽고 확인할 것

- 흰 에지의 옆 색 순서를 안다.
- 에지 하나를 넣으면서 이미 넣은 에지를 지킨다.

## 옆 색 순서

흰색이 아래이고 파랑이 앞일 때, 옆 센터는 <strong>파랑(앞) → 빨강(오른쪽) → 초록(뒤) → 주황(왼쪽)</strong> 순서입니다. 센터는 움직이지 않으므로 이 순서를 외우면 아랫면을 볼 필요가 줄어듭니다.

에지를 먼저 순서만 맞게 넣고 마지막에 `D`로 한꺼번에 돌려 센터에 맞춰도 됩니다. 에지마다 센터를 확인하는 것보다 동작이 줄어드는 경우가 많습니다.

## 기본 동작

회색은 신경 쓰지 않는 조각입니다. 공식을 외우기보다, 옆 에지를 건드리지 않고 목표 에지가 어디로 가는지를 3D 재생기로 확인하세요.

{{< cube-cases set="cross" >}}

## 계획하는 연습

1. 돌리기 전에 흰 에지 네 개의 위치를 모두 찾습니다.
2. 첫 에지를 넣었을 때 두 번째 에지가 어디로 이동하는지 따라갑니다.
3. 처음에는 두 개까지만 계획하고, 익숙해지면 네 개로 늘립니다.

<strong>점검:</strong> 아랫면에 흰 십자가가 있고 옆 색이 센터와 모두 같아야 합니다. 다음은 [F2L 원리](/post/rubiks-cube/f2l-basics/)입니다.

## 참고 자료

- [Ruwix: CFOP](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
