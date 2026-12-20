# 작업 이력

## 번호 대응

시리즈 1 목차와 detail 문서, cross-links는 현재 번호(00–56)다. **survey-v2.md·architecture-matrix.md·code-verification.md·rust-architect-lessons.md·case-design-analysis.md·sources.md의 "S1 NN" 표기는 v1 번호**이므로 변환해서 읽는다: v1 번호가 17 이상이면 +1(예: v1 S1 37 = v2 S1 38). 시리즈 2 번호는 두 체계에서 같다. 전체 대응표는 [toc-v2-proposal.md](toc-v2-proposal.md).

시리즈 2는 2026-12-20에 07편을 둘로 나누고(00–40) Part B의 순서를 다시 짰다. 조사 근거 문서와 toc-v2-proposal.md의 시리즈 2 번호는 그 전의 것이며 다음처럼 읽는다(이전 → 현재). 00–06 그대로, 07 → 11·12, 08 → 13, 09 → 14, 10 → 15, 11 → 10, 12 → 07, 13 → 16, 14 → 09, 15 → 17, 16 → 18, 17 → 19, 18 → 20, 19 → 21, 20 → 22, 21·22 → 23, 23 이상은 +1. 현재 08편은 새로 넣은 편이다.

시리즈 1도 2026-12-20에 테스트 편(11)과 `std` 입출력 편(12)을 넣고 FFI 편을 21로 옮겼다. 조사 근거 문서와 toc-v2-proposal.md의 시리즈 1 번호는 그 전의 것이며 다음처럼 읽는다(이전 → 현재). 00–10 그대로, 11–18은 +2, 19–48은 +3, 49 → 21, 50–54는 +2.

## 목차에서 옮긴 이력 표시

- `series-1-rust-programming.md`: 2026-12-17 방향 수정 반영: 임베디드·데몬 중심에서 **모바일(Android)·TV 플랫폼 중심**으로 재구성했다. 베어메탈(`no_std`) 비중은 축소(4편)하고 Linux 커널·Android 플랫폼·미디어·모바일 SDK를 확대했다. 데몬 설계 관점 D1–D10은 폐기하지 않고 "플랫폼 서비스 설계" 맥락(40~48편)으로 재배치했다.
- `series-1-rust-programming.md` 본문(이전): | 편수 | 57편 (00–56), 9개 Part (2026-12-20: 테스트·`std` 입출력 편 추가, FFI 편을 Part 2로 이동. 이전 번호 대응은 README.md) |
- `series-1-rust-programming.md` 본문(이전): | 예제 원칙 | 개념 편은 **C로 먼저 쓴 코드 → Rust로 옮긴 코드** 쌍. 실행·CI 검증된 코드만 본문에 싣는다(ci-verification-plan.md) |
- `series-1-rust-programming.md` 본문(이전): 방향 수정에 따라 MCU 프레임워크 심화(Embassy·RTIC 상세 등)는 별도 편으로 두지 않고 24편에서 개관한다. 이 Part의 목적은 모바일·TV 플랫폼에서 마주치는 **펌웨어·부트·가상화 계층(예: Android pVM 펌웨어)과 커널 드라이버의 공통 기반**을 이해하는 것이다.
- `detail-s1-part-0-5.md` 머리말(이전): 표기: 근거 ID는 sources.md. 설명 중 수치·사실은 집필 시 출처 본문을 다시 확인한 뒤에만 싣는다. 상세 소개의 "예제"는 계획이며 실행·CI 검증 전에는 본문에 싣지 않는다.
- `detail-s1-part-6-9.md` 머리말(이전): 표기와 공통 구조는 [detail-s1-part-0-5.md](detail-s1-part-0-5.md)와 같다. 54편(공급망)·56편(캡스톤)은 **유지로 확정**되었다(Jerry 결정).
- `series-2-cpp-to-rust-migration.md`: 2026-12-17 방향 수정 반영: 예제·사례의 무게중심을 임베디드·데몬에서 **모바일(Android)·TV 플랫폼**(커널 드라이버, 플랫폼 서비스, 미디어 파이프라인, 모바일 SDK)으로 옮겼다. 전면 재작성 설계 중심이라는 시리즈 골격은 그대로다. 데몬 재설계 편(09)은 "플랫폼 서비스 재설계"로 일반화했다.
- `series-2-cpp-to-rust-migration.md` 본문(이전): | 주의 | 필자는 실전 전환 경험이 없다. 모든 주장은 출처가 있는 사례 또는 직접 실행한 실험으로 뒷받침하고 경험담처럼 쓰지 않는다. **TV 플랫폼에서의 Rust 전환을 직접 다룬 공개 자료는 찾지 못했다**(sources.md V 절). TV 관련 편은 TV 플랫폼 구성요소(커널·HAL·미디어·서비스)에 해당하는 공개 사례를 매핑하는 방식으로 쓴다 |
- `series-2-cpp-to-rust-migration.md` 본문(이전): | 전면 재작성 | 기존 구현을 동작 오라클로 삼아 Rust로 새로 설계해 교체 | **Part B (핵심)** | Rust Binder 드라이버 [K1][K2](C 버전 제거), Pingora [C1], Dropbox [C3], Arti [C2], Ubuntu 도구 [C4], 카카오워크 [C5], Android pVM 펌웨어 [A5] |
- `series-2-cpp-to-rust-migration.md` 본문(이전): | 변환 후 정리 | c2rust 등으로 변환 후 안전 Rust로 리팩터링 | Part C 33편 | rav1d [C10], fish [C7], Ladybird [C11] |
- `series-2-cpp-to-rust-migration.md` 본문(이전): | 점진적 전환 | FFI로 부품 단위 교체, 혼합 빌드 | **Part C (독립 선택지)** | AOSP 신규 코드 우선 [A2], CrabbyAVIF [A6], Google 펌웨어 [C12][C13], ClickHouse [C9], Mozilla 공유 코어 [M1] |
- `series-2-cpp-to-rust-migration.md` 본문(이전): **Part B의 원칙(2026-12-20):** 원본에서 가져오는 것은 **요구·외부 계약·불변식·동작**이고, 클래스 계층·모듈 배치·객체 그래프·스레드 구조는 가져오지 않는다. 각 편의 본문은 "무엇이 필요한가 → 어떤 구조가 맞는가 → 왜 그렇게 정했는가" 순서로 쓴다. C++ 개념과 Rust 대응(1:1 변환)은 각 편 끝의 **"참고" 상자에 짧게** 두고 본문의 뼈대로 삼지 않는다. 동작을 먼저 그대로 옮기고 나중에 고치는 방식은 실제로 쓰이는 다른 길이며, 33편(c2rust)과 34편(비교)에서 참고로 다룬다.
- `series-2-cpp-to-rust-migration.md` 본문(이전): **Part B의 순서(2026-12-20 재구성):** 전체에서 세부로 내려간다.
