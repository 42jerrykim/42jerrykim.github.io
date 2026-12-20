# 시리즈 1 상세 목차 ① — Part 0–5 (00–35편)

시리즈: **[Rust] Rust 입문에서 전문가까지: 모바일·TV 플랫폼 개발자를 위한 Rust** (`rust-programming`)
각 편은 공통으로 (1) 이 장을 읽기 전에(선행·가정·다루지 않는 것) → (2) 이론 문단 → (3) C/C++ 대응 → (4) 예제 → (5) 함정·트레이드오프 → (6) 평가 체크리스트 순서를 따른다. 아래는 편별로 달라지는 부분만 적는다.
표기: 근거 ID는 sources.md. 설명 중 수치·사실은 집필 시 출처 본문을 다시 확인한 뒤에만 싣는다. 상세 소개의 "예제"는 계획이며 실행·CI 검증 전에는 본문에 싣지 않는다.

## Part 0. 도입

### 0. 시리즈 도입 (`getting-started-rust-programming`)
- **다룰 내용:** 이 시리즈가 누구를 위한 것인지(입문자·C/C++ 경력자·아키텍트 세 독자 경로), 왜 모바일·TV 플랫폼 개발자에게 Rust가 필요한지. 메모리 안전 취약점 비중과 Android의 도입 데이터를 근거로 제시하되, 근거의 한계(회사별 사례, 수치는 출처 주장)를 같이 쓴다.
- **설명 순서:** 동기 → 9개 Part 지도와 Part별 필요성(건너뛰면 어떤 한계가 있는가) → 학습 결과(완독하면 할 수 있는 일) → 실습 환경(호스트·QEMU·JVM이 기본, AOSP는 선택) → TV 사례 공백에 대한 솔직한 안내.
- **예제·사례:** 환경 점검 스크립트(`rustc`·타깃·QEMU 확인). 사례는 Android 메모리 안전 데이터와 Rust Binder 병합·C 버전 제거.
- **검증:** 점검 스크립트를 CI와 같은 컨테이너에서 실행.
- **연결:** 시리즈 2 00편으로 안내("전환이 목적이면 그쪽").

## Part 1. 언어 기초 (C/C++ 대응으로 배운다)

### 1. 툴체인과 Cargo (`toolchain-and-cargo`)
- **다룰 내용:** rustup, 채널(stable/beta/nightly), 타깃 삼중항(예: aarch64-linux-android), Cargo 프로젝트 구조, 프로파일(dev/release), 크로스 컴파일 개념.
- **설명 순서:** C/C++ 빌드 모델(컴파일러·링커·Makefile/CMake)과 Cargo의 차이 → 타깃 삼중항 읽는 법 → 프로파일과 최적화 수준 → 크로스 빌드.
- **예제·사례:** 같은 `hello`를 gcc/clang과 Cargo로 빌드해 비교, 호스트와 aarch64 타깃 빌드. 사례는 AOSP가 Cargo 대신 Soong을 쓰는 이유(예고만, 30편에서 상세) [A2].
- **검증:** CI에서 두 타깃 빌드 성공 확인.
- **연결:** 후속 10·22·30편의 기반.

### 2. 타입과 제어 흐름 (`types-and-control-flow`)
- **다룰 내용:** 스칼라 타입, 튜플·배열·슬라이스, `String`/`&str`, 표현식 중심 문법, 정수 오버플로(디버그는 panic, 릴리스는 래핑)와 명시적 산술 메서드.
- **설명 순서:** C의 암시적 변환·UB와 Rust의 명시성 대비 → 타입 체계 → 제어 흐름이 값을 돌려주는 방식 → 오버플로 정책.
- **예제·사례:** C의 정수 승격·부호 있는 오버플로 UB 예제 → Rust의 `checked_*`/`wrapping_*`/`saturating_*`.
- **검증:** 단위 테스트로 동작 고정, C 쪽은 UBSan 출력으로 UB 확인.
- **연결:** 08편(오류 처리)에서 오버플로를 오류로 다루는 방법으로 이어짐.

### 3. 소유권과 이동 (`ownership-and-move`)
- **다룰 내용:** 소유권 세 규칙, 이동(move)과 `Copy`/`Clone`, `Drop`(RAII), 스택/힙 모델, C++ 이동 의미론과의 차이(이동 후 사용이 컴파일 오류).
- **설명 순서:** C의 수동 `malloc/free` 문제(double free, leak) → C++ RAII·스마트 포인터 → Rust 소유권이 컴파일 타임에 그것을 강제하는 원리 → `Drop` 호출 순서.
- **예제·사례:** C의 double free, C++ 이동 후 사용 → 같은 시나리오가 Rust에서 컴파일 오류가 되는 메시지 해설.
- **검증:** `Drop` 순서를 출력하는 테스트, `compile_fail` doctest.
- **연결:** 04(빌림), 14(스마트 포인터), 시리즈 2의 13편(소유권 그래프 설계)의 기반.

### 4. 빌림과 참조 (`borrowing-and-references`)
- **다룰 내용:** 공유 참조(`&T`)와 가변 참조(`&mut T`), "여럿이 읽거나 하나가 쓴다" 규칙, NLL(비어휘적 라이프타임), 반복자 무효화·댕글링 포인터가 컴파일 오류가 되는 원리.
- **설명 순서:** C의 별칭(aliasing)과 반복자 무효화 버그 → 빌림 규칙 → 컴파일러가 거부하는 대표 패턴 → 우회 설계(인덱스, 복제, 구조 분리).
- **예제·사례:** C++ `vector` 순회 중 `push_back` → Rust에서 불가능한 코드와 대안.
- **검증:** `compile_fail` doctest로 "컴파일되지 않음"을 테스트.
- **연결:** 05(라이프타임)로 자연스럽게 이어짐.

