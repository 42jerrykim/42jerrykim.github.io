---
title: "[AI] Knuth가 오류 제보 검토를 멈춘 이유: LLM 시대의 검증 병목"
description: "Knuth는 2026-11-25 이후 오류 제보를 알려진 오류 목록 공개 전까지 보지 않겠다고 밝혔다. LLM이 제보 생산 비용을 낮춘 뒤 검증이 병목이 된 구조를 curl 바운티 종료 사례와 비교해 정리한다."
date: 2026-12-02T09:00:00+09:00
lastmod: 2026-12-02
draft: false
categories:
  - AI
  - Open-Source
tags:
  - AI(인공지능)
  - LLM(Large Language Model)
  - Open-Source(오픈소스)
  - Code-Review(코드리뷰)
  - Security(보안)
  - Software-Engineering(소프트웨어공학)
  - Case-Study
  - Best-Practices
  - Productivity(생산성)
  - Documentation(문서화)
  - Education(교육)
  - Bottleneck(병목)
  - Collaboration(협업)
  - Process(프로세스)
  - Workflow(워크플로우)
  - Automation(자동화)
  - GitHub
  - Review(리뷰)
  - Engineering-Culture
  - Comparison(비교)
  - Deep-Dive
  - Guide(가이드)
  - Data-Integrity(데이터무결성)
  - Software-Architecture(소프트웨어아키텍처)
  - Testing(테스트)
  - Debugging(디버깅)
  - Career(커리어)
  - Error-Handling(에러처리)
  - Backend(백엔드)
image: "wordcloud.png"
---

Donald Knuth는 50년 넘게 독자의 오류 제보를 받아 다음 인쇄본에 반영해 왔다. 그런데 2026년 11월 25일 이후 접수된 제보는, 해당 책의 알려진 오류 목록을 갱신해 올리기 전까지 보지 않겠다고 공지했다. 이유는 간단하다. LLM 덕분에 독자가 오류를 훨씬 빨리 찾게 됐고, 제보가 그가 읽는 속도보다 빨리 쌓이기 때문이다.

이 글은 이 공지를 "AI가 쏟아내는 제보 문제"라는 큰 흐름 속에 놓고, 무엇이 병목이고 제보를 받는 쪽과 보내는 쪽이 각각 무엇을 할 수 있는지 정리한다.

---

## Knuth 공지가 실제로 말하는 것

