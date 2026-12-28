---
draft: true
title: "[Cube] 루빅스 큐브 03: 두 번째 층 가운데 에지 넣기"
slug: second-layer
collection_order: 3
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "루빅스 큐브 초급 해법의 두 번째 층을 맞춥니다. 흰 층을 아래로 뒤집고, 노랑이 없는 에지 4개를 오른쪽·왼쪽 공식 두 개로 가운데 층에 넣는 방법과 뒤집힌 에지를 빼내는 방법을 3D 그림과 함께 설명합니다. 첫 번째 층을 끝낸 다음 단계입니다."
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

[첫 번째 층](/post/rubiks-cube/first-layer/)을 끝냈다면 가운데 층의 에지 4개를 넣을 차례입니다. 큐브를 뒤집어 <strong>흰 층이 아래</strong>로 가게 하면 이 단계부터는 윗면이 노랑입니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다.

## 이 편을 읽고 확인할 것

- 넣을 에지를 윗층에서 골라낼 수 있다.
- 오른쪽과 왼쪽 공식 중 어느 것을 쓸지 판단한다.
- 뒤집혀 들어간 에지를 빼낼 수 있다.

## 넣을 에지 찾기

윗층의 에지 가운데 <strong>노랑이 없는 것</strong>을 고릅니다. 노랑이 있는 에지는 마지막 층의 조각이므로 지금은 필요 없습니다.

1. 그 에지의 옆면 색이 센터 색과 같아지도록 윗면(`U`)을 돌립니다.
2. 그 센터를 앞으로 두고 큐브를 잡습니다.
3. 에지의 윗면 색이 오른쪽 센터 색이면 오른쪽 공식, 왼쪽 센터 색이면 왼쪽 공식을 씁니다.

## 오른쪽으로 넣기

{{< cube-cases set="right" >}}

앞의 `U R U' R'`는 코너를 잠시 빼서 에지와 만나게 하고, 뒤의 `U' F' U F`는 둘을 함께 제자리에 돌려놓습니다. 여덟 번을 통째로 외우기보다 네 번씩 두 묶음으로 기억하면 쉽습니다.

## 왼쪽으로 넣기

{{< cube-cases set="left" >}}

오른쪽 공식을 거울에 비춘 것입니다. 왼손으로 `L`과 `U`를 돌립니다.

## 에지가 가운데 층에 잘못 들어갔을 때

윗층에 노랑 없는 에지가 더 없는데 가운데 층이 완성되지 않았다면, 에지가 뒤집혔거나 다른 자리에 있는 것입니다. 그 에지가 앞 오른쪽에 오도록 잡고 오른쪽 공식을 한 번 실행하면 윗층으로 빠져나옵니다. 그다음 다시 위의 순서를 따릅니다.

<strong>점검:</strong> 옆면 네 곳의 아래 두 줄이 모두 센터와 같은 색이어야 합니다. 다음은 [노란 면 맞추기](/post/rubiks-cube/last-layer-yellow-face/)입니다.

## 참고 자료

- [Ruwix: 초급자용 큐브 해법](https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
