---
draft: true
title: "[Cube] 루빅스 큐브 14: OLL 57개"
slug: oll-cases
collection_order: 14
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
description: "CFOP의 전체 OLL 57개 케이스를 윗면 모양별로 분류한 참고표입니다. 케이스마다 노란 면 평면 그림과 공식, 3D 재생기를 제공하며 점, 일자, ㄱ자, T, P, W 모양처럼 눈에 보이는 형태를 기준으로 원하는 케이스를 찾을 수 있습니다."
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

윗면 방향을 공식 하나로 끝내는 57개 케이스의 참고표입니다. [2단계 OLL](/post/rubiks-cube/two-look-oll/)에 익숙해진 뒤, 자주 만나는 것부터 하나씩 늘리면 됩니다. 그림은 윗면에서 내려다본 모습이고 아래쪽이 앞입니다. 이름은 모양 분류와 이 시리즈의 순번입니다. 공식은 아래 참고 자료에서 가져온 것입니다. 각 공식이 해당 단계의 조각만 바꾸는지와 케이스가 겹치지 않는지는 스크립트로 확인했지만, 손에 잘 붙는지는 직접 돌려 검증하지 않았습니다.

출처 페이지에서 빠져 있던 점 모양 하나는 <code>f R U R' U' f' U' F R U R' U' F'</code>로 채웠고, 나머지 점 모양 7개와 다른 케이스인지 확인했습니다.

## 찾는 순서

윗면의 노란 <strong>에지</strong> 수와 배치를 먼저 보고, 그다음 노란 <strong>코너</strong> 수를 셉니다. 두 번이면 볼 묶음이 정해집니다.

| 노란 에지 | 노란 코너 0개 | 1개 | 2개 | 4개 |
|---|---|---|---|---|
| 없음 | 점 | 점 | 점 | 점 6 |
| 마주 보는 2개 | 일자 | L 모양 | C, T, Z 모양 | 코너 완성 2 |
| 이웃한 2개 | ㄱ자 | ㄱ자 | ㄱ자, P, W 모양 | 코너 완성 1 |
| 4개 | 십자 1–2 | 십자 3–4 | 십자 5–7 | 이미 완성 |

같은 묶음 안에서는 윗면을 돌려 노란 칸을 그림과 겹친 뒤, 둘레의 가는 막대(옆면의 노란 칸)로 하나를 고릅니다. 윗면이 같아 보여도 옆면이 다르면 다른 케이스입니다.

## 점

노란 에지가 하나도 없습니다.

{{< cube-cases set="dot" >}}

## 일자

노란 에지 두 개가 마주 보고 노란 코너는 없습니다.

{{< cube-cases set="line" >}}

## 십자가가 이미 있는 모양

에지 네 개가 모두 노랑입니다. [2단계 OLL](/post/rubiks-cube/two-look-oll/)의 코너 7가지와 같은 케이스이며, 여기서는 출처의 공식을 실었습니다.

{{< cube-cases set="cross" >}}

## 코너가 모두 맞은 모양

{{< cube-cases set="corners" >}}

## ㄱ자 모양

노란 에지 두 개가 이웃합니다. 출처가 네 묶음으로 나눈 것을 따랐고, 묶음마다 그림의 노란 에지 두 개가 놓인 방향이 다릅니다. 내 큐브의 방향은 윗면을 돌려 바꿀 수 있으므로, 한 묶음에 없으면 다음 묶음의 방향으로 돌려 비교합니다.

### ㄱ자 모양 1: 뒤쪽과 왼쪽

{{< cube-cases set="g1" >}}

### ㄱ자 모양 2: 뒤쪽과 오른쪽

{{< cube-cases set="g2" >}}

### ㄱ자 모양 3: 앞쪽과 왼쪽

{{< cube-cases set="g3" >}}

### ㄱ자 모양 4: 앞쪽과 오른쪽

{{< cube-cases set="g4" >}}

## C 모양

에지가 마주 보고, 노란 코너 두 개가 에지 줄의 한쪽 옆에 나란히 있습니다.

{{< cube-cases set="c" >}}

## L 모양

에지가 마주 보고 노란 코너가 하나입니다.

{{< cube-cases set="l" >}}

## P 모양

에지가 이웃하고, 그 사이의 코너까지 노랑이라 2x2 덩어리가 보입니다. 나머지 노란 코너 하나가 덩어리 옆에 붙습니다.

{{< cube-cases set="p" >}}

## T 모양

에지가 마주 보고, 노란 코너 두 개가 에지 줄의 한쪽 끝에 모여 있습니다.

{{< cube-cases set="t" >}}

## W 모양

에지가 이웃하고, 노란 코너 두 개가 양 끝에 이어져 계단처럼 보입니다.

{{< cube-cases set="w" >}}

## Z 모양

에지가 마주 보고, 노란 코너 두 개가 대각선에 있습니다.

{{< cube-cases set="z" >}}

이 표가 시리즈의 마지막 편입니다. 외운 공식을 실제 풀이에 섞는 방법은 [11편 연습법과 손가락 기술](/post/rubiks-cube/practice/)로 돌아가 확인합니다.

## 참고 자료

- [Ruwix: OLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/orient-the-last-layer-oll/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
