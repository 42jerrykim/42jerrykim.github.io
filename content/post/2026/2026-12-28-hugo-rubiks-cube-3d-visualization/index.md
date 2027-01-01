---
title: "[Programming] Hugo 블로그에 3D 루빅스 큐브 넣기: SVG와 cubing.js"
description: "Hugo 블로그에 루빅스 큐브 공식을 그림과 3D 재생기로 넣은 과정을 정리했습니다. 공식에서 SVG를 생성해 검증하는 방법, cubing.js를 esbuild로 직접 포함한 이유, 수 표시를 새로 만든 까닭과 한계를 다룹니다."
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28T00:00:00+09:00
draft: true
categories:
- Programming
- Web
tags:
- JavaScript
- Node.js
- Hugo
- HTML(HyperText Markup Language)
- CSS(Cascading Style Sheets)
- Web(웹)
- Frontend(프론트엔드)
- Mobile(모바일)
- Blog(블로그)
- Open-Source(오픈소스)
- CDN(Content Delivery Network)
- Automation(자동화)
- Documentation(문서화)
- Testing(테스트)
- Performance(성능)
- Debugging(디버깅)
- Algorithm(알고리즘)
- Animation(애니메이션)
- Visual-Effects(시각효과)
- Gaming(게임)
- Tutorial(튜토리얼)
- Guide(가이드)
- Education(교육)
- Beginner
- Reference(참고)
- Quick-Reference
image: "image.png"
---

루빅스 큐브 해법 글에서 가장 어려운 부분은 문장이 아니라 그림입니다. "앞 오른쪽 위의 조각을 아래로 넣는다"는 설명은 읽는 사람이 손에 든 큐브의 방향을 틀리는 순간 쓸모가 없어집니다. 초급부터 CFOP까지 이어지는 시리즈를 쓰기 전에, 그림을 어떻게 만들고 보여 줄지부터 정하고 견본을 만들었습니다. 이 글은 그 과정에서 내린 결정과 부딪힌 문제를 기록한 것입니다.

아래 두 카드가 결과물입니다. 정적 그림이 먼저 보이고, "3D로 보기"를 누를 때에만 재생기를 불러옵니다.

{{< cube-cases set="demo" >}}

## 먼저 정한 것

주 독자는 휴대폰을 옆에 두고 실제 큐브를 돌리며 따라 하는 사람으로 잡고, PC의 넓은 화면도 함께 지원하기로 했습니다. 이 기준에서 나머지 결정이 따라 나왔습니다.

| 항목 | 결정 | 이유 |
|------|------|------|
| 기본 표시 | 정적 SVG | 글을 여는 것만으로 3D 라이브러리를 받지 않는다 |
| F2L 그림 | 3D | 가운데 층은 윗면 그림에 나오지 않는다 |
| OLL·PLL 그림 | 윗면 2D | 마지막 층만 보면 되고, 화살표를 그리기 쉽다 |
| 색 배치 | 노랑 위, 파랑 앞, 빨강 오른쪽 | 모든 그림과 재생기에 같은 방향을 쓴다 |
| 3D 시점 | 좌우 32°, 내려다보는 각 28°, 거리는 한 변의 7배 | 원근이 과하지 않고 앞면이 옆면보다 넓게 보인다 |

