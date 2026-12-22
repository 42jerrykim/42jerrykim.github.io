# 코드 확인 기록 (2026-12-17)

> 지금까지 `case-design-analysis.md`와 `rust-architect-lessons.md`는 **README·블로그·발표 자료를 읽은 결과**였다. 이 문서는 그중 일부를 **crates.io에 게시된 크레이트 tarball(소스)** 에서 직접 확인한 기록이다.
> - 확인 방법: crates.io API와 static.crates.io에서 소스를 내려받아 `unsafe` 개수·`forbid(unsafe_code)`·Cargo.toml 의존성·파일을 grep했다. 개수는 정규식 기준이라 근사치다.
> - **업스트림 저장소를 clone한 것이 아니고, 빌드·실행·테스트도 하지 않았다.** 게시 버전(tarball)과 저장소 최신 코드가 다를 수 있다.
> - ✔(코드) = 소스에서 확인, ○ = 문서·요약만, **코드 미확인** = 소스를 얻지 못함.

## 1. 확인 범위

> 아래 표는 **1차 확인(게시 크레이트) 시점의 기록**이다. 현재 상태는 §26.4를 본다.

| 프로젝트 | 상태 | 읽은 크레이트(버전) |
|---|---|---|
| ntpd-rs | ✔(코드) | ntpd 1.9.0, ntp-proto 1.9.0, clock-steering 0.4.0, timestamped-socket 0.5.0 |
| Typst | ✔(일부) | typst 0.15.1, typst-eval, typst-syntax, comemo 0.5.1 (`World` trait가 있는 typst-library는 받지 않아 **미확인**) |
| Tauri | ✔(일부) | tauri 2.13.1, tauri-runtime, tauri-runtime-wry |
| Deno | ✔(일부) | deno_core 0.414.0 (deno 본체 CLI는 미확인) |
| Polars | ✔(일부) | polars-core 0.55.2, polars-lazy |
| uv | ✔(일부) | uv 0.13.17, uv-resolver/-cache/-client, pubgrub 0.4.0 |
| Ruff/ty | ✔(일부) | ruff_python_parser, ruff_linter, ruff_db, ty_python_semantic, salsa 0.29.0 |
| Wasmer | ✔(일부) | wasmer 7.6.0, wasmer-vm, compiler-singlepass/-cranelift |
| Tree-sitter | ✔(일부) | tree-sitter 0.27.3 (Rust 바인딩) |
| Cranelift/regalloc2 | ✔(일부) | cranelift-codegen 0.138.1, regalloc2 0.15.4 |
| zlib-rs | ✔(코드) | zlib-rs 0.6.10, libz-rs-sys |
| sudo-rs | ✔(코드) | sudo-rs 0.2.16 |
| uutils | ✔(일부) | uucore 0.13.0 (개별 유틸리티는 미확인) |
| Zed GPUI | ✔(일부) | gpui 0.3.0 (SumTree 등 Zed 본체는 미확인) |
| gst-plugin-rs | ✔(일부) | gstreamer 0.25.4, gst-plugin-threadshare, gst-plugin-rtp |
| Bitwarden·matrix-rust-sdk | ✔(일부) | bitwarden-core 4.0.0, bitwarden-crypto, matrix-sdk 0.21.0, uniffi |
| Monty | ✔(일부) | monty 1.7.0 |
| **코드 미확인** | — | Mullvad(talpid-*), Zed 본체, Helix(crates.io는 0.0.0 자리표시), Binder(커널 트리), Servo, Redox 커널, Bun, kov/curl, Uzu, Pumpkin, bitwarden-uniffi. crates.io에 없거나 업스트림 저장소를 읽어야 하는데 범위 밖이다. |

## 2. 프로젝트별 확인 결과 (파일·줄 근거)

**ntpd-rs**
- ✔ `ntp-proto-1.9.0/src/lib.rs:8` `#![forbid(unsafe_code)]`, unsafe 0. ntpd 라이브러리·두 바이너리도 `forbid`, unsafe 0.
- ✔ OS 경계의 unsafe는 **별도 크레이트**에 있다: `clock-steering` 약 11블록(`src/unix.rs`), `timestamped-socket` 약 109블록(`src/raw_socket.rs` 24). 시계 조작은 `ntp-proto/src/clock.rs:9`의 `NtpClock` trait(`set_frequency` 17행, `step_clock` 24행)로 추상화된다. *(2026-12-22 정정: 이 trait은 HEAD에서 삭제됐고 `statime-base`의 `Clock`이 대신한다. §26.2)*
- **문서와 다른 점:** 문서의 "프로토콜 코어는 네트워크 호출이 없다"는 NTP 알고리즘 부분에만 맞다. ntp-proto 크레이트 전체는 tokio·tokio-rustls에 의존하고 `nts/mod.rs:3-4`에서 비동기 I/O를 쓴다(NTS 키 교환). "unsafe는 OS 경계에만"은 맞지만 ntpd 크레이트가 아니라 형제 크레이트에 있다.

**Typst / comemo**
- ✔ typst 크레이트는 325줄의 얇은 파사드(typst-eval/-layout/-library/-realize/-html 재노출). typst-eval·typst-syntax·comemo는 unsafe 0.
- ✔ typst-eval이 comemo(`track`/`memoize`)를 사용한다(`src/lib.rs`, `src/call.rs`).
- 코드 미확인: `World` trait(외부 세계 포트) 정의 위치와 시그니처. 문서의 "World trait로 I/O 분리"는 ○ 상태로 남는다. *(2026-12-22 확인됨, §26.3)*

**Tauri**
- ✔ tauri 크레이트 unsafe 약 56블록(`src/image/mod.rs` 최다). `tauri-runtime`(trait 계층)은 unsafe 블록 0(unsafe impl 2), `tauri-runtime-wry`에 약 53블록(창·플랫폼). 코어/런타임 추상화/wry 구현 3층 구조가 코드로 확인됨. 의존성에 anyhow·thiserror·tokio.

**Deno (deno_core)**
- ✔ unsafe 약 722블록 + unsafe fn 267. `uv_compat*` 모듈이 대부분이다(libuv 호환 계층). **내가 읽은 문서에는 이 계층이 없었다.** deno_ops·serde_v8·parking_lot 의존.

**Polars**
- ✔ polars-core unsafe 약 763블록 + unsafe fn 451(`frame/mod.rs` 84, group_by 집계). polars-lazy는 unsafe 0이고 polars-stream·polars-plan·polars-expr·rayon·tokio·pyo3에 의존. "지연 평가 계층은 안전, 데이터 코어는 unsafe 집중"이 코드로 보인다.

**uv / pubgrub**
- ✔ uv 바이너리 크레이트 unsafe 2블록. uv-resolver·pubgrub unsafe 0. pubgrub, rkyv, petgraph, tokio, reqwest 의존. rkyv가 캐시 직렬화에 실제로 쓰이는지는 **미확인**(의존성만 확인).

**Ruff/ty/salsa**
- ✔ ruff_python_parser unsafe 0(`stacker` 의존), ruff_linter 1블록(약 195k줄), ty_python_semantic 0(약 247k줄, rayon·salsa). ruff_db 7블록. salsa 자체는 220블록(interned/tracked_struct). 즉 "증분 계산 엔진에 unsafe를 몰고 위 계층은 안전"인 구조.

**Wasmer**
- ✔ wasmer 501블록, wasmer-vm 247블록, singlepass 컴파일러 0(dynasm). Cargo 기능 플래그에 `cranelift`·`compiler`·`baremetal`·`experimental-async`(corosensei) 등. 다른 백엔드(v8 등)의 기능 플래그는 이번에 확인하지 못했다.

**Tree-sitter**
- ✔ Rust 바인딩에 unsafe 약 228블록(`binding_rust/lib.rs`). C 런타임을 감싸는 FFI 바인딩이라는 성격이 코드로 확인됨(런타임 C 소스 동봉 여부는 미확인).

**Cranelift / regalloc2**
- ✔ cranelift-codegen 약 126k줄에 unsafe 2블록(`data_value.rs`), regalloc2 4블록(`ion/data_structures.rs`). `.isle` 파일 65개(`src/prelude*.isle`, `src/spec/*.isle` 등): 명령어 선택을 DSL로 분리한 설계가 코드로 확인됨. regalloc2는 별도 크레이트.

**zlib-rs**
- ✔ unsafe 약 390블록(inflate.rs 86, deflate.rs 84, allocate.rs 40), 일부 deflate 파일에 `forbid(unsafe_code)`. 런타임 의존성 0. `src/cpu_features.rs:15-51`에서 `is_x86_feature_detected!`로 SSE/AVX2 런타임 감지. libz-rs-sys는 C ABI 층(unsafe 약 339블록). "C ABI 호환 + 안전한 코어 분리"가 코드로 확인됨(속도 주장은 측정하지 않음).

**sudo-rs**
- ✔ 의존성은 `glob`·`libc`뿐. unsafe 약 213블록이 `src/system/mod.rs`(51), `src/exec/noexec.rs`, `src/pam/mod.rs`에 집중. `src/sudoers/mod.rs`·`src/sudo/env/mod.rs`는 `forbid(unsafe_code)`, `src/sudo/mod.rs`는 `deny`. 파서·정책은 안전, 시스템 호출은 격리.

**uutils(uucore)** ✔ 의존성 43개, unsafe 약 127블록(windows process, entries, systemd_logind).

**GPUI** ✔ unsafe 40블록(`arena.rs` 12), async-task·futures·parking_lot 의존, 별도 `gpui_scheduler` 크레이트 의존. 실행기 구조는 읽지 않음.

**gst-plugin-rs**
- ✔ gstreamer 바인딩 unsafe 약 2,333블록(자동 생성 `auto/*.rs`). gst-plugin-threadshare는 unsafe 38블록이고 **자체 실행기·리액터**(async-task, polling, concurrent-queue, flume, slab)를 가진다. 내가 읽은 문서에는 없던 내용이며, 미디어 파이프라인에서 tokio 대신 전용 런타임을 쓴 사례로 S1 미디어 편에 쓸 만하다.

**Bitwarden·matrix-sdk·Monty**
- ✔ bitwarden-core unsafe 0, 43 의존성에 crypto·state·threading·uniffi-error가 별도 크레이트. matrix-sdk unsafe 1, eyeball·imbl·axum 및 sqlite/indexeddb 저장 크레이트 의존. Monty는 unsafe 39블록(`heap/`)이고 ruff_python_parser/ast를 재사용한다(내가 읽은 README에는 없던 점).

## 3. 문서와 코드가 달랐던 점 요약

1. ntpd: unsafe가 ntpd 크레이트가 아니라 형제 크레이트(clock-steering, timestamped-socket)에 있음. ntp-proto는 NTS 때문에 tokio 의존.
2. deno_core: libuv 호환 unsafe 계층이 규모가 큼(문서 미언급).
3. gst-plugin-threadshare: 전용 실행기(문서 미언급).
4. Monty: ruff 파서 재사용(문서 미언급).
5. "unsafe 0" 류의 요약은 **크레이트 단위**로만 참이며, 같은 프로젝트의 다른 크레이트에 unsafe가 몰려 있다. 글에서 "이 프로젝트는 unsafe가 없다"로 쓰면 안 되고 "어느 크레이트에 몇 블록"으로 써야 한다.

## 4. 설계 철학 (코드에서 반복적으로 관찰된 것)

- **unsafe를 크레이트 경계로 격리한다.** 로직 크레이트는 `forbid(unsafe_code)`, OS·FFI·성능 코어는 별도 크레이트로 둔다(ntpd-rs, sudo-rs, Cranelift, uv, ruff).
- **외부 세계를 trait로 추상화한다.** `NtpClock`(ntp-proto, 현재는 Statime의 `Clock`), `tauri-runtime`(런타임 trait와 wry 구현 분리). 테스트 대체물을 끼울 수 있는 경계다.
- **핵심 알고리즘은 독립 크레이트로 쪼개 재사용한다.** regalloc2, pubgrub, salsa, comemo.
- **DSL·코드 생성으로 위험을 줄인다.** ISLE(65개 파일), gstreamer 자동 생성 바인딩.
- **의존성을 최소화하는 곳과 풍부하게 쓰는 곳이 갈린다.** sudo-rs(2개), zlib-rs(런타임 0) vs uucore(43), bitwarden-core(43).

## 5. 한계

- 위 개수는 정규식 기반 근사치이며 매크로로 생성된 unsafe는 빠진다.
- 에러 타입 설계(thiserror/anyhow 사용 분포), 스레드 모델의 상세, CI·테스트 구성은 이번에 **크레이트 tarball에 없는 파일(.github 등)** 때문에 확인하지 못했다. Cargo.toml의 의존성 수준만 확인했다.
- 코드 미확인 목록은 §1 표 마지막 행을 따른다. 이들을 글에서 다룰 때는 ○로 표기한다.

---

# 2차 확인: 업스트림 저장소 clone 후 소스 읽기 (2026-12-17)