### 5. 라이프타임 (`lifetimes`)
- **다룰 내용:** 라이프타임 표기, 생략 규칙, 구조체 안의 참조, `'static`의 오해, 고급 바운드(HRTB) 개요.
- **설명 순서:** 반환 포인터 수명 버그(C) → 라이프타임이 "참조 간 관계의 이름"이라는 정의 → 생략 규칙 3가지 → 구조체·트레이트에서의 라이프타임 → 자주 만나는 오류 메시지 읽기.
- **예제·사례:** 지역 변수 주소를 반환하는 C 코드 → Rust의 컴파일 거부, 올바른 설계(소유값 반환, 호출자 버퍼).
- **검증:** `compile_fail` doctest.
- **연결:** 18(unsafe)에서 라이프타임을 우회하는 코드의 위험을 설명할 때 참조.

### 6. 구조체·열거형·패턴 매칭 (`structs-enums-pattern-matching`)
- **다룰 내용:** 구조체, 데이터를 가진 `enum`(합 타입), `Option`/`Result`, 패턴 매칭의 완전성 검사, niche 최적화.
- **설명 순서:** C의 tagged union·널 포인터·상태 플래그 → enum으로 "불가능한 상태를 표현 불가능하게" 만드는 설계 → 매칭 → 메모리 표현.
- **예제·사례:** C tagged union → Rust enum, `size_of`로 `Option<&T>`가 포인터 크기인 것을 확인. rav1d에서 C 공용체를 태그 enum으로 바꾼 설계 판단 인용 [C10].
- **검증:** `size_of` 단언 테스트.
- **연결:** 시리즈 2 11·33편(관용구 변환·c2rust 정리).

### 7. 트레이트와 제네릭 (`traits-and-generics`)
- **다룰 내용:** 트레이트, 제네릭, 단형화(monomorphization), `dyn Trait`과 vtable, 코히런스(고아 규칙), 정적·동적 디스패치의 비용.
- **설명 순서:** C++ 템플릿·가상 함수 → Rust의 두 가지 다형성 → 크기·성능·컴파일 시간 트레이드오프 → 설계 지침.
- **예제·사례:** C 함수 포인터 테이블/C++ 가상 함수를 trait object로 옮기고, 같은 기능을 제네릭으로도 구현해 바이너리 크기 비교.
- **검증:** 크기·어셈블리를 직접 측정(`size`, `objdump`).
- **연결:** 시리즈 2 11편(상속 → trait/enum).

### 8. 오류 처리 (`error-handling`)
- **다룰 내용:** `Result`와 `?`, 사용자 정의 오류 타입, `thiserror`/`anyhow`의 선택 기준, `panic`과 `abort`, `no_std`에서의 오류, 라이브러리와 애플리케이션의 오류 설계 차이.
- **설명 순서:** C의 `errno`·반환 코드, C++ 예외 → `Result` 모델 → 오류 계층 설계 → panic 정책. 아키텍트 관점 박스(D2): 복구/종료 구분.
- **예제·사례:** C `errno` 코드를 Result로 옮김. fish의 초기 `unwrap`/assert 크래시 [C7], ClickHouse의 Rust 라이브러리 panic이 서버 크래시 위험이 된 사례 [C9].
- **검증:** panic=abort/unwind 동작 테스트.
- **연결:** 44(오류 복구·감독), 시리즈 2 14편(오류 모델 설계).

### 9. 컬렉션·반복자·클로저 (`collections-iterators-closures`)
- **다룰 내용:** `Vec`/`HashMap`/`BTreeMap`, 반복자 어댑터 체인, 클로저의 `Fn`/`FnMut`/`FnOnce`, 제로 비용 추상화가 실제로 제로인지 확인하는 법.
- **설명 순서:** C 루프와 STL 알고리즘 → 반복자의 게으른 평가 → 클로저 캡처 규칙 → 성능 측정 방법.
- **예제·사례:** C `for` 루프와 반복자 체인의 어셈블리 비교.
- **검증:** 로컬 `objdump` 결과를 기록(환경 명시), 동작은 테스트.
- **연결:** 17(async)에서 클로저·상태 기계 이해에 사용.

### 10. 모듈·크레이트·features·워크스페이스 (`modules-crates-features-workspace`)
- **다룰 내용:** 모듈 가시성, 크레이트와 워크스페이스, `Cargo.toml` features, `build.rs`의 역할과 위험(Android가 `build.rs`를 피하는 이유), 의존성 선택의 기본.
- **설명 순서:** C 헤더/링크 모델 → 크레이트 모델 → features로 조건부 컴파일 → 의존성 관리 기본(버전 고정, 수 최소화) → 정책의 필요성.
- **예제·사례:** feature 조합 매트릭스. ClickHouse의 의존성 수(C++ 156 vs Rust 약 672) 인용 [C9], AOSP의 `build.rs` 지양 [A2].
- **검증:** `cargo hack`으로 feature 조합 CI.
- **연결:** 30(AOSP 빌드), 시리즈 2 10편(크레이트 경계·의존성 정책).

