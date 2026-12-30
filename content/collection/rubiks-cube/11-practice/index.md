---
draft: true
title: "[Cube] 루빅스 큐브 11: 연습법과 손가락 기술"
slug: practice
collection_order: 11
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-29T00:00:00+09:00
description: "CFOP의 네 단계를 하나로 잇는 연습법입니다. 섞인 큐브를 크로스부터 PLL까지 푸는 예제를 3D로 따라 하고, 단계별로 기록을 재는 방법, 정확도 먼저 속도 나중의 순서, 공식을 늘리는 우선순위와 손가락 기술 점검을 정리합니다."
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

크로스, F2L, 2단계 OLL과 PLL을 익혔다면 CFOP로 큐브를 끝까지 풀 수 있습니다. 이 편은 네 단계를 한 번의 풀이로 이어 보고, 그 뒤 어떻게 연습할지 정리합니다. 지금부터 줄일 것은 외우지 못한 공식보다 <strong>멈추는 시간과 고쳐 잡는 횟수</strong>입니다. 손가락 동작의 기초는 [01편](/post/rubiks-cube/grip-and-turning/)에서 다뤘습니다.

## 이 편을 읽고 확인할 것

- 섞인 큐브를 CFOP의 네 단계로 이어서 푼다.
- 어느 단계에서 시간이 가장 많이 걸리는지 안다.
- 다음에 연습할 한 가지를 정한다.

## 예제: 같은 섞기를 CFOP로

[05편](/post/rubiks-cube/last-layer-permutation/)의 예제와 똑같이 섞습니다. 맞춘 큐브를 흰색이 위, 파랑이 앞이 되게 잡고 돌립니다.

`F L' D F' L2 D F B R' U' B R`

초급은 이 방향 그대로 시작했지만, CFOP는 십자가를 아래에 만들므로 풀기 전에 <strong>먼저 뒤집습니다</strong>. 파랑을 앞에 둔 채 반 바퀴 돌리면(`z2`) 노랑이 위, 빨강이 오른쪽입니다. 이 뒤로는 뒤집지 않습니다.

<div class="cube-cases">
<figure class="cube-card"><img src="cube/scramble-01.svg" alt="섞은 큐브. 흰색 센터가 위, 파랑 센터가 앞, 주황 센터가 오른쪽에 있다" loading="lazy"><figcaption><strong>섞은 상태(흰색이 위)</strong></figcaption></figure>
<figure class="cube-card"><img src="cube/scramble-02.svg" alt="같은 큐브를 뒤집은 모습. 노랑 센터가 위, 파랑 센터가 앞, 빨강 센터가 오른쪽에 있다" loading="lazy"><figcaption><strong>뒤집은 상태(노랑이 위)</strong></figcaption></figure>
</div>

카드의 그림은 그 단계를 시작하기 직전의 모습이고, 앞 단계를 끝낸 손 그대로 이어집니다. 앞의 `y`, `y'`, `y2`는 큐브를 통째로 돌려 잡는 것입니다.

### 크로스

{{< cube-cases set="excross" >}}

| 동작 | 하는 일 |
|---|---|
| `D` | 이미 맞아 있던 흰색-주황 에지를 잠시 앞으로 보낸다. 그러면 뒤에 들어올 빨강과 마주 보게 된다 |
| `B` | 흰색-빨강 에지가 뒤쪽 아래로 들어간다. 흰색-초록 에지는 위층에서 가운데 층으로 내려온다 |
| `D'` | 주황과 빨강 에지가 함께 자기 센터 아래로 간다 |
| `F'` | 흰색-파랑 에지가 들어간다 |
| `B` | 앞의 `B`에서 내려 둔 흰색-초록 에지가 들어간다 |

[07편](/post/rubiks-cube/cross/)에서 본 것처럼 에지끼리의 순서를 먼저 맞추고 `D'`로 함께 옮겼습니다. 처음부터 다섯 동작이 보이지 않아도 됩니다. 에지를 하나씩 넣어 크로스를 만든 뒤 여기로 돌아와 비교해 보세요.

