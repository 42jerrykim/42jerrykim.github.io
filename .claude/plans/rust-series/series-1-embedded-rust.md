# 시리즈 1. 임베디드 Rust 단독 시리즈 — 목차안

## 시리즈 개요

| 항목 | 내용 |
|------|------|
| 가칭 | **[Rust] 임베디드 중심 Rust: 입문에서 전문가까지** |
| 컬렉션 slug | `rust-programming` (00 챕터: `getting-started-rust-programming`) |
| 편수 | 47편 (00–46), 6개 Part |
| 목표 | 완독하면 (1) 소유권·라이프타임·async·unsafe를 설명하고 쓸 수 있고, (2) 마이크로컨트롤러 펌웨어(`no_std`)를 설계·검증하고, (3) 임베디드 리눅스 데몬을 아키텍트 관점으로 설계할 수 있다 |
| 대상 | 🅰 입문자 🅱 C/C++ 경력자 🅲 아키텍트(설계 판단 편 위주) |
| 문체 | 평서체(개조체). 전문 용어는 첫 등장 시 영문(한글) 병기. 이론 문단 우선, 코드는 보충(40% 문단 기준) |
| 예제 원칙 | 모든 개념 편은 **C로 먼저 쓴 코드 → Rust로 옮긴 코드** 쌍을 기본으로 한다. 실행·CI 검증된 코드만 본문에 싣는다(ci-verification-plan.md) |
| 관점 | 각 편의 `설계관점` 열은 design-perspectives.md의 D1–D10 |
| 시리즈 2와의 관계 | 이 시리즈는 "Rust를 아는 것", 시리즈 2는 "C/C++를 Rust로 옮기는 설계·결정". 교차 지점은 cross-links.md |

## 읽는 경로

| 독자 | 권장 경로 |
|------|-----------|
| 🅰 입문자 | 00 → 01–17 → 18–24 → (25 또는 26) → 31–40 → 41–46 |
| 🅱 C/C++ 경력자 | 00 → 03·04·05(소유권 집중) → 11·12·14·16 → 18–30 → 31–46. 01·02·06–10은 대응표만 훑는다 |
| 🅲 아키텍트 | 00 → 32–40(데몬 설계) → 28·29·45·44 → 시리즈 2의 Part A·B |

## Part 0. 도입

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-----------|------|----------|
| 00 | `getting-started-rust-programming` | 왜 임베디드에 Rust인가, 커리큘럼·학습 결과, 실습 환경(QEMU 우선·실보드 선택)과 Part별 필요성 | 🅰🅱🅲 | 없음 | 환경 점검 스크립트(`rustc --version`, 타깃 설치, QEMU 실행)를 CI 컨테이너와 동일하게 제공 | [P1][P3][P11][P12][E13] | 전체 개요 |

