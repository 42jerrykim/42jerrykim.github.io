---
title: "[JavaScript] ESLint는 왜 Rust로 다시 쓰지 않는가"
description: "ESLint 유지관리자 Nicholas Zakas가 밝힌 Rust 재작성 거절 논거를 정리한다. 자원봉사 인력, 기여자 구성, 도그푸딩, 플러그인 생태계, 성능 병목의 실제 위치와 RFC 153·156의 현재 상태를 짚는다."
date: 2026-12-07T09:00:00+09:00
lastmod: 2026-12-07
draft: false
categories:
  - Development
  - JavaScript
tags:
  - JavaScript
  - TypeScript
  - Rust
  - Node.js
  - Open-Source(오픈소스)
  - Performance(성능)
  - Optimization(최적화)
  - Garbage-Collection(가비지컬렉션)
  - Maintainability(유지보수성)
  - Refactoring(리팩토링)
  - Migration(마이그레이션)
  - Software-Architecture(소프트웨어아키텍처)
  - Software-Engineering(소프트웨어공학)
  - Architecture(아키텍처)
  - Code-Quality(코드품질)
  - Code-Review(코드리뷰)
  - Compiler(컴파일러)
  - Profiling(프로파일링)
  - Benchmark(벤치마크)
  - Case-Study
  - Deep-Dive
  - Best-Practices
  - Comparison(비교)
  - Productivity(생산성)
  - Memory(메모리)
  - AI(인공지능)
  - LLM(Large Language Model)
  - DevOps(데브옵스)
  - Testing(테스트)
  - Documentation(문서화)
image: "wordcloud.png"
---