> 1차(위 §1–5)는 crates.io tarball을 grep한 것이었다. 2차는 업스트림 저장소를 `--depth 1`로 clone해 읽은 기록이다.
> - §7·§8은 **소스·설정 파일을 읽은 정적 확인**이다. 빌드·테스트는 사용자 승인 후 일부(Helix, kov/curl `curl-core`, Mullvad `talpid-types`)만 돌렸고 결과는 §9에 있다(전체 통과 아님).
> - 집계 방법: 자체 스크립트(`Cargo.toml`이 있는 디렉터리를 크레이트로 보고 `.rs`를 가장 가까운 크레이트에 귀속, `//` 주석 제거 후 정규식으로 `unsafe {`, `unsafe fn`, `unsafe impl`, `unsafe trait`를 셈). **근사치**이며 매크로가 만드는 unsafe, `/* */` 주석 안의 것, `vendor`·`target`·`third_party` 디렉터리는 제외했다. 크레이트 수는 `[package]`가 있는 Cargo.toml 수다.
> - 의존성 수(`deps`)는 `[dependencies]` 표의 줄 수라서 `workspace = true` 항목은 세지만 대상별(`[target.*.dependencies]`) 표는 빠진다. **참고용으로만** 읽는다.
> - 표기: ✔(코드) = 이번에 소스에서 확인, ○ = 문서·요약만, **미확인** = 이번에도 못 읽음.

## 6. clone한 저장소와 커밋

| 저장소 | 커밋(전체 해시) | 커밋 날짜 | 비고 |
|---|---|---|---|
| mullvad/mullvadvpn-app | `226ae617bc9eed06eddc171826bc88abd78f6176` | 2026-12-16 | |
| zed-industries/zed | `d4b102c50767f554c14c0744eb3b71f249d33d3a` | 2026-12-17 | gpui는 저장소 밖(아래) |
| helix-editor/helix | `ffcec2e`(앞 7자리만 기록) | 2026-11-20 | |
| servo/servo | `bb3656ebbaf978491bde5f8f69b7cb55db350bf2` | 2026-12-17 | |
| redox-os/redox | `dac4e7e44db1fcbc99f017a6faa773ac9df57b97` | 2026-12-15 | **빌드 시스템(cookbook)뿐, 커널 아님** |
| redox-os/kernel (gitlab) | `158bc616967e391fb026dc4b2390382b20b7f374` | 2026-12-14 | 커널은 gitlab 별도 저장소라 추가로 clone |
| oven-sh/bun | `1e1b217e9e616c6527f06b07bed46cd56aac29ff` | 2026-12-17 | |
| kov/curl | `259d3f0f4c07b5aa3866026a9a06515d796e851b` | 2026-12-16 | |
| trymirai/uzu | `ac74eb4c5b27060fbd62d4014ed455c793c3ef4f` | 2026-12-17 | |
| Pumpkin-MC/Pumpkin | `8fd91941b3b5567eb8c8fe4140d39257ba808f13` | 2026-12-17 | |
| torvalds/linux (sparse: `rust/kernel`, `drivers/android/binder`, `samples/rust`, `Documentation/rust`) | `db76e4b`(앞 7자리만 기록) | 2026-12-16 | `--filter=blob:none --sparse` |

## 7. 프로젝트별 확인 결과

### 7.1 Mullvad VPN ✔(코드)

- **규모:** `Cargo.toml` 워크스페이스 멤버 약 60개 크레이트, `.rs` 657개, 약 155,000줄. unsafe 블록 584 + `unsafe fn` 91 + `unsafe impl` 29. unsafe가 0인 크레이트가 60개 중 37개. **`forbid(unsafe_code)`/`deny`를 거는 크레이트는 0개**(`grep -rn "forbid(unsafe_code)\|deny(unsafe_code)"` 결과 없음, 워크스페이스 `[lints]`에도 `unsafe_code` 없음). ntpd-rs·sudo-rs와 달리 "로직 크레이트에 forbid"를 쓰지 않는다. 글에서 Mullvad를 "unsafe 격리의 모범"으로 쓰면 안 되고 **"OS 경계 크레이트에 unsafe가 몰려 있으나 강제 장치는 없다"** 로 써야 한다.
- **unsafe 분포:** `talpid-core` 85블록(`src/firewall/`, `split_tunnel/`), `talpid-windows` 68, `talpid-routing` 67, `mullvad-ios` 54(+`unsafe fn` 28), `talpid-winfw` 53, `talpid-wireguard` 45(+21 fn), `mullvad-nsis` 41, `mullvad-daemon` 33. 즉 **OS 접점(방화벽·라우팅·Windows·FFI)** 에 몰려 있다. `mullvad-jni`는 `src/lib.rs`에 2곳뿐이다.
- **터널 상태 기계:** `talpid-types/src/tunnel.rs:12`의 `TunnelStateTransition`이 `Disconnected`/`Connecting`/`Connected`/`Disconnecting`/`Error` 다섯 상태다. 상태별 파일이 `talpid-core/src/tunnel_state_machine/{disconnected,connecting,connected,disconnecting,error}_state.rs`로 나뉜다. 상태 trait는 `mod.rs:784`의 `trait TunnelState: Send`이고 `handle_event(self: Box<Self>, ...)`가 **자기를 소비하고 다음 상태를 반환**한다(`mod.rs:780-800`). 상태 전이가 소유권 이동으로 표현된 셈이다. 이 기계는 `mod.rs:336` 주석대로 `Stream`을 구현한다.
- **문서와 다른 점 ① — "액터":** `docs/architecture.md`(○)는 데몬을 액터 시스템이라 설명했다. 코드에서 "actor"라는 단어가 나오는 파일은 `mullvad-daemon/src/device/{mod,service}.rs`, `leak_checker/mod.rs`, `lib.rs`, `management_interface.rs`, `version/check.rs`와 `talpid-core`의 `resolver.rs`·`split_tunnel/macos`·`tunnel_state_machine/mod.rs`뿐이고, **액터 프레임워크 크레이트는 쓰지 않는다**(채널+태스크 패턴으로 직접 구현한 것으로 보이나 전수 확인은 못 함). "액터 시스템"을 프레임워크 이름처럼 쓰지 말고 "채널로 메시지를 주고받는 태스크들"로 쓴다.
- **문서와 다른 점 ② — Error 상태:** 문서 요약은 "Error에서는 OS가 모든 연결을 차단"이다. 코드는 `error_state.rs:78`에서 `FirewallPolicy::Blocked { allow_lan, allowed_endpoint }`를 적용한다(`firewall/mod.rs:131-136`: "Block all network traffic"). 단 **`allow_lan` 플래그와 `allowed_endpoint`(허용 호스트 하나)가 예외로 열려 있다.** 그리고 `set_firewall_policy`는 `#[cfg(not(target_os = "android"))]`(`error_state.rs:74`)로 **Android에서는 이 경로가 없다**. 타입 정의도 Android에서는 `Disconnected {}`로 달라진다(`tunnel.rs:19-21`). 모바일 시리즈에서 "fail-closed"를 설명할 때 플랫폼별로 구현이 다름을 밝혀야 한다.
- **오류 타입:** `thiserror`를 쓰는 소스 파일 139개, `anyhow`는 일부 크레이트(`mullvad-api`, `installer-downloader` 등)에서만 쓴다. 라이브러리 성격 크레이트는 `thiserror`, 바이너리 말단은 `anyhow`라는 일반 관례에 맞는다. 로그 출력은 `error.display_chain_with_msg(...)`(`talpid_types::ErrorExt`)로 원인 사슬을 펼친다(`error_state.rs:88` 부근).
- **관리 인터페이스:** `mullvad-management-interface/Cargo.toml`에 `tonic`·`prost`·`tonic-prost-build`(gRPC). 문서의 "Unix 도메인 소켓 위 gRPC"는 의존성 수준에서는 부합, 소켓 경로 설정 코드는 읽지 않았다(○).
- **모바일 관련:** 워크스페이스에 `mullvad-jni`(Android), `mullvad-ios`(+`mullvad-ios/uniffi-bindgen`)가 있고 ios 쪽이 `unsafe fn` 28개로 FFI 경계가 두껍다. iOS 바인딩은 **uniffi와 수동 `extern "C"`가 공존**하는지 `mullvad-ios`만으로는 판단하지 않았다(미확인).
- **스레드·async:** `#[tokio::main]`/`#[tokio::test]` 95곳, `std::thread::spawn`/`thread::Builder` 16곳. 데몬은 tokio가 중심이고 OS 콜백용 스레드가 일부 있다.
- **CI:** `.github/workflows/`에 `daemon.yml`, `clippy.yml`, `android-*.yml`, `ios-*.yml`, `desktop-e2e-*-nightly.yml`(Linux/macOS/Windows), `cargo-vendor.yml`, `android-reproducible-builds.yml`, `check-changelog.yml`, `code-owner-approval*.yml` 등. 데스크톱 e2e를 야간으로 돌리고 Android 재현 가능 빌드를 CI로 확인한다(워크플로 파일 이름 기준, 내용은 일부만 읽음).

### 7.2 Linux 커널 Rust Binder ✔(코드)

- **C Binder 제거 확인:** `git ls-tree HEAD drivers/android/`가 `Kconfig`, `Makefile`, `binder` 셋뿐이다. `drivers/android/binder.c`는 트리에 **없다**. `Kconfig`에는 `ANDROID_BINDER_IPC_RUST`(`default n`, `depends on MMU, NET, RUST`)만 있다. 문서의 "C Binder 제거"는 이 커밋에서 참이다.
- **다만 100% Rust는 아니다:** `drivers/android/binder/Makefile`가 `rust_binder_main.o`, `rust_binderfs.o`, `rust_binder_events.o`를 묶는다. `rust_binderfs.c` 820줄, `rust_binder_events.c` 64줄은 **C로 남아 있다**(binderfs와 트레이스 이벤트 glue). `drivers/android/binder/*.rs`는 총 10,476줄(하위 디렉터리 포함).
- **unsafe:** `drivers/android/binder`에 unsafe 블록 152 + `unsafe fn` 47, `// SAFETY:` 주석 167개. 최다는 `page_range.rs` 58블록(762줄), `rust_binder_main.rs` 31, `trace.rs` 15, `allocation.rs` 13. 즉 **페이지 범위 관리와 모듈 진입·트레이스**에 몰려 있다. 반면 `process.rs`(1,880줄)는 6, `thread.rs`(1,813줄)는 7이라 **핵심 로직은 대부분 안전한 코드**다. 비교용으로 `rust/kernel`(추상화 계층)은 unsafe 블록 1,926 + fn 488, SAFETY 주석 2,309, 62,930줄. 추상화 계층에 unsafe를 모으고 드라이버는 얇게 쓰는 구조가 숫자로 보인다. `samples/rust`는 5블록.
- **동시성 모델:** `process.rs:456` `inner: SpinLock<ProcessInner>`, `thread.rs:20`에서 `CondVar`·`SpinLock`·`Arc`를 쓴다. `ProcessInner`(`process.rs:116`)는 `RBTree<i32, Arc<Thread>>`, `List<Thread>`, `RBTree<u64, DArc<Node>>`를 들고 있고 **`ListArc`(침습적 리스트 + 참조 카운트)** 가 `node.rs` 18곳, `process.rs` 17곳 등에 쓰인다. 즉 async가 아니라 **스핀락 + 침습적 리스트 + 대기 큐**다. 시리즈 1의 async 편과는 다른 모델이므로 "커널에서는 락 보호 구조체 + 워크큐"라고 따로 써야 한다.
- **오류 타입:** `error.rs`의 `BinderError { reply: u32, source: Option<Error>, line: ErrorLocation }`. ioctl 반환 errno와 **BR_* 응답 코드를 함께 담고**, `#[track_caller]`로 만든 `Location`(파일:줄)을 보관한다(`error.rs:14-60`). 오류에 발생 위치를 싣는 설계는 글에 쓸 만하다. `Documentation`의 설계 설명은 읽지 않았고 코드만 확인.
- **문서와 비교:** `rust-architect-lessons.md`의 "(binderfs·workqueue에 unsafe 격리)"는 이번 확인과 **부분적으로만 맞는다**: 가장 큰 unsafe 파일은 `page_range.rs`(페이지 관리)이고 binderfs는 아예 C다. 정정 필요.
- **미확인:** Rust Binder와 C Binder의 성능·크래시 비교는 하지 않았다. "mainline 병합 시점"은 `git log`를 shallow clone이라 확인하지 못했다(출처 문서 주장 그대로).

### 7.3 Bun ✔(코드)

