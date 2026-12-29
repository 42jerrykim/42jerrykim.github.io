---
draft: true
title: "[Cube] 루빅스 큐브 08: F2L 원리와 기본 케이스"
slug: f2l-basics
collection_order: 8
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
description: "F2L은 코너와 에지를 한 쌍으로 만들어 함께 넣는 단계입니다. 윗층에서 짝을 짓고 슬롯에 넣는 두 가지 원리와, 가장 먼저 익힐 기본 케이스 4개를 3D 그림으로 설명합니다. 다른 케이스를 푸는 사고 순서도 정리합니다."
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

F2L은 아랫층 코너 하나와 그 위의 가운데 에지 하나를 묶어 한 번에 넣습니다. 이 묶음이 들어갈 자리를 <strong>슬롯</strong>이라 하고, 모두 네 곳입니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다. 회색은 마지막 층 조각입니다.

## 이 편을 읽고 확인할 것

- 슬롯에 들어갈 코너와 에지를 윗층에서 찾는다.
- 기본 케이스 4개를 보지 않고 넣는다.
- 모르는 케이스를 기본 케이스로 바꾸는 순서를 안다.

## 두 가지 원리

1. <strong>슬롯을 열고, 조각을 옮기고, 닫는다.</strong> `R`로 오른쪽 슬롯을 윗층으로 올린 뒤 `U`로 조각을 옮기고 `R'`로 닫습니다. 닫으면 다른 층은 원래대로 돌아옵니다.
2. <strong>윗층에서 먼저 짝을 만든다.</strong> 코너와 에지가 윗층에서 올바르게 붙거나 마주 보게 만들면 나머지는 기본 케이스입니다.

예를 들어 `R U R'`는 첫 동작 `R`로 앞 오른쪽 슬롯을 위로 들어 올리고, `U`로 윗층의 짝을 그 자리에 맞춘 뒤, `R'`로 함께 내려놓습니다. 세 동작의 역할을 이렇게 나눠 보면 공식을 외우지 않아도 다음 동작이 왜 필요한지 알 수 있습니다. 슬롯을 연 상태에서는 아래 십자가의 에지 하나도 잠시 올라가 있으므로, 반드시 닫은 뒤에 다음 조각을 찾습니다.

## 기본 케이스 4개

F2L 케이스는 <strong>모두 41개</strong>입니다. 아래 4개는 그 가운데 가장 기본인 것으로, 나머지 37개 중 많은 수는 준비 동작을 거쳐 이 모양 중 하나로 바꿔 넣습니다. 41개의 그림과 공식은 [F2L 41개](/post/rubiks-cube/f2l-cases/)에 있습니다.

{{< cube-cases set="basic" >}}

네 개는 두 쌍입니다. 앞의 둘은 이미 붙은 짝을 넣고, 뒤의 둘은 떨어진 짝을 넣습니다. 각 쌍은 오른쪽과 앞쪽 동작이 거울 관계입니다.

## 모르는 케이스를 만났을 때

1. 코너와 에지가 둘 다 윗층에 있는지 봅니다. 다른 슬롯에 있으면 그 슬롯을 열어 윗층으로 올립니다.
2. 윗면(`U`)을 돌려 코너를 목표 슬롯 위에 둡니다.
3. 슬롯을 열고 `U`로 옮긴 뒤 닫는 동작을 한 번 해서 짝의 모양을 바꿉니다.
4. 기본 케이스가 되면 넣습니다.

### 기본 케이스로 바꾸는 예

아래 네 예의 그림은 아직 바꾸기 전의 모양이고, 그림 밑의 공식은 <strong>바꾸는 동작만</strong> 적은 것입니다. "3D로 보기"를 눌러 끝까지 재생하면 화살표에 적은 기본 케이스가 나옵니다. 이어서 그 기본 케이스의 공식을 실행하면 슬롯이 완성됩니다.

#### 코너가 슬롯에 들어가 있을 때

코너가 목표 슬롯에 있지만 방향이 틀렸고 에지는 윗층에 있는 경우입니다. 슬롯을 열어 코너를 윗층으로 꺼내고, 윗면을 돌려 에지와의 위치를 바꾼 뒤 닫습니다.

{{< cube-cases set="incorner" >}}

- <strong>예 1:</strong> `R U' R'` 뒤에 `U R U' R'`를 실행합니다.
- <strong>예 2:</strong> `R U R' U'` 뒤에 `R U R'`를 실행합니다.

#### 둘 다 윗층에 있는데 기본 모양이 아닐 때

코너와 에지가 모두 윗층에 있어도 색이 놓인 방향이 다르면 바로 넣을 수 없습니다. 슬롯을 한 번 열었다 닫으면서 둘의 상대 위치를 바꿉니다.

{{< cube-cases set="intop" >}}

- <strong>예 3:</strong> `U2 R U R'` 뒤에 `U R U' R'`를 실행합니다.
- <strong>예 4:</strong> `U' R U' R' U` 뒤에 `R U R'`를 실행합니다.

네 예 모두 준비 동작에서 슬롯을 열었으면 그 안에서 닫습니다. 그래서 아래 십자가는 원래대로 돌아옵니다. 처음에는 41개 표를 외우지 말고, 막히는 케이스만 [F2L 41개](/post/rubiks-cube/f2l-cases/)에서 찾아보세요.

## 참고 자료

- [Ruwix: F2L](https://ruwix.com/the-rubiks-cube/advanced-cfop-fridrich/first-two-layers-f2l/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