### 11. 테스트 기본 (`testing-basics`)
- **다룰 내용:** 단위·통합·문서 테스트, `Result`를 돌려주는 테스트와 `should_panic`, 트레이트로 시간·입출력 의존성을 끊는 법.
- **설명 순서:** C의 `assert`·테스트 프레임워크 → `#[test]`와 모듈 배치 → `tests/` 통합 테스트 → doctest(`compile_fail` 포함) → 시험하기 어려운 구조를 바꾸기.
- **예제·사례:** C 파서 함수와 `assert` 시험을 Rust로 옮기고 경계 입력 표 기반 시험 추가.
- **검증:** `cargo test`를 CI에서 실행.
- **연결:** 48편(서비스 테스트 전략), 52편(Miri·loom·퍼징).

### 12. 파일·소켓·프로세스 (`std-io-process-network`)
- **다룰 내용:** `std::path`·`std::fs`, `Read`/`Write`와 버퍼링, `std::net`·Unix 소켓, `std::process`, `std`만으로 시그널을 다루기 어려운 이유.
- **설명 순서:** C의 파일 디스크립터·`errno` → 소유 타입과 `Drop`으로 닫기 → 오류 전파 → 작은 로컬 소켓 서버 → 자식 프로세스 실행.
- **예제·사례:** C의 파일 처리·소켓 에코 서버를 Rust로 옮기고 부분 읽기·연결 끊김 처리 비교.
- **검증:** 로컬 소켓 통합 시험.
- **연결:** 41편(프로세스·스레드·async), 43편(IPC), 시리즈 2 09편.

### 13. 메모리 레이아웃과 repr (`memory-layout-and-repr`)
- **다룰 내용:** `repr(Rust)`/`repr(C)`/`repr(packed)`/`repr(transparent)`, 정렬·패딩, 엔디안, C ABI와 레이아웃 호환.
- **설명 순서:** C 구조체 레이아웃 → Rust가 필드 순서를 바꿀 수 있다는 점 → `repr(C)` → 빈틈을 `offset_of!`로 검증.
- **예제·사례:** C 구조체의 `offsetof` 값과 Rust `offset_of!` 값을 양쪽 빌드로 비교.
- **검증:** C·Rust 결과 일치 테스트를 CI에서 실행.
- **연결:** 21(FFI·ABI), 시리즈 2 07편(와이어 호환).

### 14. 스마트 포인터와 내부 가변성 (`smart-pointers-and-interior-mutability`)
- **다룰 내용:** `Box`/`Rc`/`Arc`, `Cell`/`RefCell`/`Mutex`, 순환 참조와 `Weak`, 소유권 그래프를 인덱스·아레나로 설계하는 패턴.
- **설명 순서:** C++ `unique_ptr`/`shared_ptr` 대응 → 런타임 빌림 검사 → 그래프 구조 설계 대안.
- **예제·사례:** `shared_ptr` 순환 참조 누수 → `Weak`/아레나. rav1d의 포인터→정수 인덱스 변환 판단 인용 [C10].
- **검증:** 누수·순환 여부 테스트(Drop 카운트).
- **연결:** 시리즈 2 13편.

## Part 2. 동시성·async·unsafe·매크로·FFI

### 15. 스레드와 Send/Sync (`threads-send-sync`)
- **다룰 내용:** 스레드·채널, `Send`/`Sync` 마커 트레이트, 데이터 레이스가 타입 오류가 되는 원리, 스레드 풀 설계.
- **설명 순서:** C pthread의 데이터 레이스 → `Send`/`Sync` 정의 → 공유 상태를 `Arc<Mutex<T>>`·채널·소유권 이전으로 설계 → 데드락은 막지 못한다는 한계.
- **예제·사례:** pthread 레이스 재현(TSan) → Rust 컴파일 거부 + 올바른 구현. fish가 `Send`/`Sync`로 멀티스레딩을 노린 동기 인용 [C7].
- **검증:** TSan으로 C 쪽 재현, Rust 테스트.
- **연결:** 시리즈 2 15편(동시성 모델 설계).
- **추가 소절 "타입으로 강제하는 동시성 규칙"(2026-12-17, 근거 rust-architect-lessons.md §8.5·8.7·8.11):** `Send`/`Sync`가 UI 규칙·락 순서까지 확장되는 사례를 읽는다. GPUI는 `ForegroundExecutor::spawn`이 `future.boxed_local()`을 받아 `!Send` future를 main thread에서만 돌리고(`gpui/src/executor.rs:345-349`) `BackgroundExecutor::spawn`은 `Send + 'static`을 요구한다(`executor.rs:135`). `LocalExecutor`는 `PhantomData<Rc<()>>`로 스스로 `!Send`가 된다(`gpui_scheduler/src/executor.rs`). Redox 커널은 락 레벨 `L1…L5`와 `CleanLockToken`으로 락 순서를 컴파일 시간에 검사한다(`sync/ordered.rs`, `compile_fail` 도크테스트 포함). 예제는 호스트에서 `Rc`를 쥔 future를 `tokio::spawn`에 넣어 컴파일 오류를 확인하는 것과, 레벨 타입 락 모사(작은 크레이트)다. 커널 안에서 실행한 것이 아니다.

### 16. 원자 연산과 메모리 순서 (`atomics-and-memory-ordering`)
- **다룰 내용:** 원자 타입, `Relaxed/Acquire/Release/SeqCst`, C++11 메모리 모델 대응, 락프리 구조의 위험.
- **설명 순서:** 메모리 모델 직관 → 각 순서의 보장 → 흔한 실수 → `loom`으로 검증.
- **예제·사례:** C++ `std::atomic` 예제를 Rust로. 참고: *Rust Atomics and Locks* [L3].
- **검증:** `loom` 모델 검사 CI.
- **연결:** 24(인터럽트), 52(검증 도구).

