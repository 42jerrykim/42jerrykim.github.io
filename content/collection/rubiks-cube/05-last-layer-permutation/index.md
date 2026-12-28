---
draft: true
title: "[Cube] 루빅스 큐브 05: 마지막 층 자리 맞추기와 막혔을 때"
slug: last-layer-permutation
collection_order: 5
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "루빅스 큐브 초급 해법의 마지막 단계입니다. 코너 3개를 돌리는 공식과 에지 3개를 돌리는 공식으로 윗층 자리를 맞춰 첫 완성에 도달하고, 끝까지 안 맞을 때 비틀린 코너와 잘못 조립된 조각을 확인하는 법을 다룹니다."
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

[노란 면](/post/rubiks-cube/last-layer-yellow-face/)을 맞췄다면 윗층 조각의 <strong>자리</strong>만 남습니다. 코너를 먼저, 에지를 나중에 맞춥니다. 그림의 화살표는 조각이 가야 할 방향입니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다.

## 이 편을 읽고 확인할 것

- 제자리에 있는 코너와 에지를 찾는다.
- 그 조각을 어디에 두고 공식을 실행할지 안다.
- 안 맞는 원인이 공식인지 큐브인지 구분한다.

## 1단계: 코너 자리

제자리 코너란 옆면 두 색이 각각 센터와 같은 코너입니다. 윗면(`U`)을 돌려 <strong>4개가 모두 맞거나 정확히 1개만 맞는</strong> 방향을 찾습니다. 1개가 맞으면 그 코너를 앞 왼쪽에 두고 아래 공식을 실행합니다. 나머지 세 코너가 서로 자리를 바꿉니다.

{{< cube-cases set="corner" >}}

그런 방향이 없으면 아무 방향에서나 한 번 실행하고 다시 찾습니다. 한 번에 안 맞으면 같은 방법으로 반복합니다. `B`는 큐브를 잡은 손을 살짝 기울여 뒷면을 돌립니다.

## 2단계: 에지 자리

코너 네 개가 맞으면, 옆면 한 곳이 한 색으로 완성된 면을 <strong>뒤</strong>에 둡니다. 남은 에지 세 개가 도는 방향에 따라 둘 중 하나를 실행합니다.

{{< cube-cases set="edge" >}}

완성된 면이 하나도 없으면 아무 공식이나 한 번 실행한 뒤 다시 확인합니다. 마지막에 윗면만 돌려 색을 맞추면 큐브가 완성됩니다.

## 끝까지 안 맞을 때

공식을 여러 번 해도 조각 하나만 어긋난다면, 큐브 자체가 풀 수 없는 상태일 수 있습니다.

| 증상 | 원인 | 해결 |
|---|---|---|
| 코너 하나만 제자리에서 비틀림 | 코너가 손으로 돌아감 | 그 코너를 손으로 비틀어 맞춘다 |
| 에지 하나만 뒤집힘 | 에지를 빼서 거꾸로 끼움 | 그 에지를 뒤집어 다시 끼운다 |
| 두 조각만 서로 바뀜 | 조립할 때 자리를 바꿔 끼움 | 둘을 서로 바꿔 끼운다 |

정상적인 회전만으로는 위의 세 상태를 만들 수 없습니다. 손으로 고치기 전에, 아래 두 층이 정말 맞는지부터 확인합니다.

<strong>여기까지 오면 첫 완성입니다.</strong> 더 빠르게 풀고 싶다면 [CFOP로 넘어가기](/post/rubiks-cube/to-cfop/)를 읽습니다.

## 참고 자료

- [Ruwix: 초급자용 큐브 해법](https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