"AI가 코드를 대신 써 주는 시대에, 왜 ESLint는 아직도 JavaScript로 돌아가는가?" 2026년 12월 3일 ESLint 유지관리자 Nicholas Zakas가 GitHub Discussion [Why not rewrite ESLint in Rust?](https://github.com/eslint/eslint/discussions/21626)에 이 질문에 대한 공개 답변을 올렸다. 핵심은 언어 성능 논쟁이 아니다. **누가 유지하고, 누가 기여하고, 무엇이 실제로 느린가**라는 조직과 측정의 문제다.

이 글은 원문과 연관된 두 RFC를 읽고, 거절 논거를 하나씩 따져 본 뒤 "재작성이 맞는 경우와 아닌 경우"를 판단하는 기준으로 정리한다. 수치와 사실은 원문에서 확인한 것만 적었고, 추정은 추정이라고 표시했다.

## 질문의 정체: "왜 더 빨라질 수 없나"

원문은 Rust 재작성 요구의 밑바닥에 있는 질문이 사실은 "ESLint를 왜 더 빠르게 만들지 않느냐"라고 본다. Oxlint, Biome 같은 Rust 기반 도구가 체감 속도로 비교 대상이 된 이상 자연스러운 압박이다. 그러나 Zakas는 JavaScript 자체가 본질적으로 느린 것은 아니라고 답한다. 이 전제가 이후 논거 전체의 축이다.

## 논거 1: 인력은 자원봉사이고 대역폭이 없다

ESLint 팀은 전원 자원봉사다. 원문에 따르면 전업 유지관리자는 한 번도 없었고, 가장 활발한 구성원이 주 10시간 안팎을 쓰며 대부분은 그보다 적다. 전면 재작성은 AI의 도움을 받더라도 기존 버전의 유지보수와 같은 시간을 두고 경쟁한다. 코드를 "생성"하는 비용이 내려가도 검증·리뷰·호환성 확인·이슈 대응은 사람의 시간이 든다. 병목이 생산에서 유지로 옮겨 간다는 점에서 최근 LLM 시대 오픈소스 논의와 같은 구조다.

## 논거 2: 기여자 풀과 도그푸딩 루프

기여자 상당수는 ESLint 사용자로서 자기가 겪은 문제를 JavaScript로 직접 고치다 합류한 사람들이다. 언어를 바꾸면 이들이 "사용자에서 기여자로" 넘어오는 문턱이 올라간다. 저자 본인도 몇 해 전 Rust를 배워 봤지만 힘든 여정이었고 JavaScript로 돌아와 기뻤다고 적었다.

또 하나는 <strong>도그푸딩(dogfooding)</strong>이다. ESLint는 자기 저장소를 거의 모든 규칙과 플러그인을 켠 상태로 린트한다. 코어가 Rust가 되면 팀이 JavaScript 쪽 불편을 일상에서 겪는 피드백 루프가 끊긴다.

## 논거 3: 생태계는 JavaScript로 되어 있다

사용자 정의 규칙, 파서, 플러그인, 프로세서가 모두 JavaScript(npm 패키지)다. Rust 코어가 이 생태계를 유지하려면 기존 npm 패키지를 실행해야 한다. 원문은 이를 기술적으로 가능하지만 어렵다고 평가하며, Rust 기반 린터들에서 JS 플러그인 지원이 늦게 등장한 이유라고 본다. 한편 [napi.rs](https://napi.rs) 같은 도구가 Node.js용 사전 컴파일 네이티브 애드온 제작을 지원하므로, "전부 다시 쓰기"와 "핫 경로만 네이티브로"는 별개의 선택지다.

## 논거 4: 병목은 JavaScript가 아니라 JavaScript를 쓰는 방식

원문이 지목하는 병목은 V8 디옵티마이제이션, 객체를 많이 만들어 생기는 가비지 컬렉션 부담, 큰 배열에서 `for...of`처럼 느린 경로다. 이를 겨냥한 변경이 [RFC 156](https://github.com/eslint/rfcs/pull/156)(`SourceCode#traverse()`의 할당 줄이기)이며, 저자가 직접 큰 코드베이스에서 측정한 결과 실행 시간이 <strong>9–10%</strong> 줄었다. 원문에서 확인되는 유일한 측정 수치이고 독립 검증은 아직 없다. RFC 페이지에서 최종 설계 본문은 확인하지 못했으므로, 구체적 API 형태는 RFC 진행 상황을 따로 봐야 한다.

반대 방향의 데이터도 있다. [RFC 153](https://github.com/eslint/rfcs/pull/153)(새 JavaScript/TypeScript 파싱 툴킷)에서 typescript-eslint 유지관리자 bradzacher는 파싱이 파일당 시간의 약 15% 수준이며, 규칙 구성에 따라 규칙 실행이 린트 시간의 95%를 넘는 코드베이스도 있다고 지적했다. 파서를 네이티브로 2.5배 빠르게 만들어도 전체 속도 향상은 그만큼 작다는 뜻이다. 이는 "Rust로 바꾸면 몇 배"라는 단순한 기대를 낮추는 근거다.

## Rust를 닫아 두지 않았다

Zakas는 Rust를 배제하지 않는다. 방향은 **좁고 검증 가능한 지점부터**다.

| 지점 | 접근 | 이유 |
|---|---|---|
| 파서 | RFC 153: TypeScript 구현 + 선택적 Rust 네이티브 코어 | 출력이 결정적이고 두 구현을 비교 검증하기 쉽다 |
| 네이티브 모듈 | napi-rs 기반 탐색 | 코어를 유지한 채 핫 경로만 교체 |
| JS 병목 | 할당·순회 경로 개선 | 생태계 호환을 깨지 않고 이득을 얻는다 |

RFC 153 본문에 따르면 네이티브 코어는 비교 가능한 구현과 바이트 단위로 같은 출력을 내는 것을 목표로 하고, 네이티브 패키지가 없는 플랫폼에서는 TypeScript 구현으로 동일 결과를 낸다. 21,000개 이상의 파일 코퍼스로 네 구현 사이의 불일치가 0이라고 기술돼 있다(RFC 본문 보고값). 같은 RFC에서 bradzacher는 플랫폼별 바이너리를 optional dependency로 나누는 napi-rs 패턴을 권했고 저자는 더 나은 접근이라고 답했다. 이 RFC는 아직 의견 수렴 단계이며, 외부 유지관리자들이 공개 절차와 사전 소통을 두고 이견을 낸 기록도 있다.

## 판단 기준: 재작성은 언제 맞는가

이 사례에서 일반화할 수 있는 점검 항목은 다음과 같다.

| 질문 | ESLint의 답 | 재작성에 불리한 신호 |
|---|---|---|
| 유지·리뷰 인력이 있는가 | 주 10시간 안팎의 자원봉사 | 생성은 싸도 검증 인력이 없다 |
| 기여 문턱이 유지되는가 | JS 사용자가 곧 기여자 | 언어 전환이 기여자 풀을 줄인다 |
| 확장 생태계가 어떤 언어인가 | 전부 JavaScript | 호환 계층이 별도 프로젝트급이다 |
| 병목이 언어 때문인가 | GC·디옵티마이제이션·느린 경로 | 프로파일 없이 언어를 탓한다 |
| 속도 이득이 전체에 닿는가 | 파싱은 일부, 규칙 실행이 큼 | 일부 단계의 배속을 전체로 오해한다 |

반대로 이 신호들이 없는 프로젝트(전업 팀, 확장 생태계가 작거나 새 언어로 이미 옮겨 가는 중, 병목이 언어 런타임에 있는 경우)라면 결론이 달라질 수 있다. 또한 Oxlint·Biome으로 옮겨 CI 시간을 크게 줄였다는 사용자 보고도 있으므로, "ESLint가 안 쓴다"가 "Rust 린터가 쓸모없다"를 뜻하지는 않는다. 사용자 입장에서는 플러그인 호환 범위와 규칙 커버리지를 기준으로 도구를 고르면 된다.

## 한계와 주의

- 원문은 개인 유지관리자의 입장문이며, 팀 공식 결정이 아니다. 팀 인원수나 로드맵 약속은 적혀 있지 않다.
- 성능 수치는 9–10% 하나뿐이고 저자 자체 측정이다.
- 저자는 13년 유지보수와 건강 문제, 안정적 전업 수입의 부재를 들어 새 대형 프로젝트를 시작하기 어렵다고도 밝혔다. 이는 기술 논거라기보다 개인 사정이므로 일반화하지 않는다.
- GeekNews 등 커뮤니티 댓글의 절약 시간·배속 수치는 개인 보고라 검증되지 않았다.

## 마무리

재작성의 비용은 코드를 쓰는 데 있지 않고, 사람·생태계·신뢰를 옮기는 데 있다. 그리고 "느리다"는 말을 언어 문제로 확정하기 전에 어느 단계가 시간을 쓰는지 프로파일로 먼저 확인해야 한다. ESLint의 선택은 전면 재작성 대신 JS 내부 병목 제거와 파서·네이티브 모듈 같은 좁은 지점의 Rust 도입이다.

## 참고 및 출처

- [Why not rewrite ESLint in Rust? (eslint/eslint Discussion #21626)](https://github.com/eslint/eslint/discussions/21626)
- [RFC 156: Reduce SourceCode#traverse() allocations](https://github.com/eslint/rfcs/pull/156)
- [RFC 153: New JavaScript/TypeScript parsing toolkit](https://github.com/eslint/rfcs/pull/153)
- [eslint/rfcs](https://github.com/eslint/rfcs)
- [NAPI-RS](https://napi.rs)
