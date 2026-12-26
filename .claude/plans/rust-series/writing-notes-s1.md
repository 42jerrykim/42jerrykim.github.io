# 시리즈 1 집필 메모와 근거

목차([series-1-rust-programming.md](series-1-rust-programming.md))와 상세 목차에서 옮긴 근거 ID, 확인 기록, 집필 주의다. 근거 ID는 [sources.md](sources.md)를 본다. 아래 문장은 옮기기 전 원문 그대로이며, 상세 문서의 현재 문장과 다르면 사실 확인에는 이 문서를, 구성에는 상세 문서를 따른다.

**편 번호:** 2026-12-21에 이 문서의 편 번호를 현재 번호로 바꿨다. 다만 "신규", "분할", "재구성", "이전 제목"처럼 그때의 변경을 적은 줄은 당시 번호 그대로 두었다. 대응표는 [history.md](history.md)에 있다.

## 전체에 걸친 메모

### 근거 수준에 대한 정직한 주의

- **Android·Linux 커널·모바일 SDK·미디어**는 공개 1차 자료가 풍부하다(A, K, M, G 절).
- **TV 플랫폼(Android TV/Google TV, Tizen, webOS)의 Rust 채택**을 직접 다룬 공개 자료는 이번 조사에서 찾지 못했다(sources.md V 절). 그래서 TV 편은 "TV에서 Rust를 이렇게 쓴다"가 아니라 "TV 플랫폼을 구성하는 계층(커널·HAL·미디어 파이프라인·서비스)마다 해당하는 공개 사례를 매핑"하는 방식으로 쓴다. Android TV/Google TV는 AOSP 기반이므로 Android 편 내용이, Tizen·webOS는 리눅스 기반이므로 커널·임베디드 리눅스·GStreamer 편 내용이 적용된다.
- 이 매핑은 우리의 해석이며 각 사가 그렇게 말한 것이 아님을 본문에 명시한다.

### 이 시리즈에서 외부 사례를 쓰는 방식

| 사례 | 쓰는 편 | 용도 | 재현 가능성 |
|------|---------|------|-------------|
| AOSP Rust 빌드·패턴 [A1][A2] | 30–33, 54 | Soong·AIDL·JNI·cxx 구조 | 문서 발췌 + 호스트 모사. 실제 AOSP 빌드는 재현 범위 밖(표기) |
| Rust Binder [K1][K2] | 28 | 대형 C 컴포넌트의 Rust 재작성 사례 | 오픈소스. 커널 Rust 샘플은 직접 빌드, Binder 전체 재현은 범위 밖 |
| pVM 펌웨어 [A5] | 22, 34 | 베어메탈 Rust 실사례, 크기 비교의 한계 | 비공개 부분 있음 → 인용 + 최소 예제 |
| Tyr/Nova [K4][K5] | 29 | GPU 드라이버 동향 | 하드웨어 필요 → 인용 |
| UniFFI·Ferrostar·LY [M1][M3][M4] | 49–51 | 공유 코어 설계와 함정 | UniFFI 예제는 직접 실행, 수치는 인용 구분 |
| gst-plugin-rs [G1] | 38 | 미디어 요소 | 오픈소스, 직접 빌드(열람 확인 후) |
| rav1d·CrabbyAVIF [C10][A6] | 39 | 코덱·파서 | 오픈소스, 작은 단위 직접 재현 |
| Pingora [C1] | 41 | 프로세스→스레드 모델 논거 | 오픈소스 일부 실행, 수치는 인용만 |
| Volvo ECU·Google 펌웨어 [C12–C14] | 24, 41, 43 | 임베디드 보조 사례 | 비공개 → 인용만 |

### 설계 분석 반영 (Part 4~5)

사례별 설계 근거는 [case-design-analysis.md](case-design-analysis.md)를 본다.
- **S1-31~34 (커널 Rust):** Binder의 경계 설계를 예제 골격으로 쓴다. binderfs는 C로 남기고 본체만 Rust, 호출 대상 서브시스템은 추상화(abstractions)+C 헬퍼+bindings 3층, 소유권을 포인터 타입(`Arc`·`Option`)에 담는 방식, 마지막 패치에서 C를 삭제하는 교체 순서(§1).
- **S1-33:** 꼬리 지연·tracepoint 사실상 API·KASLR/CFI/PGO·vendor hook 한계를 "무엇이 어려웠나" 절로(§1). RFC의 벤치(평균 −2~+1.4%, 64 KB에서 3–5% 느림)는 저자 측정이라고 표기.
- **S1-35~38 (Android):** 상호운용은 "FFI 경계에 집중", bindgen·cxx·AIDL 네이티브의 역할 분담, 타입 커버리지 81~90% 분석 방법, 함정(오버로딩·`std::string` 값 전달·HIDL)을 쓴다(§3).

### 설계 분석 반영 (Part 6~9)

근거: [case-design-analysis.md](case-design-analysis.md). 직접 빌드·실행한 사례는 없다.
- **S1-39·27~30 (펌웨어):** pvmfw의 설정 데이터 덧붙임 구조, 입력 비신뢰 검증, 페이지 테이블·MMIO가 만드는 `unsafe`, 바이너리 약 2배 크기와 저자의 해명(§2).
- **S1-43:** gst-plugin-rs의 플러그인별 크레이트·cargo-c 빌드(§8.4)와 webOS Rust GStreamer 발표(초록만, G4)를 함께 다룬다.
- **S1-46~51·54·55 (플랫폼 서비스):** ntpd-rs의 순수 프로토콜 크레이트 + OS 접점에만 unsafe, 잘못된 상태에서는 시계를 틀리게 돌리느니 중단하는 선택(D2·D6); rscode·fresh의 "UI 스레드는 기다리지 않고 메시지로 회수"(D1); Xi의 프로세스 분리 실패 교훈(§8.2). 편집기 사례는 서비스 설계 비유임을 밝힌다.
- **S1-56~58 (모바일 SDK):** Bitwarden 4계층 크레이트와 도메인 오류 열거형을 경계에서 한 번 변환, matrix-rust-sdk가 UniFFI 비동기를 직접 기여한 점, Mux의 UniFFI 없는 3중 바인딩, libsignal의 생성형 브리지(§4).
- **S1-26 (성능):** zlib-rs의 다중 버전 디스패치·fallthrough 부재·LLVM 플래그, rav1d 최적화 기법(사전 슬라이싱 등)(§5, §8.3).

### 승인된 보강 (2026-12-17, 3차 조사 반영)