- **현재 소스가 Rust다:** `README.md:29`가 "written in Rust and powered by JavaScriptCore"라고 적는다. `.zig` 파일 0개, `.rs` 5,539개(약 2,601,000줄), `.c` 139·`.cpp` 531(vendor 제외 아님, `find`로 센 값), `.ts` 20,275. `rust-toolchain.toml`은 `nightly-2026-11-14`(주석: "-Zbuild-std … every build uses", `miri` 포함). 안드로이드 타깃(`aarch64-linux-android`)이 타깃 목록에 있다.
- **워크스페이스 크기:** `Cargo.toml` `members` 중 `src/` 아래가 144개, 스캔한 `Cargo.toml` 기준 크레이트 153개. 블로그의 "약 100개 크레이트"는 이식 직후 수치로 보이며 **현재 HEAD는 더 많다**(시점 차이, 모순 아님).
- **unsafe 수치가 다르다:** 블로그 주장은 "Rust 코드의 약 4%가 unsafe(약 13,000개 키워드), 78%는 한 줄". 우리 집계는 `unsafe` 토큰 7,430개, 그것이 든 줄 7,404개로 전체 약 2,601,000줄의 **0.28%**, 블록 4,309 + fn 1,119 + impl 256 + trait 29. **측정 방식(줄 vs 토큰 vs "unsafe 블록 안의 줄"), 시점이 달라 단순 비교는 불가능**하며 4%는 "unsafe 블록 내부 줄 수" 정의일 가능성이 있다(추측, 확인 못 함). 글에서는 "저자 주장 약 4%, 우리가 센 `unsafe` 토큰은 7,430개(2026-12-17 HEAD)"처럼 **둘을 나란히 밝히고** 정의를 적는다.
- **unsafe 분포:** `bun_runtime` 1,030블록(약 322,000줄), `bun_jsc` 431, `bun_sys` 335, `bun_malloc` 242, `bun_core` 213, `bun_highway` 207, `bun_uws_sys` 138. 크레이트 153개 중 68개가 unsafe 0, **65개가 `lib.rs`/`main.rs`에서 `forbid` 또는 `deny(unsafe_code)`를 건다(스크립트는 둘을 구분하지 않고 센다). 확인한 `bun_malloc`은 `src/malloc/arena.rs:381,420,761,835,963` 등에서 `#[expect(unsafe_code)]`로 필요한 함수만 연다. 즉 **크레이트 단위 deny + 항목 단위 opt-in** 패턴이며 kov/curl과 같다.
- **문서와 다른 점:** `PORTING.md`·`LIFETIMES.tsv`는 **이 HEAD 트리에 없다**(`find . -iname 'PORTING*' -o -iname 'LIFETIMES*'` 결과 없음). shallow clone이라 이력은 볼 수 없어 "이식 후 삭제됐는지, 별도 브랜치에 있는지"는 **미확인**이다. 글에서 "저장소에서 볼 수 있다"고 쓰면 안 된다. 대신 `CLAUDE.md`·`AGENTS.md`·`REVIEW.md`가 루트에 있고 `.github/workflows/`에 `rust-lints.yml`, `source-lints.yml`, `freebsd-smoke.yml`, `bun-types.yml`이 있다.
- **테스트:** `test/` 아래 `*.test.ts`가 4,597개(블로그의 "약 6만 개 테스트"는 파일이 아니라 케이스 수이므로 직접 비교 못 함). TypeScript 테스트가 오라클이라는 구조는 디렉터리로 확인된다.
- **빌드:** 빌드는 `scripts/build/rust.ts`를 거친다(툴체인 파일 주석). Cargo 직접 빌드가 아니라 **bun 스크립트가 cargo를 감싼다**. 돌려보지 않았다.

### 7.4 kov/curl ✔(코드)

- **구성:** `crates/` 28개, `.rs` 615개, 약 466,800줄(README는 "테스트 포함 약 430,000줄", C는 약 200,000줄이라 주장). unsafe 블록 3,997 + `unsafe fn` 800 + impl 68. unsafe 0 크레이트 4개/28.
- **격리 장치가 실제로 있다:** 루트 `Cargo.toml:14` `unsafe_code = "deny"`(워크스페이스 린트)이고 `crates/curl-core/src/lib.rs:6`에 `#![forbid(unsafe_code)]`. 허용은 `#![allow(unsafe_code)]`로 모듈 단위로 이름을 걸어 연다(`Cargo.toml:13` 주석, `DESIGN.md:48-49`). 이 장치는 **Mullvad에는 없고**, Bun·Servo는 크레이트 단위 `deny` + 항목 단위 `#[expect(unsafe_code)]`로 같은 계열이다.
- **unsafe 분포:** `curl-sys-abi` 1,767블록(+549 fn, 41,703줄), `curl-openssl` 564, `curl-os` 362, `curl-ngtcp2` 220. 즉 **C ABI 층과 TLS/QUIC 백엔드 바인딩**이 전부이고 `curl-core`는 0이다. 설계 문서(`DESIGN.md:9` 표)에 크레이트별 unsafe 사유를 적는다.
- **오라클과 차이 기록:** `inventory/`(C 트리에서 생성), `SCOPE.md`, `MILESTONES.md`, `DIVERGENCE.md`(1,551줄, 차이마다 고정 테스트 이름). README의 호환 주장은 "C 스위트에서 C 빌드가 통과하는 테스트는 모두 통과, 예외는 96·558번". 성능 표는 "Linux x86_64 0.86–1.11" 등 **저자 측정**이며 우리가 재현하지 않았다.
- **작성 방식:** README가 "Claude가 Claude Code에서, 메인테이너의 지시·리뷰 하에 약 2,300 커밋, 2026-10-20 시작"이라고 밝힌다(저자 주장). `crates/curl-tool`의 호환 검증은 실행하지 않았다.

### 7.5 Zed ✔(일부)

- **gpui는 저장소 밖으로 나갔다:** 루트 `Cargo.toml:507`이 `gpui = { git = "https://github.com/zed-industries/gpui", rev = "ae352876787d0f3ec39592b7ba8fc6186eb4700e" ...}`로 **별도 저장소를 git 의존**한다. `zed/crates/gpui/`는 없다(`crates/gpui_tokio`만 있음). 따라서 1차의 "gpui 0.3.0 40블록"은 게시본이고 이번 HEAD의 gpui 본체는 **이 clone에 없어 미확인**이다. 글에서 GPUI를 "Zed 저장소의 crates/gpui"라고 쓰면 오류다.
- **규모:** 크레이트 253개(`.rs` 1,772개, 약 1,711,000줄이나 `[package]`가 없는 곳의 파일은 제외), unsafe 블록 491, unsafe 0 크레이트 210개. `sandbox_linux` 131블록(11,144줄, `seccomp.rs`·`broker.rs`·`supervisor.rs`), `sandbox` 45, `sqlez` 39, `util` 37. `sandbox_linux`는 1차 문서에 없던 **Linux 샌드박스 브로커 설계**(프로세스 감독자 + seccomp)로, 에이전트 실행 격리 사례다. 내용은 파일 목록만 확인했고 **설계는 읽지 않았다**.
- **async 모델:** 워크스페이스에 `smol`·`async-task`·`futures`·`tokio`가 모두 있다. `gpui_tokio`가 tokio를 별도 크레이트로 연결한다. 오류는 `anyhow` 사용 소스 696개 vs `thiserror` 30개로 **`anyhow`가 압도적**이다(애플리케이션 성격).
- **원격 편집:** `remote_server`(설명 "Daemon used for remote editing", `src/server.rs` 라이브러리 + `src/main.rs` 바이너리), `remote`, `rpc`, `collab`. 상주 데몬 사례로 쓸 수 있으나 내부는 읽지 않았다(미확인).

### 7.6 Helix ✔(일부)

- 크레이트 14개, `.rs` 247개, 약 108,900줄. unsafe 블록 44 + fn 7. unsafe 0 크레이트 7개/14, `helix-lsp-types`만 `forbid`. unsafe는 `helix-stdx`(20블록: `env.rs`의 `from_encoded_bytes_unchecked`, `faccess.rs`의 Windows ACL 호출), `helix-core` 10, `helix-event` 6(+6 fn, 4 impl).
- 의존성: `thiserror = "2.0"`(워크스페이스), `anyhow`(core·dap·event·loader·lsp), tokio는 `helix-dap`·`helix-event`·`helix-lsp`에 있다. 즉 **tokio는 LSP/DAP/이벤트에만 한정**되고 편집 코어(`helix-core`)는 동기 코드다. 정확한 호출 구조는 읽지 않았다.
- CI: `.github/workflows/`에 `build.yml`, `cachix.yml`, `gh-pages.yml`, `release.yml`뿐이다. 1차에서 crates.io는 0.0.0 자리표시라 미확인이던 것을 소스로 확인했다.

### 7.7 Servo ✔(일부)

- 크레이트 92개, 약 602,800줄. unsafe 블록 1,810 + fn 431 + impl 112, **`forbid`/`deny(unsafe_code)` 크레이트 30개**(둘을 구분하지 않고 센 값), unsafe 0 크레이트 62/92. `servo-script` 640블록(약 296,000줄, `lib.rs:6`이 `#![deny(unsafe_code)]`이고 허용은 항목별. `servo-webgl`도 `lib.rs:5` deny, `webgl_thread.rs:4`가 `#![expect(unsafe_code)]`로 파일 단위 허용), `servo-script-bindings` 443(+167 fn), `servo-webgl` 273, `servo-capi`(`ffi/capi`) 120(+85 fn), `servo-fonts` 88, `servoshell` 41, **`servo-media-ohos` 36**(OpenHarmony 미디어 백엔드).
- 프로세스 간 통신은 `ipc-channel = "0.23"`, 스레드 간은 `crossbeam-channel`(`Cargo.toml:144,71`), HTTP는 hyper+tokio-rustls. `components/constellation`, `components/background_hang_monitor`, `components/paint`가 있다.
- 툴체인 `rust-toolchain.toml` `channel = "1.99.1"`(stable 고정). CI는 `android.yml`, `ohos.yml`, `linux-arm64.yml`, `windows.yml`, `macos.yml`, WPT(`linux-wpt.yml` 등) 워크플로를 가진다. **Android·OpenHarmony 타깃 CI가 있다**는 점은 모바일 중심 시리즈에 쓸모가 있다. 내용은 파일명만 확인.

### 7.8 Redox ✔(일부)

- `redox-os/redox`(GitHub)는 **빌드 시스템**이다(`README.md`: "This repository is the Build System for Redox OS"). Rust `.rs`는 26개뿐이고 `recipes/`·`config/`가 본체다. **커널 분석에는 쓸 수 없어** gitlab의 `redox-os/kernel`을 따로 clone했다.
- 커널: 크레이트 3개(`kernel`, `redox_syscall`, `rmm`), 약 51,300줄, unsafe 블록 951 + fn 371. `kernel` 764블록(44,061줄), `syscall` 113, `rmm`(메모리 관리) 74(+54 fn). **unsafe 0 크레이트가 없다**(커널이라 당연). 툴체인 `nightly-2026-05-24`. `src/`에 `scheme/`, `context/`, `memory/`, `sync/`, `arch/` 등. 마이크로커널 구조에서 "스킴(scheme)" 기반 IPC가 `src/scheme/`에 있다는 것까지만 확인(내용 미확인).

### 7.9 Pumpkin ✔(일부)

- 크레이트 29개. `.rs` 2,948개, 약 2,274,000줄이지만 **`pumpkin-data`가 약 1,524,000줄(생성 코드 추정)** 이라 실제 수작업 규모는 훨씬 작다. unsafe 블록 140 + fn 32. 상위: `pumpkin-native-wit-macro` 35, `pumpkin-core` 17, `pumpkin-wasm-host` 17, `pumpkin-data` 16, `pumpkin-worldgen-api` 14.
- **문서와 다른 점:** 제3자 문서(○)는 "Tokio+Rayon 혼합"이었다. `Cargo.toml:162,181`에 tokio와 rayon이 모두 있어 맞다. 추가로 **`wasmtime = 51.0.1` + `wasmtime-wasi(-http)`** 가 있고 `pumpkin-wasm-host`, `pumpkin-plugin-api/-runtime/-wit` 크레이트가 있다. **플러그인을 Wasm 컴포넌트(WIT)로 로드하는 구조**가 코드에 있으나 제3자 문서에는 없던 내용이다. 내부는 읽지 않았다.

### 7.10 Uzu ✔(일부)

- 크레이트 22개, 약 143,400줄. unsafe 블록 532 + fn 42. **`uzu-engine`이 432블록(74,694줄)** 으로 대부분이고 `legacy/keisoku` 59. 의존성: `uniffi = "0.33.0"`(`tokio` 기능), `napi = "3.16.3"`(`tokio_rt`), `mtl-rs`(Metal), `tokio = "1.53.3"`(`Cargo.toml:133,179-185`). 파이썬(pyo3)은 이 `Cargo.toml` 줄에서는 안 보였다(`legacy/` 크레이트에 있을 수 있으나 미확인).
- **문서와 다른 점:** README(○)가 말한 바인딩 3종 중 **uniffi·napi는 확인, pyo3는 이 확인에서 못 찾음** *(2026-12-22 정정: pyo3도 있다, §26.2)*. `legacy/` 디렉터리가 있어 구조가 개편되는 중이다. 모바일 시리즈에서 "uniffi로 Swift/Kotlin 바인딩"이라 쓰려면 `uzu-engine` 쪽 사용 코드를 따로 읽어야 한다.

