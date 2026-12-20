# 시리즈 1. Rust 단독 시리즈 (모바일·TV 플랫폼 중심) — 목차안

> 2026-12-17 방향 수정 반영: 임베디드·데몬 중심에서 **모바일(Android)·TV 플랫폼 중심**으로 재구성했다. 베어메탈(`no_std`) 비중은 축소(4편)하고 Linux 커널·Android 플랫폼·미디어·모바일 SDK를 확대했다. 데몬 설계 관점 D1–D10은 폐기하지 않고 "플랫폼 서비스 설계" 맥락(40~48편)으로 재배치했다.

## 시리즈 개요

| 항목 | 내용 |
|------|------|
| 가칭 | **[Rust] Rust 입문에서 전문가까지: 모바일·TV 플랫폼 개발자를 위한 Rust** |
| 컬렉션 slug | `rust-programming` (00 챕터: `getting-started-rust-programming`) |
| 편수 | 57편 (00–56), 9개 Part (2026-12-20: 테스트·`std` 입출력 편 추가, FFI 편을 Part 2로 이동. 이전 번호 대응은 README.md) |
| 목표 | 완독하면 (1) 소유권·라이프타임·async·unsafe를 설명하고 쓸 수 있고, (2) Android 플랫폼·Linux 커널·미디어 파이프라인·모바일 SDK에서 Rust를 쓰는 방식을 알고, (3) 모바일·TV 플랫폼 서비스를 아키텍트 관점으로 설계·검증할 수 있다 |
| 대상 | 🅰 입문자 🅱 C/C++ 경력자 🅲 아키텍트(설계 판단 편 위주) |
| 문체 | 평서체(개조체). 전문 용어는 첫 등장 시 영문(한글) 병기. 이론 문단 우선, 코드는 보충 |
| 예제 원칙 | 개념 편은 **C로 먼저 쓴 코드 → Rust로 옮긴 코드** 쌍. 실행·CI 검증된 코드만 본문에 싣는다(ci-verification-plan.md) |
| 시리즈 2와의 관계 | 이 시리즈는 "Rust를 아는 것", 시리즈 2는 "C/C++를 Rust로 옮기는 설계·결정". 교차 지점은 cross-links.md |

## 근거 수준에 대한 정직한 주의

- **Android·Linux 커널·모바일 SDK·미디어**는 공개 1차 자료가 풍부하다(A, K, M, G 절).
- **TV 플랫폼(Android TV/Google TV, Tizen, webOS)의 Rust 채택**을 직접 다룬 공개 자료는 이번 조사에서 찾지 못했다(sources.md V 절). 그래서 TV 편은 "TV에서 Rust를 이렇게 쓴다"가 아니라 "TV 플랫폼을 구성하는 계층(커널·HAL·미디어 파이프라인·서비스)마다 해당하는 공개 사례를 매핑"하는 방식으로 쓴다. Android TV/Google TV는 AOSP 기반이므로 Android 편 내용이, Tizen·webOS는 리눅스 기반이므로 커널·임베디드 리눅스·GStreamer 편 내용이 적용된다.
- 이 매핑은 우리의 해석이며 각 사가 그렇게 말한 것이 아님을 본문에 명시한다.

## 읽는 경로

| 독자 | 권장 경로 |
|------|-----------|
| 🅰 입문자 | 00 → 01–21 → 22·23 → 26 → 30–33 → 49–51 → 52–56 |
| 🅱 C/C++ 경력자 | 00 → 03·04·05 → 11·12·13·14·16·18·19·21 → 26–39 → 40–48 → 52–56. 01·02·06–10은 대응표만 훑는다 |
| 🅲 아키텍트 | 00 → 03·04 → 15 → 18·19 → 35·36 → 40–48 → 54 → 시리즈 2 Part A·B |

