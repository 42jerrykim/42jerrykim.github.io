# 추가 프로젝트 조사 (survey-v2, 2026-12-19)

사용자 요청 "관련 있는 모든 러스트 프로젝트를 철저하게 분석한 다음에 목차를 다시 만들어줘"에 따른 2차 조사 기록이다. "모든" 프로젝트는 불가능하므로 **목차에서 근거가 비어 있던 편**(S1 Part 0–5·Android·커널·`no_std`, S2 Part C 전체)에 대응하는 프로젝트를 골라 얕은 clone(`--depth 1`)으로 받았다. 빌드·테스트는 실행하지 않았다.

## 1. 읽은 깊이의 구분

- **A등급(코드+설계 문서+이력을 읽음):** 이전 라운드의 8곳(Mullvad, kov/curl, Binder, Servo, matrix-rust-sdk, application-services, gst-plugins-rs, rav1d). 이번 조사 대상 아님.
- **B등급(설계 문서·ADR·핵심 파일 일부를 읽음):** 이번에 아래 "B" 표시 항목. 코드 전체를 읽지 않았다.
- **C등급(구조 집계·파일 목록·부분 grep만):** 이번에 "C" 표시 항목. 결론은 "그렇게 보인다" 수준이다.

이번 조사에서 A등급은 없다. 따라서 "철저한 분석"이 아니라 **빈 곳에 근거를 채우는 1차 작업**이다.

## 2. 받은 저장소 (`C:\Jerry05\GitHub\rust-verify-src6\`)

| 저장소 | 커밋 | 등급 | 선정 이유(목차의 빈 곳) |
|---|---|---|---|
| AOSP `system/security`(keystore2 등) | `3d45d0d` | B | S1 28·40·41: Android의 실제 Rust 시스템 서비스 |
| AOSP `packages/modules/Virtualization` | `175a51b` | B(unsafe 정책)·C | S1 30: pVM·`no_std` 게스트·서비스 |
| AOSP `system/librustutils` | `9a8ccda` | C | S1 26: 소규모 라이브러리 형태 |
| mozilla/uniffi-rs | `b413da2` | B(ADR 0003·0004·0008) | S1 45–47, S2 30 |
| tock/tock | `ae0c864` | B(`UnsafeCode.md`, 캡슐) | S1 18–21, 16 |
| embassy-rs/embassy | `251511c` | B(executor README) | S1 20 |
| rust-vmm/vm-memory | `4837300` | B(`DESIGN.md`) | S1 39, S2 11 |
| cloud-hypervisor | `1b0c400` | C(device_model, seccomp grep) | S1 37·43 |
| cloudflare/pingora | `34bda86` | B(`internals.md`) | S1 37 |
| linkerd/linkerd2-proxy | `56500af` | C(`forbid(unsafe_code)` 집계) | S1 16, 43 |
| bytecodealliance/wasmtime | `ffb34fb` | B(architecture 문서) | S1 52, 16 |
| typst/typst | `1af45c6` | B(architecture 문서) | S1 52 |
| tauri-apps/tauri | `acbafd4` | B(`ARCHITECTURE.md`) | S1 52 |
| astral-sh/ruff | `1e93324` | C(salsa 의존 확인만) | S1 52 |
| dtolnay/cxx | `2e8802e` | B(book의 panic/Result 규칙) | S2 23·25 |
| google/crubit | `0ec3ab8` | B(`docs/design/design.md` 첫 부분) | S2 25 |
| google/autocxx | `2b30158` | C | S2 25 |
| rust-lang/rust-bindgen | `a2f8322` | C(book 목차) | S2 24 |
| mozilla/cbindgen | `2b757a2` | B(`docs.md` 처리 단계) | S2 24 |
| corrosion-rs/corrosion | `c4a90ea` | C | S2 26 |
| webmproject/CrabbyAvif | `107324c` | C(capi 구조) | S1 35, S2 16·28 |
| fish-shell/fish-shell | `0653080` | C(현황만) | S2 07·32·38 |
| slint-ui/slint | `41206dc` | C(compiler-internals 첫 부분) | S1 32 TV UI(후보) |