### 17. async·Future·Pin (`async-future-pin`)
- **다룰 내용:** `Future`와 폴링, `Waker`, `Pin`이 필요한 이유, 취소 안전성, 직접 만든 미니 실행기, tokio `current_thread`와의 관계.
- **설명 순서:** C 콜백 기반 상태 기계 → `async/await`가 상태 기계로 변환되는 구조 → 실행기와 Waker → 실무 함정(블로킹 호출, 취소).
- **예제·사례:** 콜백 상태 기계를 async로 재작성, 단일 스레드 미니 실행기. Android의 `binder_tokio` 사용 시 `block_in_place` 함정 예고 [A1].
- **검증:** 실행기 단위 테스트.
- **연결:** 31(Binder AIDL), 41(async 모델 선택).

### 18. unsafe Rust (`unsafe-rust`)
- **다룰 내용:** `unsafe`가 허용하는 다섯 가지, 불변식 문서화(Safety 주석), 안전 추상화 설계, 흔한 UB, `unsafe` 예산 개념.
- **설명 순서:** 안전 Rust의 경계 → `unsafe` 블록의 의미 → 안전 래퍼 설계 → UB 목록 → 검증 도구(Miri).
- **예제·사례:** C 포인터 산술 → unsafe → 안전 API로 감싸기. pVM 펌웨어의 MMIO·공유 메모리 `unsafe` 필요성 인용 [A5]. 참고: *Learn Rust the Dangerous Way* [L2].
- **추가 절 "`unsafe`가 없는 프로젝트는 있는가, 있다면 어디까지가 0인가"(2026-12-17, 근거 code-verification.md §12–14):**
  - **자체 코드 0:** bat(22,453줄, `#![deny(unsafe_code)]`가 `src/lib.rs:22`·`src/bin/bat/main.rs:1`에 있고 `allow(unsafe_code)`로 푼 곳 없음)과 tokei(5,025줄, 린트 없음). 나머지 소규모 CLI 4개(fd 1블록, just 3, zoxide 2, hyperfine 18)는 시그널·종료 코드·플랫폼 타이머 같은 OS 접점에 `unsafe`가 있다.
  - **의존성까지 포함하면 0이 아니다(`cargo-geiger` 0.14.0 재집계, code-verification.md §15):** Linux x86_64 타깃에서 bat은 의존 208개 중 105개가 `unsafe`를 쓰고(used 합계 45,322, `unsafe-libyaml`·`zlib-rs`·`memchr`·`sysinfo`·`hashbrown` 순), tokei는 86개 중 49개(used 13,760)다. Windows MSVC 타깃에서는 bat이 226개 중 117개·137,208로 늘어난다(생성된 `windows` 바인딩 하나가 81,060). **타깃을 밝혀야 하는 수치다.** geiger가 파싱하지 못한 파일(bat 3, tokei 2)은 빠져 있다. "내 코드가 0"과 "결과물이 0"을 구분하는 것이 이 절의 핵심이다.
  - **강도 비교:** `deny`(bat)는 항목별 `allow`로 풀 수 있고 `forbid`(ntpd-rs `ntp-proto`, kov/curl `curl-core`)는 풀 수 없다. 큰 프로젝트의 크레이트 단위 0(Zed 210/253, Mullvad 37/60)과 프로젝트 전체 0은 다른 주장이다.
  - **쓰지 않을 문장:** "`unsafe` 없이 만들어졌다", "작은 프로젝트는 대개 `unsafe`가 없다"(표본 6개, 필자가 고름).
  - **예제:** 작은 크레이트에 `#![forbid(unsafe_code)]`를 걸고 `unsafe`를 넣어 컴파일 오류를 확인한 뒤 `deny`+`#[allow]`와 비교한다(호스트 `cargo build`, CI). 본문 수치는 `cargo-geiger` 값(타깃 명시)을 쓰고, 정규식 집계는 "근사치"로만 인용하며 두 지표를 한 표에 섞지 않는다.
- **검증:** Miri 실행 CI. 위 사례 수치는 집필 시 최신 커밋에서 다시 센다.
- **연결:** 19(unsafe 정책), 23(MMIO), 27(커널 안전 추상화), 시리즈 2 16편(unsafe 예산), 54편(의존성의 `unsafe`는 공급망 문제).