Knuth의 [Moratorium 페이지](https://www-cs-faculty.stanford.edu/~knuth/moratorium.html)가 밝히는 내용은 짧다.

- 독자가 LLM으로 생산성이 크게 올라, 오류 제보가 읽는 속도보다 빨리 제출되고 있다.
- 그는 내용에 개인적으로 책임을 지겠다며 모든 제보를 직접 꼼꼼히 검증하겠다고 한다. 그 시간이 "이제 0보다도 적다"고 쓴다.
- 최근 몇 주 제보를 무작위로 표본 조사하니 대다수가 이미 다른 사람이 낸 제보의 반복이었다.
- 그래서 11월 25일 이후 제출분은, 해당 책의 알려진 오류 목록을 갱신해 게시하기 전까지 보지 않는다. 현재 제보를 받는 책은 같은 페이지의 목록으로 알린다.

공지는 제보가 틀렸다고 말하지 않는다. 문제로 든 것은 속도와 중복이다. 이 점은 아래 curl 사례와 구분해서 볼 필요가 있다.

## 병목은 어디로 옮겨 갔나

제보 한 건의 비용은 "찾기", "쓰기", "검증하기"로 나눌 수 있다. LLM은 앞의 둘을 거의 0에 가깝게 만들었지만, 검증은 여전히 책임지는 사람이 직접 해야 한다.

```mermaid
flowchart LR
    findNode["오류 찾기</br>(LLM으로 저렴)"] --> writeNode["제보 작성</br>(LLM으로 저렴)"]
    writeNode --> queueNode["저자 대기열"]
    queueNode --> verifyNode["검증</br>(저자 1명, 그대로)"]
    verifyNode --> fixNode["정오표 반영"]
```

대기열 앞단의 비용만 내려가면 대기열은 무한히 길어진다. 저자가 검증을 위임하지 않겠다는 원칙을 지키는 한, 처리량의 상한은 저자의 시간이다. 이는 코드 리뷰가 AI 시대의 새 병목이 된다는 흔한 논의와 같은 구조다. 생성이 싸질수록 확인이 비싼 자원이 된다.

## curl 바운티 종료와 비교

비슷한 압력은 보안 제보에서 먼저 나타났다. curl의 Daniel Stenberg는 [바운티 종료 글](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)에서 프로그램이 2026년 1월 31일에 끝난다고 밝혔다.

| 항목 | Knuth (2026-11) | curl (2026-01) |
|---|---|---|
| 대상 | 책의 오류 제보 | 보안 취약점 제보 |
| 주된 문제 | 처리 속도 초과, 대부분 중복 | AI slop 증가, 정확도 하락 |
| 조치 | 책별 오류 목록 공개 전까지 검토 보류 | 금전 보상 폐지, HackerOne 대신 GitHub 비공개 취약점 제보로 안내 |
| 제보 자체 | 일시 보류 | 계속 받음 |

Stenberg가 든 수치는 이렇다. 바운티 기간 동안 확인된 취약점이 87건이고 지급 보상이 10만 달러 이상이었다. 이전에는 제출물 중 확인된 취약점 비율이 15%를 넘었지만, 2025년부터 5% 아래로 떨어졌다고 한다. 즉 curl은 틀린 제보와 낮은 품질이, Knuth는 중복과 속도가 중심이다. 증상은 다르지만 "제보 생산 비용이 내려가 수신자의 검증 비용이 감당 불가가 됐다"는 뿌리는 같다.

## 공지의 설계가 흥미로운 이유

"제보 금지"가 아니라 "알려진 오류 목록을 먼저 공개한 책부터 재개"라는 조건이다. 필자의 해석으로는, 이는 중복 제거 책임을 제보자 쪽으로 옮기는 장치다. 목록이 공개되면 독자는 제출 전에 이미 보고된 것인지 대조할 수 있다. 공지가 이런 의도를 명시한 것은 아니므로 어디까지나 읽는 방식의 하나다.

## 제보를 받는 쪽의 체크리스트

외부 제보를 받는 프로젝트나 서비스를 운영한다면 다음을 점검해 볼 만하다.

- 알려진 이슈를 검색 가능한 형태로 공개하고 있는가(정오표, 이슈 트래커, known issues 문서).
- 중복 판정은 자동화하되, 최종 검증 책임은 사람에게 남겨 두었는가.
- 보상이나 명예 같은 유인이 제보량에 미치는 영향을 점검했는가. curl은 보상 폐지를 선택했다.
- 접수를 일시 중단하는 조건과 재개 조건을 공개해 두었는가.

## 제보를 보내는 쪽의 최소 조건

LLM으로 오류를 찾는 독자라면, 제출 전에 다음 정도는 지키는 것이 예의이자 효율이다.

- 기존 정오표와 이슈를 먼저 대조한다.
- 모델의 주장을 원문과 직접 대조해 재현·확인한다.
- 한 번에 많이 보내기보다, 확인된 것만 간결하게 낸다.

## 한계

이 글은 Knuth의 공지 한 장과 Stenberg의 글 한 편에 기대고 있다. 두 사례만으로 일반 법칙을 말할 수는 없고, "대다수가 중복"이라는 Knuth의 판단도 그의 표본 조사에 근거한 것이며 수치로 공개되지는 않았다. 또 이 글의 비교 표 아래 해석과 체크리스트는 공지가 제시한 내용이 아니라 필자의 정리다.

## 참고 및 출처

- Donald Knuth, [Moratorium](https://www-cs-faculty.stanford.edu/~knuth/moratorium.html)
- Daniel Stenberg, [The end of the curl bug-bounty (2026-01-26)](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)
