# 시리즈 2 집필 메모와 근거

목차([series-2-cpp-to-rust-migration.md](series-2-cpp-to-rust-migration.md))와 상세 목차에서 옮긴 근거 ID, 확인 기록, 집필 주의다. 근거 ID는 [sources.md](sources.md)를 본다. 아래 문장은 옮기기 전 원문 그대로이며, 상세 문서의 현재 문장과 다르면 사실 확인에는 이 문서를, 구성에는 상세 문서를 따른다.

**편 번호:** 2026-12-21에 이 문서의 편 번호를 현재 번호로 바꿨다. 다만 "신규", "분할", "재구성", "이전 제목"처럼 그때의 변경을 적은 줄은 당시 번호 그대로 두었다. 대응표는 [history.md](history.md)에 있다.

## 전체에 걸친 메모

### 사례별 재현 계획 요약 (상세는 ci-verification-plan.md)

| 사례 | 공개 코드 | 재현 방식 | 쓰는 편 |
|------|-----------|-----------|---------|
| Rust Binder [K1][K2] | 있음(커널 트리) | 커널 Rust 샘플 모듈 빌드, Binder 전체는 범위 밖(분석 위주) | 22, 30 |
| AOSP Rust 패턴 [A1][A2] | 일부(문서) | 호스트에서 구조 모사, 실제 AOSP 빌드는 재현 범위 밖 | 10, 27, 29 |
| CrabbyAVIF [A6] | 있음 | C API 호환 노출 방식을 직접 빌드(`capi`) 시도, 결과 기록 | 18, 29 |
| rav1d [C10] | 있음 | c2rust 변환 단계를 작은 예제로 직접 수행 | 18, 33 |
| Pingora [C1] | 있음 | 예제 실행, 수치는 인용 구분 | 03, 15, 22 |
| fish [C7] | 있음 | 구조 유지 포팅 방식 분석, 빌드 확인 | 12, 26 |
| ClickHouse [C9] | 있음 | Corrosion 최소 예제를 직접 구성 | 27, 28 |
| Mozilla/Ferrostar/UniFFI [M1][M3] | 있음 | UniFFI 최소 예제 직접 실행 | 31 |
| Ladybird [C11] | 있음 | 검증 방식(lockstep)을 자체 하네스로 재현 | 19, 23 |
| Bun Zig→Rust [N19] | 있음(저장소·글) | 원본이 Zig. 규칙 문서→구현→적대적 리뷰→오라클 루프를 작은 C 모듈로 모사, Bun 자체는 재현하지 않음(수치는 인용) | 23 |
| kov/curl·urlx [N14] | 있음 | 인벤토리·교차 통과 조건 방식을 작은 라이브러리에 적용. 수치는 README 자기 보고 | 21, 23 |
| pVM 펌웨어·Google 펌웨어 [A5][C12][C13] | 일부 | 개념 재현(최소 `no_std` 예제) | 17, 32 |
| Volvo [C14], 카카오 [C5], Dropbox [C3] | 비공개/부분 | 인용만, 구조를 닮은 최소 예제 | 22, 32 |

### 설계 분석 반영

근거: [case-design-analysis.md](case-design-analysis.md). 직접 빌드·실행한 사례는 없다.
- **S2-02·05 (판단):** curl/hyper는 접착 계층 + 백엔드 교체 가능 설계가 95%까지 갔으나 수요·인력으로 중단(§5). 논문이 밝힌 uutils의 동기(메모리 안전이 원래 동기가 아니었음)도 판단 기준에 포함.
- **S2-06·08 (범위):** sudo-rs의 기능 축소와 포함 기준 문서화(§8.3). 재작성은 범위를 다시 정하는 기회.
- **S2-10·15 (경계):** Binder(binderfs는 C로), Xi의 프로세스 분리 실패, rscode의 크레이트·프로세스 경계(§1, §8).
- **S2-09 (서비스 재설계):** ntpd-rs(명세 기반 구현, 순수 코어, 감사 결과).
- **S2-18·34 (미디어·c2rust):** rav1d의 순서(c2rust → 중복 통합 → 안전 Rust 수작업), 변환 기법, 공수 7→20+인월, 성능 원인 분석. 이 글에는 차분 테스트 설명이 없고 기존 dav1d 테스트의 CI 실행이 검증이다.
- **S2-21·24 (검증·컷오버):** uutils의 검증 3층(통합 테스트 약 4,200, GNU 스위트 630+, 문법 기반 차분 퍼징), 배포(Ubuntu 25.10)에서 새로 나온 버그, Binder의 단일 패치 삭제와 되돌림 가능성. Ubuntu 감사 113건(73+40)은 2026-12-21 Ubuntu 원문으로 확인했다 [R5]. 단 "Ubuntu 25.10 기본 채택"은 목표 발표만 확인했으므로 인용 보류 [C4][R3].
- **S2-25~30 (점진·FFI):** Android의 FFI 중심 전략, zlib-rs의 호환 cdylib(§3, §8.3).
- **S2-32 (모바일 SDK):** Bitwarden·matrix-rust-sdk·Mux·libsignal(§4).