## 8. 1차 문서와 달랐던 점 (2차 추가분)

1. **Mullvad는 `forbid(unsafe_code)`를 쓰지 않는다.** "unsafe를 크레이트 경계로 격리"하는 원칙의 예로는 ntpd-rs·sudo-rs·kov/curl이 적합하고 Mullvad는 "경계에 몰려 있다" 정도.
2. **Mullvad Error 상태의 차단은 완전하지 않다**(`allow_lan`, `allowed_endpoint` 예외, Android는 다른 경로).
3. **Binder 전체가 Rust가 된 것이 아니다**(binderfs·이벤트 glue는 C 884줄). Binder의 unsafe 최다 파일은 `page_range.rs`이고 binderfs가 아니다.
4. **Bun**: `PORTING.md`·`LIFETIMES.tsv`가 HEAD에 없다. 블로그 수치(unsafe 4%, 약 100 크레이트)와 우리 집계(0.28% 줄, 153 크레이트)는 정의·시점이 달라 병기만 해야 한다.
5. **Zed**: gpui가 별도 저장소로 분리됨. 새 `sandbox_linux`(seccomp 브로커)가 있음.
6. **Redox 저장소는 커널이 아니다**(빌드 시스템). 커널은 gitlab.
7. **Pumpkin**: Wasm 플러그인 호스트(wasmtime)가 있음. **Uzu**: pyo3는 미확인(→ 있음, §26.2).
8. **"unsafe 예산" 패턴은 Bun·Servo·kov/curl 세 곳에서 `deny` + `expect/allow` 형태로 확인됨**(Mullvad만 없음).
9. **kov/curl의 격리 장치(워크스페이스 deny + 모듈 opt-in + core forbid)는 문서화된 설계이고 코드로 확인됨**: 시리즈 2에서 "unsafe 예산" 설계 사례로 가장 강하다.

## 9. 빌드·테스트 결과 (직접 실행)

**환경:** Windows 11 Pro 10.0.26300, MSVC Build Tools 14.29.30133(VS 2019), rustup(공식 `win.rustup.rs`, `--profile minimal`)으로 설치. 기본 툴체인 `stable-x86_64-pc-windows-msvc` rustc 1.100.1 / cargo 1.100.1. 설치한 `rustup-init.exe`는 12,839,424바이트이고 Authenticode 서명이 없었다(NotSigned, rustup-init 배포 형태). 아래 명령은 모두 `cargo test`이며 `cargo build`는 따로 돌리지 않았다(테스트가 빌드를 포함).

| 대상 | 명령 | 툴체인 | 결과 |
|---|---|---|---|
| Helix `helix-core` | `cargo test -p helix-core` | stable 1.100.1(저장소 고정은 1.90.0이나 `RUSTUP_TOOLCHAIN=stable`로 덮어씀) | **실패 4 / 통과 191.** 실패: `movement::test::goto_function_from_comment`, `syntax::test::test_pretty_print`, `syntax::test::test_textobject_queries`, `textobject::test::textobject_from_injection`. 확인한 패닉 메시지는 `NoRootConfig`(`textobject.rs:620`). 원인은 tree-sitter 문법·런타임 설정이 없는 환경으로 **추정**하나 문법을 받아 재시도하지 않아 확정하지 못했다 |
| Helix `helix-stdx`, `helix-event` | `cargo test -p helix-stdx -p helix-event` | 동일 | `helix-stdx` lib 15 통과, `helix-event` 6 통과, **`helix-stdx` `tests/path` 1건 실패**(`Os { code: 1314 }` = 심볼릭 링크 생성 권한 없음, Windows 환경 문제) |
| kov/curl `curl-core` | `cargo test -p curl-core --lib` | `rust-toolchain.toml` `stable`(1.100.1) | **1차: 3,162 통과 / 26 실패**(clone이 `core.autocrlf=true`라 C 소스가 CRLF로 체크아웃되어 `c_source.rs:151` "no section …" 등으로 실패). `core.autocrlf=false`로 다시 체크아웃한 **2차: 3,185 통과 / 3 실패 / 2 ignored**, 44.33초. 남은 실패: `mime::tests::a_file_is_read_to_its_end`, `mime::tests::unit3227_a_shrunk_file_fails_the_read`(둘 다 `Os { code: 32 }` = 다른 프로세스가 파일을 사용 중, Windows 파일 잠금), `proto::ftp::tests::an_upload_is_sent_as_its_options_say`(`ftp/tests.rs:4536` 단언 실패, **원인은 읽지 않음**) |
| Mullvad `talpid-types` | `cargo test -p talpid-types` | 저장소 고정 1.100.0(rustup이 자동 설치) | **통과.** 단위 7, doctest 3, 실패 0 |

해석과 한계:
- **전체 통과가 아니다.** Helix 5건, curl 3건이 실패했고, 이유는 대부분 Windows·환경 문제로 보이나 curl FTP 1건과 Helix 문법 4건은 **원인을 확정하지 못했다.** Linux에서 다시 돌리면 달라질 수 있다.
- kov/curl README는 Windows x86_64(MSVC)를 지원 플랫폼으로 적지만, 위 실패 3건이 그 주장과 충돌하는지는 판단하지 않는다(`-p curl-core --lib` 한 크레이트만 돌렸고 C 테스트 스위트 대비 호환성 검증은 하지 않았다). README의 "C 스위트 통과·성능 0.86–1.11" 주장은 **재현하지 않았다.**
- **돌리지 않은 것:** Bun, Servo, Zed, Uzu, Pumpkin, Redox 커널, Linux Binder(툴체인 고정·시스템 의존성·커널 .config 문제로 보류). 이들은 정적 확인(§7)만 했다.
- 본문에 코드를 싣는 기준(직접 다시 돌린 것만)에 비추면, 위 결과로 **인용 가능한 것은 `talpid-types` 정도**이며 나머지는 "일부 실패" 표기와 함께만 쓴다.

## 10. 목차 영향 제안 (큰 변경은 반영 전 확인 필요)

아래 제안은 사용자 승인 후 전부 반영했다(반영 파일: `detail-s1-part-0-5.md`, `detail-s1-part-6-9.md`, `detail-s2.md`, `series-1-rust-programming.md`, `series-2-cpp-to-rust-migration.md`, `case-design-analysis.md`, `rust-architect-lessons.md`). 추가 근거와 함께 남긴다.

| 제안 | 근거 | 영향 편 | 크기 |
|---|---|---|---|
| Mullvad를 "unsafe 격리 모범"으로 쓴 부분을 "상태 기계 + 경계 집중, 강제 장치 없음"으로 정정 | §7.1 | S1 60편, `rust-architect-lessons.md` 원칙 3 | 작음(문구) |
| Binder 서술 정정: Rust 모듈 + C glue 884줄, unsafe 최다는 `page_range.rs` | §7.2 | S1 33편, S2 24·31편 | 작음 |
| Bun 수치는 "저자 주장 / 우리 집계"를 병기, `PORTING.md` 직접 열람 불가 표시 | §7.3 | S2 18·21·20편 | 작음 |
| kov/curl의 unsafe 예산 장치(workspace deny, 모듈 opt-in, core forbid)를 S2 설계 편의 대표 예제로 승격 | §7.4 | S2 11–13편 또는 설계 편 | 중간(편 내용 재배치) |
| GPUI 서술에서 "Zed 저장소 내 crates/gpui" 표현 제거, 별도 저장소 `zed-industries/gpui` 링크 | §7.5 | S1 해당 편 | 작음 |
| Zed `sandbox_linux`(seccomp 브로커)를 에이전트/플러그인 격리 사례로 추가 | §7.5 | S1 46–51·54·55 중 보안 편 | 작음, 내용을 읽은 뒤 결정 |
| Servo의 Android·OpenHarmony CI를 "모바일/TV 플랫폼 이식" 사례로 추가 | §7.7 | S1 모바일 Part | 작음 |
| 커널 Rust 편에 "비 async 동시성(스핀락·침습적 리스트)" 절 추가 | §7.2 | S1 33편 | 중간. **사용자 승인 후 `detail-s1-part-0-5.md`·`series-1-rust-programming.md`에 반영함** |

범위 밖으로 남은 항목: Binder 성능, Zed `sandbox_linux`·`remote_server` 내부, Redox 스킴 IPC 내부, Uzu의 pyo3, Pumpkin Wasm 호스트 내부, Mullvad 방화벽 구현, 그리고 §9의 모든 빌드·테스트.

---

# 3차 확인: `unsafe`를 쓰지 않는 소규모 프로젝트와 의존성의 `unsafe` (2026-12-17)

> 질문: "`unsafe` 없이 개발된 프로젝트가 있는가". 소규모 CLI 6개를 `--depth 1`로 clone(`core.autocrlf=false`)해 자체 코드의 `unsafe`와 `unsafe_code` 린트를 확인하고, 그중 0인 2개는 `cargo metadata`(필터 `x86_64-pc-windows-msvc`)로 의존성 그래프를 뽑아 의존 크레이트의 `unsafe`까지 세었다. 빌드·테스트는 하지 않았다. 집계는 정규식 근사치이며 §6의 방식과 같다(`unsafe {`, `unsafe fn`, `unsafe impl`, `unsafe trait`, `//` 주석 제거).
> 의존성 집계 방식: 일반·빌드 의존(dev 제외)으로 닿는 패키지의 소스 전체를 센다. **활성화되지 않은 `cfg`·기능 플래그의 코드도 포함하므로 상한에 가깝고**, `windows`·`windows-sys`는 자동 생성 바인딩이라 숫자가 부풀려진다.

## 12. 자체 코드

| 프로젝트(커밋, 날짜) | `.rs` 파일 / 줄 | `unsafe` 블록·fn·impl·trait | `unsafe_code` 린트 |
|---|---|---|---|
| sharkdp/bat (`b6818f5`, 2026-12-16) | 68 / 22,453 | **0** | **`#![deny(unsafe_code)]`** (`src/lib.rs:22`, `src/bin/bat/main.rs:1`) |
| XAMPPRocky/tokei (`c14f744`, 2026-09-06) | 25 / 5,025 | **0** | 없음 |
| sharkdp/fd (`d5e5384`, 2026-12-07) | 25 / 9,545 | 1블록(`src/exit_codes.rs`) | 없음 |
| casey/just (`856a2d5`, 2026-12-16) | 281 / 67,615 | 3블록(`src/signals.rs`) | 없음 |
| ajeetdsouza/zoxide (`155acd3`, 2026-12-03) | 25 / 2,874 | 2블록(`src/main.rs`) | 없음 |
| sharkdp/hyperfine (`c516152`, 2026-10-09) | 45 / 8,802 | 18블록 + fn 2(`src/timer/*`: Windows·Linux·macOS 카운터) | 없음 |

- **프로젝트 전체에서 `unsafe`가 0이고 린트로 막은 사례: bat.** 린트는 `deny`라서 항목에 `#[allow(unsafe_code)]`를 달면 풀 수 있다(`forbid`보다 약함). `grep -rn "allow(unsafe_code)"`를 bat·tokei의 `.rs` 전체에 돌렸고 **결과가 없었다**(해제한 곳 없음).
- **0이지만 린트는 없는 사례: tokei.** 지금 0일 뿐 강제 장치는 없다.
- 나머지 4개는 **시그널·종료 코드·플랫폼 타이머** 같은 OS 접점에 1–18블록이다. 앞 절의 "`unsafe`는 OS 접점에 몰린다"와 같은 모양이다.
- 위 6개는 내가 고른 소규모 CLI이며 **대표 표본이 아니다.** "작은 프로젝트는 `unsafe`가 없는 경우가 흔하다"는 추정의 근거로는 6개 중 2개(bat, tokei)가 0이었다는 것뿐이다.

## 13. 의존성까지 포함하면 (bat·tokei)

| 대상 | 의존 패키지 수 | `unsafe`가 있는 패키지 | 의존성의 `unsafe` 합계(상한) | 의존성 총 줄 수 |
|---|---|---|---|---|
| bat 0.27.0 | 253 | 144 | 494,798 | 약 6,506,000 |
| tokei 15.0.0 | 141 | 81 | 13,613 | 약 2,322,000 |