## 3. 자동 추출 요약(정규식 집계, 근사치)

`unsafe_lines`는 `unsafe ` 문자열이 든 줄 수이고 `unsafe fn`·`unsafe impl`·주석 속 단어까지 섞인다. 같은 방식으로 이전 라운드 수치와 비교는 가능하나 정밀하지 않다.

| 저장소 | Rust 줄 수 | `unsafe` 줄 | `forbid/deny(unsafe_code)` 파일 | `#[test]` | 비동기 모델 |
|---|---|---|---|---|---|
| linkerd2-proxy | 93,440 | 3(실제 `unsafe` 코드로 보이지 않음) | **70** | 347 | tokio, `async fn` 456 |
| pingora | 131,602 | 92 | 0 | 1,479 | tokio, `async fn` 1,941 |
| wasmtime | 741,597 | 3,578 | 1 | 2,520 | tokio 일부, `async fn` 1,379 |
| tock | 412,933 | 1,847 | 11 | 171 | 없음(`async fn` 0) |
| embassy | 652,737 | 3,518 | 0 | 681 | 자체 executor, `async fn` 4,591 |
| cloud-hypervisor | 206,518 | 582 | 0 | 1,520 | 스레드 중심(`thread::spawn` 49), `async fn` 35 |
| AOSP keystore2 포함 `system/security` | 39,142 | 80 | 0 | 279 | 스레드+조건변수(`async fn` 44는 binder 쪽 포함 불명) |
| AOSP Virtualization | 56,747 | 478 | 0 | 216 | 스레드 19, `async fn` 6 |
| uniffi-rs | 78,935 | 418 | 0 | 436 | 매크로 생성 |
| cxx | 24,420 | 534 | 0 | 54 | - |
| crubit | 251,304 | 12,466 | 2 | 296 | - (생성 코드 포함 추정) |
| fish-shell | 104,092 | 252 | 0 | 284 | 스레드 10 |
| slint | 432,441 | 1,663 | 11 | 2,491 | 스레드·tokio 일부 |
| ruff | 814,420 | 49 | 1 | 4,401 | salsa(증분 계산), `async fn` 0 |

## 4. 프로젝트별 발견(근거)

### 4.1 Android 서비스: keystore2 (`aosp-security/keystore2`)

- **서비스 형태:** `keystore2.rc`가 `user keystore`, `group keystore readproc log`, `rlimit memlock unlimited`, `class early_hal`로 선언한다(`keystore2.rc`). 즉 권한 분리·자원 한도는 init 선언에서 정한다.
- **패닉:** `keystore2_main.rs`가 `panic::set_hook`으로 패닉 메시지를 logcat에 보낸다. SQLite 로그 콜백 등록은 `// SAFETY: 아직 다른 스레드가 없고 …` 주석이 붙은 `unsafe` 한 곳이다.
- **오류:** `error.rs`는 `thiserror` 열거형 `Error`(Keystore `ResponseCode`, KeyMint `ErrorCode`, Binder 상태 포함)를 정의하고 "내부 함수는 `anyhow::Result`를 쓰고 전달할 때마다 컨텍스트를 붙인다"고 문서화한다. 경계에서 `into_logged_binder`가 `anyhow::Error`를 `binder::Status`로 바꾸며 `KEY_NOT_FOUND`만 로그에서 뺀다(`error.rs:171-186`). 즉 **내부는 풍부한 오류, 와이어는 고정된 코드 체계**의 두 층이다.
- **동시성:** tokio가 아니라 스레드+`Condvar`다. `async_task.rs`는 높음·낮음 우선순위 큐를 가진 워커 스레드를 필요 시 만들고 일이 끝나도 약 30초 머문 뒤 종료한다("성능과 자원 소비의 절충"이라고 주석). 낮은 우선순위 일은 높은 우선순위 큐가 비어야 처리된다.
- **워치독:** `watchdog/src/lib.rs`의 `WatchPoint`는 생성 시 기한을 등록하고 `Drop`에서 해제한다. `PhantomData<*mut ()>`로 `Send`를 막는다("WatchPoint must not be Send"). 호출부 다수가 `watchdog as wd`를 쓴다(`apc.rs`, `authorization.rs`, `database.rs`, `globals.rs`, `legacy_importer.rs`). 기기 대기 같은 긴 작업은 5분 타임아웃을 따로 준다(`globals.rs:470`). 보고 간격은 1초에서 최대 30초까지 5초씩 늘린다. **서비스 내부 워치독**의 구체 사례다(S1 38·41).
- **unsafe 정책:** `unsafe {` 140줄 대비 `// SAFETY` 주석 19줄(정규식 근사).

