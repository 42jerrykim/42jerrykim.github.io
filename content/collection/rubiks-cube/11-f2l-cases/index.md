---
draft: true
title: "[Cube] 루빅스 큐브 11: F2L 41개와 왼쪽 슬롯"
slug: f2l-cases
collection_order: 11
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "F2L 41개 케이스를 코너와 에지의 위치에 따라 여섯 분류로 정리한 참고표입니다. 케이스마다 3D 그림과 공식, 재생기를 제공하고, 오른쪽 공식을 좌우로 뒤집어 왼쪽 슬롯에 쓰는 방법을 기본 케이스 4개로 보여 줍니다."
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

막힐 때 해당 분류만 찾아 3D 재생기로 조각의 움직임을 보는 방식을 권합니다. 앞의 `y'`는 큐브 전체를 돌리는 기호입니다.

## 쉬운 케이스

{{< cube-cases set="easy" >}}

## 코너가 아래, 에지가 윗층

{{< cube-cases set="bottom" >}}

## 코너가 윗층, 에지가 가운데

{{< cube-cases set="middle" >}}

## 코너의 흰색이 옆, 에지가 윗층

{{< cube-cases set="side" >}}

## 코너의 흰색이 위, 에지가 윗층

{{< cube-cases set="up" >}}

## 코너가 아래, 에지가 가운데

{{< cube-cases set="stuck" >}}

## 왼쪽 슬롯

오른쪽 슬롯 공식을 좌우로 뒤집으면 왼쪽 슬롯 공식이 됩니다. `R`은 `L'`로, `U`는 `U'`로, `F`는 `F'`로 바꿉니다. 기본 케이스 4개의 왼쪽 판입니다.

{{< cube-cases set="left" >}}

## 참고 자료

- [Ruwix: F2L](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/first-two-layers-f2l/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