### 19. unsafe 정책과 안전 추상화 설계 (`unsafe-policy-and-safe-abstraction`) — [신규, 목차 v2 채택 2026-12-19]
- **다룰 내용:** 18편이 "`unsafe`가 무엇을 허용하는가"라면 이 편은 "팀·프로젝트가 `unsafe`를 어떻게 통제하는가"다. 공개 프로젝트에서 읽은 정책을 네 형태로 비교하고, 자기 팀의 정책(허용 위치, `SAFETY` 주석 형식, 리뷰 규칙, 린트, `unsafe` 예산)을 쓰는 법을 다룬다.
- **설명 순서:** 정책이 필요한 이유(18편의 불변식 문서화는 개인 습관이라 팀 규칙이 필요) → 네 형태 → 린트·리뷰로 집행하는 법 → 정책 문서 템플릿 → 한계(정책은 `unsafe`의 정확성을 보장하지 않는다).
- **근거 사례(survey-v2.md §4, §7.7, §9; 수치는 정규식 근사이므로 본문에서는 집필 시 재집계):**
  - **문서로 의무화:** Tock의 Safety 주석 규칙(원래 `CodeReview.md`, 2026-12-09 `UnsafeCode.md`로 분리)은 모든 `unsafe`에 Safety 주석을 요구(MUST)하고 선언·트레이트 구현·블록별 템플릿을 준다. Linux `Documentation/rust/coding-guidelines.rst`는 `// SAFETY:` 주석 의무를 서술하고 `# Safety` 섹션(호출자·구현자 계약)과 구분하며, 최상위 `Makefile:509`가 `-Wclippy::undocumented_unsafe_blocks`를 켠다. `rust/kernel`은 `// SAFETY` 2,309줄 대 `unsafe {` 1,926줄(근사). Chromium HEAD `docs/rust/unsafe.md`는 `allow_unsafe = true` 옵트인과 `SAFETY:` 주석을 요구하고 안전 주석 강제 clippy 린트는 계획 단계로 적는다(별도 승인 그룹은 없음, 확인일 2026-12-19).
  - **구조로 격리:** Tock 캡슐 크레이트(`core`, `extra` 등)는 `#![forbid(unsafe_code)]`이고 `unsafe`는 커널 쪽에 모은다. 민감 연산은 `unsafe trait` 능력 토큰(12종, 2018-06 `unsafe fn`을 대체)을 인자로 받게 해 "권한"을 타입으로 표현한다(survey-v2 §13.1).
  - **전면 배제:** linkerd2-proxy는 93k줄에 `forbid(unsafe_code)` 파일 70개. (18편의 bat·tokei는 "자체 코드 0"의 소규모 사례이며 의존성의 `unsafe`는 별개다.)
  - **경계 문서화와 미완 인정:** wasmtime은 `wasmtime` 크레이트를 "거의 100% 안전한 API"로 설명하면서 내부 크레이트 간 안전/비안전 경계는 "잘 정의되지 않았다"고 문서가 인정한다(`docs/contributing-architecture.md`).
  - **주석 준수의 실제:** keystore2는 `// SAFETY` 19줄 대 `unsafe {` 140줄, AVF는 396 대 394(근사). 정책이 있어도 준수율은 프로젝트마다 다르다는 관찰로만 쓰고 우열 비교는 하지 않는다.
- **예제·사례:** 같은 소형 크레이트에 `forbid`, `deny` + 항목별 `allow`, `clippy::undocumented_unsafe_blocks`를 각각 적용해 `unsafe`를 넣었을 때 어떻게 막히는지 비교한다(호스트 `cargo build`·`cargo clippy`, CI). 18편의 강도 비교(`deny`는 풀 수 있고 `forbid`는 풀 수 없다)와 이어진다.
- **검증:** 예제는 CI에서 실행. 외부 사례 수치는 집필 시 최신 커밋에서 다시 센다. 정책 문서의 문구는 확인일을 적는다(Chromium처럼 시기에 따라 바뀐다).
- **쓰지 않을 문장:** "OO 프로젝트는 `unsafe`를 쓰지 않는다"(의존성 포함 여부를 밝히지 않은 주장), "SAFETY 주석 비율이 높으니 안전하다".
- **연결:** 18(unsafe), 시리즈 2 16편(unsafe 예산), 52편(Miri·loom·퍼징), 54편(공급망).

### 20. 매크로 (`macros`)
- **다룰 내용:** `macro_rules!`, 절차 매크로 개요, `derive`, 코드 생성 도구가 왜 매크로를 쓰는가.
- **설명 순서:** C 전처리기의 한계 → 위생적 매크로 → derive → UniFFI·cxx 같은 도구의 매크로 사용 예고.
- **예제·사례:** C 매크로 → `macro_rules!`. Ferrostar가 UDL 대신 `uniffi::export` 등 매크로를 쓰는 방식 인용 [M3].
- **검증:** `cargo expand` 결과 검증 테스트.
- **연결:** 49(UniFFI).

### 21. FFI와 ABI (`ffi-abi`)
- **다룰 내용:** C ABI·`extern "C"`·`#[no_mangle]`, 소유권 규칙(할당한 쪽이 해제), 패닉이 경계를 넘지 않게, 바인딩 생성 개요.
- **설명 순서:** ABI 기본 → 규칙 → 안전하게 감싸기 → 테스트.
- **예제·사례:** C 라이브러리 양방향 호출 쌍 예제, sanitizer 실행. 참고 [C15][C12][T1].
- **검증:** sanitizer CI.
- **연결:** 13·33편, 시리즈 2 24편.
- **추가(2026-12-17, 근거 code-verification.md §17.3):** UniFFI 경계의 오류 타입 불일치는 오류가 아닌 패닉이 된다는 `bitwarden-uniffi-error` 주석을 소재로 쓴다. 재현은 글에서 호스트 Rust로 `uniffi::custom_type!`을 만들어 확인하거나, 못 하면 "주석 인용"으로 남긴다.

## Part 3. 베어메탈(`no_std`) 입문 — 축소