- bat은 합계의 대부분이 `windows` 0.56·0.57(각 약 23만)과 `windows-sys` 0.61.2(약 1.25만)로, **생성된 OS 바인딩이다.** 그 밖의 큰 항목은 `libc` 791, `hashbrown` 454, `zlib-rs` 453, `sysinfo` 353, `memchr` 333, `bytemuck` 312.
- tokei도 `windows-sys` 3개 버전(각 약 2,500–3,600)이 최상위이고 `hashbrown` 454, `memchr` 325, `lock_api` 291, `encoding_rs` 264, `aho-corasick` 227 순이다.
- 필터는 Windows MSVC 타깃이라 `windows*` 크레이트가 포함되고 Linux·macOS 타깃에서는 다른 크레이트(`libc` 등)가 잡힌다. **타깃을 바꾸면 숫자가 달라진다.** 같은 바이너리라도 실제로 컴파일되는 `unsafe`는 위 상한보다 훨씬 적다.
- 결론: **"내 코드에는 `unsafe`가 0"과 "빌드 결과물에 `unsafe`가 0"은 전혀 다른 말이다.** 표준 라이브러리와 `memchr`·`hashbrown`·`libc`·OS 바인딩이 `unsafe`를 떠맡는 구조다.

## 14. 글에서 쓸 때

- 쓸 수 있는 문장: "bat은 2026-12-16 커밋 기준 자체 코드 22,453줄에 `unsafe`가 0이고 `deny(unsafe_code)`로 막는다. 의존성 253개 중 144개에는 `unsafe`가 있다(우리 집계, Windows MSVC 타깃 그래프)."
- 쓰면 안 되는 문장: "bat은 `unsafe` 없이 만들어졌다"(의존성 포함이면 거짓), "작은 Rust 프로젝트는 대개 `unsafe`가 없다"(표본 6개, 내가 고름).
- 미확인: 의존성 중 실제 컴파일되는 `unsafe` 수(`cargo-geiger` 등은 설치·실행하지 않았다), Linux·macOS 타깃 그래프.

## 15. `cargo-geiger` 재집계 (2026-12-17)

> §13의 정규식 집계를 `cargo-geiger` 0.14.0(`cargo install cargo-geiger --locked`, rustc/cargo 1.100.1)으로 다시 했다. 명령: `cargo geiger --target <타깃> --output-format Json`, 대상은 §12와 같은 커밋(bat `b6818f5`, tokei `c14f744`). 빌드·테스트는 하지 않았다.
> **지표가 다르다:** geiger의 "used"는 컴파일러가 실제로 쓰는 파일의 `unsafe` 함수·식(expr)·impl·trait·메서드 수를 합친 값이고(`unsafety.used.*.unsafe_`), §13의 "소스 전체의 `unsafe` 블록·fn·impl·trait" 정규식 값과 **단위가 같지 않다**(식과 함수를 함께 센다). 두 값을 서로 빼거나 같은 표에 섞지 않는다. "all-incl-unused"는 used+unused 합이다.
> **파싱 실패:** geiger가 `syn` 오류로 읽지 못한 파일이 있다. bat Windows·Linux 모두 3건(그중 2건은 bat 자신의 `tests/snapshots/sample.mo`, `tests/syntax-tests/…`로 **Rust 소스가 아닌 테스트 픽스처**라 무시해도 되고, 의존성 쪽은 `signal-hook-registry-1.4.8/src/lib.rs`의 `expected ;` 1건), tokei 2건(예: `syn-2.0.87/tests/test_item.rs`는 `inherent impls cannot be negative`). 이 파일들의 `unsafe`는 **집계에서 빠졌다**(수와 영향은 확인하지 못함).

| 대상 | 타깃 | 의존 패키지(geiger) | used `unsafe`가 있는 패키지 | used 합계 | used+unused 합계 | 자체 코드 used | 자체 크레이트 `forbid` |
|---|---|---|---|---|---|---|---|
| bat | x86_64-pc-windows-msvc | 226 | 117 | 137,208 | 2,988,347 | **0** | False |
| bat | x86_64-unknown-linux-gnu | 208 | 105 | 45,322 | 85,001 | **0** | False |
| tokei | x86_64-pc-windows-msvc | 91 | 52 | 13,969 | 16,611 | **0** | False |
| tokei | x86_64-unknown-linux-gnu | 86 | 49 | 13,760 | 29,062 | **0** | False |

- **`forbid`가 False인 이유:** bat은 `deny(unsafe_code)`라서 geiger의 `forbids_unsafe`(= `forbid` 속성 기준)에 잡히지 않는다. §12의 "deny, forbid가 아님"과 일치한다.
- **의존성 중 `forbid(unsafe_code)`를 거는 패키지:** bat 39개, tokei 10개(타깃 무관).
- **타깃에 따라 크게 달라진다:** bat은 Windows에서 `windows` 0.57.0 하나가 used 81,060이고(생성 바인딩) Linux에서는 빠져 합계가 137,208 → 45,322로 줄어든다. 상위 항목(Linux): `unsafe-libyaml` 0.2.11(14,705), `zlib-rs` 0.6.8(2,932), `memchr` 2.8.3(2,138), `sysinfo` 0.33.1(2,114), `hashbrown`(버전별 약 1,500), `aho-corasick` 1.1.5(1,097). tokei는 두 타깃이 거의 같다(상위: `memchr` 2,111, `hashbrown` 0.14.5 1,502, `aho-corasick` 1,097, `parking_lot_core` 1,054, `encoding_rs` 844). tokei Windows used 13,969는 §13의 정규식 소스 전체 합 13,613(상한)과 우연히 비슷할 뿐 같은 지표가 아니다.
- **§13과 달라진 점:** 의존 패키지 수가 253/141(`cargo metadata`)에서 226/91(geiger, Windows)로 줄었다. geiger는 대상 타깃·기능에 실제로 연결된 패키지만 센다(정확한 차이 원인은 확인하지 않음).
- **글에서 쓰는 방법:** 자체 코드 0은 그대로. 의존성은 "geiger가 센 used 값(타깃 명시)"으로 쓰고 §13의 상한 수치는 "정규식 상한"으로만 인용한다. 예: "bat(2026-12-16 커밋)은 Linux x86_64 타깃에서 의존 208개 중 105개가 `unsafe`를 쓰고(cargo-geiger 0.14.0 used 합계 45,322), 자체 코드는 0이다. geiger가 파싱하지 못한 파일 3개는 빠져 있다."

## 16. 4차 확인 요약 (2026-12-17): 신뢰 경계·샌드박스·스킴·패닉 정책 등

상세는 [rust-architect-lessons.md](rust-architect-lessons.md) §8에 있다. 이 절은 추가로 clone한 저장소와 정정 사항만 적는다.

| 저장소 | 커밋 | 비고 |
|---|---|---|
| zed-industries/gpui | `ae352876787d0f3ec39592b7ba8fc6186eb4700e` (2026-12-15) | Zed `Cargo.toml:507`이 가리키는 rev를 `--filter=blob:none --no-checkout` 후 fetch·checkout. 이 저장소로 §7.5의 "gpui 본체 미확인"이 해소됨 |
| pendulum-project/ntpd-rs | `b5446c006715552d984b530a96385c930f270ec8` (2026-12-15) | HEAD가 `statime-*` 크레이트 구성이고 `ntp-proto`·`ntpd` 디렉터리는 루트에 없음 |

- **§1·§2의 ntpd-rs 서술 정정:** `ntp-proto-1.9.0/src/lib.rs:8 #![forbid(unsafe_code)]`는 게시 버전 tarball 기준이고, 2026-12-15 HEAD에서는 `statime-ntp/src/lib.rs:8`·`statime/src/lib.rs:1`이 `forbid(unsafe_code)`다. 두 시점의 이름 대응은 이력을 못 봐서 추정이다.
- **§7.5 정정:** GPUI 코어는 별도 저장소의 `crates/gpui`(약 125,000줄, unsafe 40블록)이며 플랫폼별 크레이트(`gpui_platform_windows` 417, `macos` 281, `ios` 33 등)에 unsafe가 모여 있다. Android 플랫폼 크레이트는 없다.
- **빌드·테스트는 이번에도 하지 않았다.** 8.3의 샌드박스, 8.4의 원격 서버, 8.7의 락 순서는 모두 소스를 읽은 것이다.

## 17. 5차 확인 (2026-12-17): 모바일 SDK·TV 미디어 저장소 6종

모두 `--depth 1` clone이고 정적 읽기만 했다. 빌드·테스트는 하지 않았다. 아래 `unsafe` 수치는 §7과 같은 정규식 근사(`scan.py`)이며 매크로가 만드는 `unsafe`는 빠진다.

| 저장소 | 커밋 | 날짜 |
|---|---|---|
| mozilla/application-services | `c30bf7687ba5c842419c74c5a168795b32691efb` | 2026-12-16 |
| stadiamaps/ferrostar | `3062cd59ce732093f09a09a0d8791d62a8937a0d` | 2026-12-15 |
| gstreamer/gst-plugins-rs (gitlab.freedesktop.org) | `cf2f3b28b660c874ab92619aadca9dcd91761bb4` | 2026-12-16 |
| matrix-org/matrix-rust-sdk | `037f3f19767cd5455cb9b1cde1a9e293fde219f7` | 2026-12-14 |
| memorysafety/rav1d | `1cdd04065421c51acf1900a5fbb03dcd4da344ed` | 2026-09-19 (HEAD가 이 날짜) |
| bitwarden/sdk-internal | `05080a1c309fa0686912473c908e3f2de7e09c49` | 2026-12-17 |

### 17.1 `unsafe` 분포

| 저장소 | 크레이트 | 줄 수 | unsafe 블록 | 0인 크레이트 | 집중 위치 |
|---|---|---|---|---|---|
| matrix-rust-sdk | 28 | 156,547 | 12 | 26 | 전부 FFI 크레이트: `matrix-sdk-ffi` 8, `matrix-sdk-crypto-ffi` 4 |
| sdk-internal | 81 | 330,231 | 22 (+fn 2) | 78 | `bitwarden-access-connector` 17, `bitwarden-uniffi` 4, `bitwarden-ffi` 1 |
| application-services | 89 | 232,559 | 78 (+fn 6, impl 13) | 81 | `components/support/rc_crypto/nss` 74 (NSS C 라이브러리 바인딩) |
| ferrostar | 3 | 12,253 | 0 | 3 | 없음. `common/Cargo.toml`에 `[workspace.lints.rust] unsafe_code = "forbid"` 선언(개별 크레이트가 상속하는지는 미확인) |
| gst-plugins-rs | 83 | 461,401 | 339 (+fn 50, impl 120) | 50 | `net/ndi` 63, `net/rtp` 61, `net/udp` 46, `generic/threadshare` 42 |
| rav1d | (저장소 전체) | 60,229 | 302 (+fn 290, impl 23) | — | `src/` 수동 집계는 55,099줄에 `unsafe` 토큰 491개(약 0.9%, 줄 비율이 아니라 토큰 대비 줄이라 §7의 Bun 비율과 정의가 다르다) |

- sdk-internal의 `bitwarden-access-connector`(17블록)가 무엇을 하는 크레이트인지는 읽지 않았다. 따라서 "unsafe는 FFI 경계에 모인다"는 matrix(12/12)와 application-services(74/78)에는 맞고 sdk-internal에는 일부만 맞다. *(2026-12-22 정정: 17블록 중 16개가 시험 코드라 sdk-internal에도 맞다, §26.2)*
- gst-plugins-rs `threadshare` 실행기 파일별 `unsafe {` 개수: `async_wrapper.rs` 10, `scheduler.rs` 1, `task.rs` 1.

### 17.2 UniFFI 사용 비교 (`grep` 줄 수, 매크로가 만드는 것은 제외)

| 저장소 | UniFFI 버전 | `uniffi::export` | Object | Record | Enum | Error | callback_interface | `with_foreign` | `async_runtime` | `.udl` 파일 |
|---|---|---|---|---|---|---|---|---|---|---|
| matrix-rust-sdk | 0.32.2 (`Cargo.toml:120`) | 14 | 80 | 183 | 170 | 34 | 66 | 2 | 3 | 1 |
| sdk-internal | `=0.33.0` 정확 고정 (`Cargo.toml:172`) | 70 | 37 | 205 | 57 | 25 | 1 | 11 | 46 | 0 |
| application-services | uniffi-rs git rev `81c5d86c…` (`Cargo.toml:169`, 주석: 0.31 기반 실험적 ffi) | 79 | 21 | 101 | 47 | 19 | 5 | 3 | 0 | 13 |
| ferrostar | 0.31.1 (`common/Cargo.toml` workspace) | 36 | 13 | 28 | 22 | 6 | 0 | 7 | 0 | 0 |

- matrix의 `export` 수가 낮은 것은 `matrix-sdk-ffi-macros`가 `cfg_attr(not(wasm), uniffi::export(async_runtime = ...))`를 감싸 생성하기 때문이다(`matrix-sdk-ffi-macros/src/lib.rs:61,141,194`).
- 네 저장소가 UniFFI 버전을 서로 다르게 관리한다. 정확 고정(`=`), 호환 범위, git rev 고정, 워크스페이스 단일 선언이다. 고정 정책의 장단은 읽은 범위에서 판정하지 않았다.

### 17.3 모바일 SDK 4종: 비동기·오류·크기

