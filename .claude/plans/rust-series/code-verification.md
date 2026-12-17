# 코드 확인 기록 (2026-12-17)

> 지금까지 `case-design-analysis.md`와 `rust-architect-lessons.md`는 **README·블로그·발표 자료를 읽은 결과**였다. 이 문서는 그중 일부를 **crates.io에 게시된 크레이트 tarball(소스)** 에서 직접 확인한 기록이다.
> - 확인 방법: crates.io API와 static.crates.io에서 소스를 내려받아 `unsafe` 개수·`forbid(unsafe_code)`·Cargo.toml 의존성·파일을 grep했다. 개수는 정규식 기준이라 근사치다.
> - **업스트림 저장소를 clone한 것이 아니고, 빌드·실행·테스트도 하지 않았다.** 게시 버전(tarball)과 저장소 최신 코드가 다를 수 있다.
> - ✔(코드) = 소스에서 확인, ○ = 문서·요약만, **코드 미확인** = 소스를 얻지 못함.

## 1. 확인 범위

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
- ✔ OS 경계의 unsafe는 **별도 크레이트**에 있다: `clock-steering` 약 11블록(`src/unix.rs`), `timestamped-socket` 약 109블록(`src/raw_socket.rs` 24). 시계 조작은 `ntp-proto/src/clock.rs:9`의 `NtpClock` trait(`set_frequency` 17행, `step_clock` 24행)로 추상화된다.
- **문서와 다른 점:** 문서의 "프로토콜 코어는 네트워크 호출이 없다"는 NTP 알고리즘 부분에만 맞다. ntp-proto 크레이트 전체는 tokio·tokio-rustls에 의존하고 `nts/mod.rs:3-4`에서 비동기 I/O를 쓴다(NTS 키 교환). "unsafe는 OS 경계에만"은 맞지만 ntpd 크레이트가 아니라 형제 크레이트에 있다.

**Typst / comemo**
- ✔ typst 크레이트는 325줄의 얇은 파사드(typst-eval/-layout/-library/-realize/-html 재노출). typst-eval·typst-syntax·comemo는 unsafe 0.
- ✔ typst-eval이 comemo(`track`/`memoize`)를 사용한다(`src/lib.rs`, `src/call.rs`).
- 코드 미확인: `World` trait(외부 세계 포트) 정의 위치와 시그니처. 문서의 "World trait로 I/O 분리"는 ○ 상태로 남는다.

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
- **외부 세계를 trait로 추상화한다.** `NtpClock`(ntp-proto), `tauri-runtime`(런타임 trait와 wry 구현 분리). 테스트 대체물을 끼울 수 있는 경계다.
- **핵심 알고리즘은 독립 크레이트로 쪼개 재사용한다.** regalloc2, pubgrub, salsa, comemo.
- **DSL·코드 생성으로 위험을 줄인다.** ISLE(65개 파일), gstreamer 자동 생성 바인딩.
- **의존성을 최소화하는 곳과 풍부하게 쓰는 곳이 갈린다.** sudo-rs(2개), zlib-rs(런타임 0) vs uucore(43), bitwarden-core(43).

## 5. 한계

- 위 개수는 정규식 기반 근사치이며 매크로로 생성된 unsafe는 빠진다.
- 에러 타입 설계(thiserror/anyhow 사용 분포), 스레드 모델의 상세, CI·테스트 구성은 이번에 **크레이트 tarball에 없는 파일(.github 등)** 때문에 확인하지 못했다. Cargo.toml의 의존성 수준만 확인했다.
- 코드 미확인 목록은 §1 표 마지막 행을 따른다. 이들을 글에서 다룰 때는 ○로 표기한다.
