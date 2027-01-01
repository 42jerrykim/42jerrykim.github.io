---
draft: true
title: "[Cube] 루빅스 큐브 09: 2단계 OLL"
slug: two-look-oll
collection_order: 9
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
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

일자와 ㄱ자는 초급의 [노란 십자가](/post/rubiks-cube/last-layer-yellow-face/)와 같습니다. 잡는 방향도 같아서 일자는 가로, ㄱ자는 뒤쪽과 왼쪽이 노랑입니다.

{{< cube-cases set="edge" >}}

점은 초급에서 두 공식 사이에 `U2`를 넣었지만, 뒤쪽 공식을 `f R U R' U' f'`로 바꾸면 윗면을 돌리지 않고 이어 갈 수 있습니다. 소문자 `f`는 앞면과 그 뒤의 가운데 층을 함께 돌립니다. 가운데의 네 동작 `R U R' U'`가 똑같으므로 바깥의 `F`와 `f`만 구분하면 됩니다.

## 2단계: 코너 7가지

{{< cube-cases set="corner" >}}

노란 코너 수로 먼저 나눕니다. 1개면 Sune나 Antisune, 0개면 H나 Pi, 2개면 Headlights, T, Bowtie입니다. 그다음 옆면에 노란 칸이 어디에 있는지 보고 결정합니다. 아래 표는 그림과 같은 방향으로 잡았을 때의 판별법입니다.

| 노란 코너 | 윗면의 위치 | 옆면의 노란 칸 | 케이스 |
|---|---|---|---|
| 1개 | 앞 왼쪽 | 앞 1, 오른쪽 1, 뒤 1 (앞 것은 오른쪽 칸) | Sune |
| 1개 | 뒤 오른쪽 | 앞 1, 오른쪽 1, 왼쪽 1 | Antisune |
| 0개 | 없음 | 왼쪽 2, 오른쪽 2 | H |
| 0개 | 없음 | 왼쪽 2, 앞 1, 뒤 1 | Pi |
| 2개 | 뒤 두 곳 | 앞 2 | Headlights |
| 2개 | 오른쪽 두 곳 | 앞 1, 뒤 1 | T |
| 2개 | 뒤 오른쪽과 앞 왼쪽(대각) | 앞 1, 왼쪽 1 | Bowtie |

옆면의 칸을 셀 때 뒷면과 왼쪽 면은 큐브를 돌려 보지 않으면 보이지 않습니다. 앞면과 오른쪽 면만으로 판단하려면 윗면을 돌려 노란 코너를 표의 위치에 둔 다음, 앞면의 노란 칸 수와 위치를 먼저 봅니다. 예를 들어 노란 코너가 1개라면 그것을 앞 왼쪽에 두었을 때 앞 오른쪽 코너의 노랑이 앞을 보면 Sune이고, 오른쪽을 보면 Antisune입니다. Antisune은 `U2`를 돌려 노란 코너를 뒤 오른쪽으로 보낸 뒤 공식을 실행합니다.

아직 일곱 개를 다 외우지 못했다면, 모르는 모양은 초급처럼 Sune를 반복해 끝내도 됩니다. 한 번에 끝내는 방식은 [OLL 57개](/post/rubiks-cube/oll-cases/)를 참고하세요.

다음은 [10편 2단계 PLL](/post/rubiks-cube/two-look-pll/)입니다.

## 참고 자료

- [Ruwix: OLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/orient-the-last-layer-oll/)
- [J Perm: Finger Tricks Tutorial](https://www.youtube.com/watch?v=wLuVF9Dk3AQ)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
