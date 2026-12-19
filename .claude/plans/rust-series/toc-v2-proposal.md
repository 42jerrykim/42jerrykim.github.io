# 목차 v2 (2026-12-19 채택, 번호 반영 완료)

> 2026-12-20: 시리즈 2의 07편을 둘로 나눴다(41편). 이 문서의 시리즈 2 번호는 분할 전 번호이므로 08 이상은 +1로 읽는다.

> **채택됨.** `series-1-rust-programming.md`·`series-2-cpp-to-rust-migration.md`·detail 문서·cross-links는 v2 번호로 갱신했다. 아래 S1 표는 "새 번호/구 번호" 대응표이며 근거 문서(survey-v2 등)의 v1 번호를 바꿔 읽는 데 쓴다(구 n≥17 → n+1). **선택 편 `ui-toolkits-for-tv-and-mobile`(Slint가 C등급)은 번호를 부여하지 않고 표에서 뺐다.** 근거가 확보되면 Part 6 끝(37번)에 넣고 뒤 번호를 다시 민다. 그 결과 S1은 55편(00–54)이다.

`series-1-rust-programming.md`, `series-2-cpp-to-rust-migration.md`의 기존 목차(v1)는 그대로 두고, 추가 조사([survey-v2.md](survey-v2.md))를 반영한 **제안안**이다. 채택하면 두 시리즈 파일과 detail 문서의 번호를 이 안으로 바꾼다. 번호 변경은 상호 링크(`cross-links.md`)와 detail-*.md 헤더·참조에 모두 영향을 주므로 사용자 승인 후에만 적용한다.

## 변경 요약

| # | 변경 | 이유(근거) |
|---|---|---|
| 1 | S1에 **`unsafe` 정책 설계** 편 신규(구 16과 17 사이) | 기존엔 `unsafe` 예산·정책이 S1 16과 S2 13에 흩어짐. 조사에서 정책이 네 형태(문서 의무화·구조 격리·전면 배제·미완 인정)로 갈린다는 근거가 나옴(survey-v2 §4.4) |
| 2 | S1 구 36 `platform-service-architecture-lens`를 Part 6에서 Part 7 머리로 이동 | Part 6(TV·미디어)과 Part 7(서비스 설계)의 겹침 해소. Part 7이 "렌즈 → 8개 요소"로 읽힘 |
| 3 | S1 **UI 툴킷 편(선택)** 신규 | TV·모바일 UI 쪽 근거가 목차에 없음. Slint는 C등급이라 채택 여부 보류 |
| 4 | S1 총 편수 54 → 55(선택 포함 시 56). 번호는 Part 순서대로 재부여 | 위 1·3 |
| 5 | S2는 편수 40 유지, **내용 지정 변경만**: 11(소비자/제공자 분리: vm-memory)·13(unsafe 정책 사례 4형태)·23(cxx 패닉·예외 규칙)·25(crubit "충실도 우선" 철학, cxx와 비교)·24(cbindgen 4단계) | 새 편이 아니라 기존 편의 중심 사례가 구체화됨 |
| 6 | 각 편에 **근거 등급**(A 코드+이력, B 설계 문서·핵심 파일, C 집계만, 없음) 표기를 도입 | 근거가 없는 편은 본문 작성 전에 보강이 필요함을 목차에서 드러내기 위해 |

## 시리즈 1 v2 (번호는 재부여)