## Part 0. 도입

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-----------|------|----------|
| 00 | `getting-started-rust-programming` | 왜 모바일·TV 플랫폼 개발자에게 Rust인가, 커리큘럼·학습 결과·실습 환경(호스트 + QEMU, AOSP는 선택), Part별 필요성, 근거 수준(TV 사례의 한계) | 🅰🅱🅲 | 없음 | 환경 점검 스크립트를 CI 컨테이너와 동일하게 제공 | [P1][P3][A2][K2][M1] | 개요 |

## Part 1. 언어 기초 — C/C++ 대응으로 배운다 (01–14)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 01 | `toolchain-and-cargo` | rustup·cargo·채널·타깃 삼중항, 빌드 프로파일, 크로스 컴파일 개념(aarch64-linux-android 포함) | 🅰🅱 | 00 | `hello`를 호스트·aarch64 타깃으로 빌드해 C(gcc/clang)와 비교, CI | [L4][A2] | D3 |
| 02 | `types-and-control-flow` | 스칼라·튜플·배열·슬라이스·`&str`, 표현식 문법, 정수 오버플로(디버그/릴리스 차이) | 🅰🅱 | 01 | C의 정수 승격·오버플로 UB → Rust `checked_`/`wrapping_` 테스트 | [L4] | D2 |
| 03 | `ownership-and-move` | 소유권·이동·`Copy`/`Clone`·Drop(RAII), C++ 이동 의미론 비교 | 🅰🅱 | 02 | C double free / C++ 이동 후 사용 → Rust 컴파일 오류 해설, `Drop` 순서 테스트 | [L4][L2] | D1 |
| 04 | `borrowing-and-references` | 공유/가변 참조, 별칭 금지, NLL, 댕글링 포인터가 컴파일 오류가 되는 원리 | 🅰🅱 | 03 | C 반복자 무효화 → Rust 불가 사례(`compile_fail` doctest) | [L4] | — |
| 05 | `lifetimes` | 라이프타임 표기·생략 규칙, 구조체 라이프타임, `'static` 오해, HRTB | 🅰🅱 | 04 | C 반환 포인터 오류 → 라이프타임 모델링(`compile_fail`) | [L4] | — |
| 06 | `structs-enums-pattern-matching` | 구조체·`enum`·`Option`/`Result`·패턴 매칭, C tagged union과 비교 | 🅰🅱 | 03 | C tagged union → enum, `size_of`/niche 측정 테스트 | [L4][C10] | D2 |
| 07 | `traits-and-generics` | 트레이트·제네릭·단형화, `dyn Trait`·vtable, 코히런스 | 🅰🅱 | 06 | C 함수 포인터 테이블/C++ 가상 함수 → trait object, 디스패치 비용을 크기·어셈블리로 비교 | [L4] | D3 |
| 08 | `error-handling` | `Result`·`?`·사용자 오류·`thiserror`/`anyhow`, `panic`과 `abort`, `no_std` 오류 | 🅰🅱🅲 | 06 | C `errno` → Rust `Result`, panic=abort 동작 검증 | [L4][C7][A1] | D2 |
| 09 | `collections-iterators-closures` | `Vec`·`HashMap`·반복자·클로저, 제로 비용 추상화 검증 | 🅰🅱 | 07 | C 루프 vs 반복자 어셈블리 비교(로컬 `objdump`) | [L4] | D3 |
| 10 | `modules-crates-features-workspace` | 모듈·크레이트·가시성·features·워크스페이스·`build.rs`(Android가 왜 `build.rs`를 피하는가 포함) | 🅰🅱🅲 | 01 | feature 조합 CI 매트릭스(`cargo hack`) | [L4][C9][A2] | D3 |
| 11 | `testing-basics` | Rust 테스트 기본: 단위·통합·문서 테스트, 트레이트로 의존성을 끊어 시험 가능한 구조 만들기, 실행·필터·병렬 실행 | 🅰🅱 | 08,10 | C의 `assert` 기반 시험 → `#[test]`·`tests/`·doctest, CI 실행 | 집필 때 확인 | D9 |
| 12 | `std-io-process-network` | `std`로 바깥 세계 다루기: 파일·경로, `Read`/`Write`와 버퍼링, TCP·Unix 소켓, 프로세스 실행·종료 코드, 시그널 처리의 한계 | 🅰🅱 | 08,09 | C의 파일·소켓·`fork`/`exec` 코드 → `std::fs`·`std::net`·`std::process`, 통합 시험 | 집필 때 확인 | D1,D3 |
| 13 | `memory-layout-and-repr` | `repr(Rust/C/packed/transparent)`, 정렬·패딩, 엔디안, C ABI 레이아웃 호환 | 🅱🅲 | 06 | C `offsetof` ↔ Rust `offset_of!` 일치 테스트 | [L4][T6] | D5 |
| 14 | `smart-pointers-and-interior-mutability` | `Box`/`Rc`/`Arc`·`Cell`/`RefCell`·`Mutex`, 소유권 그래프 설계(인덱스·아레나) | 🅱🅲 | 04,07 | C++ `shared_ptr` 순환 → `Weak`/아레나, 누수 테스트 | [L4][C10] | D1 |