### F2L

{{< cube-cases set="exf2l" >}}

- <strong>2:</strong> 위층 뒤쪽에 주황-초록 짝이 이미 붙어 있습니다. 둘의 윗면이 같은 주황이고 옆면은 초록입니다. `y'`로 주황을 앞, 초록을 왼쪽에 두면 왼쪽 슬롯이 목표이고, 코너가 이미 그 위에 있어 왼쪽 ④를 그대로 실행합니다.
- <strong>3:</strong> 이어서 파랑-주황 짝입니다. 윗면 색이 주황과 파랑으로 다르므로 떨어진 짝입니다. 슬롯은 앞 오른쪽이라 큐브를 돌리지 않습니다. `U'`로 코너를 슬롯 위에 옮기면 흰색이 앞을 보는 ②입니다.
- <strong>4:</strong> 초록-빨강 짝도 윗면 색이 초록과 빨강으로 다릅니다. `y2`로 슬롯을 앞 오른쪽에 두고 `U`로 코너를 맞추면 흰색이 오른쪽을 보는 ①입니다.
- <strong>5:</strong> 마지막 빨강-파랑 짝은 코너의 흰색이 위를 봅니다. 바로 넣을 수 없으므로 08편의 예 3처럼 `U2 R U R'`로 붙은 짝을 만든 뒤 `U R U' R'`로 넣습니다.

한 짝을 넣는 동안 다음 짝이 어디로 가는지 보는 것이 이 단계의 연습입니다. 예를 들어 3번을 넣고 나면 4번의 코너와 에지가 모두 위층에 나와 있습니다.

### OLL과 PLL

{{< cube-cases set="exlast" >}}

- <strong>6:</strong> 노란 에지가 왼쪽과 오른쪽에 있는 일자입니다. 이미 가로이므로 바로 실행합니다.
- <strong>7:</strong> 노란 코너가 앞쪽에 두 개 있고, 뒤쪽 옆면의 양 끝에 노랑이 보입니다. Headlights입니다. [09편](/post/rubiks-cube/two-look-oll/)의 그림처럼 노란 코너가 뒤로 가도록 `U2`를 돌리고 실행합니다.
- <strong>8:</strong> 코너 색이 양 끝에서 같은 옆면은 왼쪽(주황) 하나입니다. 그 면이 이미 왼쪽에 있으므로 T 공식입니다.
- <strong>9:</strong> 왼쪽 면이 주황 세 칸으로 완성되었습니다. `U`로 뒤에 보내면 앞 에지의 초록이 오른쪽 코너와 같으므로 Ua입니다. 끝난 뒤 `U'`로 위층을 맞춥니다.

초급 풀이는 93동작, 이 풀이는 68동작입니다(큐브를 돌려 잡는 동작 제외). 가장 크게 줄어든 곳은 코너와 에지를 따로 넣던 아래 두 층입니다. 두 풀이를 번갈아 해 보면 CFOP가 어디에서 동작을 아끼는지 손으로 느낄 수 있습니다.

## 단계별로 재기

전체 시간만 재면 무엇을 고칠지 알 수 없습니다. 풀이를 영상으로 찍고 크로스, F2L, OLL, PLL이 끝나는 시점을 적어 봅니다. 가장 오래 걸리는 단계와 손이 멈추는 지점이 다음 연습 대상입니다.

단계를 나눠 보면 같은 기록이라도 처방이 달라집니다. 크로스가 오래 걸리면 돌리기 전에 계획하는 연습이 필요하고, F2L에서 멈춘다면 손의 속도보다 다음 짝을 찾는 시선이 문제입니다. 마지막 층에서 늦다면 케이스를 알아보는 시간인지 공식을 돌리는 시간인지부터 구분합니다. 앞의 것은 케이스 그림을 보며 이름을 말해 보는 연습으로, 뒤의 것은 그 공식 하나만 반복하는 연습으로 줄입니다.