### 22. no_std·core·alloc (`no-std-core-alloc`)
- **다룰 내용:** `core`/`alloc`/`std` 경계, `#![no_std]`, 전역 할당자, 패닉 핸들러, 의존성이 `std`를 끌어오는지 점검하는 법.
- **설명 순서:** 왜 플랫폼 하부(펌웨어·커널)가 `std` 없이 도는가 → 계층별 사용 가능 기능 → 할당자·패닉 정책.
- **예제·사례:** C 베어메탈 `main` → Rust `no_std`. Google 펌웨어 가이드의 단계(`no_std`, `GlobalAlloc`, panic handler) [C12], pVM 펌웨어 [A5].
- **검증:** `thumbv7m-none-eabi`·aarch64 베어메탈 타깃 빌드를 CI에.
- **연결:** 26(커널 Rust)·34(pVM)·시리즈 2 17·32편.

### 23. 스타트업·MMIO·하드웨어 경계 (`startup-mmio-and-hw-boundary`)
- **다룰 내용:** 리셋부터 `main`까지, `.data/.bss` 초기화, 링커 스크립트와 메모리 맵, MMIO와 `volatile`, 레지스터를 타입으로 모델링(PAC 개념), 하드웨어 경계의 `unsafe`.
- **설명 순서:** 부팅 흐름 → 링커 스크립트 읽기 → 레지스터 접근 안전 모델 → 공유 메모리·페이지 테이블 같은 "안전 래핑이 어려운 부분"(pVM 펌웨어에서 언급된 한계) [A5].
- **예제·사례:** C 스타트업/레지스터 매크로 → Rust 최소 런타임. 참고: Embedonomicon [E2].
- **검증:** QEMU에서 부팅하고 `.data` 초기화 값·레지스터 쓰기 로그 확인.
- **연결:** 27편(커널 드라이버의 MMIO)·34편.

### 24. 인터럽트와 베어메탈 동시성 (`interrupts-and-bare-metal-concurrency`)
- **다룰 내용:** 인터럽트 핸들러, 임계 구역, ISR과 메인 사이 공유 자원의 소유권 모델, `static mut` 위험, 임베디드 프레임워크(Embassy·RTIC·Hubris·Tock) 개관과 선택 기준.
- **설명 순서:** ISR 공유 변수 레이스(C) → 안전 공유 패턴 → 프레임워크별 모델 비교(폴링 vs 우선순위 기반 vs OS) → 선택 기준표.
- **예제·사례:** QEMU 타이머 인터럽트 예제. 크기 비교는 Embassy vs Zephyr 사례 인용(우리 측정 아님) [P12].
- **검증:** QEMU 실행 테스트.
- **연결:** 16편(원자), 41편(async 모델).

### 25. 펌웨어 크기·디버깅·테스트 (`firmware-size-debug-and-test`)
- **다룰 내용:** 코드 크기·스택 사용량 관리, 릴리스 프로파일(`opt-level`, `lto`, `panic=abort`), 디버깅(probe-rs·defmt·QEMU), 타깃 테스트의 한계.
- **설명 순서:** 크기가 왜 문제인가(pVM 펌웨어 약 460kB vs C 약 220kB이지만 비교가 공정하지 않다는 점) [A5] → 프로파일 → 측정 → 테스트 계층.
- **예제·사례:** Google 가이드의 프로파일 [C12], 모뎀 파서 약 371KB [C13]. 직접 크기 측정.
- **검증:** QEMU semihosting 테스트 CI, 프로파일 전후 크기 기록.
- **연결:** 46(자원 예산), 시리즈 2 17·32편.

## Part 4. Linux 커널 Rust

### 26. Rust for Linux 기초 (`rust-for-linux-foundations`)
- **다룰 내용:** 커널 Rust 구조(`kernel` 크레이트, C 헬퍼 바인딩), `std` 없는 환경, 지원 현황, 빌드 활성화.
- **설명 순서:** 왜 커널에 Rust인가 → 구조 → 빌드 설정 → 샘플 모듈 구조.
- **예제·사례:** 커널 Rust 샘플 모듈을 QEMU 부팅 커널에 올림. "실험" 종료 논의 인용 [P5][K6].
- **검증:** CI에서 커널 빌드·QEMU 로드(별도 워크플로).
- **연결:** 22·18편 선행, 27편.

### 27. 커널 드라이버 설계 (`kernel-driver-design`)
- **다룰 내용:** C 서브시스템 API를 Rust 타입으로 감싸는 안전 추상화 원리, 수명·잠금·`unsafe` 경계, 사용자 공간 경계(ioctl).
- **설명 순서:** 드라이버가 하는 일 → 추상화 계층 → 소유권으로 수명 모델링 → 사용자 공간 계약.
- **예제·사례:** 샘플 문자 장치 C 모듈 → Rust 모듈 + 사용자 공간 테스트.
- **검증:** QEMU에서 사용자 공간 테스트 통과.
- **연결:** 28편(Binder), 시리즈 2 30편.