- **matrix-rust-sdk — 코어가 tokio를 소유하고 FFI 크레이트가 핸들을 쓴다.** `bindings/matrix-sdk-ffi/src/runtime.rs`의 `get_runtime_handle()`은 non-wasm에서 `async_compat::get_runtime_handle()`을 부르고(문서 주석 15–18줄) wasm에서는 `spawn`·`block_on`·`enter`가 더미인 `Handle`을 둔다. `client.rs`는 `get_runtime_handle().spawn(...)`의 결과를 `TaskHandle`로 감싸 호스트에 돌려준다(`client.rs:997,1027,1053`). `unsafe` 예: `timeline/mod.rs:1151` `Arc::from_raw(Arc::into_raw(arc) as _)`, `room_list.rs:243-304` `addr_of_mut!`·`assume_init`. 이 `unsafe`의 안전 근거 주석은 읽지 않았다. 개발 프로파일은 `debug = 0`, 별도 `reldev` 프로파일 주석이 "디버그 빌드의 크기를 10%로 줄여 실기기 반복 속도를 높인다"는 취지다(`Cargo.toml` `[profile.reldev]` 주석). release 프로파일은 읽지 않았다. 빌드는 `xtask`가 한다(`xtask/src/kotlin.rs`가 Android 타깃별 빌드 함수 호출).
- **sdk-internal(Bitwarden) — 크기보다 보안을 한 크레이트에서만 우선한다.** `[profile.release]`는 `codegen-units = 1`, `lto = true`, `opt-level = "z"`이다. 그런데 `bitwarden-crypto`만 `opt-level = 3`으로 올리고 주석이 "크기가 약 0.1MB 늘지만 키 같은 민감값의 스택 복사가 남지 않도록 인라인을 늘린다"고 적는다. 효과는 측정하지 않았다. `bitwarden-uniffi/src/android_support.rs:22,73-88`은 `JavaVM::from_raw`와, 상수·타입 이름(`JNI_GET_JAVA_VMS`, `JniGetCreatedJavaVms`)으로 보아 라이브러리에서 JVM 목록 심볼을 찾아 쓰는 코드다. 오류는 `bitwarden-uniffi-error`가 `OnceLock`에 변환 함수를 두고 `uniffi::custom_type!` 안의 결과를 `convert_result`로 바꾼다. 주석: 오류 타입이 맞지 않으면 UniFFI가 오류를 돌려주지 않고 패닉한다(`bitwarden-uniffi-error/src/lib.rs`).
- **application-services — 네트워크를 호스트가 등록한다.** `components/viaduct/src/backend.rs:15` `trait Backend: Send + Sync + 'static`, `:19` `static REGISTERED_BACKEND: OnceLock<Arc<dyn Backend>>`. `tokio`는 `components/support/viaduct-backend-rust/Cargo.toml:15`(`rt-multi-thread`)에만 있고 나머지 컴포넌트의 `async fn`은 24곳이다. `Mutex`/`RwLock` 줄은 136. 릴리스는 `opt-level = "s"`, `debug = true`, `lto = "thin"`. 크레이트 89개를 `megazords/`(`full`, `ios-rust`, `cirrus`, `nimbus-experimenter` 디렉터리)로 묶는 구조로 보이나 그 내부는 읽지 않았다.
- **ferrostar — 코어가 네트워크도 런타임도 소유하지 않는다.** `common/ferrostar` 의존성에 tokio나 HTTP 클라이언트가 없다(`geo`, `jiff`, `polyline`, `serde*`, `thiserror`, `uniffi` 등, wasm 관련은 optional). 요청은 `RouteRequestGenerator`(`routing_adapters/mod.rs:91`, `Send + Sync`)가 만들고 응답은 `RouteResponseParser::parse_response(Vec<u8>)`(`:110`)가 해석하며 전송은 호스트가 맡는 구조로 읽힌다. `with_foreign` trait이 `navigation_session/mod.rs:18`, `caching/mod.rs:20`, `deviation_detection.rs:217`에도 있다. 배포는 `Package.swift:12-24`가 로컬 xcframework 경로와 릴리스 URL+checksum을 분기한다. `android/`, `apple/`, `react-native/`, `web/` 디렉터리와 `android.yml`·`ios.yml`·`ios-release.yml`·`wasm-js.yml`·`rust.yml` 워크플로가 있다. 릴리스는 `opt-level = "s"`, `lto = "thin"`.

### 17.4 미디어 2종

- **gst-plugins-rs `generic/threadshare`.** 문서 주석(`runtime/executor/mod.rs:10-25`): 실행기는 `Context`의 집합이고 각 `Context`는 이름으로 식별되며 전용 스레드에서 루프를 돈다. 요소 구현은 `PadSrc`·`PadSink`를 쓴다. `executor/`에 `reactor`·`scheduler`·`timer`·`task`·`async_wrapper`가 따로 있고 의존성에 `async-task`, `polling`, `flume`, `slab`, `concurrent-queue`가 있다. `async_wrapper.rs:101,153`에 `ThrottlingHandleWeak`/`Throttling::current()`가 나온다. 이름은 "throttling"이지만 동작은 읽지 않았다. 이 구조가 TV 미디어 파이프라인의 스레드 수를 줄이는 효과를 냈는지는 측정하지 않았다.
- **rav1d.** README: 안정 컴파일러에서 x86·x86_64·aarch64를 빌드하고 arm·riscv64는 nightly가 필요하다. `asm` 기능이 기본이며 x86은 `nasm`이 필요하다. `Cargo.toml:41-48` 기본 기능에 `asm`, `asm_arm64_dotprod/i8mm/sve2`, `bitdepth_8`, `bitdepth_16`이 있다. `[profile.dev] panic = "abort"`, `crate-type = ["staticlib", "rlib"]`. `src/`에 `.S`·`.asm` 91개, `.rs` 70개, `.c` 45개가 같이 있다. `.c`가 빌드에 쓰이는지는 읽지 않았다. 즉 Rust로 옮긴 뒤에도 어셈블리 루틴을 유지한다. `src/disjoint_mut.rs`는 서로소 영역의 동시 가변 대여를 허용하는 래퍼이고 디버그 빌드(debug assertions)에서는 가드로 서로소성을 검사한다(문서 주석 1–30줄). `src/ffi_safe.rs`의 `FFISafe<'a, T>`는 Rust 호출자에서 Rust 피호출자로 참조를 `extern "C" fn` 포인터를 거쳐 왕복시키는 타입이다.
- 성능(dav1d 대비)은 측정하지 않았다.

### 17.5 읽지 못한 것

- 6개 모두 빌드·테스트 미실행. `rav1d`의 이력(전체 clone)은 없다.
- matrix의 `unsafe` 안전 근거, sdk-internal `bitwarden-access-connector`의 역할, application-services `megazords` 내부, gst `threadshare`의 throttling 동작은 읽지 않았다. *(2026-12-22에 모두 읽음, §26)*

## 18. 6차 확인 (2026-12-17): 대표 8개 저장소 심층 읽기

방법과 결과는 [architecture-matrix.md](architecture-matrix.md)에 있다. 이 절은 정정 사항만 적는다.

- **Binder:** §7.2(24편)에서 "Linux `rust/kernel` 락 순서 타입 미확인"이던 것을 "컴파일 시간 레벨 타입은 파일 목록 기준으로 없음, 런타임 lockdep `LockClassKey`와 `LockedBy`가 있음"으로 갱신했다(`lockdep.rs` 내용은 미확인).
- **Servo:** 앞선 "Servo 샌드박스 격차"(§8.6)는 유지하되, 계층 확인에서 `servo-layout → servo-script` Cargo 의존(`layout/Cargo.toml:55-56`)을 새로 확인했다.
- **matrix-rust-sdk:** `ARCHITECTURE.md`의 `matrix-sdk-crypto-ffi` 서술("wasm-bindgen")이 `Cargo.toml`(`cdylib`·`staticlib`, `uniffi`)과 맞지 않는다.
- **application-services:** ADR 0010(Accepted, 2026-10-14)의 `TaskRunner`가 `components` 코드에 없다(검색 0건).
- **새 clone 없음.** 모두 기존 `rust-verify-src*` 디렉터리를 읽었다. 빌드·테스트 미실행.

## 19. 7차 확인 (2026-12-18): uv·Polars·InfluxDB와 이력