## Part 2. 동시성·async·unsafe·매크로·FFI (15–21)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 15 | `threads-send-sync` | 스레드·채널·`Send`/`Sync`, 데이터 레이스가 타입 오류가 되는 원리, 스레드 풀 **+타입으로 강제하는 동시성 규칙 소절** | 🅱🅲 | 14 | C pthread 레이스 → Rust 컴파일 거부 + 올바른 구현, TSan으로 C 재현 | [L3][C7] | D1 |
| 16 | `atomics-and-memory-ordering` | 원자 연산·메모리 순서, C++11 메모리 모델 대응 | 🅱🅲 | 15 | C++ `std::atomic` → Rust, `loom` 검증 | [L3] | D1,D4 |
| 17 | `async-future-pin` | `Future`·폴링·Waker·`Pin`·취소 안전성, 직접 만든 미니 실행기, tokio `current_thread`와의 관계 | 🅱🅲 | 09,13 | C 콜백 상태 기계 → async/await, 미니 실행기 테스트 | [A1][E5] | D1,D3 |
| 18 | `unsafe-rust` | `unsafe`가 허용하는 작업, 불변식 문서화, 안전 추상화 설계, 흔한 UB, `unsafe` 예산. **+`unsafe` 없는 프로젝트 사례(bat·tokei)와 의존성의 `unsafe`** | 🅱🅲 | 04,11 | C 포인터 산술 → unsafe → 안전 래퍼, Miri | [L4][L2] | D5 |
| 19 | `unsafe-policy-and-safe-abstraction` | `unsafe` 정책 설계: 문서 의무화(Tock `UnsafeCode.md`, Linux `SAFETY` 주석·clippy 린트)·구조 격리(캡슐 크레이트 `forbid`)·전면 배제(linkerd2-proxy)·경계 문서화와 미완 인정(wasmtime)을 비교하고, 팀 정책(`SAFETY` 주석·리뷰·린트·예산)을 만드는 법 | 🅱🅲 | 18 | `forbid`·`deny`+`allow`·`undocumented_unsafe_blocks` 린트를 같은 소형 크레이트에 적용해 강도 비교(호스트 `cargo clippy`, CI) | survey-v2 §4·§7.7 | D5 |
| 20 | `macros` | `macro_rules!`·절차 매크로·`derive`, UniFFI·AIDL·cxx가 매크로/코드생성을 쓰는 이유 | 🅱 | 07 | C 전처리기 → `macro_rules!`, `cargo expand` 검증 | [L4][M3] | — |
| 21 | `ffi-abi` | C ABI·`extern "C"`·`#[no_mangle]`·바인딩 생성 개요, 소유권 규칙(할당한 쪽이 해제), 패닉 경계 **+UniFFI 오류 불일치 패닉 주석** | 🅱🅲 | 18 | C 라이브러리 양방향 호출 쌍 예제, sanitizer 실행 | [C12][C15][T1] | D5 |