- **신규:** 55편(공개 Rust 프로젝트의 구조 읽기), 캡스톤은 56편으로 이동.
- **S1-46~51·54·55:** Mullvad(채널로 메시지를 주고받는 태스크 구조, `self: Box<Self>`를 소비하는 터널 상태 기계. "액터 프레임워크"는 쓰지 않음. fail-closed는 `allow_lan`·허용 호스트 예외가 있고 Android는 경로가 다름 (2026-12-17 소스 확인, code-verification.md §7.1), Tauri(코어가 신뢰 경계), OpenShell(계층별 강제, 생성 시 고정 vs 런타임 변경, 자격 증명 자리표시자), ntpd-rs [N22][N23][N32].
- **S1-24:** Wasmer·MXC(교체 가능한 격리·컴파일 백엔드), Tree-sitter(C 코어 + Rust 도구), Monty(인터프리터 격리), rhwp(WASM), Pumpkin(`libloading` 플러그인) [N27][N28][N32][N33].
- **S1-26:** uv(설계 vs 언어), Polars(락 없는 병렬), zlib-rs, Pumpkin의 Tokio+Rayon 경계 [N26][N33].
- **S1-56~58:** Uzu(한 Rust 코어 + uniffi-rs·pyo3·napi-rs, `cargo tools`로 다중 언어 빌드 일원화) [N31].

## 편별

### 00 `getting-started-rust-programming`

- **근거 ID(목차):** [P1][P3][A2][K2][M1]
- **소개 발표의 근거:** 도입 사례 [P1][P5][K2], 비용 사례 [C10][R5][R1], C++ 보강 [P13][T11], 성능 [C10]과 code-verification.md의 Binder 커밋, 약 70% 수치 [A3], `unsafe` 결론은 code-verification.md §27. 발표 코드는 2026-12-22(문제 모음과 Option 장은 12-23)에 rustc 1.100.1(2024 에디션)과 MSVC로 실행했고 아직 CI에는 넣지 않았다. C++ 예제는 정의되지 않은 동작이라 "1이 나왔다"는 그 환경의 결과일 뿐이다. 클래스 문제도 같은 환경에서 확인했다. 잘못된 `static_cast` 하향 변환은 방문 횟수 7을 등급 7로 읽었고, 객체 잘림과 `override` 없는 재정의 실수는 거부해야 할 요청을 허용했으며, 기본 복사는 이중 해제로 비정상 종료했다. 네 경우 모두 코드에 대한 경고는 없었다. 정수 오버플로(`u8` 250+10)은 rustc 기본 빌드에서 패닉, `-O` 빌드에서 4가 나왔고, `println!`에 변수를 형식으로 넘기면 컴파일 오류, `Result`를 버리면 경고만 나왔다. C++의 `printf(input)`은 MSVC `/W4 /O2`에서 경고 없이 컴파일됐고, 입력이 `%p %p %p`이면 넘기지 않은 값 세 개를 출력했으며 `%n`이면 메모리에 쓰지 않고 비정상 종료했다. 4바이트 배열을 길이 8로 읽는 C++ 코드는 경고 없이 컴파일되고 `pingKEY7`을 출력했으며, Rust는 `[..8]`에서 패닉, `get(..8)`에서 `None`이었다. MSVC 컨테이너 검사(`_CONTAINER_DEBUG_LEVEL=1`)를 켜면 `vector` 범위 초과는 멈추지만 `push_back` 뒤의 해제 후 사용은 그대로 1을 출력했다. sanitizer는 이 환경에 라이브러리가 없어 실행하지 못했으므로 문서 근거만 쓴다. Rust 정적 라이브러리의 `extern "C"` 함수를 C++에서 불러 6이 나오는 것도 확인했다. rav1d의 "범위 검사 몫 1% 미만"은 자동 변환 직후 버전의 수치이므로 완성본에 쓰지 않는다.

### 01 `toolchain-and-cargo`

- **근거 ID(목차):** [L4][A2]
- **예제·사례:** 같은 `hello`를 gcc/clang과 Cargo로 빌드해 비교, 호스트와 aarch64 타깃 빌드. 사례는 AOSP가 Cargo 대신 Soong을 쓰는 이유(예고만, 35편에서 상세) [A2].

### 02 `types-and-control-flow`

- **근거 ID(목차):** [L4]

### 03 `ownership-and-move`

- **근거 ID(목차):** [L4][L2]

### 04 `borrowing-and-references`

- **근거 ID(목차):** [L4]

### 05 `lifetimes`

- **근거 ID(목차):** [L4]

### 06 `structs-enums-pattern-matching`

- **근거 ID(목차):** [L4][C10]
- **예제·사례:** C tagged union → Rust enum, `size_of`로 `Option<&T>`가 포인터 크기인 것을 확인. rav1d에서 C 공용체를 태그 enum으로 바꾼 설계 판단 인용 [C10].

### 07 `traits-and-generics`

- **근거 ID(목차):** [L4]

### 08 `error-handling`

- **근거 ID(목차):** [L4][C7][A1]
- **예제·사례:** C `errno` 코드를 Result로 옮김. fish의 초기 `unwrap`/assert 크래시 [C7], ClickHouse의 Rust 라이브러리 panic이 서버 크래시 위험이 된 사례 [C9].

### 09 `collections-iterators-closures`

- **근거 ID(목차):** [L4]

### 10 `modules-crates-features-workspace`

- **근거 ID(목차):** [L4][C9][A2]
- **예제·사례:** feature 조합 매트릭스. ClickHouse의 의존성 수(C++ 156 vs Rust 약 672) 인용 [C9], AOSP의 `build.rs` 지양 [A2].

### 12 `testing-basics`

- **근거 ID(목차):** 집필 때 확인

### 13 `std-io-process-network`

- **근거 ID(목차):** 집필 때 확인

### 15 `memory-layout-and-repr`

- **근거 ID(목차):** [L4][T6]

### 16 `smart-pointers-and-interior-mutability`

- **근거 ID(목차):** [L4][C10]
- **예제·사례:** `shared_ptr` 순환 참조 누수 → `Weak`/아레나. rav1d의 포인터→정수 인덱스 변환 판단 인용 [C10].

### 17 `threads-send-sync`

- **근거 ID(목차):** [L3][C7]
- **이전 표 문구:** 스레드·채널·`Send`/`Sync`, 데이터 레이스가 타입 오류가 되는 원리, 스레드 풀 **+타입으로 강제하는 동시성 규칙 소절**
- **예제·사례:** pthread 레이스 재현(TSan) → Rust 컴파일 거부 + 올바른 구현. fish가 `Send`/`Sync`로 멀티스레딩을 노린 동기 인용 [C7].
- **추가 소절 "타입으로 강제하는 동시성 규칙"(2026-12-17, 근거 rust-architect-lessons.md §8.5·8.7·8.11):** `Send`/`Sync`가 UI 규칙·락 순서까지 확장되는 사례를 읽는다. GPUI는 `ForegroundExecutor::spawn`이 `future.boxed_local()`을 받아 `!Send` future를 main thread에서만 돌리고(`gpui/src/executor.rs:345-349`) `BackgroundExecutor::spawn`은 `Send + 'static`을 요구한다(`executor.rs:135`). `LocalExecutor`는 `PhantomData<Rc<()>>`로 스스로 `!Send`가 된다(`gpui_scheduler/src/executor.rs`). Redox 커널은 락 레벨 `L1…L5`와 `CleanLockToken`으로 락 순서를 컴파일 시간에 검사한다(`sync/ordered.rs`, `compile_fail` 도크테스트 포함). 예제는 호스트에서 `Rc`를 쥔 future를 `tokio::spawn`에 넣어 컴파일 오류를 확인하는 것과, 레벨 타입 락 모사(작은 크레이트)다. 커널 안에서 실행한 것이 아니다.

### 18 `atomics-and-memory-ordering`

- **근거 ID(목차):** [L3]
- **예제·사례:** C++ `std::atomic` 예제를 Rust로. 참고: *Rust Atomics and Locks* [L3].

### 19 `async-future-pin`

- **근거 ID(목차):** [A1][E5]
- **예제·사례:** 콜백 상태 기계를 async로 재작성, 단일 스레드 미니 실행기. Android의 `binder_tokio` 사용 시 `block_in_place` 함정 예고 [A1].

### 21 `unsafe-rust`

- **근거 ID(목차):** [L4][L2]
- **이전 표 문구:** `unsafe`가 허용하는 작업, 불변식 문서화, 안전 추상화 설계, 흔한 UB, `unsafe` 예산. **+`unsafe` 없는 프로젝트 사례(bat·tokei)와 의존성의 `unsafe`**
- **예제·사례:** C 포인터 산술 → unsafe → 안전 API로 감싸기. pVM 펌웨어의 MMIO·공유 메모리 `unsafe` 필요성 인용 [A5]. 참고: *Learn Rust the Dangerous Way* [L2].
- **추가 절 "`unsafe`가 없는 프로젝트는 있는가, 있다면 어디까지가 0인가"(2026-12-17, 근거 code-verification.md §12–14):**
  - **자체 코드 0:** bat(22,453줄, `#![deny(unsafe_code)]`가 `src/lib.rs:22`·`src/bin/bat/main.rs:1`에 있고 `allow(unsafe_code)`로 푼 곳 없음)과 tokei(5,025줄, 린트 없음). 나머지 소규모 CLI 4개(fd 1블록, just 3, zoxide 2, hyperfine 18)는 시그널·종료 코드·플랫폼 타이머 같은 OS 접점에 `unsafe`가 있다.
  - **의존성까지 포함하면 0이 아니다(`cargo-geiger` 0.14.0 재집계, code-verification.md §15):** Linux x86_64 타깃에서 bat은 의존 208개 중 105개가 `unsafe`를 쓰고(used 합계 45,322, `unsafe-libyaml`·`zlib-rs`·`memchr`·`sysinfo`·`hashbrown` 순), tokei는 86개 중 49개(used 13,760)다. Windows MSVC 타깃에서는 bat이 226개 중 117개·137,208로 늘어난다(생성된 `windows` 바인딩 하나가 81,060). **타깃을 밝혀야 하는 수치다.** geiger가 파싱하지 못한 파일(bat 3, tokei 2)은 빠져 있다. "내 코드가 0"과 "결과물이 0"을 구분하는 것이 이 절의 핵심이다.
  - **강도 비교:** `deny`(bat)는 항목별 `allow`로 풀 수 있고 `forbid`(ntpd-rs `ntp-proto`, kov/curl `curl-core`)는 풀 수 없다. 큰 프로젝트의 크레이트 단위 0(Zed 210/253, Mullvad 37/60)과 프로젝트 전체 0은 다른 주장이다.
  - **용도별 판정 근거:** code-verification.md §27(72개 저장소, 시험 제외 32,339블록 분류와 표본 판정). 비율은 정규식 근사이고 저장소를 필자가 골랐으므로 "Rust 생태계의 비율"로 쓰지 않는다.
  - **쓰지 않을 문장:** "`unsafe` 없이 만들어졌다", "작은 프로젝트는 대개 `unsafe`가 없다"(표본 6개, 필자가 고름).
  - **예제:** 작은 크레이트에 `#![forbid(unsafe_code)]`를 걸고 `unsafe`를 넣어 컴파일 오류를 확인한 뒤 `deny`+`#[allow]`와 비교한다(호스트 `cargo build`, CI). 본문 수치는 `cargo-geiger` 값(타깃 명시)을 쓰고, 정규식 집계는 "근사치"로만 인용하며 두 지표를 한 표에 섞지 않는다.

### 22 `unsafe-policy-and-safe-abstraction`

- **근거 ID(목차):** survey-v2 §4·§7.7
- **이전 제목:** 19. unsafe 정책과 안전 추상화 설계 (`unsafe-policy-and-safe-abstraction`) — [신규, 목차 v2 채택 2026-12-19]
- **근거 사례(survey-v2.md §4, §7.7, §9; 수치는 정규식 근사이므로 본문에서는 집필 시 재집계):**
  - **문서로 의무화:** Tock의 Safety 주석 규칙(원래 `CodeReview.md`, 2026-12-09 `UnsafeCode.md`로 분리)은 모든 `unsafe`에 Safety 주석을 요구(MUST)하고 선언·트레이트 구현·블록별 템플릿을 준다. Linux `Documentation/rust/coding-guidelines.rst`는 `// SAFETY:` 주석 의무를 서술하고 `# Safety` 섹션(호출자·구현자 계약)과 구분하며, 최상위 `Makefile:509`가 `-Wclippy::undocumented_unsafe_blocks`를 켠다. `rust/kernel`은 `// SAFETY` 2,309줄 대 `unsafe {` 1,926줄(근사). Chromium HEAD `docs/rust/unsafe.md`는 `allow_unsafe = true` 옵트인과 `SAFETY:` 주석을 요구하고 안전 주석 강제 clippy 린트는 계획 단계로 적는다(별도 승인 그룹은 없음, 확인일 2026-12-19).
  - **구조로 격리:** Tock 캡슐 크레이트(`core`, `extra` 등)는 `#![forbid(unsafe_code)]`이고 `unsafe`는 커널 쪽에 모은다. 민감 연산은 `unsafe trait` 능력 토큰(12종, 2018-06 `unsafe fn`을 대체)을 인자로 받게 해 "권한"을 타입으로 표현한다(survey-v2 §13.1).
  - **거의 전면 금지(2026-12-22 정정, 이전 표기 "전면 배제"):** linkerd2-proxy는 93k줄에 `forbid(unsafe_code)` 파일 70개이고, `linkerd/duplex/src/lib.rs:325`가 `deny` + `#[allow]`로 `unsafe impl BufMut` 하나를 둔다. (21편의 bat·tokei는 "자체 코드 0"의 소규모 사례이며 의존성의 `unsafe`는 별개다.)
  - **경계 문서화와 미완 인정:** wasmtime은 `wasmtime` 크레이트를 "거의 100% 안전한 API"로 설명하면서 내부 크레이트 간 안전/비안전 경계는 "잘 정의되지 않았다"고 문서가 인정한다(`docs/contributing-architecture.md`).
  - **강제 범위(2026-12-22 직접 확인, code-verification.md §27.4):** 의존성 매크로의 `unsafe`가 `#![forbid(unsafe_code)]`를 통과한다는 점은 rustc 1.100.1에서 재현한 결과다. 다른 버전에서는 집필 시 다시 확인한다.
  - **주석 준수의 실제:** keystore2는 `// SAFETY` 19줄 대 `unsafe {` 140줄, AVF는 396 대 394(근사). 정책이 있어도 준수율은 프로젝트마다 다르다는 관찰로만 쓰고 우열 비교는 하지 않는다.

### 23 `macros`

- **근거 ID(목차):** [L4][M3]
- **예제·사례:** C 매크로 → `macro_rules!`. Ferrostar가 UDL 대신 `uniffi::export` 등 매크로를 쓰는 방식 인용 [M3].

### 24 `ffi-abi`

- **근거 ID(목차):** [C12][C15][T1]
- **이전 표 문구:** C ABI·`extern "C"`·`#[no_mangle]`·바인딩 생성 개요, 소유권 규칙(할당한 쪽이 해제), 패닉 경계 **+UniFFI 오류 불일치 패닉 주석**
- **예제·사례:** C 라이브러리 양방향 호출 쌍 예제, sanitizer 실행. 참고 [C15][C12][T1].
- **추가(2026-12-17, 근거 code-verification.md §17.3):** UniFFI 경계의 오류 타입 불일치는 오류가 아닌 패닉이 된다는 `bitwarden-uniffi-error` 주석을 소재로 쓴다. 재현은 글에서 호스트 Rust로 `uniffi::custom_type!`을 만들어 확인하거나, 못 하면 "주석 인용"으로 남긴다.

### 25 `verification-miri-loom-fuzz`

- **근거 ID(목차):** [L2][A2]

### 26 `performance-engineering`

- **근거 ID(목차):** [C10][C1][M4]
- **추가(2026-12-19, 근거 architecture-matrix.md §13.1):** 성능 비교는 측정 절차를 먼저 쓴다. kov/curl `perf.md`처럼 같은 조건·번갈아 실행·IQR·부하 평균을 기록하고 결과는 "동급, 일부 빠름·일부 느림"으로 한정한다. 독자 과제: 자기 코드에 `hyperfine`으로 같은 표 만들기.
- **추가(2026-12-19, 근거 architecture-matrix.md §15.1):** 성능 PR 본문의 구성: 기준 커밋, 반복 횟수와 중앙값, 이득과 회귀를 같이 적는 형식(uv `d3524d245`, `08c394201`). 독자 과제: 자기 최적화 PR에 같은 표를 적고 느려진 항목을 숨기지 않는다.
- **예제·사례:** 동일 알고리즘 C vs Rust 벤치(플랫폼·컴파일러·플래그 명시). 사례 인용 [C10][C1][M4].
- **추가(2026-12-18, 근거 architecture-matrix.md §10.2):** uv와 Polars의 "설계 장치"를 목록으로 쓴다: uv `rkyv` 캐시, `LinkMode` 폴백 체인(`uv-fs/src/link.rs`), `astral-pubgrub`; Polars 최적화 패스 파일 35개와 `polars-stream`. 대가도 같이 쓴다: Polars `unsafe` 3,304블록. 속도 배수는 출처 인용으로만 두고 "설계 대 언어" 기여도는 측정하지 않았다고 밝힌다. uv `BENCHMARKS.md`의 "Linux는 hardlink"와 코드 기본값(Clone)이 다르다는 점을 "문서도 가설" 사례로 쓴다.

### 27 `no-std-core-alloc`

- **근거 ID(목차):** [C12][A5]
- **예제·사례:** C 베어메탈 `main` → Rust `no_std`. Google 펌웨어 가이드의 단계(`no_std`, `GlobalAlloc`, panic handler) [C12], pVM 펌웨어 [A5].

### 28 `startup-mmio-and-hw-boundary`

- **근거 ID(목차):** [E1][E2][A5]
- **설명 순서:** 부팅 흐름 → 링커 스크립트 읽기 → 레지스터 접근 안전 모델 → 공유 메모리·페이지 테이블 같은 "안전 래핑이 어려운 부분"(pVM 펌웨어에서 언급된 한계) [A5].
- **예제·사례:** C 스타트업/레지스터 매크로 → Rust 최소 런타임. 참고: Embedonomicon [E2].

### 29 `interrupts-and-bare-metal-concurrency`

- **근거 ID(목차):** [E5][E6][E8][E9][P12]
- **예제·사례:** QEMU 타이머 인터럽트 예제. 크기 비교는 Embassy vs Zephyr 사례 인용(우리 측정 아님) [P12].

### 30 `firmware-size-debug-and-test`

- **근거 ID(목차):** [C12][C13][E11][A5]
- **설명 순서:** 크기가 왜 문제인가(pVM 펌웨어 약 460kB vs C 약 220kB이지만 비교가 공정하지 않다는 점) [A5] → 프로파일 → 측정 → 테스트 계층.
- **예제·사례:** Google 가이드의 프로파일 [C12], 모뎀 파서 약 371KB [C13]. 직접 크기 측정.

### 31 `rust-for-linux-foundations`

- **근거 ID(목차):** [P5][K6][A9]
- **예제·사례:** 커널 Rust 샘플 모듈을 QEMU 부팅 커널에 올림. "실험" 종료 논의 인용 [P5][K6].

### 32 `kernel-driver-design`

- **근거 ID(목차):** [K1][K6]

### 33 `binder-case-study`

- **근거 ID(목차):** [K1][K2][K3]
- **다룰 내용:** Android Binder 드라이버를 C에서 Rust로 재작성한 5년+의 경과와 설계 교훈. 동기(Binder가 취약점 밀도가 높은 구성요소이고 알려진 취약점의 절반 이상이 use-after-free였다는 발표 내용), Rust 설계의 이점(소유권이 타입으로 드러나고 오류 경로 정리가 자동화됨), 결과(성능 C와 동등, 크기 비슷, `unsafe`는 binderfs 연동·workqueue 추상화에 집중이라는 발표 요약 [K8]. 단 2026-12-17 소스 확인에서 binderfs는 C로 남아 있고 `unsafe` 최다 파일은 `page_range.rs`였다. 본문은 발표 요약과 소스 확인을 구분해 쓴다. code-verification.md §7.2). 그리고 실제 전환의 어려움: 처리량보다 꼬리 지연이 문제였고(같은 알고리즘인데 락 처리 차이로 지연 증가 → 스핀락 전환·락 밖으로 작업 이동), tracepoint가 사실상 API가 되어 보존해야 했으며, KASLR·CFI·PGO와의 호환, 일부 벤더 훅 재현 불가로 벤더가 C를 유지하는 문제 [K9].
- **설명 순서:** Binder의 역할과 규모 → 재작성 동기 → 설계(소유권·오류 경로·`unsafe` 위치) → **비 async 동시성 절**(아래) → 성능 이슈(꼬리 지연) → 호환성 문제(tracepoint·벤더 훅) → 배포 정책(신규 기능은 Rust에만, 7.4가 Rust Binder를 요구하는 첫 버전, 오래된 안정 커널은 C 유지) → "논리 오류는 Rust도 막지 못한다"(발표 중 발견된 Rust 버전 버그 사례) [K8][K1][K2].
- **추가 절 "비 async 동시성: 스핀락·침습적 리스트·대기 큐"(2026-12-17 추가, 근거 code-verification.md §7.2):** 커널 드라이버는 async/await가 아니라 락으로 보호한 구조체와 대기 큐로 동시성을 다룬다는 점을 Binder 소스로 설명한다. 읽을 부분: (1) `process.rs:456` `inner: SpinLock<ProcessInner>`와 `ProcessInner`(`process.rs:116`)의 `RBTree`·`List` 필드, 락 안에서만 상태에 접근시키는 구조. (2) `ListArc`(침습적 리스트 + 참조 카운트, `node.rs`·`process.rs`·`thread.rs`에서 사용)가 "한 객체가 동시에 한 리스트에만 속한다"는 불변식을 타입으로 강제하는 방식. (3) `thread.rs`의 `CondVar`로 일을 기다리는 구조. (4) `error.rs`의 `BinderError`가 errno 대신 BR_* 응답 코드를 싣고 `#[track_caller]`로 발생 위치를 담는 설계. 대비로 19편의 일반 Rust async 모델(`Future`, 실행기)과 무엇이 다른지(블로킹 허용 여부, 할당 실패 처리, 락 순서)를 표로 정리한다. 이 절은 본문 분량이 늘어 편이 길어지면 33편 안에서 소절로 두고, 독립 편으로는 분리하지 않는다.
- **추가 절 검증:** 소스 인용은 해시 `db76e4b`(2026-12-16) 기준 줄 번호이므로 집필 시 최신 mainline에서 줄 번호를 다시 확인한다. 미니 예제는 호스트에서 `Mutex<Inner>` + 침습적 리스트 모사로 만들고 "커널에서 실행한 것이 아님"을 표기한다. 커널 Binder 자체는 빌드·실행하지 않았다.
- **추가(2026-12-17, 근거 rust-architect-lessons.md §8.7):** 락 순서 대조: Redox 커널은 락 레벨을 타입으로 검사(`sync/ordered.rs`)하지만 Linux `rust/kernel/sync`에는 파일 목록 기준으로 컴파일 시간 락 레벨 타입이 보이지 않고(`lockdep.rs`·`locked_by.rs`·`LockClassKey`만 확인, 내용은 미확인) Binder는 락 순서를 주석 규약(`page_range.rs:8-12`: mmap 락 → 스핀락 → LRU 스핀락, shrinker는 trylock)으로 두고 런타임 lockdep에 맡긴다. 노드 데이터는 소유 프로세스의 락으로 보호하는 `LockedBy<NodeInner, ProcessInner>`(`node.rs:207`)다. 대조는 "Redox: 타입으로 강제" 대 "Binder: 주석 + 런타임 lockdep"로 쓴다(근거 architecture-matrix.md §3). Redox의 `State::Waiting{canceling}`(`scheme/user.rs:52-62`)처럼 취소를 요청 상태에 넣는 설계도 비교 소재다.

### 34 `drm-gpu-drivers-tyr-nova`

- **근거 ID(목차):** [K4][K5][K6]
- **다룰 내용:** Rust GPU 드라이버 동향: Arm Mali용 Tyr(Collabora 주도, 초기 실험 단계, C Panthor와 같은 GPU 지원 목표) [K4], NVIDIA Nova [K5]. 모바일/TV SoC GPU와의 연결(Mali 계열이라는 사실 관계만).

### 35 `aosp-rust-build-soong`

- **근거 ID(목차):** [A1][A2][A8]
- **검증:** 모사 빌드 CI. 출처 [A1][A2][A8].

### 36 `binder-aidl-in-rust`

- **근거 ID(목차):** [A1][A7]
- **예제·사례:** 호스트에서 트레이트 기반 서비스 스텁과 비동기 호출을 같은 구조로 재현(실제 Binder 아님을 표기) [A1].

### 37 `android-system-service-design`

- **근거 ID(목차):** [A1][A2]
- **예제·사례:** 호스트 로거(`env_logger`)로 같은 구조 재현. 출처 [A1][A2].

### 38 `android-native-interop`

- **근거 ID(목차):** [A1][A6][T1]
- **예제·사례:** 호스트 JVM + JNI 예제, cxx 예제. CrabbyAVIF [A6].

### 39 `android-virtualization-and-firmware`

- **근거 ID(목차):** [A5]
- **예제·사례:** QEMU aarch64 베어메탈 최소 예제. 출처 [A5].

### 40 `android-rust-adoption-process`

- **근거 ID(목차):** [P1][P2][A3][A4]
- **예제·사례:** 인용 중심, 수치는 "출처 주장"으로 구분 [P1][P2][A3][A4].

### 41 `tv-platform-landscape`

- **근거 ID(목차):** [V1][V2][V3][A1][K1][G1]
- **설명 순서:** 계층 모델 → 플랫폼별 기반(Android TV/Google TV는 AOSP 기반, Tizen·webOS는 리눅스 기반이라는 배경) [V1][V2] → 계층별 매핑 표(커널=Binder·DRM, 서비스=AIDL Rust, 미디어=GStreamer·코덱 사례) → 공백과 추가 조사 방향.
- **예제·사례:** 매핑 표(계층 × 사례 × 근거 수준). 매핑은 우리의 해석임을 표기. TV 직접 사례로는 (1) GStreamer Conference 2023의 "webOS OSE에서 Rust GStreamer 플러그인" 발표(2023-09-25, 5분 라이트닝 토크, LG전자 Seungwook Cha 외 2인. webOS를 TV 밖 기기로 넓히려고 SoC 벤더별 디코더·싱크 플러그인을 감싸는 새 플러그인을 webOS **OSE**에서 Rust로 만들어 본 **타당성 시험**. 제품 적용·결과·한계는 초록에 없고 슬라이드는 접근 제한) [G4], (2) Tizen TV의 공식 Wasm 플레이어 경로(C++/Emscripten 안내, Rust 언급 없음 → Rust는 Wasm 컴파일이라는 비공식 경로) [V4], (3) 개인·커뮤니티의 webOS/Tizen용 Rust 프로젝트(Slint 백엔드, 클라이언트 크레이트 등; 비공식, 미확인) [V5]를 쓴다. Samsung의 `isrepr` 크레이트는 내부 Rust OS 프로젝트에서 나왔다고만 밝혀져 제품과의 관계는 단정하지 않는다 [V3]. 셋톱박스(RDK)·Fire TV Vega OS는 Rust 자료를 찾지 못했다고 명시한다 [V6][V7].

### 42 `embedded-linux-build-and-boot`

- **근거 ID(목차):** [T8][C12]
- **설명 순서:** 타깃·툴체인 선택 → 빌드 시스템 통합(Yocto) [T8] → 크기 최적화 → 부팅 시간에 미치는 요소.

### 43 `media-pipeline-gstreamer`

- **근거 ID(목차):** [G1]
- **이전 표 문구:** GStreamer의 Rust 바인딩과 플러그인 작성, 파이프라인 요소 설계, 버퍼 소유권·스레딩 **+공유 실행기 소절**
- **예제·사례:** 호스트에서 최소 Rust 요소(예: 패스스루 필터)를 빌드해 파이프라인에서 실행. 사례로 webOS OSE에서 Rust GStreamer 플러그인으로 SoC 벤더 요소를 묶으려 한 발표 [G4]를 소개하되 결과는 알 수 없다고 밝힌다. 출처 [G1](집필 전 직접 열람 필요).
- **추가 소절 "요소당 스레드 대신 공유 실행기"(2026-12-17, 근거 code-verification.md §17.4):** `gst-plugins-rs/generic/threadshare`는 이름 붙은 `Context`마다 전용 스레드에서 루프를 돌리고 `Future`를 올린다(`runtime/executor/mod.rs:10-25`). reactor·scheduler·timer를 자체 구현하며 `async-task`·`polling`·`flume`·`slab`을 쓴다. 이 크레이트의 `unsafe`는 42블록이다. 같은 저장소 `net/rtp`는 86,631줄에 61블록, `net/ndi`는 63블록(+fn 26)이다. 예제는 호스트에서 소수 스레드로 다수 소켓 요소를 돌리는 모사이며 TV 단말 성능이나 스레드 절감 효과는 측정하지 않았다고 쓴다.

### 44 `codec-and-parser-design`

- **근거 ID(목차):** [C10][A6][G3]
- **이전 표 문구:** 코덱·파서 영역에서 Rust: 입력 검증, 경계 검사 비용, rav1d·CrabbyAVIF 사례, 어셈블리 유지 여부 **+재작성 후 어셈블리 소절**
- **예제·사례:** 작은 파서(예: 간단한 컨테이너 포맷)를 C와 Rust로 작성해 경계 검사 비용을 직접 측정, 퍼징. rav1d는 c2rust 변환 후 약 6% 느림·예상 7인월이 20인월 이상 [C10], CrabbyAVIF는 libavif 호환 C API 제공 [A6].
- **추가 소절 "재작성 후에도 남는 어셈블리"(2026-12-17, 근거 code-verification.md §17.4):** rav1d는 `src/`에 `.S`·`.asm` 91개를 두고 `asm` 기능을 기본으로 켠다(`Cargo.toml:41-48`). README는 x86에 `nasm`, arm·riscv64에 nightly를 요구한다. 병렬 디코딩에서 서로소 영역 가변 접근은 `DisjointMut`(`src/disjoint_mut.rs`)로 하고 디버그에서 검사한다. 저장소 전체 `unsafe`는 정규식 근사로 302블록·fn 290이고 `src/`는 토큰 491개다(정의 주의). 성능은 측정하지 않았다. 이력이 없어 "점진 재작성 순서"는 미확인이다.

### 45 `platform-service-architecture-lens`

- **근거 ID(목차):** [C17][T10] (C17은 2026-12-21 열람 실패로 인용 보류)
- **예제·사례:** 요구사항 → 관점별 질문표 → ADR 예시 1건. 참고 [C17][T10].

### 46 `process-thread-async-model`

- **근거 ID(목차):** [C1][A1][P12]
- **이전 표 문구:** 프로세스 분리 vs 스레드, tokio `current_thread` vs 멀티스레드, 블로킹 호출 격리, 저사양 단말에서 런타임 비용 **+백프레셔 정책 소절**
- **예제·사례:** C epoll 서비스를 Rust 비동기로 옮기고 메모리·스레드 수를 직접 측정. Pingora가 프로세스 모델에서 스레드 모델로 가며 연결 재사용률을 높인 논거 인용 [C1].
- **추가 소절 "백프레셔 정책"(2026-12-17, 근거 rust-architect-lessons.md §7.2(b)):** 같은 이벤트 루프를 정반대로 설계한 두 사례를 읽는다. Mullvad 데몬은 단일 소유 루프(`while let Some(event) = self.rx.next().await`)에 `mpsc::unbounded` 큐(`lib.rs:694`)라 백프레셔가 없고(단순함·데드락 회피 대신 폭주 시 메모리 무한), Helix는 용량 128 bounded 채널 + `try_send` 실패 시 `send_timeout(10ms)` 후 **메시지 드롭**(`helix-event/src/debounce.rs`)으로 UI가 멈추지 않게 한다. 판단 기준(드롭 가능한 이벤트인가, 순서·유실이 허용되는가)은 우리의 해석이며, 예제는 두 정책을 호스트 테스트로 비교한다. `unbounded` 사용 줄 수 grep(Mullvad 47·Helix 14·Pumpkin 39)은 의도를 말해 주지 않으므로 싣지 않거나 "근사치"로 표기한다.
- **추가 소절 "조정자 + 프로세스/스레드 이중 모드"(2026-12-17, 근거 rust-architect-lessons.md §8.5–8.6):** Servo의 `Constellation`(`constellation.rs:313`)은 파이프라인과 IPC로 통신하며 멀티프로세스를 기능 플래그(`multiprocess`)와 런타임 옵션(`constellation.rs:683`)의 이중 스위치로 둔다. `GenericSender<T>`(`components/shared/base/generic_channel/mod.rs:90`)는 `IpcSender`와 `crossbeam` 변형을 **비공개 enum**으로 감싸 프로세스 모드에서 스레드용 채널을 만들 수 없게 막는다(`mod.rs:94-96`). GPUI는 UI 스레드 규칙을 `Send` 경계가 다른 두 실행기로 구현한다. 예제는 같은 코어를 스레드 모드·프로세스 모드로 돌리는 작은 서비스(호스트)이며 성능 비교는 측정해서 환경과 함께 기록한다.
- **추가 소절 "기다리지 않는다를 지키는 세 방식"(2026-12-19, 근거 architecture-matrix.md §12.2):** (1) 린트 금지(Zed `disallowed-methods`, sdk-internal `await-holding-invalid-types`), (2) 런타임 감시(GPUI hang monitor → Zed `hang_telemetry`, Servo `background_hang_monitor`의 transient/permanent 타임아웃), (3) 오프로드 관습(Zed `SyntaxSnapshot::drop` 전용 스레드, Helix job). 예제는 호스트에서 메인 루프의 정지를 재는 작은 감시 스레드이며 임계값은 측정 후 정한다고 쓴다.
- **추가(2026-12-19, 근거 architecture-matrix.md §16):** 규칙의 한계 소절: Zed는 2025-09 프로세스 생성 금지 린트를 도입했으나 예외 표기(`allow(disallowed_methods)` 64곳, 사유 문구 필수)가 필요했고 린트가 막지 않는 `block_on`이 이후에 들어왔다. hang 수정 커밋 비율은 감소하지 않았다(탐지 증가와 구분 불가). 글은 "규칙+탐지+예외 사유 기록" 세트로 쓴다.
- **추가(2026-12-19, 근거 architecture-matrix.md §11.2):** "메인 스레드에서 기다리지 않는다"를 도구로 강제하는 예: Zed `clippy.toml`의 `disallowed-methods`(프로세스 생성 계열). 반례: Zed의 비테스트 UI 코드 `block_on` 3곳. matrix FFI는 `block_on`이 wasm 더미뿐이다. 글에서는 "도구가 막는 호출 목록"과 "막지 못하는 호출"을 나눠 쓴다.

### 47 `lifecycle-init-and-watchdog`

- **근거 ID(목차):** [T9][C14]
- **이전 표 문구:** 시작 순서·의존성(Android init·systemd), 정상 종료, 재시작 정책, 워치독, 부팅 시간 영향 **+종료 순서·취소 단위 소절**
- **설명 순서:** 서비스 상태 모델 → systemd `Type=notify`·`WatchdogSec`과 `sd-notify` [T9] → Android init은 개념과 문서 발췌 → 실패 시나리오.
- **예제·사례:** systemd 컨테이너/QEMU에서 워치독 만료·재시작 실험. Volvo 저전력 ECU의 전원 관리·웨이크 사례 인용 [C14].
- **추가 소절 "종료 순서와 취소 단위"(2026-12-17, 근거 rust-architect-lessons.md §7.2(c)):** 취소를 다루는 네 가지 방식을 비교한다. (1) Mullvad `finalize`(`lib.rs:1197`)의 **순서 있는 종료**: `shutdown_tasks` → `target_state.finalize` → `account_manager.shutdown` → 터널 상태 기계 join → 관리 인터페이스 stop → `api_runtime` drop(`CancellationToken` 3곳, `abort()` 36곳). (2) Helix의 자체 취소 핸들 `TaskHandle`/`cancelable_future`(`helix-event/src/cancel.rs`, `select!{biased; ...}`). (3) Pumpkin의 전역 `STOP_INTERRUPT` + 연결별 `close_token`(`pumpkin-core/src/lib.rs:211`, `net/java/mod.rs:930`). (4) kov/curl은 async·토큰이 없는 동기 다중 루프. 결론은 "토큰을 쓴다"가 아니라 **취소 단위(프로세스·연결·작업)와 종료 순서를 먼저 정한다**이며, 사용자 종료 vs 시스템 종료 구분(Mullvad `shutdown.rs`)도 사례로 쓴다. 예제는 순서 있는 종료를 호스트 서비스로 재현하고 "AOSP·커널에서 실행한 것이 아님"을 표기한다.

### 48 `ipc-and-interface-boundary`

- **근거 ID(목차):** [A1][T9][T10]
- **이전 표 문구:** Binder/AIDL·Unix 소켓·D-Bus·공유 메모리, 스키마 버전·입력 검증, 신뢰 경계 **+로컬 IPC의 신뢰 경계 강제 소절**
- **예제·사례:** 직렬화 스키마 호환 테스트(구 버전 메시지 수용). 출처 [A1][T9][T10].
- **추가 소절 "로컬 IPC의 신뢰 경계는 무엇이 강제하는가"(2026-12-17, 근거 rust-architect-lessons.md §8.1·8.7):** Mullvad 관리 인터페이스는 Unix 소켓 권한이 경계다. `MULLVAD_MANAGEMENT_SOCKET_GROUP`이 있으면 `0o600`으로 만든 뒤 그룹에 `0o760`으로 풀고(`mullvad-management-interface/src/lib.rs:187-193,216-219`), 없으면 `allow_everyone_create()` + `0o766`(`lib.rs:226`)이며 gRPC 서버 스트림의 `connect_info`는 `None`이라(`lib.rs:237-239`) **호출자별 인가는 없다.** 권한이 느슨하게 생성되던 경쟁이 권고 `GHSA-p9rr-wc9m-qmwg`로 수정됐다(`CHANGELOG.md:246-248`). 대조: Redox는 커널 `trait KernelScheme`(`scheme/mod.rs:579`)이 기본 `EOPNOTSUPP`이고 유저공간 서버 요청을 `UserInner`의 `WaitQueue`·상태 슬랩으로 중개한다(`scheme/user.rs:42-62`, 나머지 경로는 미확인). 예제는 소켓을 `0o600` → `0o760`으로 푸는 순서와 `SO_PEERCRED` 호출자 확인을 호스트에서 비교한다(Unix 한정).
- **추가 소절 "경계를 타입으로 모으기"(2026-12-19, 근거 architecture-matrix.md §11.1):** Linux `UserSlice`(사용자 메모리 접근의 단일 입구, 이중 가져오기는 호출자 책임이라는 문서 예제), kov/curl `ForOrigin<T>`+`OriginTrusted`(읽기는 토큰이 있어야 컴파일). 예제는 호스트에서 같은 모양의 타입(토큰 없이는 읽을 수 없는 래퍼)을 만들어 컴파일 오류를 확인하는 것으로 제한하고, 커널 안에서 실행한 것이 아니라고 쓴다.
- **추가(2026-12-19, 근거 architecture-matrix.md §15.2):** 반례: Pumpkin은 패킷 전체 크기는 디코더 한 곳(`MAX_PACKET_DATA_SIZE`)에서 걸러도 필드 길이 한도 검사가 32개 파일에 흩어져 있다. 새 패킷 추가 시 검사를 빠뜨리지 않게 타입으로 모으는 설계를 연습 문제로 둔다.

### 49 `error-recovery-supervision`

- **근거 ID(목차):** [C9][C7][C12]
- **이전 표 문구:** 복구 가능/불가능 오류, panic 정책(Android 서비스·커널 컨텍스트별), 감독·백오프·크래시 루프 방지 **+오류 모델 비교 소절**
- **예제·사례:** 일부러 panic하는 하위 작업을 감독하는 예제. ClickHouse의 Rust 라이브러리 panic 문제 [C9], Google 가이드의 panic handler [C12].
- **추가 소절 "오류 모델 비교"(2026-12-17, 근거 rust-architect-lessons.md §7.2(d)):** "라이브러리는 `thiserror`, 앱은 `anyhow`"는 읽은 프로젝트 중 일부만 따른다. Mullvad는 크레이트별 `thiserror` + `ErrorExt::display_chain`(`talpid-error`)이고, Helix는 `helix-core`·`helix-lsp`·`helix-loader`·`helix-event` 같은 라이브러리 크레이트도 `anyhow`에 의존하며, Zed는 `anyhow` 696개 소스 vs `thiserror` 30개다. Binder의 `BinderError{reply, source, line}`은 응답 코드·errno·**발생 위치**(`#[track_caller]`)를 함께 싣는다. 판단 기준 "호출자가 분기해야 하는가"는 코드가 아니라 우리의 해석이라고 밝힌다.
- **추가 소절 "패닉이 프로세스를 죽이게 할 것인가"(2026-12-17, 근거 rust-architect-lessons.md §8.8):** ntpd-rs는 `[profile.dev]`·`[profile.release]` 모두 `panic = "abort"`이고 이유를 주석으로 적는다: "Because of the async runtime, we really want panics to cause an abort, otherwise the binary can keep on running as a ghost"(`Cargo.toml:33-40`). 반대편에서 Servo는 자식 프로세스 생성 실패에 `expect("Failed to start unsandboxed child process!")`로 패닉하고 "저자원 상황을 다루는 장치가 필요하다"고 주석으로 한계를 인정한다(`sandboxing.rs:163-175`). ntpd-rs HEAD는 이름이 `statime-*` 계열로 바뀌어 있어(`Cargo.toml:2-15`) 게시 버전 1.9.0(`ntp-proto`)과 구분해 인용한다.

### 50 `observability`

- **근거 ID(목차):** [A1][C17] (C17 인용 보류)
- **예제·사례:** 로그 수준별 CPU·쓰기량 측정, 코어 덤프 분석. Android는 logcat 연동 [A1].

### 51 `resource-budgeting`

- **근거 ID(목차):** [C9][C13][M4]
- **예제·사례:** 크레이트 추가 단위로 RSS·크기를 재는 스크립트. LY의 정적 라이브러리 약 25MB 사례 인용 [M4], ClickHouse 바이너리 크기 사례 [C9].

### 54 `update-and-security`

- **근거 ID(목차):** [T8][P3]
- **이전 표 문구:** OTA·롤백, 서명 검증, 권한 분리·샌드박스, 상태 마이그레이션, 공급망 **+샌드박스 사례(Zed)·보안 상태의 수명 소절**
- **예제·사례:** 설정 마이그레이션 테스트, A/B 개념 시뮬레이션(QEMU 가능 범위). 정책 문서 [P3]. 권한 분리 사례: Zed `crates/sandbox_linux`(2026-12-17 설계를 읽음, 근거 rust-architect-lessons.md §8.3). 감독자가 `SECCOMP_RET_USER_NOTIF`로 모든 `open`·쓰기 의도 syscall을 받아 정책을 검사하고 **동작을 대신 수행**하며(`sandbox_linux.rs:1-19`), 파일은 `ADDFD`+`SEND`로 원자적으로 주입한다(`broker.rs:1405-1415`). 대상이 같은 syscall에 아직 막혀 있는지 `NOTIF_ID_VALID`로 확인해 tid 재사용을 막는다(`broker.rs:225-239`). 검토된 syscall 번호(463) 이후는 모두 `ENOSYS`(`seccomp.rs:34`). **한계가 주석에 있다**: 일부 쓰기 syscall(`fchownat`·`setxattr`·`mknodat`)은 중개하지 않고 읽기 전용 마운트에 의존(`seccomp.rs:43-45`). 정책 평가·네트워크 중계 구현과 실행은 **미확인**. Linux 전용이라 모바일 단말에는 직접 적용되지 않으며 "3분법(중개·차단·모름)"의 사례로 쓴다. 대조로 Servo는 macOS·x86 Unix에서만 샌드박스 프로필이 있고 Android·OHOS·aarch64(비 macOS)에서는 **샌드박스 없는 자식 프로세스**를 띄운다(`sandboxing.rs:133-182`, `process_manager.rs:12-15`).
- **추가 소절 "보안 상태의 수명"(2026-12-17, 근거 rust-architect-lessons.md §8.2):** Mullvad Linux 방화벽은 nftables 배치를 netlink로 보내고 ACK 시퀀스를 검증한 뒤 `verify_tables`로 다시 확인한다(`talpid-core/src/firewall/linux.rs:145-151,200-222`). `Drop`이 규칙을 지우지 않고(Linux에는 `impl Drop for Firewall`이 없음) Windows `Drop`은 오히려 차단을 남긴다(`firewall/windows/mod.rs:284-298`). 정리는 명시적 `reset_policy`(`linux.rs:154`, 호출 `disconnected_state.rs:99`)다.

### 55 `service-test-strategy`

- **근거 ID(목차):** [E11][C14][A2]
- **이전 표 문구:** 호스트 단위·속성 기반·퍼징·결정적 시뮬레이션·에뮬레이터 통합·실기기 계층, 테스트 피라미드 **+테스트 4층 구조 비교 소절**
- **예제·사례:** 소켓 끊김·저장소 가득 장애 주입, 퍼징 타깃 1개. Volvo의 타깃 테스트 도구 공백 [C14], AOSP의 커버리지·퍼저 지원 [A2].
- **추가 소절 "테스트 4층 구조 비교"(2026-12-17, 근거 rust-architect-lessons.md §8.4–8.5·8.10):** (1) 단위: Mullvad `#[test]` 488 + `#[tokio::test]` 104, Helix 444 + 198. (2) **결정적 시뮬레이션**: GPUI `gpui_scheduler/src/test_scheduler.rs`의 시드 기반 스케줄러(`with_seed`, 환경 변수 `SEED`로 재현, `:42-68`), Zed `#[gpui::test]` 7,054개(grep 근사). Zed `remote_server`는 소켓 백프레셔 장애(`stderr`/`stdout` 막힘)를 이 방식으로 고정한다(`server.rs:1444,1507`). (3) **VM 기반 종단 간**: Mullvad `test/test-manager`(호스트)와 게스트 `test-runner`가 가상 시리얼 포트로 RPC(`test-rpc`)하고 야간 e2e가 3개 OS별로 돈다(`test/README.md`). (4) **오라클·퍼징**: kov/curl의 C 스위트와 `DIVERGENCE.md`, ntpd-rs의 `fuzz/`(`ntp-proto-fuzz`, `rand` 대체 shim). 각 층의 실행 비용·재현성은 우리가 측정한 값이 아니므로 비교 표는 "구조"만 싣는다.
- **추가(2026-12-19, 근거 architecture-matrix.md §11.3):** CI 프로파일 구성: rav1d는 같은 스위트를 release·release-no-asm·opt-dev(디버그 어서션 유지, `opt-level = 1`)로 돌린다(`build-and-test-x86.yml`). Polars·uv는 읽은 워크플로가 dev 프로파일 위주였다. 독자 과제: 자기 프로젝트의 `debug_assert` 개수와 CI가 릴리스 프로파일을 도는지 점검.
- **추가(2026-12-19, 근거 architecture-matrix.md §12.1):** 프로파일 구성 3종 비교: rav1d `opt-dev`, Servo `checked-release`(release + 어서션·오버플로 검사)와 `production`, bat의 debug+`--release` 양쪽. 기본 CI가 dev 프로파일뿐인 프로젝트가 많다는 관찰은 읽은 워크플로 범위로 한정한다.
- **추가(2026-12-19, 근거 architecture-matrix.md §14):** 프로파일 전략 3유형: (1) 양쪽 같은 스위트(crossbeam `ci/test.sh`, hashbrown `ci/run.sh`), (2) 어서션 켠 릴리스급 프로파일(Servo `checked-release`, rav1d `opt-dev`), (3) 계층별 분리(Firecracker: 단위=`ci` dev, 통합=`release`). 저수준 코어일수록 (1)이라는 경향은 표본 11곳 안의 관찰로 한정한다.

### 56 `shared-core-architecture-uniffi`

- **근거 ID(목차):** [M1][M2][M3][M4]
- **이전 표 문구:** Rust 공유 코어 + Swift/Kotlin 얇은 래퍼 구조, UniFFI의 매크로 방식, 플랫폼 기능은 네이티브에 두는 경계 **+4개 저장소 코어 경계 비교**
- **예제·사례:** Rust 코어 + UniFFI Kotlin 바인딩(JVM) 및 Swift 바인딩 생성(가능 환경). Mozilla가 Firefox Sync 코어를 Android/iOS에 공유 [M1], Ferrostar의 구조 [M3], LY의 "플랫폼 비의존 로직만 Rust" 결론 [M4], Fullstory의 크레이트 분리(`shared-core`/`shared-android`/`shared-ios`/`shared-mock`)와 tokio 대신 `futures` ThreadPool을 쓴 선택 [M7](2020년 글), Bitwarden의 "프레젠테이션 외 모든 로직은 SDK" 원칙 [M8].
- **추가 소절 "네 저장소의 공유 코어 경계"(2026-12-17, 근거 code-verification.md §17.2–17.3):** matrix-rust-sdk(0.32.2)·sdk-internal(`=0.33.0`)·application-services(git rev, UDL 13개)·ferrostar(0.31.1)를 비교한다. 코어의 네트워크·런타임 소유를 셋으로 나눈다: 호스트에 전부 위임(ferrostar, `with_foreign` trait 7개), 백엔드 주입(application-services `viaduct::Backend`, `backend.rs:15,19`), 코어가 tokio 소유(matrix `get_runtime_handle`, sdk-internal `async_runtime = "tokio"` 46곳). `unsafe` 위치 대조: matrix 12/12가 FFI 크레이트, ferrostar 0, application-services 74/78이 NSS 바인딩. UniFFI 소스 동기화는 직접 재현하지 않았다.

### 57 `mobile-packaging-and-size`

- **근거 ID(목차):** [M3][M4]
- **이전 표 문구:** AAR/XCFramework 패키징, 정적 라이브러리 크기 관리, 버전 고정·UniFFI 변경 속도 대응 **+프로파일 설정 비교**
- **예제·사례:** 프로파일별 크기 측정, 패키징 스크립트. Ferrostar의 패키징 난점·버전 고정 권고 [M3], LY의 크기 사례 [M4]. 다중 타깃 빌드·CI의 예로 Servo의 Android·OpenHarmony 워크플로(`android.yml`, `ohos.yml`)와 Bun의 Android 타깃 목록(`rust-toolchain.toml`)을 소개한다. 워크플로 파일명과 타깃 목록만 확인했고 내용은 미확인(○)이므로 본문 전에 열어 읽는다.
- **추가 소절 "프로파일 설정 비교"(2026-12-17, 근거 code-verification.md §17.3):** release 프로파일: Bitwarden `opt-level = "z"`+`lto = true`+`codegen-units = 1`이며 `bitwarden-crypto`만 `opt-level = 3`(주석 이유: 민감값 스택 복사 억제, 크기 약 0.1MB 증가), application-services `"s"`+`debug = true`+thin LTO, ferrostar `"s"`+thin LTO. matrix는 dev `debug = 0`과 `reldev` 프로파일(실기기 반복용)만 읽었다. 배포 단위: ferrostar `Package.swift:12-24`가 로컬 xcframework와 릴리스 URL+checksum을 분기한다. 실제 바이너리 크기는 측정하지 않았다. 예제 크기 측정은 글에서 직접 한다.

### 58 `mobile-threading-and-lifecycle`

- **근거 ID(목차):** [M3][M1]
- **이전 표 문구:** 외부 스레드에서 호출되는 객체(`&mut self` 불가, `Send+Sync`), 앱 수명 주기·백그라운드 제약, 콜백 경계 **+모바일 UI·프로세스 격리 소절** **+호스트 스레드↔코어 런타임 소절**
- **예제·사례:** JVM 스레드 풀에서 코어를 호출하는 테스트. 출처 [M3][M1].
- **추가 소절(2026-12-17, 근거 rust-architect-lessons.md §8.5–8.6):** 모바일 UI·프로세스 사례. GPUI는 `gpui_platform_ios`·`gpui_platform_web` 크레이트가 있으나 Android 플랫폼 크레이트는 `crates/` 목록에 없다(gpui `ae352876`). Servo는 Android·OHOS·aarch64에서 멀티프로세스를 **샌드박스 없이** 띄운다. 모바일에서 "프로세스 분리 = 격리"라고 쓰지 않고 분리·격리·자원 부족 처리를 구분한다.
- **추가 소절 "호스트 스레드와 코어 런타임의 연결"(2026-12-17, 근거 code-verification.md §17.3):** matrix는 `TaskHandle`로 spawn 결과를 호스트에 돌려주고(`client.rs:997,1027,1053`), wasm에서는 더미 `Handle`로 같은 코드를 컴파일한다(`runtime.rs`). Bitwarden은 Android에서 `JavaVM::from_raw`와 심볼 조회로 JVM을 얻는다(`android_support.rs:22,73-88`). 예제는 호스트에서 가능한 범위로 제한하고 "JVM·Android에서 실행한 것이 아님"이라고 쓴다.

### 59 `crate-selection-and-dependency-budget`

- **근거 ID(목차):** [C9][P3][A2]
- **이전 표 문구:** 크레이트 선택 기준, `cargo-audit/deny/vet`, 의존성 수 관리, Android의 크레이트 반입 정책과 비교
- **이전 표 문구:** 정책 파일 적용·CI
- **이전 제목:** 54. 공급망과 크레이트 거버넌스 (`supply-chain-and-crate-governance`) — [유지 확정]
- **다룰 내용(현재 안):** 크레이트 선택 기준, `cargo-audit/deny/vet`, 의존성 수 관리, Android의 크레이트 반입 정책과 비교.
- **예제·사례:** 정책 파일 적용 CI. 출처 [C9][P3][A2].
- **메모:** 시리즈 2 39편과 겹치므로 59편은 "도구·정책 설명"을 시리즈 2 39편에 위임하고, 모바일·TV 플랫폼 개발자 관점(크레이트 크기·AOSP 반입 정책 비교·서비스 단말의 의존성 예산)에 집중하도록 범위를 좁힌다.

### 60 `reading-public-rust-architectures`

- **근거 ID(목차):** [N19][N22]~[N24][N26][N31][N32]
- **이전 표 문구:** **공개 Rust 프로젝트의 구조 읽기**: Mullvad·Tauri·Typst·Bun·uv·Polars·Wasmer·샌드박스 3종(OpenShell·MXC·Monty)·Uzu 등을 크레이트·프로세스·오류·`unsafe`·경계 관점으로 읽고 원칙 15개로 정리
- **추가 소절 "읽기 틀 7항목"(2026-12-17, 근거 architecture-matrix.md):** 공개 프로젝트를 읽는 고정 틀로 (A) 계층·의존 방향 (B) 상태 소유·경계 타입 (C) 오류 전파 (D) 동시성·취소 (E) 영속화·호환성·버전 (F) 테스트 (G) 설계의 대가를 쓴다. 의존 방향은 Cargo.toml을 파싱해 직접 확인한다(예: Mullvad는 `talpid-*` → `mullvad-*` 의존이 `tunnel-obfuscation` 한 곳뿐, Servo는 `layout → script`).
- **이전 제목:** 55. 공개 Rust 프로젝트의 구조 읽기 (`reading-public-rust-architectures`) — [신규, 승인됨]
- **설명 순서:** 읽는 질문 목록 → 사례 표(Mullvad·Tauri·Typst·ntpd-rs·Bun·Polars·uv·Wasmer·Cranelift·OpenShell·MXC·Monty·Uzu·Pumpkin 등) → 원칙 15개(순수 코어+환경 포트, 신뢰 경계는 한 곳, `unsafe` 격리, 오라클을 설계의 일부로, fail-closed, 격리 교체 가능성, 한 코어 다중 바인딩 등) → 안티패턴(Xi의 프로세스 분리 실패 등).
- **원칙 문구(2026-12-17, rust-architect-lessons.md §5·7 반영):** 원칙 1은 "포트=trait"가 아니라 "의존 방향과 `unsafe` 소유를 크레이트로 가른다"(Helix `helix-core` vs kov/curl `curl-core`→`curl-os` 대조), 원칙 5에서 kov/curl은 "명세 추출 후 재설계"로 분리, 원칙 6은 "예외와 플랫폼 차이를 명시"(Mullvad `shutdown.rs`)로 쓴다. 판정표(확인·부분·정정·미검증)를 사례 표 옆에 싣는다.
- **소스 확인 반영(2026-12-17 소스 확인, code-verification.md §7·8):** `unsafe` 격리의 예로 Mullvad를 "모범"으로 들지 않는다(`forbid`/`deny` 0개, 경계 크레이트에 몰려 있을 뿐 강제 장치 없음). 강제 장치가 있는 예는 kov/curl(워크스페이스 `deny` + 모듈 opt-in + `curl-core` `forbid`)과 Bun·Servo(`deny` + 항목별 `#[expect(unsafe_code)]`). 사례 표에 Redox는 GitHub 저장소가 빌드 시스템이므로 커널(gitlab `redox-os/kernel`)을 기준으로 쓴다. Pumpkin은 wasmtime 기반 Wasm 플러그인 호스트 구조를 포함한다. Uzu의 바인딩은 uniffi·napi만 확인(pyo3는 미확인).
- **추가(2026-12-17, 근거 architecture-matrix.md §9):** 8개 저장소 비교표(계층·상태·오류·동시성·영속화·테스트·결정 기록·문서 불일치)를 본문의 중심 자료로 쓴다. 표의 "—"(미확인 칸)는 지우지 않고 남긴다. 문서-코드 불일치 4건(Mullvad, Servo, matrix, app-services)을 "문서도 가설로 읽는다" 사례로 쓴다.

### 61 `capstone-platform-service-and-sdk`

- **근거 ID(목차):** 전체
- **이전 제목:** 56. 캡스톤: 플랫폼 서비스와 SDK (`capstone-platform-service-and-sdk`) — [유지 확정]
- **다룰 내용(현재 안):** Rust 플랫폼 서비스(호스트·QEMU에서 실행 가능) + 공유 코어 SDK(UniFFI) + 미디어 요소를 D1–D10으로 설계·구현·검증.
- **검증:** 호스트·QEMU·JVM에서 CI 통합(Android 실기기·AOSP는 제외, 표기).
- **메모:** AOSP·실기기는 CI 밖이므로 호스트·QEMU·JVM에서 도는 모사 구성으로 만들고, 본문에 "AOSP에서 실행한 것이 아님"을 표기한다(확정).

### 새 편의 근거 (2026-12-20, 열람 확인)

- **11 `idiomatic-api-design`:** [L5] Rust API Guidelines 점검표.
- **12 `testing-basics`:** [L8] The Book 11장.
- **13 `std-io-process-network`:** [L9] `std::net`·`std::process` 문서.
- **14 `serialization-with-serde`:** [L7] serde.rs.
- **20 `async-with-tokio`:** [L6] Tokio 튜토리얼.
- **52 `latency-and-realtime-design`:** [Q3] Android 오디오의 우선순위 역전 회피 문서, [K9] Binder 꼬리 지연.
- **53 `state-persistence-and-power-loss`:** [Q4] SQLite 원자적 커밋(뒷부분은 요약만 확인, 집필 때 다시 읽는다), [Q5] `AtomicFile`.
- **54 `update-and-security`:** [Q6] AOSP A/B 업데이트. Android 10부터 Virtual A/B가 대체했으므로 집필 때 구분한다.
- **46–55편의 TV 제약:** 확인한 출처가 없는 설계 가정이다. 집필 때 공개 자료(예: Android TV 호환성 문서)로 뒷받침할 수 있는 항목을 찾고, 못 찾으면 가정으로 남긴다.
- **TV 단말 제약의 구체화(2026-12-21, 설계 가정):** 46–55편과 시리즈 2의 `legacy-mediad`가 같은 네 가지를 쓴다.
  - **저메모리 타깃:** 여러 상주 서비스가 적은 메모리를 나눠 쓴다. 할당자·런타임·의존성이 상주 메모리(RSS)에 주는 몫을 잰다(51편). 목표 수치는 근거가 없으므로 예제에서 정한 값이라고 밝힌다.
  - **크로스 툴체인:** 호스트가 아닌 aarch64·armv7 리눅스를 벤더 SDK·Yocto의 sysroot로 빌드한다(42편). 예제는 `cross`나 QEMU 사용자 모드로 실행 확인까지만 한다.
  - **FFI 경계의 패닉 안전성과 ABI 관리:** 앱 계층은 C·C++·C#(Tizen .NET [Q11], 원문 미확인)·JavaScript가 섞여 있고 서비스는 C ABI로 노출된다. Rust 패닉이 `extern "C"`를 넘지 않게 하고(cxx는 abort, UniFFI는 잡아서 오류로 바꾼다: survey-v2 §11.3), 구조체는 `#[repr(C)]`와 버전 필드로, 심볼은 버전으로 관리한다(24·38편).
  - **부팅·앱 실행 지연:** 서비스가 늦게 뜨면 화면·소리가 늦다. 첫 요청에 답하기까지의 시간과 초기화를 미루는 설계를 다룬다(47·52편).
- **G4의 적용 범위와 한계:** webOS OSE에서 Rust 플러그인이 가능한지 본 시험이며, LG 제품에 들어갔다는 근거가 아니다. 본문에서는 "TV 플랫폼 벤더가 Rust를 시험한 공개 사례" 이상으로 쓰지 않는다.
