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

## 7. 2차 조사 (2026-12-19): 근거 없던 편 채우기

`C:\Jerry05\GitHub\rust-verify-src7\`에 얕은 clone 15개: miri `cbe92af`, loom `d450c26`, proptest `70cf37d`, cargo-fuzz `987039d`, cargo-vet `540fa98`, cargo-deny `20320c6`, rustsec `8651752`, jni-rs `f396f5a`, postcard `0b0a040`, prost `894f4a7`, uutils/coreutils `b5d7b3f`, sudo-rs, zbus `6855c3b`, min-sized-rust `24233f9`, AOSP `system/tools/aidl` `a73091e`. 기존 사본(linux, tock, Mullvad 등)의 프로파일·린트도 함께 훑었다. 등급 기준과 한계는 §1과 같다(B: 설계 문서·핵심 파일 일부, C: 집계·목록).

### 7.1 검증·퍼징 도구의 한계 명시 (S1 49) — B

- **Miri README:** "Miri는 코드가 *건전(sound)* 함을 보장할 수 없다. 특정 실행(예: 테스트 모음)이 UB를 일으키는지만 말해 준다. UB를 찾으면 확실히 불건전하나, 못 찾았다고 건전한 것은 아니다". 플랫폼 API·FFI 대부분을 지원하지 않으며(`unsupported operation: can't call foreign function`), 동시성 비결정성은 여러 실행을 탐색하는 옵션이 따로 있다(`README.md:70-90,139-146,210`). nextest와 쓰면 프로세스당 테스트라 같은 자원을 두고 경쟁하는 테스트 사이의 경합은 못 잡는다(`:201`).
- **loom:** C11 메모리 모델 아래에서 가능한 동시 실행을 "많이" 돌려 순열한다. 상태 폭발을 줄이는 기법을 쓰고, `LOOM_MAX_PREEMPTIONS`(선점 횟수 상한)와 모델링 스레드 상한 `MAX_THREADS`를 두며 "인터리빙 수는 스레드 수에 지수적"이라고 `lib.rs`가 적는다(`src/lib.rs:275-334`). 즉 **상한을 둔 탐색**이다.
- **cargo-fuzz:** libFuzzer 기반, x86-64/Aarch64 Unix에서만, nightly 필요. 퍼징 대상 파일 수(`*fuzz*.rs`, 근사): cloud-hypervisor 42, uutils 26, crosvm 14, rustls 9, Pumpkin 9, ripgrep 1. CI에 퍼징 워크플로가 있는 곳은 rustls·uutils뿐이다(워크플로 파일명에 `fuzz` 포함 여부로 확인).
- 이 조합은 S1 49의 "무엇을 잡고 무엇을 못 잡는가" 표의 근거가 된다.

### 7.2 공급망 도구와 정책 (S1 51, S2 37) — B

- **cargo-vet(`book`):** 동기를 "crates.io 등 낮은 마찰의 재사용이 취약점을 들일 수 있는 행위자를 넓힌다. 정직한 실수·의도적 공급망 공격·초기 버전·업데이트·새 유지보수자 모두 경로"로 서술한다. 구성: audit 기준·항목·가져오기(importing audits)·정책·신뢰할 게시자·와일드카드 항목·CI 구성(`book/src/*.md` 목록).
- **cargo-deny:** advisories·licenses·bans(금지 크레이트와 같은 크레이트의 복수 버전 탐지)·sources 검사.
- **Tock `doc/ExternalDependencies.md`:** 커널 바이너리는 표준 라이브러리 외 외부 의존성을 **원칙적으로 두지 않는다**("저장소만 감사하면 되도록" 안전을 위해). 예외는 사례별이며 선정 기준은 중요 기능 제공·프로젝트 이해 가능성·하위 의존성 제한("적을수록 수용 가능성↑, 임계값은 없고 사례별 평가")이다. 승인된 예외는 `tock-registers`, `flux-rs`로 문서에 열거. 보드·캡슐 전용 의존성은 별도 규칙.
- **sudo-rs:** `docs/audit/`에 외부 감사 보고서 2건(펜테스트 2025, 코드 리뷰 2023), `docs/sudo-cve.md`에 과거 sudo CVE를 "sudo-rs에 관련될 수 있는가"로 분류한 표, `Cargo.toml`에 `unsafe_op_in_unsafe_fn = deny`, `clippy::undocumented_unsafe_blocks = warn`. 정형 증명 파일 `proofs/sudoers.mlw`(Why3 확장자로 보이나 내용은 읽지 않음). `unsafe` 줄 254(근사), `forbid(unsafe_code)` 7개 파일.
- 도구 3종(vet·deny·audit)은 **서로 다른 질문**(누가 봤는가·라이선스/중복·알려진 취약점)에 답한다는 점이 정리된다. AOSP의 크레이트 반입 정책은 이번에도 읽지 못했다.

### 7.3 차분 테스트의 규모 사례: uutils (S2 17·18) — B

- 목표: GNU coreutils의 drop-in 대체. README가 "stdout과 종료 코드를 정확히 일치"를 목표로 적고 차이는 문서화한다(`README.md:27-34`).
- CI `GnuTests.yml`이 **GNU의 자체 테스트 스위트**를 uutils 바이너리에 돌린다(`util/run-gnu-test.sh`). 결과 JSON을 기본 브랜치의 이전 결과와 비교해 PR이 pass/fail/error/skip을 얼마나 바꾸는지 보고하며(`util/compare_gnu_result.py`), 간헐 실패 목록(`ignore-intermittent.txt`)에 있는 실패만이면 에러로 처리하지 않는다. 기준 결과는 `gnu-reference` 브랜치(코드 없이 결과만)에 게시한다(`GnuTests.yml:17,32,365-382`).
- **"동등해질 수 없는 테스트"를 명시적으로 제외한다:** `util/gnu-unfixable-tests.txt`(실질 항목 6줄 근사). 사유: 이 테스트들은 관찰 가능한 동작이 아니라 GNU 소스에 gdb 중단점을 걸거나 특정 libc 진입점을 `LD_PRELOAD`로 끼워 호출 여부를 보는 것이라 "통과하려면 사용자가 보는 것을 고치는 게 아니라 내부를 GNU처럼 바꿔야 한다". 이 목록은 추적 저장소가 통과율을 계산할 때 쓴다. `util/gnu-patches/`로 일부 테스트에 패치(오류 메시지 통일 등)를 적용.
- **TOCTOU·안전 탐색 검증:** `util/check-toctou.sh`가 `strace`로 "보안상 민감한 작업을 경로 기반 syscall 둘로 쪼개지 않는지"(예: `stat()` 후 `open()`)를 검증하고, `check-safe-traversal.sh`는 재귀 탐색이 `openat()` 계열을 쓰는지 본다.
- 이는 S2 17의 "허용 가능한 차이 정의"(제외 목록+사유)와 "차분 테스트의 회귀 게이트"(이전 결과 대비)의 구체 사례다. 소스가 GNU C라서 오라클이 "공개 테스트 스위트"라는 점이 kov/curl(자체 인벤토리), rav1d(meson 스위트)와 다른 형태다.

