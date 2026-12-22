# Rust 두 시리즈 목차안 (검토용) — 모바일·TV 플랫폼 중심

- 작성일: 2026-12-17 / 상태: **목차 초안, 본문 없음** / 요청: Jerry
- 이 폴더는 `content/`가 아니므로 사이트에는 게시되지 않는다. 검토가 끝나면 이 안을 기준으로 `content/collection/`에 컬렉션을 만든다.

## 문서 구성

| 파일 | 내용 |
|------|------|
| [series-1-rust-programming.md](series-1-rust-programming.md) | 시리즈 1. Rust 단독 시리즈, 모바일·TV 플랫폼 중심 (62편: 00–61) |
| [series-2-cpp-to-rust-migration.md](series-2-cpp-to-rust-migration.md) | 시리즈 2. C/C++→Rust 전환 지침서 (42편: 00–41) |
| [intro-presentation.md](intro-presentation.md) | **30분 Rust 소개 발표 구성**(시리즈 1의 00편 맨 앞에 둔다) |
| [detail-s1-part-0-5.md](detail-s1-part-0-5.md), [detail-s1-part-6-9.md](detail-s1-part-6-9.md) | **시리즈 1 편별 상세 목차**(다룰 내용·설명 순서·예제·검증·연결) |
| [case-design-analysis.md](case-design-analysis.md) | **사례별 설계 분석**(경계·모델·순서·검증·교훈). Binder·pvmfw·Android 상호운용·모바일 SDK·rav1d·uutils·curl·sudo-rs·ntpd-rs·zlib-rs·편집기·rscode. 직접 빌드한 것은 없음 |
| [code-verification.md](code-verification.md) | **소스 코드 확인 기록**(게시 크레이트와 업스트림 저장소, 문서와 코드가 다른 점). 프로젝트별 현재 상태는 §26.4 |
| [rust-architect-lessons.md](rust-architect-lessons.md) | **공개 Rust 프로젝트 설계 분석과 설계 원칙**(Bun·Mullvad·Typst·Tauri 등), 나무위키 목록 사실 확인, **새 편 제안(미반영)** |
| [detail-s2.md](detail-s2.md) | **시리즈 2 편별 상세 목차**(00–41편) |
| [examples/](examples/) | 시리즈 2의 11·12편 재설계 비교 예제(C++/Rust), 연속 예제 원본 [legacy-mediad](examples/legacy-mediad/README.md), Cargo 워크스페이스와 `rust-toolchain.toml`. 기본 CI는 `.github/workflows/rust-examples.yml` |
| [design-perspectives.md](design-perspectives.md) | 플랫폼 서비스 설계 관점(D1–D10)과 두 시리즈 편의 대응표 |
| [cross-links.md](cross-links.md) | 시리즈 간 교차 링크 지점 |
| [ci-verification-plan.md](ci-verification-plan.md) | 예제 검증·CI 계획과 외부 사례 재현 계획 |
| [sources.md](sources.md) | 조사 근거(출처 링크 목록, 직접 읽은 것/검색 결과만 확인한 것 구분) |
| [writing-notes-s1.md](writing-notes-s1.md), [writing-notes-s2.md](writing-notes-s2.md) | 편별 근거 ID·확인 기록·집필 주의(목차에서 분리) |
| [history.md](history.md) | 방향 수정·번호 변경 등 작업 이력 |

## 확정된 요구사항 (인터뷰 반영)

