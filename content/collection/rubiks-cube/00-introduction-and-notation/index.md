---
draft: true
title: "[Cube] 루빅스 큐브 00: 구조와 회전 기호 읽는 법"
slug: introduction-and-notation
collection_order: 0
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
description: "루빅스 큐브 초급부터 CFOP까지의 시리즈 첫 편입니다. 센터·에지·코너의 구조와 R, U, F, 프라임, 2, 와이드, M·E·S, x·y·z 회전 기호를 3D로 돌려 보며 익히고 공식을 소리 내어 읽고 확인하는 연습까지 합니다."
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

루빅스 큐브는 순서를 외우는 장난감처럼 보이지만, 실제로는 "어떤 조각을 어디로 옮기는가"를 다루는 퍼즐입니다. 이 시리즈는 큐브를 처음 잡는 사람이 한 번 완성하는 데서 시작해, 빠른 해법으로 널리 쓰이는 CFOP까지 가는 것을 목표로 합니다. 첫 편에서는 큐브의 구조와 공식을 읽는 기호를 정리합니다.

## 이 편을 읽고 확인할 것

- 센터·에지·코너를 구분하고, 각각이 어디로 움직일 수 있는지 말할 수 있다.
- `R U R' U'` 같은 공식을 보고 그대로 돌릴 수 있다.
- 공식에 나오는 `'`, `2`, 소문자, `M`, `x`의 뜻을 안다.

## 큐브의 구조

3x3 큐브는 겉보기에는 작은 정육면체 26개로 되어 있지만, 조각의 종류는 세 가지입니다. <strong>센터(center)</strong>는 각 면 한가운데의 6개로, 색이 하나이고 서로의 위치가 바뀌지 않습니다. 그래서 센터 색이 그 면에 맞춰야 할 색입니다. <strong>에지(edge)</strong>는 색이 두 개인 12개, <strong>코너(corner)</strong>는 색이 세 개인 8개입니다.

이 구분이 중요한 이유는 에지는 에지 자리로만, 코너는 코너 자리로만 가기 때문입니다. "노란색 한 칸을 위로 올린다"가 아니라 "노랑과 파랑이 붙은 에지 조각을 노랑과 파랑 센터 사이로 보낸다"고 생각해야 합니다. 이렇게 조각 단위로 만들 수 있는 상태는 43,252,003,274,489,856,000가지입니다. 상태를 외우는 것은 불가능하므로, 해법은 조각 몇 개씩을 차례로 제자리에 넣는 방식을 씁니다.

## 면을 돌리는 기호

기호는 [WCA 규정 12조](https://www.worldcubeassociation.org/regulations/#article-12-notation)를 따릅니다. 알파벳은 돌릴 면입니다. `R`은 오른쪽(Right), `L`은 왼쪽(Left), `U`는 위(Up), `D`는 아래(Down), `F`는 앞(Front), `B`는 뒤(Back)입니다. 알파벳만 있으면 <strong>그 면을 정면에서 바라봤을 때</strong> 시계 방향으로 90° 돌립니다. `'`(프라임)이 붙으면 반시계 방향, `2`가 붙으면 180°입니다.

"그 면을 바라봤을 때"를 놓치면 `L`, `D`, `B`의 방향을 거꾸로 돌리게 됩니다. 예를 들어 `R`은 앞면의 오른쪽 줄이 위로 올라가지만, `L`은 앞면의 왼쪽 줄이 아래로 내려갑니다. 아래 카드는 완성된 큐브를 한 번 돌린 모습이고, "3D로 보기"를 누르면 움직임을 볼 수 있습니다. 그림은 모두 노랑이 위, 파랑이 앞, 빨강이 오른쪽입니다.

{{< cube-cases set="face" >}}

## 두 층, 가운데 층, 큐브 전체

이 절의 기호는 첫 완성에는 거의 필요 없습니다. 지금은 건너뛰고, 공식에서 처음 만날 때 돌아와도 됩니다.

바깥 면과 가운데 층을 함께 돌리는 동작은 WCA 표기로 `Rw`처럼 `w`를 붙입니다. 공식 사이트나 해법 글에서는 같은 동작을 소문자 `r`로 쓰는 경우도 많습니다. 이 시리즈의 공식에서는 소문자를 쓰고, `r`은 `Rw`와 같습니다.

가운데 층만 돌리는 `M`, `E`, `S`는 WCA 12조의 기호 목록에는 없지만 공식에서 자주 쓰입니다. `M`은 `L`과 같은 방향, `E`는 `D`와 같은 방향, `S`는 `F`와 같은 방향입니다. `x`, `y`, `z`는 층이 아니라 큐브를 통째로 돌려 잡는 동작으로, 각각 `R`, `U`, `F`의 방향을 따릅니다.

{{< cube-cases set="other" >}}

## 공식을 읽는 연습

공식은 왼쪽부터 차례로 읽습니다. `R U R' U'`는 "오른쪽 시계, 위 시계, 오른쪽 반시계, 위 반시계"입니다. 이 네 동작은 시리즈 내내 계속 나옵니다. 완성된 큐브에서 여섯 번 반복하면 처음 상태로 돌아오므로, 기호를 제대로 읽었는지 스스로 확인할 수 있습니다. 여섯 번 뒤에 큐브가 맞지 않으면 어딘가에서 방향을 거꾸로 돌린 것입니다.

{{< cube-cases set="drill" >}}

## 시리즈의 순서

| 구간 | 다루는 것 |
|------|-----------|
| 준비 (00–01) | 구조와 기호(이 편), [파지법과 돌리는 법](/post/rubiks-cube/grip-and-turning/) |
| 초급 (02–05) | 첫 번째 층, 두 번째 층, 마지막 층으로 첫 완성 (케이스당 공식 1개) |
| 중급 (06–10) | CFOP로 전환, 크로스, F2L 원리, 2단계 OLL·PLL |
| 고급 (11–14) | F2L 41개, OLL 57개, PLL 21개, 연습법과 손가락 기술 |

초급 해법은 흰색 면부터 맞추고, CFOP 편의 마지막 층 그림은 노랑이 위입니다. CFOP 편부터는 기본 공식 하나에 대안을 덧붙이고, 왼손으로 하기 편한 공식은 주로 F2L에서 함께 소개합니다.

## 참고 자료

- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
- [Ruwix: 큐브 표기법](https://ruwix.com/the-rubiks-cube/notation/)
- [Wikipedia: Rubik's Cube](https://en.wikipedia.org/wiki/Rubik%27s_Cube)