## Part 1. 언어 기초 — C/C++ 대응으로 배운다

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 01 | `toolchain-and-cargo` | rustup·cargo·채널·타깃 삼중항(target triple), 빌드 프로파일, 크로스 컴파일 개념 | 🅰🅱 | 00 | `hello` C(gcc)와 Rust 크로스 빌드 결과 비교, 호스트/ARM 타깃 빌드 CI | [L4][E1] | D3 |
| 02 | `types-and-control-flow` | 스칼라·튜플·배열·슬라이스·`&str`, 표현식 중심 문법, 정수 오버플로(디버그/릴리스 차이) | 🅰🅱 | 01 | C의 정수 승격·오버플로 UB 예제 → Rust의 `checked_`/`wrapping_` 동작, 테스트로 검증 | [L4] | D2 |
| 03 | `ownership-and-move` | 소유권·이동·`Copy`/`Clone`·Drop(RAII)과 C++ 이동 의미론 비교 | 🅰🅱 | 02 | C의 double free / C++ 이동 후 사용 예제 → Rust 컴파일 오류 메시지 해설, `Drop` 순서 출력 테스트 | [L4][L2] | D1 |
| 04 | `borrowing-and-references` | 공유/가변 참조, 별칭 금지 규칙, NLL, 댕글링 포인터가 컴파일 오류가 되는 원리 | 🅰🅱 | 03 | C의 반복자 무효화 → Rust 불가능 사례(`compile_fail` doctest로 검증) | [L4] | — |
| 05 | `lifetimes` | 라이프타임 표기·추론·생략 규칙, 구조체 라이프타임, `'static`의 오해, 고급 바운드(HRTB) | 🅰🅱 | 04 | C 반환 포인터 오류 → Rust 라이프타임 모델링, `compile_fail` doctest | [L4] | — |
| 06 | `structs-enums-pattern-matching` | 구조체·`enum`(합 타입)·`Option`/`Result`·패턴 매칭, C의 tagged union과 비교 | 🅰🅱 | 03 | C tagged union → Rust enum, 크기·niche 최적화를 `size_of`로 측정·테스트 | [L4][C10] | D2 |
| 07 | `traits-and-generics` | 트레이트·제네릭·단형화(monomorphization), `dyn Trait`·vtable, 코히런스(고아 규칙) | 🅰🅱 | 06 | C 함수 포인터 테이블/C++ 가상 함수 → trait object, 정적/동적 디스패치 비용을 어셈블리·크기로 비교 | [L4] | D3 |
| 08 | `error-handling` | `Result`·`?`·사용자 정의 오류·`thiserror`/`anyhow`, `panic`과 `abort`, `no_std` 오류 | 🅰🅱🅲 | 06 | C `errno`/반환 코드 → Rust `Result`, panic=abort 동작을 호스트/QEMU에서 검증 | [L4][C7][C12] | D2 |
| 09 | `collections-iterators-closures` | `Vec`·`HashMap`·반복자 체인·클로저(`Fn`/`FnMut`/`FnOnce`), 제로 비용 추상화 검증 | 🅰🅱 | 07 | C `for` 루프 vs 반복자의 어셈블리 비교(로컬 `objdump`로 확인) | [L4] | D3 |
| 10 | `modules-crates-features-workspace` | 모듈·크레이트·가시성·`Cargo.toml` features·워크스페이스·`build.rs` | 🅰🅱🅲 | 01 | C 헤더/링크 모델 vs 크레이트 모델, feature 조합 CI 매트릭스(`cargo hack`) | [L4][C9] | D3 |
| 11 | `memory-layout-and-repr` | `repr(Rust)`/`repr(C)`/`repr(packed)`/`repr(transparent)`, 정렬·패딩, 엔디안, C ABI와 레이아웃 호환 | 🅱🅲 | 06 | C 구조체 `offsetof` 값 ↔ Rust `offset_of!` 값 일치 테스트(양쪽 빌드 후 비교) | [L4][T6] | D5 |
| 12 | `smart-pointers-and-interior-mutability` | `Box`/`Rc`/`Arc`·`Cell`/`RefCell`·`Mutex`, 소유권 그래프 설계 패턴(인덱스·아레나) | 🅱🅲 | 04,07 | C++ `shared_ptr` 순환 참조 → Rust `Weak`/아레나, 누수·순환을 테스트로 확인 | [L4][C10] | D1 |

## Part 2. 동시성·async·unsafe·매크로 (심화 언어)

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 13 | `threads-send-sync` | 스레드·채널·`Send`/`Sync`, 데이터 레이스가 타입 오류가 되는 원리, 스레드 풀 설계 | 🅱🅲 | 12 | C pthread 데이터 레이스 → Rust 컴파일 거부 + 올바른 구현, ThreadSanitizer로 C 쪽 재현 | [L3][C7] | D1 |
| 14 | `atomics-and-memory-ordering` | 원자 연산·메모리 순서(Relaxed/Acquire/Release/SeqCst), C++11 메모리 모델과의 대응 | 🅱🅲 | 13 | C++ `std::atomic` 예제 → Rust `AtomicXxx`, `loom`으로 순서 검증 | [L3] | D1,D4 |
| 15 | `async-future-pin` | `Future`·폴링·웨이커(Waker)·`Pin`·상태 기계 변환·취소 안전성, 런타임 없이 직접 만든 미니 실행기 | 🅱🅲 | 09,13 | C 상태 기계(콜백 방식) → async/await, 직접 구현한 단일 스레드 실행기를 테스트 | [E5][E7] | D1,D3 |
| 16 | `unsafe-rust` | `unsafe`가 허용하는 5가지 작업, 불변식 문서화, 안전 추상화 설계, 흔한 UB, `unsafe` 예산 | 🅱🅲 | 04,11 | C 포인터 산술 → unsafe Rust → 안전 래퍼로 감싸기, Miri 실행 | [L4][L2] | D5 |
| 17 | `macros` | 선언 매크로(`macro_rules!`)·절차 매크로 개요·`derive`, 레지스터 정의·`defmt`가 매크로를 쓰는 이유 | 🅱 | 07 | C 전처리기 매크로 → `macro_rules!`, 전개 결과(`cargo expand`)를 확인하는 테스트 | [L4] | — |