### 7.4 와이어·인터페이스 호환 (S2 12) — B/C

- **postcard `wire-format.md`:** v1.0.0부터 와이어 포맷이 안정이며 "포맷의 깨지는 변경은 라이브러리의 깨지는 변경이므로 2.0.0과 새 명세가 필요"하다. **자기 기술적이지 않아** 송수신이 공통 스키마(주로 공유 Rust 타입 크레이트)를 가정해야 하고, 스키마 개정 간 앞뒤 호환은 포맷의 범위 밖이라 사용자가 책임진다.
- **AIDL(`aosp-aidl`):** `aidl_checkapi.cpp`가 이전 버전과 새 버전의 타입·어노테이션·상수가 호환되는지 비교하는 함수들(`are_compatible_types`, `have_compatible_annotations`, `are_compatible_constants`)을 갖고, `aidl_api/`에 동결된 인터페이스 정의를 둔다. Rust 백엔드는 `generate_rust.cpp`(1,553줄), `aidl_to_rust.cpp`, `build/aidl_rust_source_provider.go`로 구현된다. 즉 **호환 검사를 도구가 한다**(내용 전체는 읽지 않음, 목록과 함수명 수준).
- prost는 clone만 했고 내용은 읽지 않았다(C).

### 7.5 FFI·JNI (S1 29) — C

- jni-rs: README는 "JVM·Android용 네이티브 메서드를 Rust로 구현, Rust에서 Java 호출, JVM 임베딩"을 기능으로 적는다. 로컬 참조 프레임(`with_local_frame`)을 쓰는 코드와 벤치(`jni_noop_with_local_frame`)가 있다. 안전 모델·수명 규칙은 읽지 않았다.

### 7.6 자원 예산: 릴리스 프로파일 설정 비교 (S1 42, S2 15) — B(프로파일 grep)

기존 clone 사본과 이번 사본의 루트 `Cargo.toml` `[profile.release]`를 읽었다(발췌, 일부는 주석 때문에 잘렸다).

| 설정 | 사용 저장소 |
|---|---|
| `opt-level = "s"` | Mullvad, application-services, cloud-hypervisor(주석: "CPU 집약 데이터 경로는 속도로 최적화"), Tauri, sudo-rs |
| `opt-level = "z"` | Tock(커널·캡슐), min-sized-rust 예제 |
| `panic = "abort"` (release) | bun, kov/curl, ntpd-rs, redox-kernel, rav1d, crosvm, tokei, Tauri, Tock, coreutils, Firecracker. 반대로 `panic = 'unwind'`는 gst-plugins-rs |
| release에서 `overflow-checks` 유지 | crosvm(`overflow-checks = true`), fish-shell(`overflow-checks = true`) |
| `lto = "fat"` 또는 `true` + `codegen-units = 1` | bat, fd, hyperfine, zoxide, uv(`fat`), cargo-deny, rustsec, Tauri, Mullvad 등 다수 |
| 크레이트별 선택적 최적화 | Mullvad("차이를 만드는 패키지만 선택적으로"), Polars("SQL 파서는 콜드 경로"), ruff(`codegen-units`를 크레이트별로 조정) |

- 이전 라운드에서 "릴리스에서도 `overflow-checks`를 켜 두는 예"는 없었는데 crosvm·fish-shell이 확인된다. 릴리스 의미 차이(S1 02, 원칙 10) 편의 사례로 쓸 수 있다.
- 크기 절감 기법의 표준 목록은 min-sized-rust README(`strip`, `opt-level="z"`, `lto`, `codegen-units=1`, `panic="abort"`)이며 우리가 수치를 재현한 것은 아니다.

### 7.7 unsafe 정책에 대한 추가 사실 (신규 unsafe 정책 편, S1 16) — B

- **Linux `rust/kernel`:** `Documentation/rust/coding-guidelines.rst`가 `// SAFETY:` 주석 의무를 서술하고 `# Safety` 섹션(호출자·구현자 계약)과 구분한다(`:133-186`). 최상위 `Makefile`이 `-Wclippy::undocumented_unsafe_blocks`를 켠다(`Makefile:509`). 수치: `rust/kernel` 83개 `.rs` 파일, `// SAFETY` 주석 2,309줄 대 `unsafe {` 1,926줄(정규식 근사).
- **린트 이름이 등장하는 파일 수(`git grep -l`):** crosvm 54, Firecracker 54, Mullvad 15, vm-memory 9, Pumpkin 6, sudo-rs 6, cloud-hypervisor 4, ntpd-rs 2, rav1d 2, 그 외 bun·kov/curl·Linux·Zed·just·gst-plugins-rs·AVF·keystore2·Embassy·Tock 각 1. 파일 수가 크다고 해서 이 린트를 강제하는 것은 아니다(허용 표기 `#[allow(...)]`도 같은 이름을 포함). 정확한 강제 여부는 저장소별로 확인이 필요하다.

### 7.8 아직 근거 없는 편(2차 후)

- S1: 01–15·17(언어 기초·동시성: 사례 필수는 아님), 22·23·25(커널: Documentation/rust 목록과 `rust/kernel` 수치만, 설계 읽기는 안 함), 33(임베디드 Linux 빌드: Yocto 레시피 미조사), 27·29(AIDL Rust·JNI: 도구 쪽만 봄, 서비스 코드 안 읽음).
- S2: 14·15(저사양 단말 재설계는 §7.6 프로파일 비교뿐), 21, 27·28(혼합 CI·AOSP 점진: Chromium·AOSP 빌드 통합 미조사), 34·35·36(조직·인증: 저장소 근거 없음, 웹 문서 인용 필요), 18(성능 동등성: kov/curl `perf.md` 외 추가 없음).