## Part 3. 베어메탈(`no_std`) 입문 — 축소 (22–25)

방향 수정에 따라 MCU 프레임워크 심화(Embassy·RTIC 상세 등)는 별도 편으로 두지 않고 24편에서 개관한다. 이 Part의 목적은 모바일·TV 플랫폼에서 마주치는 **펌웨어·부트·가상화 계층(예: Android pVM 펌웨어)과 커널 드라이버의 공통 기반**을 이해하는 것이다.

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 22 | `no-std-core-alloc` | `core`/`alloc`/`std` 경계, `#![no_std]`, 전역 할당자, 패닉 핸들러 | 🅱🅲 | 10,16 | C 베어메탈 `main` → Rust, `cargo check --target thumbv7m-none-eabi`·aarch64 베어메탈 빌드 CI | [C12][A5] | D3 |
| 23 | `startup-mmio-and-hw-boundary` | 리셋·`.data/.bss`·링커 스크립트·메모리 맵, MMIO·`volatile`·레지스터 모델링(PAC), 하드웨어 경계에서의 `unsafe` | 🅱🅲 | 22 | C 스타트업·레지스터 매크로 → Rust 최소 런타임, QEMU 부팅·레지스터 쓰기 로그 | [E1][E2][A5] | D5 |
| 24 | `interrupts-and-bare-metal-concurrency` | 인터럽트·임계구역·공유 자원 소유권 모델, 임베디드 프레임워크(Embassy·RTIC·Hubris·Tock) 개관과 선택 기준 | 🅱🅲 | 14,20 | C ISR 공유 변수 레이스 → 안전 공유 패턴, QEMU 타이머 인터럽트 | [E5][E6][E8][E9][P12] | D1,D4 |
| 25 | `firmware-size-debug-and-test` | 펌웨어 크기·스택 관리, 디버깅(probe-rs·defmt·QEMU), 타깃 테스트의 한계 | 🅱🅲 | 22 | 크기 프로파일 적용 전후 직접 측정, QEMU semihosting 테스트 CI | [C12][C13][E11][A5] | D3,D9 |

## Part 4. Linux 커널 Rust (26–29)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 26 | `rust-for-linux-foundations` | 커널 Rust가 `std` 없이 동작하는 구조(`kernel` 크레이트), 지원 현황("실험" 종료), 빌드 활성화 | 🅱🅲 | 19,16 | 커널 Rust 샘플 모듈을 QEMU 부팅 커널에서 로드(우리가 직접 빌드) | [P5][K6][A9] | D5 |
| 27 | `kernel-driver-design` | 안전 추상화 설계: C 서브시스템 API를 Rust 타입으로 감싸는 원리, 수명·잠금·`unsafe` 경계, 사용자 공간 경계(ioctl) | 🅱🅲 | 26 | 샘플 문자 장치 모듈(C 모듈 → Rust 모듈) + 사용자 공간 테스트 | [K1][K6] | D5,D2 |
| 28 | `binder-case-study` | Android Binder 드라이버 C→Rust 재작성: 왜, 어떻게, 어떤 결과(mainline 병합, C 버전 제거). 재작성 설계 관점 해설. **비 async 동시성(스핀락·침습적 리스트) 소절 포함** | 🅱🅲 | 27 | 코드 전체 재현은 범위 밖. 공개 소스의 작은 부분(예: 프로세스별 상태 소유권 설계)을 읽는 분석 + 유사 구조 미니 예제 | [K1][K2][K3] | D1,D5 |
| 29 | `drm-gpu-drivers-tyr-nova` | Rust GPU 드라이버(Arm Mali용 Tyr, NVIDIA용 Nova) 동향과 설계 쟁점, 모바일/TV SoC GPU와의 연결 | 🅲 | 27 | 인용 중심(하드웨어 필요). 동향 표만 작성 | [K4][K5][K6] | D5 |