[등각 투영(isometric projection)](https://en.wikipedia.org/wiki/Isometric_projection)은 세 축이 같은 비율로 줄어들어 도면에는 알맞습니다. 다만 앞면과 오른쪽 면이 같은 너비가 되므로, 어느 쪽이 앞인지 알려 줘야 하는 해법 그림에는 좌우 각도를 45°보다 줄이는 편이 나았습니다.

## 그림은 공식에서 생성한다

케이스 그림을 손으로 그리면 색 하나가 틀려도 알아차리기 어렵습니다. 그래서 입력은 공식뿐인 생성 스크립트를 만들었습니다. 핵심은 <strong>"공식의 역순을 맞춰진 큐브에 적용하면, 그 공식이 푸는 상태가 나온다"</strong>는 관계입니다.

```javascript
const invert = (alg) => parse(alg).reverse()
  .map((m) => m.face + (m.turns === 2 ? '2' : m.prime ? '' : "'"))
  .join(' ');
```

여기서 `parse`는 공식을 회전 면, 횟수, 방향으로 나누는 함수입니다. 스크립트는 스티커 54개를 위치 벡터와 법선 벡터로 표현하고, 회전할 때마다 해당 층의 벡터를 돌립니다. 같은 데이터로 3D 투영과 윗면 그림을 모두 그립니다.

생성과 동시에 검증도 합니다. F2L 공식이라면 앞 오른쪽 슬롯을 뺀 아래 두 층이 그대로여야 하고, PLL 공식이라면 윗면 색까지 이미 맞아 있어야 합니다. 조건에 어긋나면 스크립트가 멈추므로, 공식을 잘못 옮겨 적은 경우가 그림으로 나가기 전에 걸립니다. 그림의 대체 텍스트에는 색 이름을 적어, 색을 구분하기 어려운 독자도 조각 위치를 읽을 수 있게 했습니다.

```mermaid
flowchart TD
  casesJson["공식 목록 JSON"] --> generator["생성 스크립트"]
  generator --> check{"단계 조건 검사"}
  check -->|"통과"| assets["SVG와 데이터 파일"]
  check -->|"실패"| stop["생성 중단"]
  assets --> shortcode["Hugo 숏코드 카드"]
  shortcode -->|"버튼을 누를 때"| player["3D 재생기"]
```

카드는 Hugo의 [숏코드](https://gohugo.io/content-management/shortcodes/)가 [페이지 리소스](https://gohugo.io/content-management/page-resources/)에 있는 데이터 파일을 읽어 만듭니다. 글에는 한 줄만 쓰면 됩니다.

## 3D 재생기와 CDN에서 생긴 문제

3D 재생에는 [cubing.js](https://github.com/cubing/cubing.js)의 [TwistyPlayer](https://js.cubing.net/cubing/twisty/)를 썼습니다. 처음에는 공식 CDN에서 동적으로 불러왔는데, 잘 되던 재생기가 얼마 뒤 열리지 않았습니다. 내부 파일 하나가 브라우저 요청에 403을 돌려주고 있었습니다. 같은 주소에 `?x=1`을 붙이거나 `curl`로 요청하면 200이었기 때문에 CDN에 오류 응답이 캐시된 것으로 추정했지만, 원인을 확정하지는 못했습니다.

대안을 시험한 결과는 다음과 같았습니다.

| 방법 | 결과 |
|------|------|
| jsDelivr의 `+esm` 묶음, esm.sh | 파일은 받지만 같은 커스텀 요소를 두 번 등록해 큐브가 그려지지 않음 |
| jsDelivr의 원본 파일과 [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) | 정상 동작, 다만 첫 재생에 200개 안팎의 요청 |
| esbuild로 묶어 저장소에 포함 | 첫 재생에 파일 4개, 압축 전 약 700KB |

마지막 방법을 택했습니다. 여기서 중요한 것은 [esbuild의 코드 분할](https://esbuild.github.io/api/#splitting) 옵션입니다. 3D 부분은 처음 필요할 때 따로 불러오면서도 공유 코드는 한 번만 실행됩니다.

```bash
esbuild node_modules/cubing/dist/lib/cubing/twisty/index.js \
  --bundle --splitting --format=esm --minify --outdir=static/js/vendor/cubing
```

직접 포함하면 외부 CDN 장애를 피하는 대신 버전 갱신이 내 일이 됩니다. 그래서 내려받고 묶는 과정을 스크립트로 남겼습니다. cubing.js는 MPL-2.0 또는 GPL-3.0 이상이므로 출처와 라이선스 표시도 함께 배포합니다.

## 지금 어느 수인지 보여 주기

따라 하는 독자에게는 큐브 애니메이션만큼 "지금 몇 번째 수인가"가 중요합니다. cubing.js에는 이를 위한 `TwistyAlgViewer`가 있지만, 멈춰 있을 때 <strong>다음에 돌릴 수</strong>를 칠합니다. 한 수씩 넘기면 수가 돌기 시작할 때는 표시가 그대로이고, 다 돈 뒤에야 다음 칸으로 옮겨 가서 어색했습니다.

그래서 수 목록을 직접 만들고, 재생기가 알려 주는 진행 상태 중 "지금 돌고 있는 수가 있을 때"에만 표시를 옮겼습니다.

```javascript
player.experimentalModel.currentMoveInfo.addFreshListener((info) => {
  if (info.currentMoves.length) mark(info.patternIndex); // 지금 돌고 있는 수
});
```

`mark`는 해당 번호의 수에만 강조 클래스를 붙이는 함수입니다. 이름에 `experimental`이 들어간 API이므로 버전을 올릴 때는 이 부분을 다시 확인해야 합니다.

## Tw 버튼과 Twizzle

TwistyPlayer의 조작 막대에는 원래 `Tw`라는 버튼이 있습니다. 누르면 cubing.js 쪽에서 운영하는 웹 편집기 [Twizzle](https://alpha.twizzle.net/edit/)이 지금 보던 케이스를 담은 채로 열립니다. Twizzle에는 시작 상태를 만드는 **Setup**과 돌릴 수를 적는 **Moves** 칸이 있고, 퍼즐 종류와 재생 방식을 바꾸는 설정도 있습니다. [T perm을 Twizzle에서 열어 보면](https://alpha.twizzle.net/edit/?alg=R+U+R%27+U%27+R%27+F+R2+U%27+R%27+U%27+R+U+R%27+F%27&setup-alg=x2+F+R+U%27+R%27+U+R+U+R2+F%27+R+U+R+U%27+R%27) 위 카드와 같은 케이스를 직접 고쳐 가며 돌려 볼 수 있습니다.

이 블로그의 대화 상자에 Moves와 Setup을 함께 보여 주는 구성은 이 화면을 참고했습니다. 대신 `Tw` 버튼은 `viewerLink: 'none'` 옵션으로 숨겼습니다. 따라 하던 독자가 버튼 하나로 다른 사이트로 넘어가지 않게 하기 위해서입니다. 공식을 바꿔 가며 실험하고 싶다면 위 링크로 Twizzle을 쓰면 됩니다.

## 겪은 실수와 확인 방법

1. <strong>파일이 받아졌다고 고쳐진 것은 아니다.</strong> `+esm` 묶음은 모든 요청이 200이었지만 화면은 비어 있었습니다. 콘솔 오류와 실제 화면을 함께 봐야 했습니다.
2. <strong>대화 상자의 `close` 이벤트는 비동기다.</strong> 닫자마자 다시 열면 뒤늦게 온 [close 이벤트](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close_event)가 새 재생기를 지웠습니다. 처리기에서 `dialog.open`을 확인해 해결했습니다.
3. <strong>테마의 `figure` 스타일이 카드를 깨뜨린다.</strong> 본문 이미지를 화면 끝까지 넓히는 규칙 때문에 375px 화면에서 카드가 넘쳤고, 카드 선택자에서 너비와 여백을 다시 지정했습니다.

## 남은 것

PC 브라우저에서 화면 폭을 줄여 375px 배치까지는 확인했지만, 실제 휴대폰과 다크 모드는 아직 확인하지 않았습니다. 3D 재생기의 색조도 SVG 카드와 조금 다릅니다. 시리즈 본편은 초급 층별 해법에서 시작해 2단계 OLL·PLL을 거쳐 전체 공식표까지 다룰 계획입니다. 단계 구분은 [CFOP](https://en.wikipedia.org/wiki/CFOP_method)를 따릅니다.

## 참고 자료

- [cubing.js 저장소](https://github.com/cubing/cubing.js)
- [TwistyPlayer 문서](https://js.cubing.net/cubing/twisty/)
- [Twizzle 편집기](https://alpha.twizzle.net/edit/)
- [VisualCube](https://visualcube.api.cubing.net/): 공식으로 큐브 그림을 만드는 도구
- [esbuild 코드 분할](https://esbuild.github.io/api/#splitting)
- [Hugo 페이지 리소스](https://gohugo.io/content-management/page-resources/)