## Part 3. 베어메탈(`no_std`) 펌웨어

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 18 | `no-std-core-alloc` | `core`/`alloc`/`std` 경계, `#![no_std]`, 전역 할당자, 패닉 핸들러, 의존성 `no_std` 점검법 | 🅰🅱🅲 | 10,16 | C 베어메탈 `main` → Rust `no_std` `main`, `cargo check --target thumbv7m-none-eabi --no-default-features`를 CI에 | [C12][E1][E2] | D3 |
| 19 | `startup-linker-memory-map` | 리셋 벡터·`.data/.bss` 초기화·링커 스크립트·메모리 맵을 직접 만드는 Embedonomicon식 접근 | 🅱🅲 | 18 | C 스타트업 코드(`crt0`) → Rust 최소 런타임, QEMU에서 부팅·`.data` 초기화 값 검증 | [E2][E1] | D3 |
| 20 | `registers-pac-svd` | 메모리 맵 I/O, `volatile`, SVD→PAC(`svd2rust`), 레지스터 비트필드의 안전한 모델링 | 🅱🅲 | 19 | C `volatile` 레지스터 매크로 → PAC 코드, QEMU 시뮬 레지스터 쓰기 로그 확인 | [E1][E3] | — |
| 21 | `hal-and-embedded-hal` | HAL 계층 구조, `embedded-hal` 1.0 트레이트, 칩 독립 드라이버 작성 | 🅰🅱🅲 | 20 | C GPIO 드라이버 → `embedded-hal` 기반, 목(mock) HAL로 호스트 단위 테스트 | [E4][E10] | D9 |
| 22 | `interrupts-critical-sections` | 인터럽트 핸들러·임계 구역(critical-section)·공유 자원 소유권 모델, `static mut`의 위험 | 🅱🅲 | 14,20 | C ISR 공유 변수 레이스 → Rust 안전 공유 패턴, QEMU 타이머 인터럽트 테스트 | [E1][E6] | D1,D4 |
| 23 | `buses-i2c-spi-uart-dma` | I2C/SPI/UART·DMA 소유권 이동(전송 중 버퍼 보호), 비동기 전송 | 🅱 | 21,22 | C DMA 버퍼 수명 문제 → Rust 소유권으로 모델링, 가능한 범위는 QEMU/호스트 에뮬 UART로 검증 | [E1][E3] | D4 |
| 24 | `type-state-driver-design` | 타입 상태 패턴으로 하드웨어 상태 기계를 컴파일 타임에 강제, 드라이버 API 설계 | 🅱🅲 | 21 | C 상태 플래그 검사 코드 → type-state, 잘못된 순서 호출이 `compile_fail`임을 doctest로 검증 | [E1] | D5 |
| 25 | `embassy` | Embassy 실행기·태스크·타이머·`embassy-sync`, 자원 사용 특성, 폴링 모델 이해 | 🅰🅱🅲 | 15,21,22 | C 슈퍼루프 + 상태 기계 → Embassy 태스크, 플래시/RAM 크기 측정(우리가 잰 값) | [E5][E7][P12] | D1,D3,D4 |
| 26 | `rtic` | RTIC 우선순위·자원 모델·정적 분석, Embassy와 선택 기준 | 🅱🅲 | 22 | C 인터럽트 + 락 → RTIC, 우선순위 기반 데드라인 분석 예제 | [E6][E1] | D1,D4 |
| 27 | `rtos-and-os-options` | Hubris·Tock·Zephyr·FreeRTOS(FFI) 등 OS 선택지, 격리 모델, 선택 판단표 | 🅲 | 25,26 | 선택지별 최소 예제는 QEMU 가능한 것만 직접 실행, 나머지는 인용으로 한정 | [E8][E9][P12] | D1,D4,D8 |
| 28 | `real-time-analysis` | WCET·응답 시간 분석·우선순위 역전·지터, Rust가 주는 보장과 주지 않는 보장 | 🅱🅲 | 26 | 지터 측정 예제(QEMU 가능 범위, 실보드 측정은 별도 표기) | [E6] | D4 |
| 29 | `size-and-memory-optimization` | 코드 크기·스택 사용량·단형화 팽창 관리, 프로파일 설정, `cargo bloat`·링커 맵 읽기 | 🅱🅲 | 18 | C와 같은 기능 Rust 크기 비교, Google 가이드 프로파일 적용 전후를 직접 측정 | [C12][C13][P12] | D3 |
| 30 | `debug-and-on-target-test` | probe-rs·defmt·RTT, QEMU/Renode, `embedded-test`로 타깃 테스트, 커버리지 한계 | 🅱🅲 | 21 | QEMU 반호스팅(semihosting) 테스트 러너를 CI에 연결 | [E11][E10][C14] | D7,D9 |