### 28. Binder 사례 (`binder-case-study`)
- **다룰 내용:** Android Binder 드라이버를 C에서 Rust로 재작성한 5년+의 경과와 설계 교훈. 동기(Binder가 취약점 밀도가 높은 구성요소이고 알려진 취약점의 절반 이상이 use-after-free였다는 발표 내용), Rust 설계의 이점(소유권이 타입으로 드러나고 오류 경로 정리가 자동화됨), 결과(성능 C와 동등, 크기 비슷, `unsafe`는 binderfs 연동·workqueue 추상화에 집중이라는 발표 요약 [K8]. 단 2026-12-17 소스 확인에서 binderfs는 C로 남아 있고 `unsafe` 최다 파일은 `page_range.rs`였다. 본문은 발표 요약과 소스 확인을 구분해 쓴다. code-verification.md §7.2). 그리고 실제 전환의 어려움: 처리량보다 꼬리 지연이 문제였고(같은 알고리즘인데 락 처리 차이로 지연 증가 → 스핀락 전환·락 밖으로 작업 이동), tracepoint가 사실상 API가 되어 보존해야 했으며, KASLR·CFI·PGO와의 호환, 일부 벤더 훅 재현 불가로 벤더가 C를 유지하는 문제 [K9].
- **설명 순서:** Binder의 역할과 규모 → 재작성 동기 → 설계(소유권·오류 경로·`unsafe` 위치) → **비 async 동시성 절**(아래) → 성능 이슈(꼬리 지연) → 호환성 문제(tracepoint·벤더 훅) → 배포 정책(신규 기능은 Rust에만, 7.4가 Rust Binder를 요구하는 첫 버전, 오래된 안정 커널은 C 유지) → "논리 오류는 Rust도 막지 못한다"(발표 중 발견된 Rust 버전 버그 사례) [K8][K1][K2].
- **추가 절 "비 async 동시성: 스핀락·침습적 리스트·대기 큐"(2026-12-17 추가, 근거 code-verification.md §7.2):** 커널 드라이버는 async/await가 아니라 락으로 보호한 구조체와 대기 큐로 동시성을 다룬다는 점을 Binder 소스로 설명한다. 읽을 부분: (1) `process.rs:456` `inner: SpinLock<ProcessInner>`와 `ProcessInner`(`process.rs:116`)의 `RBTree`·`List` 필드, 락 안에서만 상태에 접근시키는 구조. (2) `ListArc`(침습적 리스트 + 참조 카운트, `node.rs`·`process.rs`·`thread.rs`에서 사용)가 "한 객체가 동시에 한 리스트에만 속한다"는 불변식을 타입으로 강제하는 방식. (3) `thread.rs`의 `CondVar`로 일을 기다리는 구조. (4) `error.rs`의 `BinderError`가 errno 대신 BR_* 응답 코드를 싣고 `#[track_caller]`로 발생 위치를 담는 설계. 대비로 25–27편의 일반 Rust async 모델(`Future`, 실행기)과 무엇이 다른지(블로킹 허용 여부, 할당 실패 처리, 락 순서)를 표로 정리한다. 이 절은 본문 분량이 늘어 편이 길어지면 28편 안에서 소절로 두고, 독립 편으로는 분리하지 않는다.
- **추가 절 검증:** 소스 인용은 해시 `db76e4b`(2026-12-16) 기준 줄 번호이므로 집필 시 최신 mainline에서 줄 번호를 다시 확인한다. 미니 예제는 호스트에서 `Mutex<Inner>` + 침습적 리스트 모사로 만들고 "커널에서 실행한 것이 아님"을 표기한다. 커널 Binder 자체는 빌드·실행하지 않았다.
- **예제·사례:** 공개 소스의 작은 부분(예: 프로세스별 상태 소유권, 오류 경로 정리)을 읽는 분석과 유사 구조의 미니 예제(C의 `goto` 정리 체인 → Rust의 `Drop`). 코드 전체 재현은 범위 밖.
- **검증:** 인용 수치(천 줄당 약 3.1건 취약점, 7.4 병합 등)는 집필 시 원문(LWN 기사 2건, 병합 보도) 재확인. 미니 예제는 호스트 테스트.
- **연결:** 시리즈 2 22·30편에서 전환·컷오버 관점으로 재해석(특히 "알고리즘이 같아도 락·지연 특성이 달라져 회귀가 난다").
- **추가(2026-12-17, 근거 rust-architect-lessons.md §8.7):** 락 순서 대조: Redox 커널은 락 레벨을 타입으로 검사(`sync/ordered.rs`)하지만 Linux `rust/kernel/sync`에는 파일 목록 기준으로 컴파일 시간 락 레벨 타입이 보이지 않고(`lockdep.rs`·`locked_by.rs`·`LockClassKey`만 확인, 내용은 미확인) Binder는 락 순서를 주석 규약(`page_range.rs:8-12`: mmap 락 → 스핀락 → LRU 스핀락, shrinker는 trylock)으로 두고 런타임 lockdep에 맡긴다. 노드 데이터는 소유 프로세스의 락으로 보호하는 `LockedBy<NodeInner, ProcessInner>`(`node.rs:207`)다. 대조는 "Redox: 타입으로 강제" 대 "Binder: 주석 + 런타임 lockdep"로 쓴다(근거 architecture-matrix.md §3). Redox의 `State::Waiting{canceling}`(`scheme/user.rs:52-62`)처럼 취소를 요청 상태에 넣는 설계도 비교 소재다.

### 29. DRM GPU 드라이버 (`drm-gpu-drivers-tyr-nova`)
- **다룰 내용:** Rust GPU 드라이버 동향: Arm Mali용 Tyr(Collabora 주도, 초기 실험 단계, C Panthor와 같은 GPU 지원 목표) [K4], NVIDIA Nova [K5]. 모바일/TV SoC GPU와의 연결(Mali 계열이라는 사실 관계만).
- **설명 순서:** DRM 서브시스템 개요 → Rust 드라이버가 해결하려는 문제 → 현황 → 한계(실험 단계).
- **예제·사례:** 인용 중심(하드웨어 필요).
- **검증:** 동향 표의 출처를 집필 시 재확인.
- **연결:** 27편.

## Part 5. Android 플랫폼 Rust

