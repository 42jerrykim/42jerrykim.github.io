---
draft: true
title: "[Cube] 루빅스 큐브 04: 마지막 층 노란 면 맞추기"
slug: last-layer-yellow-face
collection_order: 4
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "루빅스 큐브 마지막 층의 앞 절반입니다. 점·ㄱ자·일자 모양에서 노란 십자가를 만들고, Sune 공식 R U R' U R U2 R' 하나를 방향 규칙에 따라 반복해 윗면 전체를 노랑으로 맞추는 방법을 설명합니다. 옆면 색은 다음 편에서 맞춥니다."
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

[두 번째 층](/post/rubiks-cube/second-layer/)까지 맞췄다면 윗층만 남습니다. 이 편에서는 <strong>윗면을 모두 노랑</strong>으로 만듭니다. 옆면 색은 [다음 편](/post/rubiks-cube/last-layer-permutation/)에서 맞춥니다. 이 편의 그림은 <strong>노랑이 위, 파랑이 앞, 빨강이 오른쪽</strong>입니다. 윗면에서 내려다본 그림은 아래쪽이 앞이며, 회색은 노랑이 아닌 칸입니다.

## 이 편을 읽고 확인할 것

- 윗면의 노란 모양을 점, ㄱ자, 일자, 십자가로 구분한다.
- Sune를 실행하기 전에 큐브를 어느 방향으로 잡을지 안다.

## 1단계: 노란 십자가

코너는 무시하고 윗면의 에지 4개만 봅니다. 노란 칸이 없으면 점, 두 개가 마주 보면 일자, 이웃하면 ㄱ자입니다. 그림과 같은 방향으로 돌려 놓고 공식을 실행합니다.

{{< cube-cases set="cross" >}}

세 공식은 모두 `F`로 시작해 `F'`로 끝나는 구조입니다. 점에서는 앞의 두 공식을 이어 붙인 형태라 따로 외울 것이 적습니다. 공식의 소문자 `f`는 앞 두 층을 함께 돌립니다.

## 2단계: 노란 면 전체

이제 코너 4개의 노란 색을 위로 보냅니다. 공식은 하나입니다.

{{< cube-cases set="sune" >}}

실행하기 전에 윗면(`U`)만 돌려 다음 규칙대로 잡습니다.

| 윗면의 노란 코너 수 | 잡는 방법 |
|---|---|
| 1개 | 그 코너를 <strong>앞 왼쪽</strong>에 둔다 |
| 0개 | 앞 왼쪽 코너의 노랑이 <strong>왼쪽</strong>을 보게 한다 |
| 2개 | 앞 왼쪽 코너의 노랑이 <strong>앞</strong>을 보게 한다 |

한 번 실행한 뒤 윗면이 다 노랗지 않으면 개수를 다시 세고 같은 규칙을 적용합니다. 윗층의 코너 방향 상태 27가지를 스크립트로 모두 확인했고, 이 규칙을 따르면 세 번 안에 끝납니다.

<strong>점검:</strong> 윗면 9칸이 모두 노랑이고 아래 두 층이 그대로면 성공입니다. 아래 층이 흐트러졌다면 공식 도중에 한 동작이 빠졌거나 방향이 바뀐 것이므로 첫 번째 층부터 다시 확인합니다.

## 참고 자료

- [Ruwix: 초급자용 큐브 해법](https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