### 승인된 보강 (2026-12-17, 3차 조사 반영)

- **07편 분할(2026-12-20):** 기존 07편을 07(클래스 설계)·08(일반화·오류·콜백)로 나눠 41편(00–40)이 되었다. 이 절 아래 줄들의 번호는 분할·재구성 전 기준이며 대응표는 history.md에 있다.
- **Part B 재구성(2026-12-20):** 06–23의 순서를 바꾸고 08편을 새로 넣었으며 AI 두 편을 23편 하나로 합쳤다. 아래 "신규" 줄의 번호는 그 전 기준이다.
- **신규:** 19편(원본이 움직일 때), 22편(AI 에이전트 대규모 이식). 기존 19~37편은 20~39편으로 이동.
- **S2-02:** Google 전략과의 긴장 정면 처리, InfluxDB(재사용 가능한 Rust 생태계가 재작성 이유), uv(속도는 설계의 몫이 큼), Zig를 선택한 사례(채용·C 상호운용), quick-lint-js(부분 포팅 후 중단) 추가 [N14][N17][N26][N28].
- **S2-05:** sudo-rs의 범위 축소(포함 기준 문서화) [N6]. **S2-06·17:** kov/curl의 인벤토리·교차 통과 조건 [N14], Cranelift의 퍼징 우선·호환 shim 점진 이식 [N25], Bun의 언어 독립 오라클 [N19].
- **S2-11·20·25·27:** Wasmer(백엔드 교체)·Tree-sitter(C 코어 유지)·rhwp(WASM)·gaultier(공개 C API 고정, 함수 단위 재작성)·tmux-rs(함수 단위 `extern "C"` 대체, 빌드 방향 반전) [N15][N16][N27][N28].
- **S2-31·33:** Uzu(uniffi-rs로 Swift·Kotlin, pyo3, napi-rs)·Mux·Bitwarden·matrix-rust-sdk. c2rust는 tmux-rs에서 3배로 커져 버려진 사례 추가 [N16][N31].
- **S2-35·37:** 채용·교육 관점은 Zig 선택 사례와 "Goodbye Rust" 글을 주의해서 인용(개인 의견) [N17][N18].
- 근거 상세: [case-design-analysis.md](case-design-analysis.md) §9, [rust-architect-lessons.md](rust-architect-lessons.md).

## 편별

### 00 `getting-started-cpp-to-rust-migration`

- **근거 ID(목차):** [C1–C16][A1–A9][K1–K7]

### 01 `why-now-evidence`

- **근거 ID(목차):** [P1][P3][A3][A4][P5]
- **예제·사례:** 취약 패턴(use-after-free, 범위 초과)을 C로 재현 → ASan 출력 → Rust가 컴파일에서 거부. [P1][P3][A3][A4][P5]

### 02 `should-we-migrate`

