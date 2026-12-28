---
draft: true
title: "[Cube] 루빅스 큐브 06: 초급에서 CFOP로 넘어가기"
slug: to-cfop
collection_order: 6
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "초급 해법으로 큐브를 맞출 수 있게 된 뒤 CFOP로 넘어가는 안내입니다. Cross, F2L, OLL, PLL 네 단계가 초급 해법의 어느 부분을 대체하는지 비교하고, 외울 공식 수와 무리 없는 전환 순서를 정리합니다."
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

CFOP는 Cross, F2L(First Two Layers), OLL(Orientation of the Last Layer), PLL(Permutation of the Last Layer)의 머리글자입니다. 층을 하나씩 맞추는 초급 해법과 뼈대는 같고, 단계를 합쳐서 동작을 줄입니다.

## 무엇이 달라지는가

| CFOP 단계 | 초급 해법에서 대체하는 부분 | 달라지는 점 |
|---|---|---|
| Cross | 흰 십자가 (02편) | 십자가를 <strong>아래</strong>에 만든다 |
| F2L | 흰 코너와 두 번째 층 (02–03편) | 코너와 에지를 한 쌍으로 함께 넣는다 |
| OLL | 노란 면 (04편) | 윗면 방향을 한두 번의 공식으로 끝낸다 |
| PLL | 자리 맞추기 (05편) | 윗층 자리를 한두 번의 공식으로 끝낸다 |

표에서 가장 크게 바뀌는 곳은 F2L입니다. 초급에서는 코너를 모두 넣은 뒤 에지를 따로 넣었지만, F2L은 둘을 윗층에서 짝지어 한 번에 넣습니다. 같은 자리를 두 번 열고 닫을 일이 한 번으로 줄어드는 것이 동작이 줄어드는 이유입니다. 반대로 OLL과 PLL은 원리가 달라지는 것이 아니라, 여러 번 하던 반복을 케이스별 전용 공식으로 바꾸는 것이라 외우는 양과 속도를 맞바꾸는 선택입니다.

## 외울 공식의 양

| 범위 | 공식 수 |
|---|---|
| 2단계 OLL | 10개 (십자가 3 + 코너 7) |
| 2단계 PLL | 6개 (코너 2 + 에지 4) |
| 전체 OLL | 57개 |
| 전체 PLL | 21개 |
| F2L 케이스 | 41개 (원리를 알면 암기 부담이 작다) |

처음부터 57개와 21개를 외울 필요는 없습니다. 2단계 방식이면 16개로 CFOP를 끝까지 풀 수 있고, 그중 일자 모양 공식과 Sune는 이미 아는 것입니다.

## 권장 순서

1. [크로스](/post/rubiks-cube/cross/)를 아래에 만드는 연습을 합니다.
2. [F2L 원리](/post/rubiks-cube/f2l-basics/)를 익혀 코너와 에지를 함께 넣습니다. 처음에는 초급 방식보다 느릴 수 있습니다.
3. [2단계 OLL](/post/rubiks-cube/two-look-oll/)을 익힙니다.
4. [2단계 PLL](/post/rubiks-cube/two-look-pll/)을 익힙니다.

순서를 지키는 이유는 F2L이 전체 풀이에서 차지하는 동작이 가장 많기 때문입니다. 마지막 층은 그동안 초급 방식으로 마무리해도 됩니다.

## 참고 자료

- [Ruwix: CFOP](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