## Part 5. Android 플랫폼 Rust (30–35)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 30 | `aosp-rust-build-soong` | AOSP에서 Rust 빌드: Soong 모듈 유형, Cargo 대신 Soong을 쓰는 이유, `build.rs` 지양, 동적 링크 기본, 크레이트 반입 정책 | 🅱🅲 | 10 | 호스트에서 같은 원리(Cargo 대신 `rustc` 직접 호출·크레이트 고정)를 모사한 빌드 예제. 실제 Soong은 AOSP 체크아웃이 필요해 문서 발췌로 한정 | [A1][A2][A8] | D3,D8 |
| 31 | `binder-aidl-in-rust` | AIDL Rust 백엔드로 Binder 서비스·클라이언트 작성, 비동기(`binder_tokio`)와 `block_in_place` 함정 | 🅱🅲 | 15,27 | 호스트에서 Binder 없이 같은 구조(트레이트 기반 서비스 스텁, 비동기 호출)를 재현. 실제 Binder 실행은 Android 환경 필요 시 에뮬레이터 검증 여부를 별도 표기 | [A1][A7] | D1,D5 |
| 32 | `android-system-service-design` | Android 시스템 서비스를 Rust로 설계: 서비스 구조, 로깅(`android_logger`/logcat), 오류·패닉 정책, 수명 주기 | 🅲 | 31 | 로깅·오류 정책 부분은 호스트 로거(`env_logger`)로 같은 구조 재현 | [A1][A2] | D2,D6,D7 |
| 33 | `android-native-interop` | JNI(`jni` 크레이트)·cxx·bindgen·cbindgen을 Android에서: `rust_ffi_shared`, `cxxbridge` genrule, C API 노출(CrabbyAVIF 사례) | 🅱🅲 | 21 | 호스트 JVM + JNI 예제, cxx 예제를 직접 실행(NDK 타깃은 크로스 빌드 확인까지) | [A1][A6][T1] | D5 |
| 34 | `android-virtualization-and-firmware` | pVM 펌웨어(Android 14 출하)·Trusty TA의 Rust: 베어메탈 Rust의 실제 쓰임, 한계(크기·아키텍처 지원) | 🅲 | 22–25 | 인용 + QEMU aarch64 베어메탈 최소 예제 | [A5] | D3,D8 |
| 35 | `android-rust-adoption-process` | Android가 Rust를 조직에 도입한 방식: 신규 코드 우선 전략, 데이터(취약점 비중·롤백률·리뷰 시간), 첫 Rust CVE 사례, 한계 | 🅲 | 00 | 인용 중심(수치는 출처 주장임을 구분) | [P1][P2][A3][A4] | — |

## Part 6. TV·임베디드 Linux 플랫폼과 미디어 (36–39)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 36 | `tv-platform-landscape` | TV 플랫폼 계층(커널·HAL·미디어 프레임워크·서비스·앱 런타임)과 Android TV/Google TV·Tizen·webOS의 위치, 각 계층에 대응하는 Rust 공개 사례 매핑과 **공백**(TV 채택 자료 부재)을 명시 | 🅲 | 00 | 매핑 표(계층 × 사례 × 근거 수준) | [V1][V2][V3][A1][K1][G1] | — |
| 37 | `embedded-linux-build-and-boot` | 임베디드 Linux 빌드(Yocto·크로스·musl/glibc), 이미지·바이너리 크기, 부팅 시간 관점, 저사양 기기 | 🅱🅲 | 10 | 샘플 서비스를 aarch64/armv7로 빌드해 QEMU(arm64) rootfs에서 실행, 크기 직접 기록 | [T8][C12] | D3,D8 |
| 38 | `media-pipeline-gstreamer` | GStreamer의 Rust 바인딩과 플러그인 작성, 파이프라인 요소 설계, 버퍼 소유권·스레딩 **+공유 실행기 소절** | 🅱🅲 | 13,30 | 호스트에서 최소 Rust GStreamer 요소를 빌드해 파이프라인에서 실행 | [G1] | D1,D5 |
| 39 | `codec-and-parser-design` | 코덱·파서 영역에서 Rust: 입력 검증, 경계 검사 비용, rav1d·CrabbyAVIF 사례, 어셈블리 유지 여부 **+재작성 후 어셈블리 소절** | 🅱🅲 | 16,35 | 작은 파서 C vs Rust 비교 + 퍼징, 경계 검사 비용 직접 측정 | [C10][A6][G3] | D3,D9 |