1. 두 시리즈 모두 한국어 평서체(개조체, "~한다"). 전문 용어는 첫 등장 시 영문(한글) 병기.
2. 독자: C/C++ 경력자, Rust 입문자, 전환을 결정하는 팀 리더·아키텍트. 편마다 어느 독자를 위한 편인지 표시한다(아래 독자 기호).
3. 시리즈 1은 **모바일·TV 플랫폼 중심**(Android 플랫폼, Linux 커널, 미디어 파이프라인, 모바일 SDK, 플랫폼 서비스 설계)이며 입문부터 심화까지 한 줄로 간다. 베어메탈 `no_std`는 4편으로 축소했다. 편수 제약 없음. 완독하면 전문가 수준이 목표.
4. 시리즈 2는 **전면 재작성(전부 다시 쓰기)을 위해 설계를 어떻게 할 것인가**가 중심이다. 점진적 전환(FFI·cxx·bindgen·cbindgen·빌드/CI 통합)은 독립된 선택지로 따로 다루고 마지막에 비교한다.
5. 필자는 실전 전환 경험이 없다. 외부 사례를 폭넓게 조사하고, 본문에는 **출처 링크 + 직접 다시 돌려본 것**만 싣는다.
6. 예제는 C/C++ 예제를 Rust로 옮기는 방식이며 CI로 검증한다. 본문에 코드를 싣기 전에 CI가 통과해야 한다.
7. 데몬 같은 상주 프로세스를 Rust로 설계할 때의 SW 아키텍트 관점은 두 시리즈에 녹아 있어야 한다 → **전용 편 + 각 편에 녹이기**(design-perspectives.md). 2026-12-17 방향 수정으로 대상을 "모바일/TV 단말의 플랫폼 서비스"로 재배치했다.
8. 방향 수정(2026-12-17): 임베디드·데몬에 지나치게 치우치지 말고 모바일·TV에 초점. Android·Linux Rust 이야기를 적극 참고. 사례 조사와 sources.md도 이에 맞춰 보강(A·K·M·G·V 절).

## 독자 기호

| 기호 | 독자 |
|------|------|
| 🅰 | Rust 입문자 |
| 🅱 | C/C++ 경력자 |
| 🅲 | 팀 리더·아키텍트(전환 결정·설계) |

## 컬렉션 구성안 (저장소 규칙 적용)

| 항목 | 시리즈 1 | 시리즈 2 |
|------|----------|----------|
| 컬렉션 폴더 | `content/collection/rust-programming/` | `content/collection/cpp-to-rust-migration/` |
| `_index.md` slug | `rust-programming` | `cpp-to-rust-migration` |
| 00 챕터 slug | `getting-started-rust-programming` | `getting-started-cpp-to-rust-migration` |
| 컬렉션 이름 근거 | 기존 `python`·`jax`·`git`처럼 언어명을 앞세운 이름. 임베디드는 제목·00 챕터·태그로 드러내고 slug는 Rust 단독 시리즈임을 나타낸다. 시리즈 2의 `cpp-to-rust-migration`과 함께 `rust-*`/`*-to-rust-*`로 짝을 이룬다 | 동일 |
| 제목 접두어 | `[Rust] NN. ...` | `[Rust-Migration] NN. ...` |
| 장 폴더 | `NN-slug/index.md` (기존 `llm-from-scratch` 패턴) | 동일 |
| 00 챕터 | `collection_order: 0`, 동기·챕터별 필요성·학습 결과 포함, 소개·커리큘럼은 00 챕터에 둠(목록 페이지가 `_index.md` 본문을 렌더하지 않음) | 동일 |

근거: `educational-content-writing` §2.2.1–2.2.2, `collection-writing-standards`. 본문 작성 시 `collection_order`는 기존 컬렉션과 겹치지 않게 별도로 정한다(현재 사용 값 확인 필요).

## 검토 질문과 결정 (2026-12-17 Jerry 확정분 표시)

| # | 질문 | 기본값 |
|---|------|--------|
| 1 | 시리즈 1의 언어 기초(01–24)를 이 시리즈 안에 둘지, 입문자 구간을 줄이고 외부 공식 자료(TRPL)로 대체할지 | **확정** 이 시리즈 안에 둔다(입문자 포함 요구 반영). 단, C/C++ 대응표를 매 편에 넣어 경력자는 빨리 읽게 한다 |
| 2 | 컬렉션 접두어 | `[Rust]`, `[Rust-Migration]` (폴더명 `rust-embedded`는 Jerry 요청으로 `rust-programming`으로 변경) |
| 3 | 예제 코드 저장 위치 | 저장소 `examples/rust-series/` (글 번들에는 발췌만, 전체는 CI 대상) |
| 4 | 베어메탈 실습 환경 | 축소된 Part 3은 QEMU(Cortex-M·aarch64)로만 진행, 실보드 없음 |
| 5 | 플랫폼 실습 환경 | 호스트 + QEMU(arm64, 커널 Rust 샘플) + JVM(JNI/UniFFI)을 CI 기본으로 한다. **AOSP 빌드·Android 에뮬레이터는 CI 범위 밖**으로 두고 호스트 모사로 다루며 본문에 "AOSP에서 실행한 것이 아님"을 표기한다(**확정**) |
| 6 | 시리즈 1 편수가 62편으로 많다. 단계 출시(Part 단위)할지 | **확정** 순차 게시. 쓰는 순서는 아래 "집필 순서"의 묶음을 따르고 묶음 안에서는 편 번호 순서로 쓴다 |

