---
draft: true
title: "[Cube] 루빅스 큐브 10: 2단계 PLL"
slug: two-look-pll
collection_order: 10
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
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
- 에지 4가지 케이스를 앞면 에지의 색으로 구분한다.

## 1단계: 코너

옆면을 돌아보며 <strong>한 면의 코너 두 개가 같은 색</strong>인 곳을 찾습니다. 가운데 에지의 색은 보지 않습니다. 네 면 모두 그렇다면 코너는 끝난 것입니다. 한 곳만 있으면 그 면을 <strong>왼쪽</strong>에 두고 T 공식을, 한 곳도 없으면 아무 방향에서나 Y 공식을 실행합니다. 두 공식은 에지도 함께 움직이지만, 에지는 2단계에서 맞추므로 상관없습니다.

{{< cube-cases set="corner" >}}

## 2단계: 에지

{{< cube-cases set="edge" >}}

코너가 맞으면 옆면마다 윗줄의 양 끝 색이 같습니다. 가운데까지 같은 색이면 완성된 면입니다. 완성된 면이 있으면 뒤에 두고, 앞면 윗줄 가운데 에지의 색이 어느 면의 코너 색과 같은지 봅니다.

| 완성된 옆면 | 앞면 에지의 색 | 케이스 |
|---|---|---|
| 1곳(뒤에 둔다) | 오른쪽 면의 코너와 같다 | Ua |
| 1곳(뒤에 둔다) | 왼쪽 면의 코너와 같다 | Ub |
| 0곳 | 뒷면의 코너와 같다 | H |
| 0곳 | 옆면의 코너와 같다 | Z (그 면을 오른쪽에 둔다) |

Ua는 에지 세 개가 위에서 볼 때 반시계 방향, Ub는 시계 방향으로 돕니다. 초급 [05편](/post/rubiks-cube/last-layer-permutation/)에서 쓴 두 공식이 바로 이것입니다. H는 어느 방향에서 실행해도 되지만, Z는 앞면 에지의 색이 <strong>오른쪽</strong> 면의 코너와 같아지도록 윗면을 돌린 뒤 실행합니다. 왼쪽과 같다면 `U`를 한 번 돌리면 됩니다.

마지막에 `U`로 옆 색을 맞춥니다. `M`은 가운데 층을 `L`과 같은 방향으로 돌립니다.

## 외우는 속도

6개를 하루에 다 외우면 서로 섞이기 쉽습니다. 하루에 하나나 둘만 더하고, 새 공식을 넣기 전에 앞서 외운 것을 보지 않고 돌려 봅니다. 코너의 두 공식은 길지만 모양이 비슷하고, 에지 공식은 짧아서 조각이 움직이는 모양으로 기억할 수 있습니다.

전체를 한 번에 맞추려면 [PLL 21개](/post/rubiks-cube/pll-cases/)를 보세요.

다음은 [11편 연습법과 손가락 기술](/post/rubiks-cube/practice/)입니다.

## 참고 자료

- [Cube Algs: U Perm](https://cubealgs.com/pll/u-perm/)
- [Ruwix: PLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/permutate-the-last-layer-pll/)
- [J Perm: Finger Tricks Tutorial](https://www.youtube.com/watch?v=wLuVF9Dk3AQ)
- [J Perm: CFOP](https://jperm.net/3x3/cfop)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
