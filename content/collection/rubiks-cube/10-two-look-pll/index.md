---
draft: true
title: "[Cube] 루빅스 큐브 10: 2단계 PLL"
slug: two-look-pll
collection_order: 10
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "2단계 PLL은 공식 6개로 마지막 층의 자리를 맞춥니다. T 공식과 Y 공식으로 코너를 먼저 맞추고 Ua, Ub, H, Z로 에지를 맞추는 순서와 각 케이스를 알아보는 기준을 화살표 그림과 3D 재생기로 설명합니다."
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

2단계 PLL은 <strong>코너 → 에지</strong> 순서로 자리를 맞춥니다. 화살표는 조각이 가야 할 방향이며, 코너 그림에서 회색인 에지는 무시합니다. 이 편까지 익히면 CFOP로 큐브를 끝까지 풀 수 있습니다.

## 이 편을 읽고 확인할 것

- 옆면에서 같은 색 코너 두 개를 찾는다.
- 에지 4가지 케이스를 구분한다.

## 1단계: 코너

옆면을 돌아보며 <strong>한 면의 코너 두 개가 같은 색</strong>인 곳을 찾습니다. 네 면 모두 그렇다면 코너는 끝난 것입니다. 한 곳만 있으면 그 면을 왼쪽에 두고 T 공식을, 한 곳도 없으면 Y 공식을 실행합니다.

{{< cube-cases set="corner" >}}

## 2단계: 에지

{{< cube-cases set="edge" >}}

| 완성된 옆면 | 에지 이동 | 케이스 |
|---|---|---|
| 1곳 | 세 개가 돌아감 | Ua 또는 Ub |
| 0곳 | 마주 보는 것끼리 교환 | H |
| 0곳 | 이웃끼리 교환 | Z |

Ua와 Ub는 완성된 면을 뒤에 두고 실행합니다. 마지막에 `U`로 옆 색을 맞춥니다. `M`은 가운데 층을 `L`과 같은 방향으로 돌립니다.

전체를 한 번에 맞추려면 [PLL 21개](/post/rubiks-cube/pll-cases/)를 보세요.

## 참고 자료

- [Ruwix: PLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/permutate-the-last-layer-pll/)
- [J Perm: Finger Tricks Tutorial](https://www.youtube.com/watch?v=wLuVF9Dk3AQ)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
