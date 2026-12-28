---
draft: true
title: "[Cube] 루빅스 큐브 09: 2단계 OLL"
slug: two-look-oll
collection_order: 9
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "2단계 OLL은 공식 10개로 윗면을 노랗게 만듭니다. 에지 방향 3가지와 코너 방향 7가지(Sune, Antisune, H, Pi, Headlights, T, Bowtie)를 평면 그림과 3D 재생기로 확인하고, 케이스를 구분하는 방법을 설명합니다."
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

2단계 OLL은 윗면 방향을 <strong>에지 → 코너</strong> 두 번에 끝냅니다. 윗면에서 내려다본 그림은 아래쪽이 앞이고 노랑이 아닌 칸은 회색입니다.

## 이 편을 읽고 확인할 것

- 십자가가 생긴 뒤 코너 모양 7가지를 구분한다.
- 그림과 같은 방향으로 윗면을 돌려 놓고 공식을 실행한다.

## 1단계: 에지 3가지

초급의 [노란 십자가](/post/rubiks-cube/last-layer-yellow-face/)와 같습니다.

{{< cube-cases set="edge" >}}

## 2단계: 코너 7가지

{{< cube-cases set="corner" >}}

노란 코너 수로 먼저 나눕니다. 1개면 Sune나 Antisune, 0개면 H나 Pi, 2개면 Headlights, T, Bowtie입니다. 그다음 옆면에 노란 칸이 어디에 있는지 보고 결정합니다. 3D 재생기에서는 옆면까지 볼 수 있습니다.

일곱 공식이 서로 다른 케이스인지는 스크립트로 확인했습니다. 다음은 [2단계 PLL](/post/rubiks-cube/two-look-pll/)입니다. 한 번에 끝내는 방식은 [OLL 57개](/post/rubiks-cube/oll-cases/)를 참고하세요.

## 참고 자료

- [Ruwix: OLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/orient-the-last-layer-oll/)
- [J Perm: Finger Tricks Tutorial](https://www.youtube.com/watch?v=wLuVF9Dk3AQ)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