## Part 4. 임베디드 리눅스 데몬 설계 (아키텍트 관점)

핵심 편이다. 각 편은 "결정 → 선택지 → 판단 기준 → 권고 → ADR 항목" 구조로 쓴다(design-perspectives.md).

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 31 | `embedded-linux-build` | 크로스 컴파일(aarch64/armv7, musl/glibc), Yocto 통합, 정적 링크·크기, 릴리스 프로파일 | 🅱🅲 | 10,18 | 샘플 데몬을 두 타깃으로 빌드해 QEMU(arm64) 부팅 이미지에서 실행, 바이너리 크기 직접 기록 | [T8][C12] | D3,D8 |
| 32 | `daemon-architecture-lens` | 데몬 설계 관점 D1–D10 개관, ADR 쓰는 법, 안티패턴(한 프로세스에 모든 것) | 🅲 | 31 | 요구사항 → 관점별 질문표 → ADR 예시 1건 | [C17][T10] | D1–D10 |
| 33 | `process-thread-async-model` | 단일/다중 프로세스, 스레드 vs async, tokio 런타임 크기·`current_thread` 선택, 블로킹 호출 격리 | 🅱🅲 | 13,15,32 | C `select/epoll` 루프 데몬 → Rust(tokio current_thread), 메모리·스레드 수를 직접 측정 | [C1][P12] | D1,D3 |
| 34 | `lifecycle-systemd-watchdog` | 시작 순서·의존성, `Type=notify`, `WatchdogSec`, 시그널·정상 종료, 하드웨어 워치독 연동 | 🅱🅲 | 33 | C `sd_notify` 코드 → Rust(`sd-notify`), systemd 컨테이너/QEMU에서 워치독 만료·재시작 실험 | [T9][C14] | D6 |
| 35 | `ipc-and-interface-boundary` | Unix 소켓·D-Bus·공유 메모리·메시지 버스, 스키마 버전·입력 검증, 신뢰 경계와 `unsafe` 경계 | 🅱🅲 | 33 | C 구조체 직렬화 → `serde`/프로토콜 정의, 호환성 테스트(구 버전 메시지 수용) | [T9][T10] | D5,D8 |
| 36 | `error-recovery-supervision` | 복구 가능/불가능 오류 분류, panic 정책, 감독(supervisor)·재시작 백오프·크래시 루프 방지 | 🅲 | 08,34 | 일부러 panic시키는 하위 작업을 감독하는 예제, 재시작 횟수·백오프를 테스트 | [C9][C7][C12] | D2,D6 |
| 37 | `observability` | `tracing`·journald·구조화 로그·메트릭·크래시 덤프, 로그량과 플래시 마모, 현장 진단 설계 | 🅱🅲 | 33 | 로그 레벨별 CPU·쓰기량을 직접 측정, 코어 덤프 분석 예제 | [E10][C17] | D7,D10 |
| 38 | `resource-budgeting` | RAM·플래시·CPU 예산 수립, 의존성 비용, 힙 사용 정책, 장기 구동 시 메모리 누수·단편화 점검 | 🅲 | 29,33 | 데몬의 RSS/플래시 증가를 크레이트 추가 단위로 측정하는 스크립트 | [C9][C13] | D3,D4 |
| 39 | `update-and-security` | OTA·A/B 롤백, 서명 검증, 권한 분리·샌드박스, 상태 마이그레이션, 공급망 | 🅲 | 35 | A/B 파티션 개념 시뮬레이션(QEMU 가능 범위), 설정 마이그레이션 테스트 | [T8][P3] | D8,D10 |
| 40 | `daemon-test-strategy` | 호스트 단위·속성 기반·퍼징·결정적 시뮬레이션·QEMU 통합·HIL 계층, 테스트 피라미드 | 🅱🅲 | 30,33 | 장애 주입 테스트(소켓 끊김·디스크 가득), 퍼징 타깃 1개 | [E11][C14] | D9 |

