---
draft: true
title: "[Cube] 루빅스 큐브 12: OLL 57개"
slug: oll-cases
collection_order: 12
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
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

## 점

{{< cube-cases set="dot" >}}

## 일자

{{< cube-cases set="line" >}}

## 십자가가 이미 있는 모양

{{< cube-cases set="cross" >}}

## 코너가 모두 맞은 모양

{{< cube-cases set="corners" >}}

## ㄱ자 모양 1

{{< cube-cases set="g1" >}}

## ㄱ자 모양 2

{{< cube-cases set="g2" >}}

## ㄱ자 모양 3

{{< cube-cases set="g3" >}}

## ㄱ자 모양 4

{{< cube-cases set="g4" >}}

## C 모양

{{< cube-cases set="c" >}}

## L 모양

{{< cube-cases set="l" >}}

## P 모양

{{< cube-cases set="p" >}}

## T 모양

{{< cube-cases set="t" >}}

## W 모양

{{< cube-cases set="w" >}}

## Z 모양

{{< cube-cases set="z" >}}

## 참고 자료

- [Ruwix: OLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/orient-the-last-layer-oll/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