- **새 clone(`--depth 1`):** uv `ca3944db…`, polars `2421d95d…`, influxdb `185688a5…`(`C:\Jerry05\GitHub\rust-verify-src4\`). influxdb는 Windows에서 일부 파일명 때문에 체크아웃 실패(`git config core.longpaths true`로도 해결되지 않음, 파일명에 `:` 포함)해 `git show`·`git grep`으로 읽었다.
- **이력 확장(`--unshallow --filter=blob:none`):** rav1d 8,334 커밋, kov/curl 43,783 커밋, influxdb 49,928 커밋.
- 상세와 수치는 architecture-matrix.md §10. 빌드·테스트·벤치마크는 실행하지 않았다.

## 20. 8차 확인 (2026-12-19): 원칙 2·7·10 보강

새 clone 없음. linux·curl·gpui·zed·rav1d·polars·uv·matrix-rust-sdk의 기존 사본을 읽었다. 상세는 architecture-matrix.md §11. 빌드·테스트 미실행.

## 21. 9차 확인 (2026-12-19): 원칙 10·7 추가 탐색

새 clone 없음. architecture-matrix.md §12. 읽은 범위는 워크플로·`Cargo.toml` 프로파일·`clippy.toml`·주석 검색이며 빌드·테스트는 실행하지 않았다.

## 22. 10차 확인 (2026-12-19): 원칙 2·8·10 재탐색

새 clone 없음. architecture-matrix.md §13. kov/curl `inventory/perf.md`는 저장소 생성물을 읽은 것이며 수치를 재현하지 않았다.

## 23. 11차 확인 (2026-12-19): 원칙 10, 새 저장소 7개

`rust-verify-src5/`에 얕은 clone 7개(tokio·ripgrep·hashbrown·crossbeam·rustls·crosvm·firecracker). CI 설정만 읽었고 빌드·테스트 미실행. 상세는 architecture-matrix.md §14.

## 24. 12차 확인 (2026-12-19): 원칙 8·2·7 3차

uv·Polars 커밋 이력만 `--unshallow --filter=blob:none`으로 받음(파일 내용 없음). 상세 architecture-matrix.md §15. 수치는 PR 작성자 기재값이며 재현하지 않았다.

## 25. 13차 확인 (2026-12-19): 원칙 7 실효성

Zed `--unshallow --filter=blob:none`(41,322 커밋). 상세 architecture-matrix.md §16. 정규식 기반 집계이며 수동 검토 없음.

## 26. 14차 확인 (2026-12-22): §1 표의 남은 항목

§1 표는 1차(게시 크레이트) 기록이라 "일부"와 "코드 미확인"이 남아 있었다. 2차 이후에 읽은 것을 합치고, 그래도 비어 있던 부분을 이번에 읽었다. 로컬 사본이 없는 Deno·Wasmer·Tree-sitter·regalloc2·zlib-rs·Monty는 clone하지 않고 GitHub API로 필요한 파일만 읽었다. **외부 프로젝트의 빌드·테스트·성능 측정은 하지 않았다.** `unsafe` 수는 주석을 뺀 `unsafe {` 개수이며, "시험 제외"는 시험·예제 파일과 `#[cfg(test)]` 모듈을 뺀 근사치다.

### 26.1 새로 읽은 커밋

| 저장소 | 커밋 | 방법 |
|---|---|---|
| denoland/deno | `c7d3718981c0` (2026-12-21) | API |
| wasmerio/wasmer | `5684dea91d0d` (2026-12-04) | API |
| tree-sitter/tree-sitter | `5d7262f1ac64` (2026-12-21) | API |
| bytecodealliance/regalloc2 | `aa0144fa9a0d` (2026-12-16) | API |
| trifectatechfoundation/zlib-rs | `ead6f425b038` (2026-12-15) | API |
| pydantic/monty | `23fd0db1e73f` (2026-12-21) | API |
| 그 밖 | §6·§16–§23과 survey-v2.md §2의 커밋 | 로컬 사본 |

### 26.2 앞선 기록을 고쳐야 하는 것

1. **ntpd-rs의 `NtpClock` trait은 없어졌다.** 2026-09-08 커밋 `4ca86998f1`("Remove NtpClock trait.")이 `ntp-proto/src/clock.rs`를 지웠다. HEAD의 대응물은 `statime-base/src/clock.rs:46` `trait Clock<Timescale>`이다. `clock-steering/src/unix.rs:631`의 `UnixClock`이 구현하고, 시험용 `TestClock` 구현이 `ntp_source.rs`·`observer.rs`·`server.rs`·`sock_source.rs`와 퍼징 타깃에 있다. 시계를 trait로 뺀다는 설계는 그대로이므로, 글에서는 "Statime(옛 ntpd-rs)의 `Clock` trait"으로 쓴다.
2. **ntpd-rs → Statime 이름 변경은 추정이 아니라 사실이다.** 2026-11-30 커밋 `78e4a0fa93` "Rename ntp-proto crate to statime-ntp", README 제목 "Statime (formerly ntpd-rs)".
3. **Uzu의 pyo3는 있다.** §7.10의 "못 찾음"은 틀렸다. 루트 `Cargo.toml`에 `pyo3 = "0.30.1"`이 있고, `crates/legacy/bindings/src/lib.rs`의 `#[export]` 매크로가 Rust·napi·pyo3·uniffi·wasm **다섯 백엔드**의 코드를 한 번에 만든다(`all_backends!`). 다만 이 매크로는 `crates/legacy/` 아래에 있다.
4. **Bitwarden의 `unsafe`는 FFI에 모인다.** `bitwarden-access-connector`는 특권 계정의 비밀번호를 교체하는 PAM 데몬(`bwac`)이다. 17블록 중 16개는 시험 코드이고, 시험이 아닌 1개는 토큰을 읽은 뒤 자식 프로세스가 물려받지 않게 지우는 `std::env::remove_var`다(`config.rs:231`). 시험을 빼면 이 저장소의 나머지는 `bitwarden-uniffi` 4, `bitwarden-ffi` 1이라 matrix·application-services와 같은 경향이다.
5. **Wasmer의 백엔드는 셋으로 줄었다.** HEAD의 `lib/api/src/backend/`는 `sys`·`v8`·`js`뿐이다. WAMR·Wasmi는 2026-04-20(`93e0597cbd`), JSC는 2026-04-24(`fd01f8d601`)에 제거됐다. "여러 백엔드를 갈아 끼운다"의 예로 쓰되 유지 비용 때문에 줄어든 것인지는 커밋 제목만으로 알 수 없다.
6. **Polars의 "지연 계층은 안전"은 `polars-lazy` 크레이트에만 맞다.** HEAD에서 `polars-lazy`는 시험을 빼면 0이지만 실제 스트리밍 실행을 맡는 `polars-stream`은 232, 자체 실행기 `polars-async`는 40이다. "계획·API 계층은 안전하고 실행 계층은 `unsafe`를 쓴다"로 쓴다.
7. **Zed의 SumTree는 GPUI 저장소에 있다.** `zed/Cargo.toml:514`가 `gpui_sum_tree`를 git 의존으로 가져온다. 경로는 `gpui/crates/sum_tree`다.

### 26.3 이번에 채운 것

- **Typst `World` ✔.** `typst-library/src/lib.rs:63`. `library`·`book`·`main`·`source`·`file`·`font`·`today` 7개 메서드뿐이고 `#[comemo::track]`이 붙어 있어 **외부 접근이 그대로 증분 계산의 의존성으로 추적된다.** 캐싱은 컴파일러가 아니라 `World` 구현의 책임이라고 문서 주석이 적는다. 구현이 CLI(`SystemWorld`)·IDE 시험·퍼징·문서 생성기로 여러 개라 포트가 실제로 갈아 끼워진다.
- **Ruff/ty ✔.** 같은 패턴이 `ruff_db/src/system.rs:52` `trait System`이다. 구현은 `OsSystem`·`LSPSystem`·`WasmSystem`·`InMemorySystem`·`TestSystem`·`MdtestSystem`. 상위 계층은 salsa `Db` trait을 `SourceDb → … → PythonCoreDb → SemanticDb`로 쌓는다. HEAD에서 `ruff_python_parser`·`ruff_linter`·`ty_python_semantic`은 `unsafe` 0, `ruff_db` 7.
- **Tauri ✔.** `tauri-runtime/src/lib.rs:464` `trait Runtime<T>`의 구현이 wry와 시험용 `MockRuntime`(`tauri/src/test/mock_runtime.rs:1220`) 둘이다. IPC 명령은 `ipc/authority.rs:462` `resolve_access`가 거부 목록을 먼저 보고, 명령·출처·창(웹뷰)이 맞는 허용 항목이 있을 때만 통과시킨다. 거부 판정은 창 이름을 따지지 않는다.
- **Deno ✔(권한 계층).** `runtime/permissions/lib.rs`의 `CheckedPath`는 필드가 비공개라 검사 함수(`check_open` 등)를 거친 값만 얻는 것이 기본이고, 우회 생성자는 `unsafe_new`라는 이름으로 드러난다. `#[must_use]` 문구가 TOCTOU 완화가 목적이라고 밝힌다. `ext/fs/clippy.toml`은 `std::fs`·`Path::metadata` 등을 `disallowed-methods`로 막아 `FileSystem` trait만 쓰게 한다. 권한 판정을 외부 프로세스에 맡기는 브로커(`broker.rs`)도 있고, 연결에 실패하면 종료한다. **타입 + 린트로 신뢰 경계를 강제하는 예**라 원칙 2에 쓸 만하다.
- **uv의 rkyv ✔.** `uv-client/src/rkyvutil.rs`의 `OwnedArchive<A>`가 버퍼를 소유하고, 만들 때 한 번 검증한 뒤에는 역직렬화 없이 참조한다. `cached_client.rs:83`에서 HTTP 캐시 값으로, `flat_index.rs`에서 색인으로 쓴다. 속도 효과는 재지 않았다.
- **Wasmer 백엔드 분기 ✔.** `utils/macros/backend.rs`의 `gen_rt_ty!`·`match_rt!`가 기능 플래그별 열거형과 `match`를 만든다. trait 객체가 아니라 **컴파일 시점에 정해진 열거형**으로 백엔드를 고른다.
- **Tree-sitter ✔.** 크레이트가 C 런타임을 동봉한다. `lib/Cargo.toml`의 `include`에 `src/*.c`가 있고 `build.rs`가 `cc`로 `src/lib.c` 하나를 C11로 컴파일한다. C 코어를 두고 Rust로 감싼 사례가 맞다.
- **regalloc2 ✔.** 할당기는 `Ion`(기본)과 `Fastalloc` 둘이고, `src/checker.rs`가 할당 결과를 데이터 흐름으로 검증한다. 주석의 요점은 임의의 프로그램이 아니라 **자기가 만든 결과만** 검증하면 된다는 것이다. 퍼징 타깃은 `ion`·`fastalloc`·`moves`·`domtree`. README는 약 50%가 IonMonkey 할당기의 이식이라고 적는다.
- **zlib-rs ✔(검증 구조).** `test-libz-rs-sys`의 `assert_eq_rs_ng!` 매크로가 같은 코드를 zlib-ng(C)와 zlib-rs로 돌려 비교한다(Miri에서는 C 쪽을 건너뜀). CI는 여러 아키텍처(QEMU로 s390x·ppc64·loongarch64 포함), nightly x86_64의 AddressSanitizer, 퍼징 타깃별 10초 연기 시험을 돌린다. `weak_slice.rs`는 Miri의 stacked borrows를 만족하려고 슬라이스를 필요할 때만 만드는 타입이다. "안전한 코어"는 과장이다: `deflate.rs` 71, `inflate.rs` 65블록이 코어에 있다.
- **uutils 개별 유틸리티 ✔(분포).** `src/uu` 109개 디렉터리 중 81개는 `unsafe`가 없다. 많은 곳은 `env`(신호·환경 블록)와 `stdbuf`(C stdio를 건드리는 주입 라이브러리)다. 워크스페이스 린트에 `unsafe_code`는 없고 `forbid`는 `env`의 파서 두 파일뿐이다. 유틸리티는 `uumain(args) -> UResult<()>` 하나로 통일하고 `UError`가 종료 코드를 들고 나온다.
- **sudo-rs ✔.** 의존성 `glob`·`libc` 둘은 그대로다. `forbid`는 7개 모듈(`common`·`defaults`·`su`·`sudo/cli`·`sudo/env`·`sudoers`·`visudo`), `sudo`는 `deny`.
- **SumTree ✔.** `SumTree<T>(Arc<Node<T>>)`, 노드마다 자식 요약(`Summary`)을 두는 B+ 트리다. `Dimension`으로 같은 트리를 오프셋·줄 등 여러 좌표로 탐색한다. `unsafe` 0. Zed에서 12개 크레이트가 쓴다.
- **Zed `sandbox_linux`의 네트워크 ✔(문서 주석·구조).** 네트워크 네임스페이스 안에서 모든 주소를 로컬로 만들어 밖으로 나가는 길을 없애고, 감독자가 허용된 TCP·UDP만 중계한다. DNS는 이름마다 가짜 주소를 주어 연결이 어느 이름을 향한 것인지 구분한다. `policy.rs`는 호출자의 `SandboxPolicy`와 감독자가 집행하는 `WirePolicy`를 나눈다. 평가 함수 본문은 읽지 않았다.
- **Zed `remote_server` 정정 ✔.** §8.4(rust-architect-lessons.md)의 "있으면 붙으며"는 **재접속일 때만** 맞다. 새 접속이면 떠 있는 서버를 죽이고 새로 띄운다(`server.rs:909` `execute_proxy`). 소켓에 붙은 뒤 `ensure_same_user`로 상대 사용자를 확인한다.
- **Helix ✔(구조).** 편집 상태는 메인 루프 하나가 소유한다. `helix-term/src/application.rs:318`의 `tokio::select!`(`biased`)가 신호·입력·작업 콜백을 차례로 처리하고, 비동기 작업은 `FnOnce(&mut Editor, &mut Compositor)` 콜백을 큐로 보내 메인 루프에서 실행시킨다(`job.rs`). **락 대신 "상태를 바꾸는 함수를 소유자에게 보낸다"** 는 형태다. 반례도 있다: `block_on`이 라이브러리와 UI 쪽 14개 파일에 31줄 있다.
- **Mullvad iOS ✔.** uniffi와 손으로 쓴 C ABI가 **공존한다.** API 클라이언트(`api_client/`)는 `uniffi::export`, 터널 난독화·임시 피어·로그·키 생성은 `extern "C"`다.
- **Mullvad 방화벽(macOS·Windows)과 split tunnel ✔(구조).** macOS는 PF 앵커에 규칙을 넣고, **규칙을 바꿔도 이미 허용된 연결 상태가 남기 때문에 전이 때마다 상태를 지운다**(`macos.rs` `flush_states`). Windows는 `Drop`에서 차단을 남긴다. split tunnel은 OS마다 수단이 다르다: Linux cgroup, macOS `eslogger` 프로세스 감시 + 자체 tun, Windows 커널 드라이버.
- **Servo constellation ✔.** 파일 머리 주석이 교착을 피하려고 "누가 누구를 기다려도 되는가"(can-block-on) 관계를 정의한다. `lib.rs`는 `unsafe_code`와 함께 `clippy::unwrap_used`·`clippy::panic`도 `deny`한다. 조정자가 죽으면 안 되기 때문이라고 주석이 적는다.
- **Redox 스킴 IPC ✔.** 호출자는 요청(`Sqe`)을 큐에 넣고 잠들며, 기본값으로 서버 컨텍스트에 **직접 전환**한다(`user.rs` `DEF_ALLOW_DIRECT_SWITCH`, 주석은 매크로 벤치마크에서 흔히 약 5% 개선이라고 적는다. 재현하지 않음). 신호로 깨면 취소 요청을 보내고 응답을 기다린다. 강제 종료면 빌려준 메모리의 해제 책임이 서버로 넘어간다. 호출자의 pid와 uid·gid가 요청에 실리고, 스킴 생성은 uid 0만 된다(`mod.rs:328`).
- **Linux `rust/kernel/sync` ✔.** 락 레벨 타입은 없다. `lockdep.rs`·`LockedBy`·`global_lock!`이 있고, Binder의 락 순서는 `page_range.rs` 머리 주석(mmap 락 → 스핀락 → lru 스핀락)으로만 적혀 있다. Redox의 컴파일 시간 락 순서와 대비된다.
- **Rust Binder 병합·C 제거 시점 ✔.** 드라이버 추가 `eafedbc7c050`(2025-09-19)은 v6.18에 있고 v6.17에는 없다. C 제거는 `fd2bc059ed46`(2026-09-17, "binder: rm -f binder.c")이다. 커밋 본문은 기능이 같고 성능이 C와 비슷하거나 자주 앞선다고 적는다(저자 서술, 미측정).
- **Bun 이식 문서.** 이력에서 `PORTING.md`·`LIFETIMES.tsv`를 루트·`docs/`·`src/`·`.claude/` 경로로 찾았으나 나오지 않았다. 확인된 것은 참고용으로 남겨 둔 `.zig` 1,270개 파일(66.6만 줄)을 2026-06-24 커밋 `d4514457e837`이 지웠다는 것과, 그 부모 트리에도 두 문서가 없다는 것이다. 다른 브랜치에 있었는지는 여전히 모른다.
- **Pumpkin Wasm 호스트 ✔.** 플러그인이 선언한 권한에서 서버의 차단 목록을 뺀 뒤 WASI 문맥(네트워크·환경 변수·데이터 폴더)을 연다(`runtime.rs` `on_load`). 다만 **격리는 기본값에서 느슨하다**: `allow_unsigned`가 기본 `true`, 메모리 상한 `max_memory_mb`가 기본 없음, 일반 플러그인 엔진에는 CPU 상한(fuel·epoch) 설정을 찾지 못했다. 월드 생성 워커만 64 MiB와 fuel 상한이 있다. `cdylib` 네이티브 플러그인은 샌드박스 없이 로드된다.
- **Monty ✔(격리 구조).** 워크스페이스 `unsafe_code = "deny"`. 인터프리터를 완전히 죽지 않게 만들 수 없다고 인정하고 `monty-pool`이 **작업 프로세스 안에서만** 실행한다. 도중에 버려진 세션의 프로세스는 재사용하지 않고 죽인다. 파일 접근의 경계는 경로 문자열 검사가 아니라 마운트의 디렉터리 디스크립터(`cap-std`)라고 `path_security.rs`가 밝힌다. 시간·메모리·재귀 깊이·중단 횟수 상한이 `ResourceLimits`에 있다.
- **gst `threadshare`의 throttling ✔.** `scheduler.rs` `block_on_priv`: I/O와 타이머를 `max_throttling` 간격으로만 확인하고 그 사이에는 준비된 작업을 처리하거나 잠든다. **깨어나는 횟수를 줄이는 대신 그 간격만큼 지연을 받아들이는** 설계다. 효과는 재지 않았다.
- **matrix-rust-sdk의 `unsafe` 근거 ✔.** `matrix-sdk-ffi`의 `Arc` 변환은 `repr(transparent)`, `room_list.rs`의 부분 초기화는 자기 자신을 빌리는 필드를 만들기 위한 `MaybeUninit`이며 대부분 단계마다 `SAFETY` 주석이 있다. `dehydrated_devices.rs`의 3곳은 `ManuallyDrop::drop`이며, 런타임에 들어간 상태에서 해제하려는 것이고 설명은 `OlmMachine`의 `Drop` 주석으로 미룬다.
- **application-services `megazords` ✔.** 여러 컴포넌트를 `pub use`로 한 라이브러리에 묶는 크레이트다. `full`은 버전 확인용 C 함수 하나를 두고 **ABI를 영원히 바꾸지 않는다**고 주석으로 약속한다. 로더와 라이브러리 버전이 어긋난 것을 이 함수로 잡는다.

### 26.4 §1 표의 상태

| 프로젝트 | 1차 | 현재 | 남은 것 |
|---|---|---|---|
| ntpd-rs(Statime), sudo-rs, zlib-rs, Tree-sitter | ✔/일부 | ✔(코드) | — |
| Typst, Tauri, uv, Ruff/ty, Polars, uutils | 일부 | ✔(설계 경계) | 본문 전체 정독은 아님 |
| Deno | 일부 | ✔(deno_core·권한 계층) | CLI 하위 명령, LSP |
| Wasmer | 일부 | ✔(백엔드 선택) | WASIX, 컴파일러 본문 |
| Cranelift/regalloc2 | 일부 | ✔(검증기·할당기 구성) | 할당 알고리즘 본문 |
| Zed·GPUI | 일부 | ✔(SumTree·실행기·샌드박스·원격 서버) | 정책 평가 함수, 편집기 본체 |
| gst-plugins-rs, Bitwarden, matrix-rust-sdk | 일부 | ✔(읽은 질문 범위) | RTP, 암호 본문 |
| Monty | 일부 | ✔(격리 구조) | 바이트코드 VM 본문 |
| Mullvad, Binder, Bun, kov/curl | 미확인 | ✔(코드) | 성능, Bun 이식 문서 |
| Helix, Servo, Redox 커널, Uzu, Pumpkin | 미확인 | ✔(설계 경계) | 레이아웃·추론 엔진 등 본문 |
| bitwarden-uniffi | 미확인 | ✔(코드) | — |

"✔(설계 경계)"는 글에서 다룰 경계(포트, 신뢰 경계, 실행 모델, `unsafe` 위치)를 코드로 확인했다는 뜻이며 저장소 전체를 읽었다는 뜻이 아니다.

## 27. 15차 확인 (2026-12-22): `unsafe`를 쓰는 곳 전수 분류와 회피 가능성

질문은 둘이다. **공개 프로젝트의 `unsafe`는 무엇 때문에 있는가, 그리고 없이도 만들 수 있었는가.** 받아 둔 저장소 72개의 Rust 파일을 모두 훑어 `unsafe { }` 블록을 뽑고, 본문의 호출·연산으로 용도를 나눈 뒤 용도별 표본을 직접 읽었다.

### 27.1 방법과 한계

- 대상은 `rust-verify-src`~`-src7`의 저장소 72개, 시험·예제·벤치를 뺀 **32,339블록**(뺀 것 16,855블록). 주석과 문자열은 지우고 셌다. `unsafe fn`·`unsafe impl`은 따로 셌고 이 수에 없다.
- 32,339개를 사람이 모두 읽은 것이 아니다. 분류는 정규식이고, 판정은 저장소 쏠림을 줄여 뽑은 표본 141개(용도별 6–45개)와 `unsafe`가 적은 프로젝트의 코드를 읽어 내렸다.
- 저장소는 필자가 골랐고 커널·런타임·가상화·FFI 도구가 많다. Linux는 일부 디렉터리만 받았다. 생성된 바인딩도 포함된다. **Rust 생태계 전체의 비율이 아니다.**

### 27.2 용도별 수와 판정

| 용도(자동 분류) | 블록 | 비율 | 없앨 수 있는가 |
|---|---:|---:|---|
| OS·C 라이브러리 호출 | 7,099 | 22% | 자체 코드에서는 `rustix`·`nix`·`windows` 래퍼 등으로 **옮길 수 있다**. 래퍼가 없는 벤더 라이브러리는 남는다 |
| C ABI로 내보내는 함수 | 2,222 | 7% | 남는다. 원시 포인터를 받는 것이 계약이다. UniFFI·cxx는 생성 코드로 옮긴다. IPC로 바꾸면 없어진다 |
| 레지스터·전역 정적 변수 | 266 | 1% | 레지스터는 남는다. 전역 변수는 원자 타입·`OnceLock`으로 바꿀 수 있는 경우가 많다 |
| 어셈블리·SIMD | 371 | 1% | 커널 진입 등은 남는다. SIMD는 성능을 포기하거나 안전한 래퍼를 쓰면 된다 |
| 검사 생략(`*_unchecked`) | 2,650 | 8% | **대부분 없앨 수 있다.** 대가는 성능이다. 1,778개가 Polars 하나에 있다 |
| 환경 변수 변경 | 73 | 0.2% | 대부분 없앨 수 있다. 자식 프로세스에는 `Command::env`로 넘긴다 |
| 원시 메모리 조작 | 11,051 | 34% | **섞여 있다**(아래) |
| 저장소 자신의 `unsafe fn` 호출 | 5,184 | 16% | 그 함수의 용도를 따른다 |
| 분류 안 됨 | 3,423 | 11% | 표본 22개 중 대부분이 `use`로 가져온 OS·C API 호출이었다 |

- **확실히 경계에 속하는 것**(위 네 줄)만 31%다. "원시 메모리 조작" 표본 45개를 읽으니 약 3분의 2가 C 라이브러리·OS·JS 엔진·하드웨어·커널 메모리와 닿은 코드였고, 나머지가 자체 자료구조와 성능 최적화였다. 표본이 작아 비율은 어림이다. 그래도 **`unsafe`의 다수가 언어 밖과 닿는 곳에 있다**는 방향은 분명하다.
- **"없앤다"의 상당수는 "옮긴다"이다.** Ruff의 `SystemPath`(`ruff_db/src/system/path.rs:34`)는 `&Utf8Path`를 `&SystemPath`로 바꾸려고 `unsafe`를 쓴다. `ref-cast` 같은 크레이트를 쓰면 소스에서는 사라지지만 매크로가 만든 코드 안에 남는다. 완전히 없애려면 소유 타입을 쓰거나 참조를 필드로 담는 구조체로 설계를 바꿔야 한다.

### 27.3 프로젝트 종류별 판정

| 종류 | 예(시험 제외 블록 수) | `unsafe`를 쓴 이유 | 자체 코드 0이 가능한가 |
|---|---|---|---|
| CLI·라이브러리·개발 도구 | bat·tokei·ferrostar·cbindgen·cargo-fuzz·proptest·rustsec 0 | 없음 | **이미 0** |
| 프로토콜·네트워크 서비스 | rustls 코어 0(`#![forbid]`), linkerd2-proxy 1 | 버퍼를 복사 없이 넘기는 변환 1곳 | **가능.** 암호 연산과 비동기 런타임의 `unsafe`는 의존성에 있다 |
| OS를 조금 만지는 도구 | zoxide 2, just 3, ripgrep 4, cargo-vet 4 | 환경 변수, 시그널, `flock`, `gethostname` | **가능.** 안전한 래퍼 크레이트로 옮긴다. ripgrep의 메모리 맵은 일반 읽기로 바꿔야 한다 |
| 컴파일러·패키지 관리자 | ruff 17, typst 41, uv 73 | 새 타입 참조 변환, 자체 vtable, 무복사 캐시, OS 파일 기능 | **대체로 가능.** 복사·동적 디스패치 비용을 받아들여야 한다. uv의 Windows 실행기는 별도 |
| 모바일 SDK 코어 | sdk-internal 6, matrix-rust-sdk 37, application-services 78 | FFI 경계, 자체 연결 리스트, NSS 바인딩 | **코어는 가능, 바인딩 크레이트는 불가** |
| 시스템 서비스 | ntpd-rs 158, sudo-rs 196, mullvad 521 | 소켓 옵션, 시계, 권한 전환, 방화벽 | **로직은 가능, OS 경계 크레이트는 남는다** |
| 데이터 엔진·비동기 런타임·자료구조 | polars 3,198, tokio 723, hashbrown 300 | 성능과 자료구조 자체 | 이론상 일부 가능하나 존재 이유(성능)를 잃는다 |
| 커널·펌웨어·가상화 | redox-kernel 942, tock 981, embassy 1,950, crosvm 3,168 | 하드웨어, 페이지 테이블, 하이퍼바이저 호출 | **불가.** 격리만 가능 |
| C 라이브러리 대체·브라우저 엔진 | curl(kov) 2,976, rav1d 302, servo 1,794, bun 4,079 | C ABI 유지, JS 엔진·C 라이브러리 연결 | **경계가 남는 한 불가.** 코어 크레이트는 가능(kov/curl `curl-core`는 `forbid`) |

**결론:** 서비스 로직·파싱·상태 관리·프로토콜은 `unsafe` 없이 만들 수 있고 실제로 그렇게 만든 프로젝트가 있다. OS·C·하드웨어와 직접 닿는 크레이트는 `unsafe`가 남는다. 따라서 "전면 금지"보다 "기본 금지, 경계 크레이트만 예외"가 실제 프로젝트의 모양과 맞는다. 위 "가능" 판정은 코드를 읽고 내린 것이며, 실제로 `unsafe`를 걷어 낸 버전을 만들거나 성능을 재지 않았다.

### 27.4 `forbid(unsafe_code)`가 막는 것과 못 막는 것 (rustc·cargo 1.100.1, 2024 에디션, Windows 호스트에서 재현)

| 시험 | 결과 |
|---|---|
| `unsafe` 블록, `unsafe fn` 선언, `unsafe extern` 블록, `#[unsafe(no_mangle)]` | 모두 오류 |
| `forbid` 아래에서 `#[allow(unsafe_code)]` | 오류 E0453 |
| `unsafe`를 쓰는 의존성의 안전한 함수 호출 | **통과** |
| 의존성의 `macro_rules!`가 펼친 `unsafe` 블록(`#![forbid]`를 소스에 직접 적어도) | **통과** |
| `[lints] workspace = true`가 없는 멤버의 `unsafe` | **통과.** Cargo가 `missing_lints_inheritance` 경고만 낸다 |
| 같은 멤버를 `RUSTFLAGS="-Funsafe_code"`로 빌드 | 오류 |
| `workspace = true`와 자체 린트를 함께 지정 | 매니페스트 오류. 예외 크레이트는 상속을 끊어야 한다 |

절차 매크로가 만든 `unsafe`는 시험하지 않았다.

### 27.5 앞선 기록 정정

- linkerd2-proxy를 "전면 배제"로 적었으나 실제 `unsafe`가 한 곳 있다. `linkerd/duplex/src/lib.rs:325–346`의 `unsafe impl BufMut`이며 이 크레이트는 `forbid`가 아니라 `deny` + `#[allow]`를 쓴다(`forbid` 70개 파일, `deny` 2개 파일). survey-v2.md §4의 "사실상 없음"은 당시 기록으로 둔다.
