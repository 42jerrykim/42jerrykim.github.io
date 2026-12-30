---
draft: true
title: "[Cube] 루빅스 큐브 13: PLL 21개"
slug: pll-cases
collection_order: 13
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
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

위층의 자리를 공식 하나로 끝내는 21개 케이스입니다. [2단계 PLL](/post/rubiks-cube/two-look-pll/)에서 쓰는 T, Y, Ua, Ub, H, Z도 여기에 들어 있습니다. 화살표는 조각이 가야 할 방향입니다. 이름은 널리 쓰이는 표기(Aa, Jb, Gc 등)로 적었습니다. 공식을 가져온 Ruwix는 숫자 표기를 쓰는데, A1·J1·R1·N1·G1–G4는 차례로 Aa·Ja·Ra·Na·Ga–Gd이고 <strong>U1은 Ub, U2는 Ua</strong>로 순서가 반대입니다. 공식은 아래 참고 자료에서 가져온 것입니다. 각 공식이 해당 단계의 조각만 바꾸는지와 케이스가 겹치지 않는지는 스크립트로 확인했지만, 손에 잘 붙는지는 직접 돌려 검증하지 않았습니다.

## 찾는 순서

옆면을 돌아보며 <strong>한 면의 양 끝 코너가 같은 색</strong>인 면이 몇 곳인지 셉니다. 2단계 PLL의 첫 질문과 같습니다.

| 같은 색 코너 쌍 | 후보 |
|---|---|
| 네 면 모두 | Ua, Ub, H, Z |
| 한 면 | Aa, Ab, T, F, Ja, Jb, Ra, Rb, Ga–Gd |
| 없음 | E, V, Y, Na, Nb |

한 면만 있을 때는 그 면의 가운데 에지까지 같은 색인지(세 칸이 한 색인지) 봅니다. 그렇다면 F, Ja, Jb 중 하나입니다. 그다음 그 면을 그림에서 같은 색 코너가 있는 쪽에 맞춰 놓고 나머지 색을 비교합니다. Aa와 F는 뒤, Ab·Ja·Ra·Rb는 앞, T·Jb와 G 네 개는 왼쪽입니다.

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

다음은 [14편 OLL 57개](/post/rubiks-cube/oll-cases/)입니다.

## 참고 자료

- [Speedy Gone Cuber: Full PLL](https://speedygonecuber.com/full-pll/)
- [Ruwix: PLL](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/permutate-the-last-layer-pll/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