### 4.2 AVF(Virtualization)

- `unsafe {` 394줄 대비 `// SAFETY` 396줄로 **거의 모든 `unsafe`에 안전 주석**이 있다(정규식 근사, 한 주석이 여러 블록을 덮거나 그 반대일 수 있음). `no_std` 파일 20개, `guest/`에 게스트 서비스들, `libs/`에 `libfdt`·`libhypervisor_backends`·`libservice_vm_*` 등. 같은 AOSP에서도 저장소별 안전 주석 관행이 다르다(keystore2 19/140 대 AVF 396/394).

### 4.3 UniFFI의 ADR 흐름 (`docs/adr`)

- **0003(2021-01-13)**: 이전 설계가 인터페이스마다 전역 핸들 맵(잠금)을 둬 "네트워크 I/O로 메인 스레드를 막은 코드를 제품에 실수로 출하"했다는 경험이 결정 배경이다(본문에 Jira 링크). 옵션 4개 중 "인터페이스가 thread-safe임을 표시하면 잠금을 끈다"를 채택했다.
- **0004(2021-04-19)**: 한 걸음 더 나아가 "thread-safe가 아닌 인터페이스라는 개념 자체가 오해"이므로 `Send+Sync`를 강제한다(숨은 mutex를 없앤다).
- **0008(2023-10-18)**: 참조 해제(GC 허용, 지연 가능)와 자원 닫기(결정적, GC 이전)를 분리한다.
- 원칙 7(블로킹 금지)의 사례로 **라이브러리 설계가 숨은 락 때문에 호출자의 메인 스레드를 막았고 ADR로 고쳤다**는 이력이 확인된다(Status: 0005·0006·0009는 proposed).

### 4.4 unsafe 정책의 네 가지 형태

| 형태 | 사례 | 근거 |
|---|---|---|
| 문서로 의무화 | Tock `doc/UnsafeCode.md`: "모든 `unsafe` 사용에는 Safety 주석이 있어야 한다(MUST)", 선언·트레이트 구현·블록별 템플릿 | `UnsafeCode.md` |
| 구조로 격리 | Tock 캡슐 크레이트(`core`, `extra`, `aes_gcm`, `ecdsa_sw` 등)가 `#![forbid(unsafe_code)]`, `unsafe`는 커널 쪽에 모음 | 각 `src/lib.rs:5` |
| 전면 배제 | linkerd2-proxy: 93k줄에 `forbid(unsafe_code)` 70개 파일, `unsafe` 코드 사실상 없음 | `git grep` |
| 경계 문서화 + 미완 인정 | wasmtime: `wasmtime` 크레이트는 "거의 100% 안전한 API", 내부 크레이트 간 안전/비안전 경계는 "잘 정의되지 않았고 `unsafe`여야 할 메서드가 아닌 것도 있다"고 문서가 인정 | `docs/contributing-architecture.md` |

### 4.5 임베디드·VMM·서비스 구조

