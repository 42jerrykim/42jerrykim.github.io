---
draft: true
title: "[Cube] 루빅스 큐브 12: F2L 41개"
slug: f2l-cases
collection_order: 12
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
description: "F2L 41개 케이스를 코너와 에지의 위치에 따라 여섯 분류로 정리한 참고표입니다. 케이스마다 3D 그림과 공식, 재생기를 제공하고, 코너의 흰색이 보는 방향과 에지의 위치로 원하는 케이스를 빠르게 찾는 순서를 함께 정리했습니다."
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

[F2L 원리](/post/rubiks-cube/f2l-basics/)를 익힌 뒤 찾아보는 참고표입니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다. 회색은 마지막 층 조각입니다. 번호는 이 시리즈 안에서 붙인 것이며 다른 자료의 번호와 다를 수 있습니다. 공식은 아래 참고 자료에서 가져온 것입니다. 각 공식이 해당 단계의 조각만 바꾸는지와 케이스가 겹치지 않는지는 스크립트로 확인했지만, 손에 잘 붙는지는 직접 돌려 검증하지 않았습니다.

막힐 때 해당 분류만 찾아 3D 재생기로 조각의 움직임을 보는 방식을 권합니다. 그림은 모두 앞 오른쪽 슬롯입니다. 다른 슬롯은 큐브를 돌려 앞 오른쪽으로 가져오고, 왼쪽 슬롯에 바로 넣고 싶다면 [08편의 왼쪽 슬롯](/post/rubiks-cube/f2l-basics/) 규칙대로 공식을 좌우로 뒤집습니다.

F2L 30의 맨 앞에 있는 `y'`는 큐브 전체를 돌려 잡는 기호이고, 소문자 `d`는 아래 두 층을 함께 돌리는 기호입니다. `d`는 `U`를 돌린 뒤 큐브를 `y'`로 돌려 잡은 것과 결과가 같아서, 손을 고쳐 잡지 않고 이어 갈 수 있습니다.

## 찾는 순서

찾을 때는 윗면(`U`)을 돌려 코너를 앞 오른쪽 슬롯 위에 둔 다음, 코너의 흰색이 보는 방향과 에지의 위치를 차례로 비교합니다. 코너가 위층에 있는 네 분류의 그림은 모두 이 자세입니다. 코너가 이미 슬롯 안에 있는 두 분류 가운데 에지가 위층인 쪽은 윗면을 돌려 에지를 그림의 위치에 맞춥니다.

| 코너의 위치 | 코너의 흰색 | 에지의 위치 | 번호 |
|---|---|---|---|
| 위층 | 옆 | 위층 | 1–4(쉬운 케이스), 17–28 |
| 위층 | 위 | 위층 | 29–36 |
| 위층 | 옆 또는 위 | 가운데 층 | 11–16 |
| 아래층 | 어느 쪽이든 | 위층 | 5–10 |
| 아래층 | 어느 쪽이든 | 가운데 층 | 37–41 |

## 쉬운 케이스

[08편](/post/rubiks-cube/f2l-basics/)의 기본 케이스와 같습니다. F2L 1과 2가 떨어진 짝, 3과 4가 붙은 짝입니다.

{{< cube-cases set="easy" >}}

## 코너가 아래, 에지가 위층

{{< cube-cases set="bottom" >}}

## 코너가 위층, 에지가 가운데

{{< cube-cases set="middle" >}}

## 코너의 흰색이 옆, 에지가 위층

{{< cube-cases set="side" >}}

## 코너의 흰색이 위, 에지가 위층

{{< cube-cases set="up" >}}

## 코너가 아래, 에지가 가운데

{{< cube-cases set="stuck" >}}

다음은 [13편 PLL 21개](/post/rubiks-cube/pll-cases/)입니다.

## 참고 자료

- [Ruwix: F2L](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/first-two-layers-f2l/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