## 8. 3차 조사 (2026-12-19): 커널·AIDL·Yocto·혼합 CI·조직

새 사본: `rust-verify-src7\aosp-binder`(`frameworks/native`의 `libs/binder/rust`만 sparse), `oe-core`(openembedded-core, `meta/recipes-devtools/rust`·`classes-recipe`만 sparse, `2351ed5`). 기존 Linux 사본에 `drivers/gpu/nova-core`·`drm/nova`·`drm/tyr`를 sparse로 추가했다(`db76e4b`, 2026-12-16). 웹 근거는 검색 결과 요약만 읽은 것이므로 **○**(원문 미확인)로 표시한다. 빌드·테스트 미실행.

### 8.1 Linux Rust 설계 (S1 22·23·25) — B

- **계층 정책:** `Documentation/rust/general-information.rst:67-82`는 "추상화(abstraction)"와 "바인딩(binding)"을 구분하고 "잎(leaf) 모듈(예: 드라이버)은 C 바인딩을 직접 쓰지 않고 서브시스템이 as-safe-as-possible 추상화를 제공해야 한다"고 적는다. `no_std`(`core`만 링크, `std` 불가), 문서는 `rustdoc`(`make LLVM=1 rustdoc`), `CLIPPY=1`로 추가 린트.
- **규모:** `rust/kernel`은 83개 `.rs` 파일 62,930줄. 모듈 예: `sync/`(`lock`, `lockdep`, `locked_by`, `arc`, `aref`, `rcu`, `srcu`, `completion`, `condvar`, `set_once`, `atomic`), `device`, `driver`, `devres`, `io/register`, `dma`, `irq`, `drm/`, `gpu/`, `list/`, `maple_tree`, `pci` 등. `pin_init` 참조 파일이 62개.
- **수명 주기를 타입 상태로:** `rust/kernel/device.rs:44-72,167`: `pub struct Device<Ctx: DeviceContext = Normal>(Opaque<bindings::device>, PhantomData<Ctx>)`. 문서가 "컨텍스트는 이 참조가 유효한 범위를 나타낸다. 예컨대 `Bound`는 `Device<Bound>` 참조가 존재하는 동안 장치가 드라이버에 바인딩되어 있음을 보장한다", 다른 컨텍스트는 `Normal`·`Core`·`CoreInternal`·`BoundInternal`. `Device::from_raw` 호출자가 올바른 컨텍스트를 고를 책임이 있고 `as_bound()`는 `unsafe`(`:185-191`). 즉 **"언제 이 참조를 써도 되는가"를 제네릭 인자로 나타낸다**(S1 03·13·23의 타입 상태 사례).
- **레지스터 모델링:** `rust/kernel/io/register.rs`의 `register!` 매크로가 "직관적이고 읽기 쉬운 문법"으로 레지스터를 선언한다(`:5-21`). `devres.rs`는 커널 devres(장치 자원 관리)를 추상화한다.
- **드라이버 규모와 `unsafe` 비율(정규식 근사, `unsafe ` 포함 줄 수 / 줄 수):**

| 드라이버 | 줄 수 | `unsafe` 줄 | 비율 |
|---|---|---|---|
| nova-core(NVIDIA GPU) | 19,223 | 103 | 0.54% |
| tyr(Arm Mali DRM) | 5,381 | 6 | 0.11% |
| drm/nova | 327 | 2 | 0.6% |
| binder | 10,476 | 209 | 2.0% |
| samples/rust | 2,225 | 8 | 0.4% |

  잎 드라이버(nova-core·tyr)는 `unsafe` 비율이 낮고, C 서브시스템과 맞닿은 Binder는 상대적으로 높다. 이는 위 "잎은 바인딩을 직접 쓰지 않는다" 정책과 방향이 일치하나 비율은 근사이며 `unsafe fn` 선언을 포함한다.