- **Embassy executor:** `alloc` 없이 태스크를 `static`으로 정적 할당, 고정 용량 자료구조 없음, 바쁜 폴링 없이 인터럽트/`WFE`로 슬립, 깨운 태스크만 폴링, 공정성(한 태스크가 독점 불가), 우선순위별 다중 executor 지원(`embassy-executor/README.md`). async를 `no_std`에서 쓰는 구체적 설계다.
- **vm-memory `DESIGN.md`:** "소비자 쪽 인터페이스만 정의하고 제공자 쪽은 정의하지 않는다", 주소 공간을 만들고 지우는 메서드는 트레이트에 두지 않아 소비자와 제공자(VMM)를 분리한다. crosvm·Firecracker의 코드에서 파생되어 VMM 중립으로 다시 정리했다고 명시한다.
- **Pingora `internals.md`:** Server가 Service를 띄우고 종료 이벤트를 전파하며, 서비스마다 기본적으로 자체 스레드풀/tokio 런타임을 갖고 서비스 간 워커를 공유하지 않는다(runtime group으로 공유 가능).
- **cloud-hypervisor:** `device_model.md`가 장치별 "빌드 시 설정/기본 활성/런타임 설정"을 표로 둔다. `seccomp` 관련 코드 467줄(grep).
- **Tauri `ARCHITECTURE.md`:** core·runtime·codegen·macros·utils 분리, 플랫폼 래퍼(TAO/WRY)는 별도 저장소로 둔다. Typst는 컴파일러를 syntax·eval·layout·realize·export별 크레이트로 분해한다. 두 문서 모두 "디렉터리별 역할" 서술이다.

### 4.6 FFI·상호운용 도구

- **cxx:** 규칙이 명시적이다. `extern "Rust"` 함수의 패닉은 메시지를 로그한 뒤 `std::process::abort`, C++ 쪽 예외가 `Result`가 아닌 곳으로 넘어오면 `std::terminate`. `Result`는 C++에서 예외로 변환된다(book `binding/result.md`).
- **crubit:** 목표를 "기존 C++ 코드베이스에서 Rust를 나란히 쓰는 것"으로 두고, **높은 충실도**를 위해 C++ API를 "Rust에서 관용적이거나 안전하지 않더라도" 노출해 작은 단계의 점진 이전을 쉽게 한다고 설계 원칙으로 적는다(`docs/design/design.md`).
- **cbindgen:** 4단계(parsing → loading → transformation → writing), `Option<&T>`를 `*const T`로 바꾸는 등 변환 패스(`docs.md`).
- **bindgen:** book 목차에 allowlist·blocklist·opaque·replacing-types·nocopy 등이 있다(내용은 읽지 않음).
- **CrabbyAvif:** `capi` 기능 플래그, `build.rs` 의존 `bindgen`·`cbindgen`, `src/capi/{decoder,encoder,gainmap,image,io}.rs`로 C API를 노출한다(`Cargo.toml:82-111`).
- **fish-shell:** 현 시점 추적 파일 중 C/C++ 파일은 `tests/fish_test_helper.c` 하나뿐이고 `crates/` 아래 22개 크레이트로 분리돼 있다(전환 완료 상태. 전환 과정의 이력은 얕은 clone이라 보지 못했다).

## 5. 이번 조사로 새로 보이는 것(목차 반영 후보)

1. **서비스 내부 감시의 구체 설계(워치독)**: keystore2 `WatchPoint`. S1 38·41에 사례로 반영.
2. **오류의 두 층**(내부 풍부, 와이어 고정): keystore2. S1 40, S2 09.
3. **라이브러리가 호출자의 블로킹을 만든 사례와 ADR 이력**: UniFFI 0003·0004. S1 47, 원칙 7 보강.
4. **unsafe 정책의 네 형태**: 문서·구조·전면 배제·미완 인정. S1 16과 S2 13의 중심 사례. 이전에는 "unsafe 예산"만 있었고 정책 형태 비교는 없었다.
5. **FFI 규칙의 명시**: cxx의 패닉·예외 규칙, crubit의 "충실도 우선" 철학. S2 23·25.
6. **소비자/제공자 분리**: vm-memory. S2 11, S1 39.
7. **`no_std` async**: Embassy. S1 20.

## 6. 한계

- 위 B/C 등급 읽기로는 각 프로젝트의 "설계 철학"을 완전히 분석했다고 할 수 없다. 대부분 설계 문서의 한 부분과 파일 목록이다.
- `unsafe`·`SAFETY` 수치는 정규식 근사이며 매크로 생성 코드와 주석 관행 차이를 구분하지 못한다.
- 미조사: Ladybird의 Rust 이행, Android Bluetooth(Gabeldorsche), Chromium의 Rust, Theseus/Redox 상세, Deno, Cranelift 내부, Dioxus·Bevy 등.