## Part 5. 심화·검증·생태계

| 편 | slug | 한 줄 요약 | 대상 | 선행 | 예제(C→Rust)·검증 | 근거 | 설계관점 |
|----|------|-----------|------|------|-------------------|------|----------|
| 41 | `ffi-abi` | C ABI·`extern "C"`·`#[no_mangle]`·바인딩 생성 개요, 소유권 규칙(할당한 쪽이 해제), 패닉 경계 | 🅱🅲 | 16 | C 라이브러리를 Rust에서, Rust를 C에서 호출하는 쌍 예제, sanitizer 실행 | [C12][C15][T1] | D5 |
| 42 | `verification-miri-loom-fuzz` | Miri·loom·퍼징·속성 기반 테스트로 `unsafe`·동시성 검증 | 🅱🅲 | 16,14 | 일부러 UB를 넣은 코드를 Miri가 잡는 예제 | [L2] | D9 |
| 43 | `performance-engineering` | 측정 중심 최적화, 벤치마크(criterion), 컴파일러 플래그, C와의 성능 비교 방법론 | 🅱🅲 | 29 | 동일 알고리즘 C vs Rust 벤치(플랫폼·컴파일러·플래그 명시) | [C10][C1] | D3,D4 |
| 44 | `supply-chain-and-crate-governance` | 크레이트 선택 기준, `cargo-audit`/`cargo-deny`/`cargo-vet`, 버전 고정, 의존성 수 관리 | 🅲 | 10 | 샘플 프로젝트에 정책 파일 적용·CI | [C9][P3] | D8,D3 |
| 45 | `safety-certification` | Ferrocene·IEC 61508·ISO 26262 개요, 안전 필수 개발에서 Rust의 위치, 한계 | 🅲 | 28 | 인용 중심(인증은 실습 불가). 코딩 규약 점검 도구 적용 예제만 직접 실행 | [E12][P12][C14] | D8 |
| 46 | `capstone-sensor-gateway` | MCU 펌웨어(Embassy) + 리눅스 게이트웨이 데몬을 D1–D10으로 설계·구현·검증 | 🅰🅱🅲 | 전체 | QEMU(Cortex-M)와 QEMU(arm64)에서 통합 실행, 워치독·OTA 시나리오까지 CI | 전체 | D1–D10 |

## 이 시리즈에서 외부 사례를 쓰는 방식

| 사례 | 쓰는 편 | 쓰는 용도 | 재현 가능성 |
|------|---------|-----------|-------------|
| Google 펌웨어 도입 가이드 [C12] | 18, 29, 31 | `no_std`·할당자·panic handler·FFI·크기 설정 | 단계별 최소 예제를 우리가 구성해 실행(원문 코드 비공개 부분 없음, 개념 재현) |
| Pixel 모뎀 파서 [C13] | 29, 38 | 크기 예산·링커 충돌(`compiler_builtins`) 교훈 | 코드 비공개 → 인용만, 링커 충돌 유형은 유사 사례로 재현 시도 |
| Volvo ECU [C14] | 30, 34, 40, 45 | 도구 공백(타깃 테스트·커버리지), 안전 비분류 ECU에서 시작 | 비공개 → 인용만 |
| Embassy/Zephyr 자원 비교 [P12] | 25, 38 | 크기 비교 방법 | 우리가 같은 방법으로 직접 측정, 원문 수치는 구분해 인용 |
| Hubris·Tock [E8][E9] | 27 | 격리·구성 모델 | 오픈소스, 가능하면 QEMU로 실행 |
| Pingora [C1] | 33 | 프로세스→스레드 모델 설계 논거 | 오픈소스(Pingora) 일부 실행, 수치는 인용만 |