- **nova-core 구조:** 모듈 `falcon`, `fb`, `firmware`, `fsp`, `gpu`, `gsp`, `irq`, `mctp`, `mm`; 칩 세대별로 HAL을 분리한다(`fb/hal/{tu102,ga100,ga102,gb100,gb202,gh100}.rs`, `falcon/hal/{tu102,ga102}.rs`, 트레이트 `FbHal`이 `read_sysmem_flush_page`·`write_sysmem_flush_page`(실패 가능, 주소가 레지스터에 안 맞을 때) 등을 정의, `fb/hal.rs`). 즉 **하드웨어 세대 차이를 트레이트로 격리**한다.
- **Tyr:** `driver`, `file`, `fw`(+`parser`), `gem`, `gpu`, `mmu`(+`address_space`), `regs`, `slot`, `vm` 모듈(`tyr.rs`). 이름 유래 주석과 `kernel::module_platform_driver!` 사용.
- **실험 종료:** 2025-12 `[PATCH] rust: conclude the Rust experiment`(Miguel Ojeda)가 "메인테이너 서밋이 실험 종료로 판단"한 것으로 보도된다 ○ [lkml](https://lkml.iu.edu/hypermail/linux/kernel/2512.1/06411.html), [LWN](https://lwn.net/Articles/1050174/). GCC/LLVM 혼합 등 일부 빌드 조합은 여전히 실험적이라는 언급이 있다 ○.

### 8.2 AOSP Binder Rust 라이브러리와 AIDL (S1 27·29) — B

- `libs/binder/rust`: `src/`(`binder.rs`, `binder_async.rs`, `error.rs`, `native.rs`, `parcel/`, `proxy.rs`, `service.rs`, `state.rs` 등) 6,135줄, `unsafe` 줄 247, `// SAFETY` 줄 65(근사). 별도 크레이트 `binder_tokio`, `rpcbinder`, `sys`(bindgen), `tests/`와 `parcel_fuzzer`.
- **async와 Binder 스레드의 상호작용:** `binder_tokio/lib.rs`는 tokio의 `spawn_blocking` 풀을 AIDL 비동기 트레이트의 제네릭 인자 `Tokio`로 쓴다. `get_interface`/`check_interface`/`wait_for_interface`는 **Binder 트랜잭션을 처리하는 중이면(`binder::is_handling_transaction()`) 풀로 보내지 않고 직접 호출**한다(`:41,67,91`). 주석: "`is_panic` 분기는 Android가 `panic = abort`로 컴파일하므로 실제로는 도달 불가". 폴링 5초인 `get_interface`는 `#[deprecated]`.
- **스레드 풀:** `start_thread_pool`을 부르지 않으면 콜백·`link_to_death`가 "조용히 동작하지 않는다(콜백은 큐에 쌓이나 호출할 스레드가 없다)", 풀 최대 스레드 기본 15, 추가 호출로는 늘리기만 가능(`src/state.rs`).
- **AIDL Rust 백엔드:** `system/tools/aidl`의 `generate_rust.cpp`(1,553줄), `aidl_to_rust.cpp`, `build/aidl_rust_source_provider.go`; 생성 코드는 `getInterfaceVersion`·`getInterfaceHash`를 포함한다. 호환성 검사(`aidl_checkapi.cpp`)는 §7.4.
- **JNI:** jni-rs(§7.5)는 로컬 참조 프레임을 사용한다. 안전 모델은 읽지 않았다(C).

### 8.3 Yocto에서의 Rust 빌드 (S1 33) — B

`openembedded-core`(`2351ed5`, 2026-12-17):
- 레시피: `rust_1.100.1.bb`, `cargo_1.100.1.bb`, `libstd-rs_1.100.1.bb`(별도 레시피), `rust-source_1.100.1.bb`, `rust-cross-canadian`, `rust-snapshot.inc`(스냅샷 부트스트랩). 클래스: `cargo.bbclass`, `cargo_common.bbclass`, `cargo_c.bbclass`, `cargo-update-recipe-crates.bbclass`, `ptest-cargo.bbclass`, `rust-target-config.bbclass`, `kernel-yocto-rust.bbclass`, `module-rust.bbclass`.
- **재현성:** `CARGO_BUILD_FLAGS = "-v --frozen --target ${RUST_HOST_SYS} --profile=${CARGO_PROFILE} --manifest-path=…"`(`cargo_common.bbclass:40`). `--frozen`은 네트워크 접근을 막고, 의존 크레이트는 bitbake가 가져와 로컬 미러로 vendoring한다(`:35,90`). `Cargo.lock`이 바뀌어야 하면 오류를 내므로 `cargo update --offline -p …`로 레시피 쪽에서 처리하는 경로가 있다(`:208-221`). `-sys` 크레이트가 C 코드를 vendoring하는 대신 시스템 라이브러리를 쓰게 환경을 설정(`:261`).
- **README의 함정:** `TARGET_SYS`는 `BUILD_SYS`와 달라야 한다(Rust가 타깃별 설정을 추적하는 방식 때문, cargo 이슈 3349 인용). `-sys` 패키지는 호스트·타깃 모두 `RDEPENDS`가 필요.
- **테스트:** `ptest-cargo.bbclass`가 테스트 바이너리를 별도로 빌드(`cargo build --tests --message-format json-render-diagnostics`)하고 목록을 만들어 설치한다. 주석: "생성된 테스트 바이너리 이름이 결정적이지 않다(cargo 이슈 1924)".

### 8.4 혼합 빌드·CI (S2 26·27·28) — B/C

- **cxx CI(`ci.yml`):** Windows MSVC(nightly)·`clang++` 조합, WASI(`wasi-sdk`) 빌드(`:167`), `--cfg compile_error_if_std`(std 없이)와 `--cfg compile_error_if_alloc --cfg cxx_experimental_no_alloc`(alloc 없이) 변형, UI 테스트(컴파일 오류 메시지)는 ubuntu에서만(`skip_ui_tests`), 별도 `buck2.yml`. **sanitizer로 C++와 Rust를 섞어 돌리는 구성은 읽지 못했다.**
- **Corrosion CI(`test.yaml`):** Windows Ninja/MSVC에서 amd64·x86·arm64 교차, MinGW(GNU) 조합, 생성기(Ninja 등) 매트릭스, `linux.yaml`, `visual_studio.yaml`. 크로스 컴파일은 `Rust_TOOLCHAIN`과 CMake 프리셋으로 지정.
- AOSP 빌드 규칙 ○ [source.android.com](https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-modules): `rust_*`는 `cc_*`와 유사한 속성, `rust_ffi`(정적·공유)는 C 호환 라이브러리와 `export_include_dirs`, 의존은 `rustlibs` 권장, **Product·VNDK·Recovery 이미지는 미지원, Vendor는 제한적**.

### 8.5 조직·교육·인증·규제 (S2 34·35·36) — §9에서 원문 대조(✔/정정/○ 표시)

- **교육(원문 일치, §9):** Comprehensive Rust는 Android 팀이 만든 무료 다일 과정이며 C/C++/Java 경력자를 대상으로 한 교실 수업 중심이다. Google 보고: 500명 이상 수강, 96%가 "시간을 들일 가치가 있다"에 동의, 3개월 뒤 Rust 코드를 쓰고 리뷰할 수 있다고 응답. 2023년에 외부 업체(Immunant)가 대부분의 수업을 진행 ○ [Google Security Blog](https://security.googleblog.com/2023/09/scaling-rust-adoption-through-training.html), [과정 사이트](https://google.github.io/comprehensive-rust/).
- **리뷰·반입 정책(Chromium) — 원문 대조 후 정정(§9):** 현재(HEAD) `docs/rust/README.md`는 Rust 사용에 별도 승인이 필요 없고 "그저 또 하나의 도구"로서 일반 코드 오너 승인만 거친다고 적는다. 크레이트는 `//third_party/rust/chromium_crates_io`에 vendoring되고 `gnrt`로 관리, 새 크레이트 CL은 `OWNERS-review-checklist.md`의 승인을 받는다. **`cargo vet` 의무·`PRESUBMIT` 강제는 읽은 HEAD 문서에 없다(이전 스냅샷에서 본 내용이며 현재 상태로 단정 불가). `unsafe`도 별도 승인 그룹 없이 로컬 오너가 리뷰한다**(`docs/rust/unsafe.md`: `allow_unsafe = true` 옵트인, 모든 `unsafe`에 `SAFETY:` 주석, 안전 주석 강제 clippy 린트는 계획 단계). 서드파티는 `gnrt_config.toml`의 그룹(`safe`·`test`·`sandbox`)과 "rule of 2" 위반 시 `sandbox`로 옮기는 규칙 ✔ [Chromium docs/rust/README.md](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/rust/README.md), [unsafe.md](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/rust/unsafe.md), [importing new crates](https://chromium.googlesource.com/chromium/src/+/HEAD/third_party/rust/README-importing-new-crates.md).
- **규제 — 원문 대조 후 정정(§9):** CISA 경보 "New Guidance Released for Reducing Memory-Related Vulnerabilities"는 2025-06-24, CISA가 NSA와 함께 낸 것 ✔ [CISA 경보](https://www.cisa.gov/news-events/alerts/2025/06/24/new-guidance-released-reducing-memory-related-vulnerabilities). **CSI 본문 PDF는 403이라 읽지 못해 "C#·Go·Java·Python·Rust·Swift 예시"와 "로드맵에 단계·날짜·교육 포함"은 여전히 ○.** 로드맵 시한은 "Product Security Bad Practices" v2.0(개정 2025-01-17)에 "기존 제품은 **2025년 말까지** 메모리 안전 로드맵을 공개해야 한다(should)"로 적혀 있고(이전에 적은 2026-01-01은 틀림), 문서가 스스로 "비구속"이라 밝히며, 지원 종료일이 2030-01-01 이전인 제품은 예외, 우선순위는 네트워크 접점·암호 코드 같은 핵심 구성요소 ✔ [Product Security Bad Practices](https://www.cisa.gov/resources-tools/resources/product-security-bad-practices). 읽은 페이지 어디에도 Rust 이전을 요구하는 문구는 없다.
- **인증 — 원문 대조 후 정정(§9):** Ferrous Systems 블로그(2023-11-08)와 GitHub README는 ISO 26262 ASIL D·IEC 61508 **SIL 4**로 qualified라 적고, Ferrocene 26.02.0 블로그(2026-02-15)는 ISO 26262 ASIL D·IEC 61508 **SIL 3**·IEC 62304 Class C로 적으며 SIL 4와 DO-178C DAL C는 고객이 인증을 추진하는 목표로 서술한다. 사유 설명은 없다 → **출처 간 불일치, 최신 블로그 기준 SIL 3이나 확정하지 않는다.** 인증 기관은 TÜV SÜD(2023년 10월 29일 통보). `core` 부분 집합은 26.02.0에서 IEC 61508 SIL 2·ISO 26262 ASIL B, 인증 함수 수 2,903→5,169개로 확대. 릴리스별 qualification 상태는 따로 확인해야 하고 지원 타깃 목록은 공개 페이지에 없으며 qualification 문서는 고객 전용이다. Business Wire 보도자료는 403으로 읽지 못해 "2025-12 core SIL 2 인증" 날짜는 미확인 ✔ [Ferrous 블로그 2023](https://ferrous-systems.com/blog/officially-qualified-ferrocene/), [Ferrocene README](https://github.com/ferrocene/ferrocene), [26.02.0](https://ferrous-systems.com/blog/ferrocene-26-02-0/).

### 8.6 AI 보조 이식의 검증 (S2 21·22·17) — ✔(원문 대조, §9)

- Ladybird는 LibJS의 렉서·파서·AST·바이트코드 생성기를 약 2주에 C++에서 Rust로 이식했고(약 25,000줄), 이식 후 바이트코드 출력이 test262 52,898개와 Ladybird 자체 테스트 12,461개에서 C++ 구현과 일치해 회귀가 없었다고 보고한다. 사람이 무엇을·어떤 순서로·Rust 코드가 어떤 모양이어야 하는지를 정했고 수백 개의 작은 프롬프트로 에이전트를 조종했으며 Claude Code와 Codex를 썼다. C++를 버리는 것은 아니며 주 개발 언어는 C++로 남는다 ○ [Ladybird 공지](https://ladybird.org/posts/adopting-rust/), [The Register](https://www.theregister.com/2026/02/23/ladybird_goes_rusty/). 수치는 검색 요약에서 가져왔고 공지 원문을 읽어 확인하지 않았다.
- 이 사례의 검증 방식(공개 테스트 스위트 + 출력 일치)은 uutils(§7.3)와 같은 오라클 형태다.

### 8.7 남은 빈틈(3차 후)

- S1 01–15·17(언어 기초): 오픈소스 프로젝트 사례가 필수가 아니며 공식 문서와 직접 실행한 예제가 근거다.
- S2 18(성능 동등성): kov/curl `perf.md`·rav1d `benchmark.py`·uv의 PR 측정 외 추가 없음.
- S2 14·15: 서비스·저사양 재설계는 keystore2·프로파일 비교·Embassy로 부분 충족.
- 웹 근거(§8.5·8.6)는 모두 ○이며 원문 대조 전에는 본문에 단정하지 않는다.

## 9. 웹 근거 원문 대조 (2026-12-19)

§8.1·8.4~8.6의 ○ 항목을 1차 문서로 대조했다. 읽기는 `web-fetch` 서브에이전트가 했고 원문은 페이지 요약으로 전달되므로 문구는 그대로가 아니다. 읽지 못한 것은 "미확인"으로 남긴다.

| 주장 | 출처(읽음) | 결과 |
|---|---|---|
| Ladybird: LibJS 렉서·파서·AST·바이트코드 생성기 이식, 약 25,000줄, 약 2주, test262 52,898개·자체 테스트 12,461개 회귀 0, Claude Code·Codex 사용, C++가 주 언어 유지 | [ladybird.org/posts/adopting-rust](https://ladybird.org/posts/adopting-rust/) (2026-02-23, Andreas Kling) | **일치.** 추가 사실: 요구 조건이 "C++와 Rust 파이프라인의 바이트 단위 동일 출력", 둘을 동시에 돌려 브라우징 중 모든 JS의 출력 동일성을 검사하는 **lockstep 모드**, 초기 번역 뒤 서로 다른 모델로 **적대적 리뷰 여러 번**, Rust 코드를 일부러 C++ 패턴(레지스터 할당 등)과 닮게 작성, 아직 관용적이지 않으며 C++ 파이프라인 폐기 뒤 정리 예정, JS 벤치마크 회귀 없음, PR 8104 |
| Google 교육: 500명 이상, 96% "시간을 들일 가치", 3개월 뒤 코드 작성·리뷰 가능, Immunant | [Google Security Blog, 2023-09-21 (모바일 판)](https://security.googleblog.com/2023/09/scaling-rust-adoption-through-training.html?m=1) | **일치.** 추가: 3개월 응답은 정성적(비율 없음)이며 2022 대규모 설문과 일치, 30명 넘는 Googler가 강의, 대상은 C/C++/Java 2~3년 경력, 3일 기본(하루 5시간)+Android 반일·베어메탈 하루·동시성 하루, **매크로와 unsafe는 상세히 다루지 않는다**(일반 데스크톱 판은 본문이 비어 읽히지 않았음) |
| Linux "experiment 종료" 패치 | [LKML](https://lkml.iu.edu/hypermail/linux/kernel/2512.1/06411.html) | **일치.** Miguel Ojeda, 2025-12-12. `Documentation/rust/index.rst`의 "The Rust experiment" 섹션 삭제(18줄). 이유: 이미 일부 배포판과 수백만 Android 기기에서 프로덕션이라 사실과 안 맞음. "2025 Maintainers Summit에서 실험이 종료된 것으로 판단"(LWN 1049831 인용), "모든 설정·아키텍처·툴체인에서 동작한다는 뜻은 아니다", GCC+LLVM 혼합은 "아직 꽤 실험적" |
| AOSP 빌드 규칙 | [android-rust-modules](https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-modules), [library-modules](https://source.android.com/docs/setup/build/rust/building-rust-modules/library-modules) | **일치.** `rustlibs` 권장, `rlib`는 주의, rlib·dylib 혼용 시 컴파일이 깨질 수 있음, `rust_library`는 rlib·dylib 둘 다 제공, `rust_library_rlib/dylib`는 `rustlibs`와 동작이 보장되지 않음. Product·VNDK·Recovery 미지원, vendor·vendor_ramdisk는 제한적(정적 라이브러리·cdylib·rlib·바이너리), proc macro는 vendor 스냅샷에 포함되지 않음 |
| CISA 경보 날짜·기관 | [CISA 경보](https://www.cisa.gov/news-events/alerts/2025/06/24/new-guidance-released-reducing-memory-related-vulnerabilities) | **일치**(2025-06-24, CISA·NSA) |
| CSI가 C#·Go·Java·Python·Rust·Swift를 예시, 로드맵 구성 요소 | CSI PDF(403), 로드맵 PDF(바이너리, 텍스트 추출 불가) | **미확인(○ 유지).** 이 PDF를 읽으려면 로컬에 PDF 렌더러(poppler)가 필요하다 |
| 로드맵 시한 2026-01-01 | [Product Security Bad Practices v2.0](https://www.cisa.gov/resources-tools/resources/product-security-bad-practices) | **불일치 → 정정.** "2025년 말까지", 비구속, 2030-01-01 이전 지원 종료 제품 예외 |
| Chromium: cargo vet 의무·PRESUBMIT 강제, unsafe 전용 그룹 승인 | [docs/rust/README.md](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/rust/README.md), [unsafe.md](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/rust/unsafe.md), [importing new crates](https://chromium.googlesource.com/chromium/src/+/HEAD/third_party/rust/README-importing-new-crates.md) | **불일치 → 정정.** HEAD 문서에 cargo vet 요구 없음, `unsafe`는 별도 승인 불필요(로컬 오너 리뷰, 고위험은 추가 검토), 검색 요약이 옛 스냅샷을 섞었던 것으로 보인다. `docs/rust.md`·`docs/rust-unsafe.md`는 HEAD에서 404 |
| Ferrocene SIL 등급 | [2023 블로그](https://ferrous-systems.com/blog/officially-qualified-ferrocene/), [README](https://github.com/ferrocene/ferrocene), [26.02.0](https://ferrous-systems.com/blog/ferrocene-26-02-0/) | **출처 간 불일치 그대로 확인.** 2023·README는 SIL 4, 26.02.0은 SIL 3. 확정하지 않음. `core` 부분 집합 SIL 2·ASIL B는 26.02.0에서 확인, 2025-12 날짜는 Business Wire가 403이라 미확인 |

### 9.1 반영 규칙

- 본문에는 ✔ 항목과 "정정" 후 내용만 쓴다. 미확인(CSI 언어 목록·로드맵 구성)은 쓰지 않거나 "원문을 읽지 못했다"고 적는다.
- Chromium·Ferrocene·CISA처럼 **정책이 시기에 따라 바뀌는 항목은 집필 시점에 다시 확인**하고 확인 날짜를 본문에 적는다.
- 이번 대조로 S2 21·22(AI 이식)는 Ladybird의 **lockstep 모드와 적대적 리뷰**가 1차 문서로 확인되어, 시리즈 2의 해당 편(`differential-testing-and-lockstep`, `agent-driven-large-port-design`)에 근거를 올릴 수 있다. 교육 편(S2 34)은 "매크로·unsafe를 상세히 다루지 않는 과정"이라는 한계를 같이 쓴다.

## 10. 보강 조사: 성능 동등성·혼합 sanitizer·로드맵 PDF (2026-12-19)

읽기: 로컬 clone(Linux·AOSP keystore2·binder), `web-fetch` 서브에이전트(요약 전달, 문구는 그대로가 아님), 로컬 PDF 직접 파싱. 빌드·실행 없음.

### 10.1 성능 동등성 (S2 18) — ✔ 원문 대조

rav1d(Rust)와 dav1d(C) 비교, 출처 [Optimizing rav1d](https://memorysafety.org/blog/rav1d-performance-optimization)(2024-09-10, Stephen Crane·Khyber Sen), [$20,000 bounty](https://www.memorysafety.org/blog/rav1d-perf-bounty/)(2025-05-14, Josh Aas):
- **격차 추이:** c2rust로 변환한 첫 버전이 C보다 3.8% 느림 → 안전한 Rust로 바꾸는 작업이 본격화되며 최대 약 11% → 글 작성 시점 x86_64에서 6% 미만 → 2025-05 "약 5% 느림"(벤치마크·입력·플랫폼에 따라 다름). 즉 **안전화 과정에서 격차가 일시적으로 커졌다가 줄었다.**
- **측정 조건:** 기준은 Clang 18로 빌드한 dav1d(rustc가 같은 LLVM 백엔드를 쓰므로). 같은 dav1d를 Clang 17로 빌드하면 Clang 18보다 약 3% 빠르다는 설명 못 한 회귀도 기록. 벤치마크는 dav1d CLI로 Chimera 8-bit 1080p를 Ryzen 7700X·8스레드에서 디코딩, 도구는 `hyperfine`·Linux `perf`·Intel VTune, 커밋별 디코드 시간을 그래프로 추적. **반복 횟수는 글에 없다.** 10-bit·다른 CPU(Intel·AMD x86, Apple·Android ARM)도 대체로 비슷했다고 한다.
- **원인 분해:** 변환 코드는 C보다 명령어를 약 7% 더 실행. 경계 검사를 전부 없앤 패치 rustc로도 3% 느렸고 격차에서 경계 검사의 몫은 1% 미만(추가 명령어 7% 중 약 2%가 경계 검사). 부호 있는 오버플로 비검사는 합산 효과 측정 불가. 효과가 컸던 것은 경계 검사 보조 함수 인라인(수치 없음), 큰 버퍼에 `alloc_zeroed`(`vec![0; len]`), 원자 연산을 relaxed load/store로, 분기 예측 실패 제거; enum 디스패치는 함수 포인터보다 느려 함수 포인터 유지; 큰 타입에 `Copy`를 붙이지 않음. "대부분의 시도는 측정 가능한 차이가 없었다."
- **상한 설계:** 어셈블리 최적화는 dav1d·rav1d가 **동일한 코드를 공유**하므로 격차는 Rust 부분에만 있다. 현상금은 Rust 코드·컴파일러·표준 라이브러리 변경만 허용하고 비Rust 코드 도입을 금지(자격은 US·UK·EU·EEA·스위스·캐나다·뉴질랜드·호주 거주자). 상금 풀 $20,000, 프로그램은 2025-12-31 종료. 공식 규칙 페이지에는 벤치마크 방법이 없다.
- **본문에서의 사용:** S2 18은 "안전한 Rust는 C와 같은 속도"가 아니라 **"격차는 약 3.8%→11%→5~6%로 움직였고 대부분 경계 검사 밖에서 왔다"**로 쓴다. 기존 kov/curl `perf.md`·uv PR 측정(§15)과 합쳐 "측정 조건을 못 박고, 격차를 분해하고, 상한을 정한다"는 절차로 정리한다.

### 10.2 혼합 언어 sanitizer·퍼징 (S2 27, S1 49) — B(로컬) + ✔(문서)

로컬에서 읽은 것:
- Linux `rust/Makefile`: `build_error`·`compiler_builtins`·`rustdoc` 대상을 일부러 kernel object로 취급하는 주석 "그렇지 않으면 rustc가 sanitizer 플래그 누락으로 ABI 불일치를 불평한다"(`:250`, `:774`). 즉 **sanitizer 플래그는 Rust·C 양쪽이 일치해야 하고 커널 빌드가 이를 직접 맞춘다.**
- AOSP: `rust_fuzz` 모듈이 keystore2(`keystore2_unsafe_fuzzer`·`authorization_service_fuzzer` 등), pvmfw `avb/fuzz`, binder `parcel_fuzzer_rs`·`fuzz_service_test`에 있다. `fuzz_config`에 담당자·핫리스트를 두는 **트리아지 체계**가 빌드 파일에 포함된다. keystore2 fuzzer README는 `m keystore2_unsafe_fuzzer` → `adb sync data` → 기기 실행 절차.
- cxx·cloud-hypervisor·uniffi-rs·crosvm·zed CI에서 sanitizer 문자열은 발견되지 않았다(이름 grep 한계). crubit은 Bazel 규칙 안에만 있다.

문서에서 확인한 것([unstable book](https://doc.rust-lang.org/nightly/unstable-book/compiler-flags/sanitizer.html), [rustc-dev-guide](https://rustc-dev-guide.rust-lang.org/sanitizers.html), 일부는 모델 요약):
- 프로덕션 가능으로 분류: CFI·DataFlow·KCFI·MemTag·SafeStack·ShadowCallStack. 테스트·퍼징용: Address·HWAddress·KernelHWAddress·Leak·Memory·Realtime·Thread. 모두 `-Zsanitizer=…`(불안정 플래그). 예시 `RUSTFLAGS=-Zsanitizer=address cargo build -Zbuild-std --target …`.
- **MemorySanitizer는 `-Zbuild-std`가 필수이고 C/C++ 의존성도 clang `-fsanitize=memory`로 다시 빌드해야 한다**(안 하면 오탐).
- 다른 언어 쪽이 sanitizer를 직접 링크하면 불안정 `-Zexternal-clangrt`로 rustc 런타임 링크를 건너뛴다(요약 부분).
- [rust-lang/rust#114127](https://github.com/rust-lang/rust/issues/114127): rustc가 ASan 런타임을 항상 정적 링크해 ASan을 동적 링크한 C 공유 라이브러리와 "incompatible ASan runtimes"로 충돌 → 2024-08-02 #121207로 해결됐다며 닫힘(재현 재실행은 확인하지 못함).
- **교차 언어 CFI:** Rust 쪽 `-Zsanitizer=cfi -Zsanitizer-cfi-normalize-integers`, C 쪽 clang `-fsanitize=cfi -fsanitize-cfi-icall-experimental-normalize-integers`, 양쪽 LTO(`-Clinker-plugin-lto`) 필요. 정규화 없이는 `usize`가 같은 크기의 `uN`과 비호환. KCFI의 C/C++/Rust 혼합은 후속 과제. CFI 위반은 UB가 아니라 크래시.
- 근거 부재: 문서에서 "양쪽 같은 플래그" 규칙이나 "mixing sanitizers" 오류 문구는 확인하지 못했다. 위 Linux 주석이 그 현상을 보여주는 유일한 1차 근거다.
- 본문 사용: S2 27에 "sanitizer와 CFI는 두 언어가 같이 켜야 의미가 있고 설정이 불안정 플래그에 의존한다"를 쓰고, 실행 예시는 직접 재현한 것만 넣는다(재현 전에는 설명만).

### 10.3 CISA 2023 로드맵 문서 (S2 36) — ✔(PDF 직접 파싱)

[The Case for Memory Safe Roadmaps](https://www.cisa.gov/sites/default/files/2023-12/The-Case-for-Memory-Safe-Roadmaps-508c.pdf)(2023-12, CISA·NSA·FBI와 호주·캐나다·영국·뉴질랜드 기관): 로컬 PDF의 텍스트를 직접 추출해 읽었다(렌더러 없이 zlib로 풀어 토큰 추출, 일부 글자 깨짐).
- **로드맵 구성:** "날짜와 결과가 있는 단계"를 정의하라며 예시 단계로 MSL 평가, 새 구성요소를 MSL로 쓰거나 기존 구성요소에 MSL을 넣어 보는 파일럿, 가장 위험한 메모리 비안전 코드를 찾는 위협 모델링, 메모리 비안전 코드 리팩터링을 든다. 이어 "새 시스템에서 MSL을 쓰기 시작하는 날짜를 공개하라"는 항목이 있다.
- **교육:** 개발자 교육을 "기술적 통제(MSL 등)를 도입하는 동안의 다리"로 규정하고 "경험 많은 개발자도 버그를 만든다"며 교육만으로는 부족하다고 쓴다.
- **Rust 언급:** 데이터 레이스를 정적으로 막는다는 설명과 `unsafe` 키워드로 메모리 보호를 우회할 수 있다는 경고("unsafe로 메모리 안전 취약점을 도입하지 말라"). 일부 MSL에서 보호를 깰 수 있다는 "Memory Protection Exception" 단락. 하드웨어 완화(MTE·CET)는 MSL 시스템에도 필요하다고 언급.
- **한계:** 이것은 **2023년 문서**이며 2025-06-24의 CSI("Memory Safe Languages") 본문이 아니다. 후자의 PDF는 여전히 403으로 못 읽었으므로 "C#·Go·Java·Python·Rust·Swift 예시"는 ○로 남는다. 2023 문서에도 같은 종류의 언어 소개(Rust·Swift 등)가 들어 있으나 목록 전체를 대조하지는 않았다.

### 10.4 남은 빈틈

- CISA 2025 CSI 본문(403), Business Wire 보도자료(403).
- Rust sanitizer 혼합 실행의 실제 재현(문서만 읽음). 필요하면 직접 재현해 본문 예제로 쓴다.
- cxx·crosvm 등 프로젝트의 sanitizer 사용 여부는 파일명 grep 수준으로, CI 정의 전체를 읽지 않았다.

### 10.5 혼합 sanitizer 이론 검토 (직접 재현하지 않음, 2026-12-19)

환경에 C 컴파일러(clang)가 없고 설치하지 않기로 해서 **실행하지 않았다.** 아래는 §10.2에서 읽은 문서(unstable book·rustc-dev-guide·rust-lang/rust#114127·Linux `rust/Makefile` 주석)에서 추론한 **예상**이며 본문에는 실행 결과로 쓰지 않는다. (참고: WSL Ubuntu의 사용자 영역 `~/.rustup`에 nightly 1.103.0(2026-12-18)을 받아 두었다. clang만 설치하면 재현을 이어갈 수 있다.)

- **전제:** Rust 실행 파일이 C 라이브러리의 함수를 FFI로 부르고, C 쪽에 힙 버퍼 오버플로(예: `malloc(8)`에 16바이트 쓰기)가 있다.
- **예상 1 — 둘 다 sanitizer 없음:** 오류 없이 지나가거나 우연히 크래시한다. 기준선.
- **예상 2 — Rust만 `-Zsanitizer=address`:** ASan은 계측된 코드의 메모리 접근과 인터셉트한 `malloc` 계열만 감시한다. 오버플로 쓰기가 계측되지 않은 C 코드에서 일어나면 **잡지 못할 수 있다.** 단 할당이 인터셉트되어 레드존이 생기면 이후 Rust 쪽 접근이나 해제에서 잡히는 경우가 있다. 이 비대칭이 "FFI에서 ASan이 안 울린다"는 포럼 보고(users.rust-lang.org)와 맞는 설명이나 이 문장은 가설이다.
- **예상 3 — C만 `-fsanitize=address`:** C 쪽 쓰기에서 즉시 리포트가 나온다. 단 정적 링크된 Rust 실행 파일이 아니라 C 라이브러리가 ASan 런타임을 **동적**으로 가져오면 #114127의 "incompatible ASan runtimes"가 나올 수 있다(2024-08 #121207로 닫혔으나 재실행은 못 봤다).
- **예상 4 — 양쪽 모두 켬:** 가장 확실하게 잡힌다. 런타임이 둘이 되지 않도록 한쪽 런타임만 링크해야 하며, 이를 위한 장치가 `-Zexternal-clangrt`(요약 부분, 미확인)와 C 쪽 `-static-libasan`이다.
- **MemorySanitizer:** 모든 코드가 계측돼야 하므로(`-Zbuild-std` 필수, C 의존성도 `-fsanitize=memory`) 한쪽만 켜면 오탐이 난다. 혼합 환경에서 가장 설정 비용이 큰 sanitizer다.
- **교차 언어 CFI:** 양쪽 LTO와 정수 정규화 플래그가 모두 필요하다. 한쪽이 빠지면 `usize`와 `uN` 시그니처가 불일치로 판정되어 정상 호출이 차단될 수 있다. CFI 위반은 UB가 아니라 크래시이므로 "Illegal instruction"으로 보인다고 문서가 설명한다.
- **Linux 커널 주석과의 연결:** `rust/Makefile`이 `build_error`·`compiler_builtins`까지 kernel object로 취급하는 이유(sanitizer 플래그 불일치가 ABI 불일치 오류가 되므로)가 위 "양쪽이 맞아야 한다"의 실제 사례다. 이것만 1차 코드 근거(✔), 나머지 예상은 문서 기반 추론(○)이다.
- **재현 시 확인할 표(미실행):** (Rust 플래그 × C 플래그) 4칸 + 정적/동적 런타임 2종, 각 칸에서 리포트 유무·종료 코드·런타임 중복 오류 문구.
- **본문 사용 규칙:** S2 27에 "두 언어가 같은 sanitizer를 켜야 의미가 있다"는 설명과 위 4칸 구조의 **이론 설명**은 쓸 수 있으나, 구체 출력(리포트 문구·종료 코드)은 재현하기 전에는 싣지 않는다.

