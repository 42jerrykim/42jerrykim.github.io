---
draft: true
title: "[Cube] 루빅스 큐브 13: PLL 21개"
slug: pll-cases
collection_order: 13
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "CFOP의 PLL 21개 케이스를 코너만, 에지만, 이웃 교환, 대각 교환, G 계열로 나눈 참고표입니다. 케이스마다 조각이 움직일 방향을 화살표로 그리고 공식과 3D 재생기를 함께 제공해 원하는 케이스를 빠르게 찾을 수 있습니다."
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

윗층의 자리를 공식 하나로 끝내는 21개 케이스입니다. [2단계 PLL](/post/rubiks-cube/two-look-pll/)에서 쓰는 T, Y, Ua, Ub, H, Z도 여기에 들어 있습니다. 화살표는 조각이 가야 할 방향입니다. 이름은 출처의 표기(A1, J2, G3 등)를 따랐으며, 다른 자료에서는 Aa·Ab처럼 적기도 합니다. 공식은 아래 참고 자료에서 가져온 것입니다. 각 공식이 해당 단계의 조각만 바꾸는지와 케이스가 겹치지 않는지는 스크립트로 확인했지만, 손에 잘 붙는지는 직접 돌려 검증하지 않았습니다.

## 코너만 바뀌는 케이스

{{< cube-cases set="corner" >}}

## 에지만 바뀌는 케이스

{{< cube-cases set="edge" >}}

## 이웃한 코너와 에지

{{< cube-cases set="adj" >}}

## 대각 코너와 에지

{{< cube-cases set="diag" >}}

## G 계열

{{< cube-cases set="g" >}}

## 참고 자료

- [Ruwix: PLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/permutate-the-last-layer-pll/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