| 새 번호 | 구 번호 | slug | 한 줄 요약 | 표시 |
|---|---|---|---|---|
| | | **Part 0. 도입** | | |
| 00 | 00 | `getting-started-rust-programming` | 왜 모바일·TV 플랫폼 개발자에게 Rust인가, 커리큘럼·학습 결과·실습 환경(호스트 + QEMU, AOSP는 선택), Part별 필요성, 근거 수준(TV 사례의 한계) |  |
| | | **Part 1. 언어 기초 — C/C++ 대응으로 배운다 (01–12)** | | |
| 01 | 01 | `toolchain-and-cargo` | rustup·cargo·채널·타깃 삼중항, 빌드 프로파일, 크로스 컴파일 개념(aarch64-linux-android 포함) |  |
| 02 | 02 | `types-and-control-flow` | 스칼라·튜플·배열·슬라이스·`&str`, 표현식 문법, 정수 오버플로(디버그/릴리스 차이) |  |
| 03 | 03 | `ownership-and-move` | 소유권·이동·`Copy`/`Clone`·Drop(RAII), C++ 이동 의미론 비교 |  |
| 04 | 04 | `borrowing-and-references` | 공유/가변 참조, 별칭 금지, NLL, 댕글링 포인터가 컴파일 오류가 되는 원리 |  |
| 05 | 05 | `lifetimes` | 라이프타임 표기·생략 규칙, 구조체 라이프타임, `'static` 오해, HRTB |  |
| 06 | 06 | `structs-enums-pattern-matching` | 구조체·`enum`·`Option`/`Result`·패턴 매칭, C tagged union과 비교 |  |
| 07 | 07 | `traits-and-generics` | 트레이트·제네릭·단형화, `dyn Trait`·vtable, 코히런스 |  |
| 08 | 08 | `error-handling` | `Result`·`?`·사용자 오류·`thiserror`/`anyhow`, `panic`과 `abort`, `no_std` 오류 |  |
| 09 | 09 | `collections-iterators-closures` | `Vec`·`HashMap`·반복자·클로저, 제로 비용 추상화 검증 |  |
| 10 | 10 | `modules-crates-features-workspace` | 모듈·크레이트·가시성·features·워크스페이스·`build.rs`(Android가 왜 `build.rs`를 피하는가 포함) |  |
| 11 | 11 | `memory-layout-and-repr` | `repr(Rust/C/packed/transparent)`, 정렬·패딩, 엔디안, C ABI 레이아웃 호환 |  |
| 12 | 12 | `smart-pointers-and-interior-mutability` | `Box`/`Rc`/`Arc`·`Cell`/`RefCell`·`Mutex`, 소유권 그래프 설계(인덱스·아레나) |  |
| | | **Part 2. 동시성·async·unsafe·매크로 (13–18)** | | |
| 13 | 13 | `threads-send-sync` | 스레드·채널·`Send`/`Sync`, 데이터 레이스가 타입 오류가 되는 원리, 스레드 풀 **+타입으로 강제하는 동시성 규칙 소절** |  |
| 14 | 14 | `atomics-and-memory-ordering` | 원자 연산·메모리 순서, C++11 메모리 모델 대응 |  |
| 15 | 15 | `async-future-pin` | `Future`·폴링·Waker·`Pin`·취소 안전성, 직접 만든 미니 실행기, tokio `current_thread`와의 관계 |  |
| 16 | 16 | `unsafe-rust` | `unsafe`가 허용하는 작업, 불변식 문서화, 안전 추상화 설계, 흔한 UB, `unsafe` 예산. **+`unsafe` 없는 프로젝트 사례(bat·tokei)와 의존성의 `unsafe`** |  |
| 17 |  | `unsafe-policy-and-safe-abstraction` | `unsafe` 정책 설계: 문서 의무화(Tock)·구조 격리(캡슐 `forbid`)·전면 배제(linkerd2-proxy)·경계 문서화와 미완 인정(wasmtime)을 비교하고, 팀 정책·`SAF | 신규 |
| 18 | 17 | `macros` | `macro_rules!`·절차 매크로·`derive`, UniFFI·AIDL·cxx가 매크로/코드생성을 쓰는 이유 |  |
| | | **Part 3. 베어메탈(`no_std`) 입문 — 축소 (19–22)** | | |
| 19 | 18 | `no-std-core-alloc` | `core`/`alloc`/`std` 경계, `#![no_std]`, 전역 할당자, 패닉 핸들러 |  |
| 20 | 19 | `startup-mmio-and-hw-boundary` | 리셋·`.data/.bss`·링커 스크립트·메모리 맵, MMIO·`volatile`·레지스터 모델링(PAC), 하드웨어 경계에서의 `unsafe` |  |
| 21 | 20 | `interrupts-and-bare-metal-concurrency` | 인터럽트·임계구역·공유 자원 소유권 모델, 임베디드 프레임워크(Embassy·RTIC·Hubris·Tock) 개관과 선택 기준 |  |
| 22 | 21 | `firmware-size-debug-and-test` | 펌웨어 크기·스택 관리, 디버깅(probe-rs·defmt·QEMU), 타깃 테스트의 한계 |  |
| | | **Part 4. Linux 커널 Rust (23–26)** | | |
| 23 | 22 | `rust-for-linux-foundations` | 커널 Rust가 `std` 없이 동작하는 구조(`kernel` 크레이트), 지원 현황("실험" 종료), 빌드 활성화 |  |
| 24 | 23 | `kernel-driver-design` | 안전 추상화 설계: C 서브시스템 API를 Rust 타입으로 감싸는 원리, 수명·잠금·`unsafe` 경계, 사용자 공간 경계(ioctl) |  |
| 25 | 24 | `binder-case-study` | Android Binder 드라이버 C→Rust 재작성: 왜, 어떻게, 어떤 결과(mainline 병합, C 버전 제거). 재작성 설계 관점 해설. **비 async 동시성(스핀락·침습적 리스트)  |  |
| 26 | 25 | `drm-gpu-drivers-tyr-nova` | Rust GPU 드라이버(Arm Mali용 Tyr, NVIDIA용 Nova) 동향과 설계 쟁점, 모바일/TV SoC GPU와의 연결 |  |
| | | **Part 5. Android 플랫폼 Rust (27–32)** | | |
| 27 | 26 | `aosp-rust-build-soong` | AOSP에서 Rust 빌드: Soong 모듈 유형, Cargo 대신 Soong을 쓰는 이유, `build.rs` 지양, 동적 링크 기본, 크레이트 반입 정책 |  |
| 28 | 27 | `binder-aidl-in-rust` | AIDL Rust 백엔드로 Binder 서비스·클라이언트 작성, 비동기(`binder_tokio`)와 `block_in_place` 함정 |  |
| 29 | 28 | `android-system-service-design` | Android 시스템 서비스를 Rust로 설계: 서비스 구조, 로깅(`android_logger`/logcat), 오류·패닉 정책, 수명 주기 |  |
| 30 | 29 | `android-native-interop` | JNI(`jni` 크레이트)·cxx·bindgen·cbindgen을 Android에서: `rust_ffi_shared`, `cxxbridge` genrule, C API 노출(CrabbyAVIF 사 |  |
| 31 | 30 | `android-virtualization-and-firmware` | pVM 펌웨어(Android 14 출하)·Trusty TA의 Rust: 베어메탈 Rust의 실제 쓰임, 한계(크기·아키텍처 지원) |  |
| 32 | 31 | `android-rust-adoption-process` | Android가 Rust를 조직에 도입한 방식: 신규 코드 우선 전략, 데이터(취약점 비중·롤백률·리뷰 시간), 첫 Rust CVE 사례, 한계 |  |
| | | **Part 6. TV·임베디드 Linux 플랫폼과 미디어 (33–36)** | | |
| 33 | 32 | `tv-platform-landscape` | TV 플랫폼 계층(커널·HAL·미디어 프레임워크·서비스·앱 런타임)과 Android TV/Google TV·Tizen·webOS의 위치, 각 계층에 대응하는 Rust 공개 사례 매핑과 **공백**( |  |
| 34 | 33 | `embedded-linux-build-and-boot` | 임베디드 Linux 빌드(Yocto·크로스·musl/glibc), 이미지·바이너리 크기, 부팅 시간 관점, 저사양 기기 |  |
| 35 | 34 | `media-pipeline-gstreamer` | GStreamer의 Rust 바인딩과 플러그인 작성, 파이프라인 요소 설계, 버퍼 소유권·스레딩 **+공유 실행기 소절** |  |
| 36 | 35 | `codec-and-parser-design` | 코덱·파서 영역에서 Rust: 입력 검증, 경계 검사 비용, rav1d·CrabbyAVIF 사례, 어셈블리 유지 여부 **+재작성 후 어셈블리 소절** |  |
| | | **Part 7. 플랫폼 서비스 설계 심화 — 데몬 설계 관점 재배치 (37–45)** | | |
| 37 | 36 | `platform-service-architecture-lens` | 플랫폼 서비스(Android 시스템 서비스·Linux 데몬·TV 미들웨어)를 설계하는 아키텍트 관점 D1–D10 개관, ADR 쓰는 법, 안티패턴 | 이동(Part 6→7) |
| 38 | 37 | `process-thread-async-model` | 프로세스 분리 vs 스레드, tokio `current_thread` vs 멀티스레드, 블로킹 호출 격리, 저사양 단말에서 런타임 비용 **+백프레셔 정책 소절** |  |
| 39 | 38 | `lifecycle-init-and-watchdog` | 시작 순서·의존성(Android init·systemd), 정상 종료, 재시작 정책, 워치독, 부팅 시간 영향 **+종료 순서·취소 단위 소절** |  |
| 40 | 39 | `ipc-and-interface-boundary` | Binder/AIDL·Unix 소켓·D-Bus·공유 메모리, 스키마 버전·입력 검증, 신뢰 경계 **+로컬 IPC의 신뢰 경계 강제 소절** |  |
| 41 | 40 | `error-recovery-supervision` | 복구 가능/불가능 오류, panic 정책(Android 서비스·커널 컨텍스트별), 감독·백오프·크래시 루프 방지 **+오류 모델 비교 소절** |  |
| 42 | 41 | `observability` | 로깅·트레이싱·메트릭·크래시 덤프, 로그량과 저장소 마모, 현장(고객 단말) 진단 설계 |  |
| 43 | 42 | `resource-budgeting` | 메모리·플래시·CPU·부팅 시간 예산, 의존성 비용, 저사양 TV/보급형 단말 |  |
| 44 | 43 | `update-and-security` | OTA·롤백, 서명 검증, 권한 분리·샌드박스, 상태 마이그레이션, 공급망 **+샌드박스 사례(Zed)·보안 상태의 수명 소절** |  |
| 45 | 44 | `service-test-strategy` | 호스트 단위·속성 기반·퍼징·결정적 시뮬레이션·에뮬레이터 통합·실기기 계층, 테스트 피라미드 **+테스트 4층 구조 비교 소절** |  |
| | | **Part 8. 모바일 앱·SDK (46–48)** | | |
| 46 | 45 | `shared-core-architecture-uniffi` | Rust 공유 코어 + Swift/Kotlin 얇은 래퍼 구조, UniFFI의 매크로 방식, 플랫폼 기능은 네이티브에 두는 경계 **+4개 저장소 코어 경계 비교** |  |
| 47 | 46 | `mobile-packaging-and-size` | AAR/XCFramework 패키징, 정적 라이브러리 크기 관리, 버전 고정·UniFFI 변경 속도 대응 **+프로파일 설정 비교** |  |
| 48 | 47 | `mobile-threading-and-lifecycle` | 외부 스레드에서 호출되는 객체(`&mut self` 불가, `Send+Sync`), 앱 수명 주기·백그라운드 제약, 콜백 경계 **+모바일 UI·프로세스 격리 소절** **+호스트 스레드↔코어 런타 |  |
| | | **Part 9. 심화·검증·생태계 (49–54)** | | |
| 49 | 48 | `ffi-abi` | C ABI·`extern "C"`·`#[no_mangle]`·바인딩 생성 개요, 소유권 규칙(할당한 쪽이 해제), 패닉 경계 **+UniFFI 오류 불일치 패닉 주석** |  |
| 50 | 49 | `verification-miri-loom-fuzz` | Miri·loom·퍼징·속성 기반 테스트로 `unsafe`·동시성 검증 |  |
| 51 | 50 | `performance-engineering` | 측정 중심 최적화, 벤치마크, 컴파일러 플래그, C와의 성능 비교 방법론 |  |
| 52 | 51 | `supply-chain-and-crate-governance` | 크레이트 선택 기준, `cargo-audit/deny/vet`, 의존성 수 관리, Android의 크레이트 반입 정책과 비교 |  |
| 53 | 52 | `reading-public-rust-architectures` | **공개 Rust 프로젝트의 구조 읽기**: Mullvad·Tauri·Typst·Bun·uv·Polars·Wasmer·샌드박스 3종(OpenShell·MXC·Monty)·Uzu 등을 크레이트·프로세 |  |
| 54 | 53 | `capstone-platform-service-and-sdk` | Rust 플랫폼 서비스(호스트·QEMU에서 실행 가능한 형태) + 공유 코어 SDK(UniFFI) + 미디어 요소를 D1–D10으로 설계·구현·검증 |  |

## 시리즈 2 v2 (편수 40, 번호 유지, 내용 지정만 변경)

| 번호 | slug | 한 줄 요약 | 변경 |
|---|---|---|---|
| | **Part 0. 도입** | | |
| 00 | `getting-started-cpp-to-rust-migration` | 시리즈 목적·전략 3종·독자별 경로·모바일/TV 플랫폼 계층별 사례 지도(재현 가능/불가능, TV 자료 공백 명시), Part별 필요성과 학습 결과 |  |
| | **Part A. 판단 — 전환할 것인가, 무엇을, 어떤 전략으로** | | |
| 01 | `why-now-evidence` | 메모리 안전 취약점 데이터(Android 사례), 정책 권고, 업계 채택 현황으로 "왜 지금"을 정리하고 근거의 한계도 밝힌다 |  |
| 02 | `should-we-migrate` | 전환 여부 판단: 위험·비용·팀·일정·대안(완화책), Spolsky 반론, 중단 기준, **Google의 "신규·활발한 코드에 집중, 기존 코드는 재작성하지 않는다" 전략과 이 시리즈의 "전부 다시 |  |
| 03 | `safety-and-performance-comparison` | 안전성·성능 비교 방법론, C/C++ 대비 Rust 비용(경계 검사·추상화), 실측 |  |
| 04 | `codebase-inventory` | 코드베이스 진단: 규모·의존성·UB 취약 지점·전역 상태·스레드 공유·외부 인터페이스(IPC/JNI/드라이버 ABI)·테스트 자산 |  |
| 05 | `strategy-map` | 3가지 전략의 선택 지도: 조건·사전 요건·위험·사례 |  |
| | **Part B. 전면 재작성 설계 (핵심)** | | |
| 06 | `behavior-spec-oracle` | 기존 구현을 오라클로: 특성화 테스트·골든 마스터·프로토콜 캡처로 "무엇을 같게 만들 것인가" 확정(드라이버라면 ioctl·sysfs 계약, 서비스라면 IPC 계약) |  |
| 07 | `architecture-from-cpp-idioms` | C++ 관용구 → Rust 설계: 상속→트레이트/enum, 예외→`Result`, RAII→`Drop`, 템플릿→제네릭, 콜백→채널/클로저 |  |
| 08 | `ownership-graph-design` | 포인터 그래프·순환 참조·부모 포인터를 소유권 트리·인덱스·아레나로 재설계 **+상태=enum·선형 값·세대 ID 사례(kov/curl)** |  |
| 09 | `error-model-design` | 오류 분류 체계 재설계: 복구 불가/가능/입력 오류, panic 경계(서비스·커널 컨텍스트별), 라이브러리 vs 애플리케이션 |  |
| 10 | `concurrency-model-design` | 동시성 재설계: 공유 상태 최소화, 스레드·async 선택, 락 구조, `Send/Sync`에 맞춘 데이터 분할 **+주석 규칙을 타입으로 옮기기 소절** |  |
| 11 | `crate-boundaries-and-dependency-policy` | 크레이트 경계, 공개 API 최소화, 의존성 정책(수·검토·고정, AOSP의 `build.rs` 지양·크레이트 반입 정책 비교) **+공개 범위 지표 소절** | 중심 사례 추가: vm-memory의 소비자/제공자 분리 |
| 12 | `wire-compat-and-data-formats` | 와이어·파일 포맷·설정·IPC 스키마(AIDL 등) 호환, 버전 협상, 호환이 깨질 때의 마이그레이션 |  |
| 13 | `unsafe-budget` | `unsafe` 예산: 허용 위치·격리·문서화·검증, 하드웨어/FFI/커널 경계. **대표 사례 kov/curl의 workspace deny → 모듈 allow → core forbid 3단 구조* | 중심 사례 추가: unsafe 정책 4형태(Tock·linkerd·wasmtime) |
| 14 | `platform-service-redesign` | **플랫폼 서비스 재설계**: Android 시스템 서비스·Linux 데몬·TV 미들웨어를 D1–D10으로 다시 설계하는 절차, 프로세스·수명주기·IPC 재배치 |  |
| 15 | `low-end-devices-and-no-std-split` | 저사양 단말·보급형 TV·펌웨어 계층: 메모리·플래시·부팅 시간 예산 반영, `no_std` 코어/`std` 어댑터 분할(소규모) |  |
| 16 | `media-component-rewrite` | 코덱·파서·디먹서 재작성 설계: 입력 검증, 어셈블리 유지 vs 재작성, 스레딩 모델 재설계, 성능 동등성 **+rav1d 사례** |  |
| 17 | `differential-testing-and-lockstep` | 차분 테스트·lockstep·퍼징으로 동등성 검증, 허용 가능한 차이 정의 |  |
| 18 | `performance-parity` | 성능 동등성: 기준선·핫스팟 재구현·SIMD/어셈블리 유지 여부, 회귀 방지 |  |
| 19 | `upstream-freeze-and-catch-up` | **원본이 움직일 때**: 재작성 기간의 동결 시점(코드·기능 동결, 브랜치 정책), 따라잡기(포워드 포팅·변경 추적)와 중단 조건, 원본 유지보수자와의 책임 분담 |  |
| 20 | `cutover-and-project-management` | 컷오버·병행 운영, 일정 추정(rav1d 7→20+ 인월)과 중단 조건, C 버전 제거 시점 판단(Binder 사례), 인력·위험 |  |
| 21 | `ai-assisted-porting` | **개발자 보조 수준(작은 단위)**의 AI 이식의 가능성과 한계(대규모 에이전트 이식은 22편): 작은 단위 프롬프트·바이트 동일 검증·적대적 리뷰, 비관용적 코드 |  |
| 22 | `agent-driven-large-port-design` | **AI 에이전트 대규모 이식의 설계와 검증**: 포팅 규칙 문서·수명 표, 구현자/리뷰어 분리, 언어 독립 오라클, 인벤토리·DIVERGENCE 기록, 검토되지 않은 대량 코드의 위험 |  |
| | **Part C. 점진적 전환 — 독립된 선택지** | | |
| 23 | `ffi-boundary-design` | FFI 경계 설계: C ABI, 소유권 규칙, 패닉이 경계를 넘지 않게, 불변식 문서화 | cxx의 패닉→abort, 예외↔Result 규칙을 기준 사례로 |
| 24 | `bindgen-cbindgen` | bindgen·cbindgen 사용법·한계·CI 자동화 | cbindgen 4단계 처리, bindgen allow/blocklist 정리(후자는 C등급) |
| 25 | `cxx-autocxx-crubit-zngur` | C++ 상호운용 도구 비교와 fish의 autocxx 경험, AOSP의 cxx 사용 | crubit "충실도 우선" 철학 대 cxx의 명시 규칙 비교, fish는 전환 완료 상태 확인(C) |
| 26 | `build-integration` | 빌드 통합: Soong(AOSP)·Corrosion(CMake)·Bazel·GN·Yocto, 재현 가능 빌드 |  |
| 27 | `mixed-ci-sanitizers` | 혼합 언어 CI: sanitizer 혼용, Miri, 크로스 컴파일 매트릭스, 심볼 충돌 |  |
| 28 | `android-platform-incremental` | AOSP 점진 도입: 신규 코드 우선, 모듈 단위 Rust 라이브러리 교체(C API 호환), AIDL Rust 서비스 |  |
| 29 | `kernel-component-replacement` | 커널 드라이버·모듈의 점진/교체: C와 Rust 공존, Binder·Tyr 사례, 사용자 공간 계약 유지 |  |
| 30 | `mobile-sdk-shared-core` | 모바일 앱·SDK의 공유 Rust 코어 점진 도입: 기존 Swift/Kotlin·C++ 코드에서 한 기능씩 Rust 코어로 이전 **+공유 코어 4종 비교** |  |
| 31 | `firmware-incremental` | 펌웨어 점진 도입: 격리 부품(파서)부터, `no_std`·할당자·panic·링커 이슈, 크기 |  |
| 32 | `c2rust-and-cleanup` | c2rust 변환 후 안전 Rust로 정리: 포인터→인덱스·공용체→enum, 성능 유지 |  |
| 33 | `rewrite-vs-incremental-decision` | **비교 편**: 전면 재작성 vs 점진 전환 vs 변환 후 정리, 조건별 결정표와 혼합 전략 |  |
| | **Part D. 조직·운영** | | |
| 34 | `team-training` | 팀 교육 설계: 학습 경로, 첫 PR까지, 흔한 오개념 |  |
| 35 | `review-and-guidelines` | 코드 리뷰·`clippy`·`unsafe` 리뷰 체크리스트, 팀 코딩 가이드 |  |
| 36 | `compliance-and-certification` | 규제·인증 대응(CISA 로드맵, 안전 표준, Ferrocene) |  |
| 37 | `supply-chain` | 의존성 폭증·취약점·라이선스, 벤더링·재현 빌드(Android 크레이트 반입 정책 참조) |  |
| 38 | `case-studies-synthesis` | 사례 종합: Binder·rav1d/CrabbyAVIF·Pingora·fish·ClickHouse·Ladybird·Mozilla 공유 코어·Ferrostar 등, 공통 패턴·실패 요인 |  |
| 39 | `roadmap-template` | 전환 로드맵·체크리스트 템플릿(판단 → 설계 → 검증 → 컷오버 → 운영) |  |

## 근거 현황 (3차 조사까지 반영)

조사 전 "근거 표기가 없던 편"을 기준으로 한 근사다. 상세는 survey-v2.md §4·§7·§8. 웹 근거는 ○(검색 요약, 원문 미확인).

| 구분 | 편(v1 번호) |
|---|---|
| B등급 근거가 생김(1·2차) | S1: 16·18–21(Tock·Embassy), 28·30(keystore2·AVF), 38·41(워치독), 45–47(UniFFI ADR), 49(Miri·loom·퍼징), 51(cargo-vet·deny·Tock·sudo-rs), 42(프로파일 비교), 신규 unsafe 정책 편. S2: 11(vm-memory), 12(postcard·AIDL 호환 검사), 13, 15, 17(uutils), 23(cxx), 24(cbindgen), 25(crubit), 37(공급망 도구) |
| B등급 근거가 생김(3차) | S1: 22·23·25(커널 추상화 정책·`Device<Ctx>` 타입 상태·nova-core HAL·`unsafe` 비율), 27(AOSP binder Rust·`binder_tokio`·AIDL 생성), 33(Yocto `cargo.bbclass`·`--frozen`·ptest). S2: 26·27(cxx·Corrosion CI), 28(AOSP 빌드 규칙 ○) |
| 웹 근거(원문 대조 완료, survey-v2 §9) | S2: 34(Comprehensive Rust ✔), 35(Chromium 정책 ✔ 정정 반영), 36(CISA 시한 정정 ✔·CSI 언어 목록 ○ 미확인·Ferrocene SIL 불일치 ✔), 21·22(Ladybird ✔) |
| C등급만 있음 | S1: 26(librustutils), 29(jni-rs 도구 쪽), 32(Slint, 선택). S2: 24(bindgen), 28·31(CrabbyAvif·fish 현황), 12(prost) |
| 보강됨(4차, survey-v2 §10) | S2 18(rav1d 격차 추이 3.8%→11%→5~6%·원인 분해 ✔), S2 27(Linux sanitizer ABI 주석·AOSP `rust_fuzz` 트리아지·교차 언어 CFI 문서 ✔), S2 36(CISA 2023 로드맵 PDF 직접 읽음) |
| 승격(6·7차, survey-v2 §13–14: Embassy 실행기·Tock grant A−, cbindgen·crubit B+. 구현 정독, 능력 토큰은 컴파일 재현) | S1 19–22·신규 17(Tock 능력 토큰·그랜트·Embassy 실행기 큐), S2 24(cbindgen 파이프라인), S2 25·23(crubit 충실도·패닉 abort) |
| 승격(5차, survey-v2 §11–12, 코드 정독 + 이력 핵심 지점) | S1 29(keystore2 프루닝·DB 재시도), S1 31(pvmfw RebootReason·부팅 순서), S1 46·48(UniFFI 호출 상태 코드·패닉 변환), S2 23·25(cxx `prevent_unwind` 대 UniFFI 변환 대비), S2 11(vm-memory 실제 트레이트 구조) |
| **여전히 근거가 약함** | S2 14·15(일부), S2 27의 혼합 sanitizer 직접 재현(미실시, 이론 검토만: survey-v2 §10.5), CISA 2025 CSI 본문(403). S1 01–15·17은 사례가 필수가 아님(공식 문서·직접 예제) |

## 아직 하지 않은 것

- 웹 근거 원문 대조는 완료(survey-v2 §9), 보강 조사 §10. 남은 것: CISA 2025 CSI PDF(403), Business Wire 보도자료(403), 혼합 sanitizer 직접 재현.
- S2 18·27의 보강, 그리고 B/C등급 사례의 코드 수준 정독(A등급 승격).
- 채택 시 detail-*.md와 두 시리즈 파일의 번호 변경.
- 본문 작성.