## Part 7. 플랫폼 서비스 설계 심화 (40–48)

각 편은 "결정 → 선택지 → 판단 기준 → 권고 → ADR 항목" 구조. 대상 환경은 **모바일/TV 단말의 상주 서비스**(Android 시스템 서비스, Linux 데몬, 미들웨어)다.

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 40 | `platform-service-architecture-lens` | 플랫폼 서비스(Android 시스템 서비스·Linux 데몬·TV 미들웨어)를 설계하는 아키텍트 관점 D1–D10 개관, ADR 쓰는 법, 안티패턴 | 🅲 | 29,34 | 요구사항 → 관점별 질문표 → ADR 예시 1건 | [C17][T10] | D1–D10 |
| 41 | `process-thread-async-model` | 프로세스 분리 vs 스레드, tokio `current_thread` vs 멀티스레드, 블로킹 호출 격리, 저사양 단말에서 런타임 비용 **+백프레셔 정책 소절** | 🅱🅲 | 13,15,37,12 | C epoll 서비스 → Rust 비동기, 메모리·스레드 수 직접 측정 | [C1][A1][P12] | D1,D3 |
| 42 | `lifecycle-init-and-watchdog` | 시작 순서·의존성(Android init·systemd), 정상 종료, 재시작 정책, 워치독, 부팅 시간 영향 **+종료 순서·취소 단위 소절** | 🅱🅲 | 41 | systemd 컨테이너/QEMU에서 `Type=notify`·`WatchdogSec` 실험(Android init은 개념·문서 발췌) | [T9][C14] | D6 |
| 43 | `ipc-and-interface-boundary` | Binder/AIDL·Unix 소켓·D-Bus·공유 메모리, 스키마 버전·입력 검증, 신뢰 경계 **+로컬 IPC의 신뢰 경계 강제 소절** | 🅱🅲 | 28,38,12 | 직렬화 스키마 호환성 테스트(구 버전 메시지 수용) | [A1][T9][T10] | D5,D8 |
| 44 | `error-recovery-supervision` | 복구 가능/불가능 오류, panic 정책(Android 서비스·커널 컨텍스트별), 감독·백오프·크래시 루프 방지 **+오류 모델 비교 소절** | 🅲 | 08,39 | 일부러 panic하는 하위 작업 감독 예제, 백오프 테스트 | [C9][C7][C12] | D2,D6 |
| 45 | `observability` | 로깅·트레이싱·메트릭·크래시 덤프, 로그량과 저장소 마모, 현장(고객 단말) 진단 설계 | 🅱🅲 | 41 | 로그 레벨별 CPU·쓰기량 측정, 코어 덤프 분석 | [A1][C17] | D7,D10 |
| 46 | `resource-budgeting` | 메모리·플래시·CPU·부팅 시간 예산, 의존성 비용, 저사양 TV/보급형 단말 | 🅲 | 22,38 | 크레이트 추가 단위 RSS·크기 측정 스크립트 | [C9][C13][M4] | D3,D4 |
| 47 | `update-and-security` | OTA·롤백, 서명 검증, 권한 분리·샌드박스, 상태 마이그레이션, 공급망 **+샌드박스 사례(Zed)·보안 상태의 수명 소절** | 🅲 | 43 | 설정 마이그레이션 테스트, A/B 개념 시뮬레이션(QEMU 가능 범위) | [T8][P3] | D8,D10 |
| 48 | `service-test-strategy` | 호스트 단위·속성 기반·퍼징·결정적 시뮬레이션·에뮬레이터 통합·실기기 계층, 테스트 피라미드 **+테스트 4층 구조 비교 소절** | 🅱🅲 | 22,38,11 | 장애 주입 테스트(소켓 끊김·저장소 가득), 퍼징 타깃 1개 | [E11][C14][A2] | D9 |