## 집필 순서

핵심인 시리즈 2 Part B가 시리즈 1 전체를 기다리지 않도록 선행 편만 먼저 쓴다. 편 번호와 목차 순서는 그대로다.

**1차 묶음(1차-가·나·다, 48편)이 MVP 완결 단위다.** 1차만 게시해도 "C/C++ 서비스를 Rust로 처음부터 다시 설계한다"는 시리즈 2의 핵심 흐름이 `legacy-mediad`로 끝까지 완결된다. **2·3차 묶음의 편 구성과 순서는 계획일 뿐이며**, 1차 집필에서 확인한 편 길이·난이도·독자 반응에 따라 나누거나 합치거나 순서를 바꿀 수 있다.

| 묶음 | 편 | 편수 | 끝나면 |
|------|----|------|--------|
| 1차-가 | 시리즈 1의 00–17 | 18 | 언어 기초를 갖춘다 |
| 1차-나 | 시리즈 1의 19–22, 45와 시리즈 2의 00–08 | 14 | 전환 여부를 판단하고 요구를 뽑을 수 있다 |
| 1차-다 | 시리즈 2의 09–24 | 16 | `legacy-mediad` 재작성이 완성된다 |
| 2차 | 시리즈 1의 18, 23–44, 46–55 | 33 | 플랫폼과 서비스 설계를 채운다 |
| 3차 | 시리즈 1의 56–61, 시리즈 2의 25–41 | 23 | 모바일 SDK, 점진적 전환, 조직 운영을 마친다 |

- **먼저 할 일:** 시리즈 2의 04편 전에 연속 예제의 원본 `legacy-mediad`(C++)와 CI를 만든다.
- **아직 없는 편의 링크:** 1차 글이 2·3차 편을 가리킬 때는 링크 없이 제목만 쓰고, 그 편을 게시할 때 링크로 바꾼다. 특히 시리즈 2의 16·21편이 쓰는 Miri·퍼징은 시리즈 1의 25편이 나오기 전이므로 본문에 최소 사용법을 적는다.
- **점검:** 1차-가를 마치면 편 길이와 난이도를 보고 나머지 편을 조정한다. 시리즈 1의 13편과 54편은 길어지면 나눈다. 1차 묶음을 모두 마치면 2·3차 묶음을 다시 짠다.

## 폴더 이름 점검

- `rust-programming`(시리즈 1), `cpp-to-rust-migration`(시리즈 2): 임베디드·데몬을 가리키는 단어가 없다. 모바일·TV 플랫폼 초점도 폴더명에는 넣지 않았다(범위가 바뀌어도 이름을 바꾸지 않기 위해). 대신 제목·00 챕터·태그로 드러낸다.
- 문서 파일명도 `series-1-embedded-rust.md`에서 `series-1-rust-programming.md`로 바꿨다.

## 조사에서 얻은 주요 설계 결론 (목차에 반영된 근거)