### 30. AOSP Rust 빌드와 Soong (`aosp-rust-build-soong`)
- **다룰 내용:** Cargo 대신 Soong이 `rustc`를 직접 호출하는 이유(C 의존성 제어·재현 가능 빌드·증분 빌드), `build.rs` 지양, 생성 소스를 크레이트로 패키징, 기기 빌드 동적 링크 기본, 서드파티 크레이트 반입 정책.
- **설명 순서:** Android 빌드 구조 → Soong 모듈 유형(`rust_binary`, `rust_library`, `rust_ffi` 등) → 의존성 정책 → 테스트·커버리지 지원.
- **예제·사례:** 호스트에서 같은 원리(Cargo 대신 `rustc` 직접 호출·크레이트 고정)를 모사. 실제 AOSP 빌드는 하지 않음을 명시.
- **검증:** 모사 빌드 CI. 출처 [A1][A2][A8].
- **연결:** 10편, 시리즈 2 27·29편.

### 31. Binder AIDL in Rust (`binder-aidl-in-rust`)
- **다룰 내용:** `aidl_interface`의 Rust 백엔드(생성 라이브러리 `-rust` 접미사), `BnXxx` 스텁 구현, 비동기 서버·클라이언트(`binder_tokio`), `block_in_place` 필요성.
- **설명 순서:** AIDL과 Binder 개념 → Rust 백엔드 → 동기/비동기 구현 → 함정.
- **예제·사례:** 호스트에서 트레이트 기반 서비스 스텁과 비동기 호출을 같은 구조로 재현(실제 Binder 아님을 표기) [A1].
- **검증:** 호스트 테스트.
- **연결:** 17·32편.

### 32. Android 시스템 서비스 설계 (`android-system-service-design`)
- **다룰 내용:** 서비스 구조, 로깅(`liblogger`/`android_logger`로 logcat), 오류·panic 정책, 수명 주기.
- **설명 순서:** 서비스 역할과 경계 → 로깅·오류 → 수명 주기 → 아키텍트 관점 박스(D2, D6, D7).
- **예제·사례:** 호스트 로거(`env_logger`)로 같은 구조 재현. 출처 [A1][A2].
- **검증:** 호스트 테스트.
- **연결:** 40~45편.

### 33. Android 네이티브 상호운용 (`android-native-interop`)
- **다룰 내용:** JNI(`jni` 크레이트 + `rust_ffi_shared`), cxx(`cxxbridge` genrule), C 호출자용 `extern` 노출과 `rust_ffi`, bindgen·cbindgen 개요, CrabbyAVIF의 libavif 호환 C API 방식.
- **설명 순서:** 상호운용 경로 4가지 → 각 경로의 빌드 연결 → 소유권·패닉 경계.
- **예제·사례:** 호스트 JVM + JNI 예제, cxx 예제. CrabbyAVIF [A6].
- **검증:** JNI·cxx 직접 실행, NDK 타깃은 빌드 확인까지.
- **연결:** 21편, 시리즈 2 24~27·29편.

### 34. Android 가상화와 펌웨어 (`android-virtualization-and-firmware`)
- **다룰 내용:** Android Virtualization Framework의 pVM 펌웨어 Rust 재작성(Android 14 출하, 기존 U-Boot 기반), Trusty TA의 Rust 지원, 쓰인 크레이트(`virtio-drivers`, `smccc`, `aarch64-paging`), 한계(크기·비주류 아키텍처 지원).
- **설명 순서:** 가상화 구조 개요 → 왜 펌웨어를 Rust로 → 설계 → 한계.
- **예제·사례:** QEMU aarch64 베어메탈 최소 예제. 출처 [A5].
- **검증:** QEMU 실행.
- **연결:** 22~25편.

### 35. Android의 Rust 도입 과정 (`android-rust-adoption-process`)
- **다룰 내용:** 신규 코드 우선 전략, 취약점 비중·롤백률·리뷰 시간 데이터(2025-11 글), 첫 Rust 메모리 안전 CVE 사례(near-miss), 한계와 해석 주의.
- **설명 순서:** 도입 연표 → 데이터와 그 한계(회사 내부 데이터, 인과 해석 주의) → 조직 측면 교훈.
- **예제·사례:** 인용 중심, 수치는 "출처 주장"으로 구분 [P1][P2][A3][A4].
- **검증:** 원문 재확인.
- **연결:** 시리즈 2 01·02편.

---

## 설계 분석 반영 (Part 4~5)

사례별 설계 근거는 [case-design-analysis.md](case-design-analysis.md)를 본다.
- **S1-26~29 (커널 Rust):** Binder의 경계 설계를 예제 골격으로 쓴다. binderfs는 C로 남기고 본체만 Rust, 호출 대상 서브시스템은 추상화(abstractions)+C 헬퍼+bindings 3층, 소유권을 포인터 타입(`Arc`·`Option`)에 담는 방식, 마지막 패치에서 C를 삭제하는 교체 순서(§1).
- **S1-28:** 꼬리 지연·tracepoint 사실상 API·KASLR/CFI/PGO·vendor hook 한계를 "무엇이 어려웠나" 절로(§1). RFC의 벤치(평균 −2~+1.4%, 64 KB에서 3–5% 느림)는 저자 측정이라고 표기.
- **S1-30~33 (Android):** 상호운용은 "FFI 경계에 집중", bindgen·cxx·AIDL 네이티브의 역할 분담, 타입 커버리지 81~90% 분석 방법, 함정(오버로딩·`std::string` 값 전달·HIDL)을 쓴다(§3).