## 기록을 재는 방법

한 번의 기록은 운에 따라 크게 흔들립니다. 큐브 대회에서 쓰는 <strong>5회 평균(Ao5)</strong>은 다섯 번 가운데 가장 빠른 것과 가장 느린 것을 빼고 나머지 셋을 평균합니다. 연습에서도 같은 방식으로 적으면 실력 변화를 비교하기 쉽습니다. 섞기는 타이머 앱이 주는 무작위 섞기를 쓰고, 돌리기 전 살펴보는 시간은 15초 미만으로 지킵니다.

## 큐브도 점검한다

동작이 걸려 멈춘다면 손이 아니라 큐브가 원인일 수 있습니다. 속도용 큐브는 층이 조금 어긋난 상태에서도 다음 회전이 들어가고, 자석이 든 제품은 회전 끝을 맞춰 줍니다. 장력(나사 조임)과 윤활을 조정할 수 있는 제품이면 손에 맞게 바꿔 봅니다.

## 연습 순서

1. <strong>정확하게.</strong> 공식이 틀리지 않는 속도로 반복합니다.
2. <strong>끊김 없이.</strong> 일부러 천천히 돌리면서 다음 조각을 미리 찾습니다.
3. <strong>빠르게.</strong> 끊김이 줄어든 뒤 손의 속도를 올립니다.

## 고쳐 잡기 점검

- F2L에서는 지금 짝을 넣는 동안 눈으로 다음 짝을 찾습니다. 손이 멈춘다면 속도를 낮춰서라도 끊김 없이 이어 갑니다.
- 공식 도중 손목의 시작 위치를 잃지 않는지 확인합니다.
- `y`를 넣는 대신 왼쪽 슬롯 공식을 쓸 수 있는지 봅니다.
- 같은 공식을 영상으로 찍어, 멈칫하는 동작 하나를 골라 그 부분만 반복합니다.

## 공식을 늘리는 순서

| 순서 | 대상 | 이유 |
|---|---|---|
| 늘 함께 | [F2L 41개](/post/rubiks-cube/f2l-cases/) 중 막히는 케이스 | 매 풀이에 네 번 나온다. 전부 외우지 않고 막힌 것만 찾아본다 |
| 먼저 | [PLL 21개](/post/rubiks-cube/pll-cases/) | 새로 외울 것이 15개로 수가 적고, 두 번 하던 것이 한 번이 된다 |
| 나중 | [OLL 57개](/post/rubiks-cube/oll-cases/) | 수가 가장 많아 마지막에 둔다 |

[J Perm](https://jperm.net/3x3/cfop/ll)과 [CubeSkills](https://www.cubeskills.com/blog/how-to-get-faster)도 PLL을 OLL보다 먼저 외우라고 권합니다. 공식을 더 외우지 않고 지금의 16개로 속도를 올려도 괜찮습니다. 표는 필요할 때 찾는 자료입니다.

손가락 동작은 글보다 영상이 정확합니다. J Perm의 영상을 함께 보세요.

{{< youtube wLuVF9Dk3AQ >}}

다음은 [12편 F2L 41개](/post/rubiks-cube/f2l-cases/)입니다. 12–14편은 순서대로 읽는 글이 아니라 필요할 때 찾는 참고표입니다.

## 참고 자료

- [J Perm: Finger Tricks Tutorial](https://www.youtube.com/watch?v=wLuVF9Dk3AQ)
- [J Perm: F2L](https://jperm.net/3x3/cfop/f2l)
- [Ruwix: Finger Tricks](https://ruwix.com/the-rubiks-cube/fingertricks/)
- [WCA 규정](https://www.worldcubeassociation.org/regulations/)
- [WCA 규정 12조: 표기법](https://www.worldcubeassociation.org/regulations/#article-12-notation)