- 전면 재작성은 조건이 맞을 때만 권장된다: 작은 코드베이스, 포괄적 블랙박스 테스트, 안정된 API, 배포 통제([C15]). 시리즈 2 Part A가 이 판단을 다룬다.
- 성공한 대규모 사례들은 대개 "처음부터 다시 쓰기"가 아니라 **기존 구현을 동작 오라클로 삼은 재작성**이었다: Pingora([C1], 새 설계 + 운영 트래픽 이전), Dropbox([C3]), fish([C7], 구조를 유지한 채 구성요소 단위 포팅), rav1d([C10], c2rust 후 정리), Ladybird([C11], 바이트 동일 출력과 lockstep 검증). 시리즈 2 Part B는 이 공통 구조(명세 추출 → 설계 → 차분 검증 → 컷오버)를 따른다.
- 비용 추정은 자주 틀린다: rav1d는 7인월 예상이 20인월 이상이 되었고, fish는 "두 번째 90%"를 언급했다([C10], [C7]). 일정·중단 조건 편(시리즈 2 24편)에 반영한다.
- Rust로 옮겨도 설계는 그대로 옮겨지지 않는다: 포인터 그래프→인덱스, 공용체→태그 enum, 스레드 공유 모델 재설계가 필요했다([C10]). 시리즈 2 12·13·15편의 근거다.
- Android는 신규 코드부터 Rust를 쓰고 Cargo 대신 Soong으로 빌드하며 `build.rs`를 피한다([A1], [A2]). 시스템 서비스는 AIDL Rust 백엔드로 짠다. 시리즈 1 35–38편, 시리즈 2 28·30편의 근거다.
- 커널에서는 Rust Binder가 mainline에 병합되고 C Binder가 제거됐다([K1], [K2]). "C 컴포넌트를 같은 역할의 Rust로 교체"의 대표 공개 사례라 시리즈 1 33편, 시리즈 2 24·31편에 쓴다.
- 모바일 SDK에서는 Rust 공유 코어 + UniFFI 래퍼가 반복 등장하며(Mozilla, Ferrostar), 크기·외래 스레드·패키징이 함정이다([M1], [M3], [M4]). 시리즈 1 56–58편, 시리즈 2 32편의 근거다.
- 펌웨어·베어메탈은 pVM 펌웨어처럼 플랫폼 하부에서 쓰이되 크기·비주류 아키텍처 지원이 한계다([A5], [C12], [C13]). Part 3(4편)과 시리즈 2 17·33편으로 축소 반영했다.
- 의존성 폭증(ClickHouse: C++ 156 vs Rust 약 672)은 플랫폼 서비스·모바일 SDK에서 크기·공급망 문제로 직결된다([C9]). 시리즈 2 39편, 시리즈 1 59편의 근거다.

## 한계와 주의 (정직하게)

- 사례 조사는 **웹 검색과 본문 열람, 공개 저장소 코드 읽기**로 했다. 직접 실행한 코드는 `examples/`의 재설계 비교 예제와 언어 차이 재현 예제뿐이며 로컬에서 실행했다(CI는 아직 없다). 편별 예제 코드는 아직 없고, 본문에 들어갈 코드는 CI 계획대로 실행·검증한 것만 싣는다.
- **TV 제조사가 제품에 Rust를 출하했다고 밝힌 공개 1차 자료는 두 차례 조사에서도 찾지 못했다.** 찾은 것은 webOS OSE의 Rust GStreamer 플러그인 발표(2023, 초록만 확인), Tizen의 공식 Wasm 경로(Rust 언급 없음), 비공식 커뮤니티 프로젝트뿐이다(sources.md V′ 절). TV 편은 TV를 구성하는 계층(커널·HAL·미디어·서비스)에 해당하는 공개 사례를 매핑하는 방식으로 쓰며 "TV 사례"로 포장하지 않는다. 추가 조사 방향은 sources.md 하단에 적었다. 이 공백을 어떻게 다룰지 검토가 필요하다.
- AOSP 빌드·Android 에뮬레이터 실습은 CI로 검증하기 어렵다. 해당 편은 문서 발췌·호스트 모사로 쓰고 한계를 본문에 표기한다.
- 일부 호스트(docs.rust-embedded.org 등)는 이 작업 환경의 네트워크 정책으로 직접 열람/HTTP 상태 확인을 하지 못했다. sources.md의 ○ 표시는 검색 결과로 존재를 확인한 것이며, **본문 집필 전에 전부 열어 읽고 HTTP 상태를 확인해야 한다**.
- 일부 사례(Google 펌웨어·Volvo·카카오)는 비공개 코드라 재현할 수 없다. 이런 사례는 "출처 인용 + 같은 구조의 최소 예제를 직접 구성"으로만 다룬다(ci-verification-plan.md).
- 수치(%, 배수, 줄 수)는 출처 글의 주장이며 우리 측정값이 아니다. 본문에서는 반드시 출처를 밝히고 우리가 잰 값과 구분한다.

- [survey-v2.md](survey-v2.md): 2026-12-19 추가 조사(23개 저장소, B/C등급)
- [toc-v2-proposal.md](toc-v2-proposal.md): 목차 v2 제안(2026-12-19 채택. 이후 개정은 [history.md](history.md)에 있고, 이 문서의 번호는 당시 번호다)

## 번호 체계 주의

조사 근거 문서와 집필 메모의 편 번호는 2026-12-21에 현재 번호로 바꿨다. 예외는 toc-v2-proposal.md와 history.md, 그리고 각 문서에서 그때의 변경을 적은 줄이다. 이들을 읽을 때는 [history.md](history.md)의 대응표를 본다.