## Part 8. 모바일 앱·SDK (49–51)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 49 | `shared-core-architecture-uniffi` | Rust 공유 코어 + Swift/Kotlin 얇은 래퍼 구조, UniFFI의 매크로 방식, 플랫폼 기능은 네이티브에 두는 경계 **+4개 저장소 코어 경계 비교** | 🅱🅲 | 18,30 | Rust 코어 + UniFFI Kotlin 바인딩(JVM)·Swift 바인딩 생성 확인(가능 환경만) | [M1][M2][M3][M4] | D5 |
| 50 | `mobile-packaging-and-size` | AAR/XCFramework 패키징, 정적 라이브러리 크기 관리, 버전 고정·UniFFI 변경 속도 대응 **+프로파일 설정 비교** | 🅲 | 49 | 크기 측정(프로파일별), 패키징 스크립트 CI | [M3][M4] | D3,D8 |
| 51 | `mobile-threading-and-lifecycle` | 외부 스레드에서 호출되는 객체(`&mut self` 불가, `Send+Sync`), 앱 수명 주기·백그라운드 제약, 콜백 경계 **+모바일 UI·프로세스 격리 소절** **+호스트 스레드↔코어 런타임 소절** | 🅱🅲 | 13,46 | 외래 스레드 호출 시나리오 테스트(JVM 스레드 풀) | [M3][M1] | D1,D6 |

## Part 9. 심화·검증·생태계 (52–56)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 52 | `verification-miri-loom-fuzz` | Miri·loom·퍼징·속성 기반 테스트로 `unsafe`·동시성 검증 | 🅱🅲 | 16,14 | 일부러 UB를 넣은 코드를 Miri가 잡는 예제 | [L2][A2] | D9 |
| 53 | `performance-engineering` | 측정 중심 최적화, 벤치마크, 컴파일러 플래그, C와의 성능 비교 방법론 | 🅱🅲 | 25 | 동일 알고리즘 C vs Rust 벤치(환경 명시) | [C10][C1][M4] | D3,D4 |
| 54 | `supply-chain-and-crate-governance` | 크레이트 선택 기준, `cargo-audit/deny/vet`, 의존성 수 관리, Android의 크레이트 반입 정책과 비교 | 🅲 | 10 | 정책 파일 적용·CI | [C9][P3][A2] | D8,D3 |
| 55 | `reading-public-rust-architectures` | **공개 Rust 프로젝트의 구조 읽기**: Mullvad·Tauri·Typst·Bun·uv·Polars·Wasmer·샌드박스 3종(OpenShell·MXC·Monty)·Uzu 등을 크레이트·프로세스·오류·`unsafe`·경계 관점으로 읽고 원칙 15개로 정리 | 🅰🅱🅲 | 16,37,49 | 사례를 표로 정리하고 작은 순수 코어+환경 포트 예제를 직접 구현(`cargo test`) | [N19][N22]~[N24][N26][N31][N32] | D1–D10 |
| 56 | `capstone-platform-service-and-sdk` | Rust 플랫폼 서비스(호스트·QEMU에서 실행 가능한 형태) + 공유 코어 SDK(UniFFI) + 미디어 요소를 D1–D10으로 설계·구현·검증 | 🅰🅱🅲 | 전체 | 호스트·QEMU·JVM에서 CI 통합 실행(Android 실기기 부분은 별도 표기) | 전체 | D1–D10 |

## 이 시리즈에서 외부 사례를 쓰는 방식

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