- **근거 ID(목차):** [C6][C15][C10][P8][P1][R1][N14]
- **예제·사례:** 판단표·ADR 템플릿. 재작성 일정 초과 사례(rav1d 예상 7인월 → 20인월 이상) [C10], JetBrains의 전면 재작성 조건 정리 [C15], Microsoft 발언 정정 경위 [P8]. **중단·후퇴 사례**: curl이 hyper 기반 Rust HTTP 백엔드를 약 95% 지점에서 포기한 이유(사용자 수요 없음, C·Rust 모두 아는 개발자 부족, 유지 비용) [R1], Prisma의 Rust→TypeScript 후퇴(C/C++ 전환은 아니나 이유 참고) [R4], 2차 정리 글의 성공·후퇴 목록(1차 출처 재확인 전제) [R2].
- **긴장 정면 다루기(승인됨):** Google은 "신규·활발한 코드에 집중하고 기존 코드를 재작성하지 않는다"를 전략으로 밝히고 Android의 메모리 안전 취약점 비중이 20% 미만으로 내려갔다고 보고한다(P1). 이 시리즈의 방향은 전면 재작성 설계다. 두 입장이 어떤 조건에서 갈리는지(코드 연령·변경률·테스트 오라클·배포 통제·경쟁 대안)를 표로 정리하고, "재작성은 예외이며 조건이 맞을 때만"이라는 결론을 02편의 판단 질문에 넣는다. curl의 Stenberg는 어떤 언어로든 재작성을 믿지 않는다고 밝혔고 curl/hyper는 95%에서 중단됐으며 [R1][N14], 신규 코드 비교는 신구 코드 비교라 공정하지 않다는 반론도 있다(GeekNews #24366 댓글). 반대편으로 InfluxDB(재사용 가능한 Rust 생태계), Bun(메모리 버그 부류 제거), kov/curl은 재작성이 선택된 이유를 보여 준다.

### 03 `safety-and-performance-comparison`

- **근거 ID(목차):** [C10][C1][M4]
- **예제·사례:** 같은 알고리즘 C/C++ vs Rust 벤치. rav1d의 약 6% 격차 [C10], LY의 AES 벤치와 크기 [M4], Pingora의 수치(출처 주장) [C1].

### 04 `codebase-inventory`

- **근거 ID(목차):** [C15][C9]

### 05 `strategy-map`

- **근거 ID(목차):** [C15][K2][C1][C7][C10][A2][O2]
- **이전 표 문구:** 3가지 전략의 선택 지도: 조건·사전 요건·위험·사례 **+구조는 문제인데 테스트가 부족한 경우("검증할 수 있는 만큼만 다시 설계")와 일괄 교체 반론**
- **반론을 함께 싣는다:** Fowler는 일괄 교체가 대부분 실패하는 것을 봤다고 쓰고 점진적 현대화를 선호한다 [O2]. 이 시리즈의 "전부 다시 쓰기"와 긴장 관계이며, 이 경우에는 최종 목표만 전면 재작성이고 **옮기는 방법은 점진적**이라고 분명히 쓴다.
- **예제·사례:** 사례를 3축에 배치한 표(Binder, Pingora, fish, rav1d, AOSP, ClickHouse 등), 배치는 우리 해석. [C15][K2][C1][C7][C10][A2][O2] **조사한 공개 사례 중 "구조 문제 + 테스트 부족"에 딱 맞는 것은 확인하지 못했다.** 위 철학은 O1–O3 기법을 조합한 우리 제안이라고 밝힌다.

### 06 `behavior-spec-oracle`

- **근거 ID(목차):** [C11][C1][C3][K1][O1][O3]
- **이전 표 문구:** 기존 구현을 오라클로: 특성화 테스트·골든 마스터·프로토콜 캡처로 "무엇을 같게 만들 것인가" 확정(드라이버라면 ioctl·sysfs 계약, 서비스라면 IPC 계약) **+테스트가 없을 때: 원본을 살아 있는 오라클로(녹화·재생, 차분, 그림자 실행)**
- **테스트가 없을 때:** 돌아가는 원본이 테스트를 대신한다. (1) 경계와 외부 계약(IPC·파일·프로토콜·장치 접근) 목록 → (2) 원본에 녹화 지점 → (3) 특성화 테스트와 골든 데이터: 바라는 동작이 아니라 **실제 동작**을 기록하고, 버그로 판정하기 전에는 지우지 않는다 [O1] → (4) 무작위 입력 차분 → (5) 그림자 실행: 원본 결과를 쓰고 새 구현은 비교만 한다 [O3].
- **그림자 실행의 제약:** 데이터를 쓰거나 장치를 제어하는 경로는 그대로 감싸면 안전하지 않다 [O3]. 먼저 양쪽에 원본을 넣어 시각·순서 같은 잡음을 잰 뒤 후보를 넣는다 [O3].
- **예제·사례:** C 파서의 입출력을 캡처해 골든 파일을 만들고 Rust 구현이 통과하는 CI. Ladybird의 바이트 동일 출력 요구 [C11], Dropbox의 테스트 중심 재작성 [C3]. 테스트가 없는 경우: 테스트 없는 작은 C 파서를 녹화해 특성화 테스트를 만들고 두 구현을 같은 입력으로 비교.

### 07 `wire-compat-and-data-formats`

- **근거 ID(목차):** [C1][C3][C2][A7]
- **예제·사례:** C 구조체 직렬화 포맷을 읽는 Rust 구현의 호환 테스트. Pingora가 비규격 HTTP까지 처리하려 자체 구현한 이유 [C1].

### 08 `requirements-and-architecture-drivers`

- **근거 ID(목차):** 집필 때 확인
- **주의:** 방법론(품질 속성 시나리오, ADR)의 출처는 집필 때 원문을 확인해 붙인다. 지금 목차에는 확인한 출처가 없다.

### 09 `platform-service-redesign`

- **근거 ID(목차):** [C1][A1][A2][C17][T9] (C17 인용 보류)
- **예제·사례:** 센서/미디어 상태 수집 + 소켓 서버의 뼈대(프로세스·IPC만 동작). 세부(타입·소유권·오류·동시성)는 11–15편에서 채운다. 참고 [C1][A1][A2][C17][T9].

### 10 `crate-boundaries-and-dependency-policy`

- **근거 ID(목차):** [C9][A2][C11]
- **이전 표 문구:** 크레이트 경계, 공개 API 최소화, 의존성 정책(수·검토·고정, AOSP의 `build.rs` 지양·크레이트 반입 정책 비교) **+공개 범위 지표 소절**
- **예제·사례:** 코어/어댑터 크레이트 분리, `cargo deny` 정책 파일. ClickHouse의 의존성 수 증가 [C9], AOSP [A2].
- **추가 사례(2026-12-17, 근거 rust-architect-lessons.md §8.9):** 공개 범위 지표(정규식 근사)에서 kov/curl은 `pub(crate)` 줄이 `pub`의 약 1.8배(6,849 : 3,734), Servo는 약 2.1배(10,001 : 4,822)인 반면 Helix(121 : 2,864)·Mullvad(143 : 3,036)는 거의 전부 `pub`이다. 크레이트 안을 깊게 숨기는 설계(`ENGINE.md`가 내부를 문서화)와 앱 성격 프로젝트의 차이로 해석하되 **"우리의 해석"**이라고 밝히고, `#[non_exhaustive]`는 읽은 프로젝트에서 0–5곳으로 거의 쓰이지 않는다는 관찰도 싣는다. 생성 코드(Pumpkin `pumpkin-data`)가 지배하는 항목은 비교에서 제외한다.
- **추가 사례(2026-12-17, 근거 architecture-matrix.md §2·4·5·9):** 계약 크레이트와 구현 크레이트 분리: kov/curl(코어가 trait 정의, 백엔드 크레이트 18종이 구현, 조립 크레이트 `curl-backends`가 기능으로 선택), matrix(`base`·`crypto`는 sans-I/O, 저장소는 trait), Servo(`shared` 17개). 반례: Servo `layout → script` 의존과 `curl-ngtcp2 → curl-gnutls/wolfssl` 수평 의존. 중심 크레이트(286K줄, 296K줄, 128K줄)가 커지는 비용은 측정하지 않았다고 밝힌다.

### 11 `responsibility-and-type-redesign`

- **근거 ID(목차):** [C10]
- **비교 예제(구현 완료):** `examples/responsibility-and-type-redesign/`: 상속·`friend`·플래그 3개로 짠 미디어 세션 관리(C++)와, 상태 `enum`·디코더 임대(`DecoderLease`, `Drop` 반납)·세션을 소비하는 `close`로 다시 설계한 Rust. `examples/compare.ps1`의 무작위 200건에서 의도한 차이 D1 외 불일치 0(`DIVERGENCE.md`).
- **참고 상자(짧게):** `class`→`struct`/`enum`+`impl`, `friend`→모듈 가시성(`pub(crate)`·`pub(super)`, 결합 신호), 상속→합성·트레이트·`enum`, 이동 생성자 없음. **조용히 달라지는 것 한 가지:** 필드 파괴 순서가 C++은 선언의 역순, Rust는 선언 순서. 재현: `examples/class-design-differences/`(MSVC 14.29, rustc 1.100.1).

### 12 `data-flow-and-extension-redesign`

- **근거 ID(목차):** [C10][C7]
- **비교 예제(구현 완료):** `examples/data-flow-and-extension-redesign/`: 전역 상태를 콜백이 재진입해 바꾸는 TV 음량 제어(C++)와, 단일 상태 소유자의 순수 함수 `apply(Command) -> Output`으로 다시 설계한 Rust(단위 시험 2개). 무작위 200건에서 정착 상태 불일치 0, 야간 제한 초과 출력은 원본 554회·재설계 0회(D2). "구조를 새로 짜다가 원본의 버그를 발견하고 결정하는" 사례로 쓴다.
- **예제·사례:** 콜백·전역 상태로 얽힌 작은 C++ 프로그램을 메시지 흐름과 단일 소유자 구조로 다시 설계. 참고 사례: rav1d의 공용체→태그 enum [C10], fish가 C++ 구조를 유지한 채 포팅한 선택 [C7](재설계가 아닌 반대 선택).

### 13 `ownership-graph-design`

- **근거 ID(목차):** [C10]
- **이전 표 문구:** 포인터 그래프·순환 참조·부모 포인터를 소유권 트리·인덱스·아레나로 재설계 **+상태=enum·선형 값·세대 ID 사례(kov/curl)**
- **예제·사례:** C 트리+parent 포인터 → 인덱스 아레나. rav1d가 포인터를 정수 인덱스로, 부모 포인터를 컨텍스트 전달로 바꾼 사례 [C10].
- **추가 사례 "상태 = enum + 선형 값 + 세대 ID"(2026-12-17, 근거 rust-architect-lessons.md §7.2(a)):** kov/curl `ENGINE.md`의 설계를 읽는다. 전송 상태는 닫힌 enum(`TransferState`, `multi/state.rs:264`)이고 연결 임대권 `ConnLease`(`conn/pool.rs:37`)는 `#[must_use]`·`Clone` 없음의 선형 값이라 "어느 변형이 임대를 쥐는가"가 곧 소유권이다. `TransferId`·`ConnId`는 세대 번호를 가져 오래된 참조가 조회에서 실패한다. 재사용 비교가 `..` 없이 구조체를 분해해 필드 추가 시 컴파일이 깨지게 한다는 설계 의도는 문서 기준이며 해당 코드 줄은 읽지 않았다. 대조: Mullvad `self: Box<Self>` 소비형 상태 전이, Binder `ListArc`. C의 "플래그와 포인터 조합" 상태를 타입으로 옮기는 예제를 호스트에서 만든다.

### 14 `error-model-design`

- **근거 ID(목차):** [C9][C7][C12][A1]
- **예제·사례:** `errno`/예외 혼용 코드 → 통일된 `Result` 계층, panic을 막는 경계 테스트. [C9][C7][C12][A1]

### 15 `concurrency-model-design`

- **근거 ID(목차):** [C10][C1][K1]
- **이전 표 문구:** 동시성 재설계: 공유 상태 최소화, 스레드·async 선택, 락 구조, `Send/Sync`에 맞춘 데이터 분할 **+주석 규칙을 타입으로 옮기기 소절**
- **예제·사례:** C 전역 상태+락 → 채널/소유권 이전, 부하 테스트와 `loom`. rav1d가 스레드 안전 모델이 너무 엄격해 `Mutex`/`DisjointMut`/원자를 추가한 사례 [C10], Pingora의 스레드 모델 [C1].
- **추가 사례(2026-12-17, 근거 rust-architect-lessons.md §8.5·8.7):** 이전 대상이 "UI 스레드에서만", "이 순서로만 락" 같은 규칙을 갖고 있다면 Rust에서 타입으로 옮길 수 있다: GPUI의 `!Send` 포그라운드 실행기(`boxed_local`), Redox의 락 레벨 타입(`L1…L5`), Servo의 비공개 enum 채널(`GenericSender`). 이식 전 C++의 "주석으로만 존재하는 스레드 규칙" 목록을 만들고 각 규칙을 타입으로 옮길 수 있는지 판정한다.

### 16 `unsafe-budget`

- **근거 ID(목차):** [C10][C9][K1]
- **예제·사례:** `unsafe` 블록 수·위치를 CI에서 집계, Miri. 참고 [C10][C9][K1]. **대표 사례: kov/curl** — 워크스페이스 린트 `unsafe_code = "deny"`(`Cargo.toml:14`), 허용 모듈만 `#![allow(unsafe_code)]`로 이름을 걸어 opt-in(`DESIGN.md:48-49`), `curl-core`는 `#![forbid(unsafe_code)]`(`lib.rs:6`), 크레이트별 unsafe 사유 표(`DESIGN.md:9`). 실제 분포는 `curl-sys-abi` 1,767블록·`curl-openssl` 564 등 C ABI·백엔드에 몰림(우리 집계, 근사). 보조 사례: Bun·Servo의 크레이트 `deny` + 항목 `#[expect(unsafe_code)]`. 대조 사례: Mullvad는 강제 장치 없이 경계 크레이트에 몰려 있음. 근거 code-verification.md §7.3–7.4, §8. 예제는 이 3단 구조(workspace deny → 모듈 allow → core forbid)를 작은 크레이트로 재현하고 CI에서 `cargo clippy`로 위반을 검출한다.

### 17 `low-end-devices-and-no-std-split`

- **근거 ID(목차):** [C12][C13][A5][P12]
- **예제·사례:** 같은 코어 크레이트를 호스트(`std`)와 베어메탈(`no_std`)에서 빌드·테스트. [C12][C13][A5][P12]

### 18 `media-component-rewrite`

- **근거 ID(목차):** [C10][A6][G1][G3]
- **이전 표 문구:** 코덱·파서·디먹서 재작성 설계: 입력 검증, 어셈블리 유지 vs 재작성, 스레딩 모델 재설계, 성능 동등성 **+rav1d 사례**
- **예제·사례:** 작은 파서를 C→Rust로 재작성하고 퍼징·차분 테스트·성능 비교. rav1d는 dav1d의 어셈블리를 유지했다 [C10], CrabbyAVIF는 libavif 호환 C API [A6].
- **추가 사례(2026-12-17, 근거 code-verification.md §17.4):** rav1d는 dav1d의 Rust 포트로 어셈블리 91개를 유지하고 `asm`을 기본 기능으로 둔다. "재작성 범위"에 어셈블리·SIMD를 포함할지 정하는 사례로 쓰되, 성능 비교와 이력은 확인하지 못했다고 밝힌다.

### 20 `ai-assisted-redesign-implementation`

- **근거 ID(목차):** [C11][P9][N19][N14][C10]
- **재설계와의 관계:** 공개 대규모 사례는 구조를 대체로 유지한 이식이 있어 참고 사례로만 쓰고, 각 사례가 구조를 유지했는지는 집필 때 원문으로 확인한다. 그 결과를 재설계라고 쓰지 않는다.
- **참고 사례:** Ladybird LibJS 약 25,000줄·2주·"번역한 티가 나는" 코드, 바이트 동일·lockstep [C11]. DARPA TRACTOR [P9]. Bun의 Zig→Rust 이식(1,448개 파일, `PORTING.md`·`LIFETIMES.tsv`, 구현 1+적대적 리뷰 2+수정, TypeScript 테스트 오라클, 이식 후 회귀 19건) [N19]. 수치(약 $165,000, 6,502 커밋)는 Anthropic 직원 저자의 주장이며 Zig 창시자의 비판(리뷰되지 않은 100만 줄)이 있다 [N19]. kov/curl(인벤토리·DIVERGENCE·양쪽 빌드 통과 조건, 자기 보고) [N14]. Bun 원본은 Zig라 C/C++ 사례가 아니다.
- **Bun 수치 주의(2026-12-17 소스 확인):** 현재 HEAD는 `.rs` 5,539개·크레이트 153개이고 `PORTING.md`·`LIFETIMES.tsv`는 트리에 없어 직접 열람하지 못했다. `unsafe` 비율은 "저자 주장 약 4%"와 "우리 집계 `unsafe` 토큰 7,430개·줄 0.28%"를 정의와 함께 병기한다(code-verification.md §7.3).

### 21 `differential-testing-and-lockstep`

- **근거 ID(목차):** [C11][C10]
- **예제·사례:** C와 Rust를 같은 하네스에서 호출해 출력을 비교(`cc` 크레이트로 C 링크)하고 퍼징. Ladybird의 lockstep 모드 [C11].

### 22 `performance-parity`

- **근거 ID(목차):** [C10][C1][K2]
- **예제·사례:** 기준선 벤치 + CI 회귀 검사. rav1d 최적화 글 [C10], Pingora [C1].

### 23 `upstream-freeze-and-catch-up`

- **근거 ID(목차):** [R1][N14][C10][K9]
- **이전 제목:** 21. 원본이 움직일 때: 동결 시점과 따라잡기 (`upstream-freeze-and-catch-up`) — [신규, 승인됨]
- **예제·사례:** curl 재작성 사례에서 약 3주 동안 원본에 300개 이상 커밋·200개 이상 버그 수정이 들어가 재작성본이 못 따라갔다 [N14][R1]. 하루 평균 약 11커밋이라는 변화율. kov/curl의 `inventory/`·`DIVERGENCE.md`가 변경 추적 장치 [N14]. rav1d 일정 초과 [C10], Binder 5년+ [K9]. 직접 실험: 작은 오픈소스 C 라이브러리의 최근 N개월 커밋을 세어 "동결 가능한가"를 판정하는 스크립트(저장소 변화율 측정).
- **검증:** 변화율 측정 스크립트를 CI로 재현, 사례 수치는 원문 재확인(kov/curl 수치는 README 자기 보고).
- **연결:** 06·21편(인벤토리·오라클), 24편(컷오버), 20편. 근거: [case-design-analysis.md](case-design-analysis.md) §9.

### 24 `cutover-and-project-management`

- **근거 ID(목차):** [C10][C1][C5][C3][C7][K2][C15]
- **예제·사례:** 사례의 추정 대비 실제 표(rav1d), 컷오버 체크리스트. Binder(2026-12-17 소스 확인: C `binder.c`는 트리에서 제거되었으나 binderfs·이벤트 glue C 884줄은 남아 있고 `ANDROID_BINDER_IPC_RUST`는 `default n`이라 "C 제거"를 "전부 Rust"로 쓰지 않는다. §7.2): 5년+ 소요, 처리량이 아니라 **꼬리 지연** 회귀가 컷오버의 걸림돌이었고 tracepoint 같은 비공식 인터페이스까지 호환해야 했으며 벤더가 C를 유지하는 기간이 생겼다 [K9][K1][K2]. Ubuntu rust-coreutils는 기본 채택 후에도 감사에서 다수 이슈가 나오고 일부 도구는 GNU 유지(2차 출처, 1차 재확인 필요) [R3][C4]. Pingora의 트래픽 이전 [C1], 카카오워크 [C5], fish의 "두 번째 90%" [C7].

### 25 `ffi-boundary-design`

- **근거 ID(목차):** [C15][C12][T1]
- **예제·사례:** C 라이브러리를 Rust로 교체, 경계 테스트, ASan/Miri. [C15][C12][T1]

### 26 `bindgen-cbindgen`

- **근거 ID(목차):** [C12][A1]
- **예제·사례:** 헤더 변경 시 바인딩 재생성 검증 CI. Google 펌웨어 가이드의 bindgen 사용 [C12], Android 문서 [A1].

### 27 `cxx-autocxx-crubit-zngur`

- **근거 ID(목차):** [T1][T2][T3][T4][C16][C7][A1]
- **예제·사례:** 같은 C++ 클래스를 도구별로 노출하는 최소 예제(실행 가능한 도구만). [T1][T2][T3][T4][C16][C7][A1]

### 28 `build-integration`

- **근거 ID(목차):** [A2][T5][C9][C13][T8]
- **예제·사례:** CMake+Corrosion 예제, Cargo 대신 `rustc` 직접 호출 모사. ClickHouse의 Corrosion 사용과 재현 가능 빌드 문제 [C9], Google Pixel 모뎀의 GN+`rustc` 직접 호출과 `compiler_builtins` 충돌 [C13], AOSP [A2].

### 29 `mixed-ci-sanitizers`

- **근거 ID(목차):** [C9][C15][A2]
- **예제·사례:** C+Rust 혼합 바이너리 sanitizer CI. ClickHouse의 sanitizer 경험 [C9].

### 30 `android-platform-incremental`

- **근거 ID(목차):** [A1][A2][A6][A4]
- **예제·사례:** C 라이브러리를 Rust로 교체하되 C API를 유지하는 패턴 재현(호스트). CrabbyAVIF [A6], AOSP 도입 방식 [A2], Android 데이터 [A4].

### 31 `kernel-component-replacement`

- **근거 ID(목차):** [K1][K2][K4]
- **예제·사례:** 샘플 문자 장치를 C→Rust 모듈로 교체하고 같은 사용자 공간 테스트 통과. Binder·Tyr 사례 [K1][K2][K4]. Binder는 모듈 하나가 Rust(`rust_binder_main.rs`)와 C(binderfs·이벤트 glue)를 함께 묶는 Makefile 구성과 `Kconfig`의 `default n`·`depends on RUST`를 "공존·교체" 예로 쓴다(code-verification.md §7.2).

### 32 `mobile-sdk-shared-core`

- **근거 ID(목차):** [M1][M2][M3][M4]
- **이전 표 문구:** 모바일 앱·SDK의 공유 Rust 코어 점진 도입: 기존 Swift/Kotlin·C++ 코드에서 한 기능씩 Rust 코어로 이전 **+공유 코어 4종 비교**
- **예제·사례:** 한 기능을 Rust 코어로 옮기고 UniFFI 바인딩으로 호출. Mozilla의 Firefox Sync 코어 공유 [M1], Ferrostar [M3], LY [M4], Fullstory의 모바일 SDK 코어 [M7], Bitwarden SDK [M8].
- **추가 사례(2026-12-17, 근거 code-verification.md §17.1–17.3):** 이전 대상 SDK가 이미 코어 분리된 사례로 matrix-rust-sdk·sdk-internal·application-services·ferrostar를 비교한다. 코어가 네트워크·런타임을 소유할지(세 갈래), UniFFI 버전을 어떻게 고정할지, `unsafe`를 FFI 크레이트에 가둘지 정한다. 이전 이력은 clone 범위 밖이라 "이전 방법"이 아닌 "이전 결과의 구조"로만 쓴다.

### 33 `firmware-incremental`

- **근거 ID(목차):** [C12][C13][A5][C14]
- **예제·사례:** C 펌웨어 파서 1개를 Rust로 교체해 QEMU에서 동작·크기 측정. Google 가이드 [C12], 모뎀 DNS 파서 교체 [C13], pVM 펌웨어 [A5].

### 34 `c2rust-and-cleanup`

- **근거 ID(목차):** [T6][C10][L2]
- **예제·사례:** 작은 C 라이브러리 변환 → 단계별 리팩터링. rav1d [C10], 참고 [T6][L2].
- **추가 사례(2026-12-18, 근거 architecture-matrix.md §10.1):** rav1d 이력의 단계별 수치(`src/*.rs` 170,779줄 → 62,641줄 → 약 50K줄, `unsafe` 줄 1,792 → 2,273 → 약 480–510 평탄, `extern "C" fn` 줄 1,791 → 약 150)와 첫 커밋 `Initial c2rust output`(2023-02-21), `Hack together Rust tests`(2023-02-27). 변환 직후의 줄 수가 8·16비트 템플릿 때문에 부풀어 있다는 해석은 "우리의 추정"으로 쓴다. 실습은 작은 C 파일로 c2rust를 돌리는 호스트 예제로 제한한다.

### 35 `rewrite-vs-incremental-decision`

- **근거 ID(목차):** [C15][C9][C1][K2][A2][C7][C12]
- **예제·사례:** 의사결정 트리와 사례 매핑(우리 해석). [C15][C9][C1][K2][A2][C7][C12]
- **추가(2026-12-18, 근거 architecture-matrix.md §10.1·.3):** 재작성의 시작 순서 비교: rav1d(기계 변환 → 개선), kov/curl(범위·기준선·점수 도구 → 부품별 재설계), InfluxDB(첫 Rust 프로토타입부터 Arrow·DataFusion 의존). 판단 기준은 "상위가 움직이는가"와 "재사용할 생태계가 있는가"로 제안하되 우리의 해석임을 밝힌다.

### 36 `team-training`

- **근거 ID(목차):** [L1][L2][P2][C5][A5]
- **예제·사례:** 학습 로드맵 표, 연습 과제(C→Rust). Comprehensive Rust(Bare-metal 포함) [L1], Google 사내 설문 [P2], 카카오 [C5].

### 37 `review-and-guidelines`

- **근거 ID(목차):** [C9][C10][A2]
- **예제·사례:** clippy 설정·체크리스트 예시. [C9][C10][A2]

### 38 `compliance-and-certification`

- **근거 ID(목차):** [P3][E12][C14]
- **예제·사례:** 인용 중심. [P3][E12][C14]

### 39 `supply-chain`

- **근거 ID(목차):** [C9][P3][A2][A8]
- **예제·사례:** `cargo-audit/deny/vet` 적용 CI. [C9][P3][A2][A8]
- **연결:** 10편. 시리즈 1 59편과 겹치므로 도구·정책 설명은 이 편이 맡고 시리즈 1 59편은 모바일·TV 단말 관점으로 좁혀 링크한다(시리즈 1 59편 유지 확정).

### 40 `case-studies-synthesis`

- **근거 ID(목차):** [C1–C16][A][K][M]
- **추가(2026-12-17, 근거 architecture-matrix.md §9):** 8개 저장소 비교표와 "관찰된 패턴" 8가지(결론 1–8), 후보 원칙 12–14는 저장소 수(2–4개)를 함께 적는다. 원칙 5·8·9는 미검증으로 남긴다.

### 41 `roadmap-template`

- **근거 ID(목차):** 전체

### 08편의 근거 (2026-12-20, 열람 확인)

- **ADR 형식:** [Q1] Nygard의 ADR 글.
- **품질 속성 시나리오:** [Q2] SEI의 Quality Attribute Workshop 보고서(2003). 모바일·TV 적용은 우리의 해석이다.

### 19편의 근거

- **용어의 출처:** "walking skeleton"은 Alistair Cockburn의 1996년 용어이고 본인 약력에 "얇게 연결되어 동작하는 구조"로 적혀 있다 [Q7]. *Crystal Clear*의 정의는 Gojko Adzic의 글에 인용된 것으로 확인했다 [Q8]. 테스트 주도 개발에서의 쓰임(첫 끝-끝 시험)은 Freeman·Pryce의 책 4·10장이지만 원문을 읽지 못했다 [Q9].
- **재작성에 적용한 공개 사례는 찾지 못했다.** Dropbox의 재작성 글은 "중간 가치를 낼 수 있는가"를 점검 질문으로만 던지고 실제 구현·출시 순서는 적지 않았다 [C3]. 그래서 19편의 "재작성에서 뼈대와 조각 순서"는 위 기법을 재작성에 적용한 **우리의 제안**으로 쓰고, `legacy-mediad`로 직접 보인다.
- **주의:** 뼈대(walking skeleton)는 버리는 시제품이 아니라 계속 키우는 제품 코드라는 점, 뼈대가 최종 구조가 아니어도 된다는 점(Cockburn)은 출처마다 강조가 다르므로 본문에서 구분한다.

### 연속 예제 `legacy-mediad`

- 2026-12-21 원본 프로토타입을 만들었다(`examples/legacy-mediad/`, 빈 줄 제외 약 540줄, 골든 사례 6개). 11·12편의 부품 예제와 같은 동작을 세션·음량 절에 넣었다. 집필 전에 구조 문제가 억지스럽지 않은지 다시 읽고, 소켓 모드의 경쟁 문제를 보여 줄 시험을 15편에서 더한다.
- 크기는 독자가 하루 안에 읽을 수 있게 작게 유지한다. 작은 예제라 대형 재작성의 일정·조직 문제는 보여 주지 못하므로, 그 부분은 외부 사례로 다룬다.
