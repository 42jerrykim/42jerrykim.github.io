# 사례별 설계 분석 (경계·모델·순서·검증·교훈)

작성일 2026-12-17. 표기: ✔ 이번에 직접 읽은 내용, ○ 읽지 못함·미확인. 수치는 출처의 주장이며 우리가 측정한 값이 아니다. 2차 출처(JetBrains, SWAC)는 쓰지 않았고 1차 또는 논문만 근거로 삼았다. 링크의 HTTP 확인은 집필 단계에서 한다.

## 읽는 법

각 사례는 다섯 질문에 답한다. 경계(모듈·프로세스·C/Rust), 모델(오류·메모리·동시성), 순서(전환 순서), 검증, 교훈(어려웠던 것·포기한 것). 출처가 답하지 않는 칸은 "출처에 없음"으로 적었다.

---

## 1. Rust Binder (리눅스 커널)

출처: [RFC 커버레터 v1 (2023-11)](https://lore.kernel.org/lkml/20231101-rust-binder-v1-0-08ba9197f637@google.com/) ✔, [RFC "Setting up Binder for the future"](https://lkml.iu.edu/hypermail/linux/kernel/2311.0/00612.html) ✔, [LPC 2023 슬라이드](https://lpc.events/event/17/contributions/1427/attachments/1177/2423/rust_binder_plumbers2023.pdf) ✔(내용 적음), [LWN 2023](https://lwn.net/Articles/953116/) ✔, [LWN Kangrejos 2026](https://lwn.net/Articles/1102982/) ✔.

- **동기:** C Binder는 약 6 kLOC, 락 13개, 참조 카운트 7개이며 천 줄짜리 함수와 오류 경로 `goto` 정리 체인이 있다. 발전시키기 위험하고 보안상 중요하다.
- **경계:** `binderfs`는 C로 남겼다(다시 쓰는 비용 대비 보안 이득이 작다는 이유). Binder 본체만 Rust로 바꿨다. Binder가 호출하는 서브시스템(condvar, lock, mutex, spinlock, file, task, seq_file, security, page_range)은 Rust 추상화(abstractions)로 새로 만들고 `rust/helpers.c`의 C 헬퍼와 `bindings_helper.h`로 연결했다. 추상화는 여러 드라이버가 재사용한다.
- **소유권 모델:** 포인터 타입에 소유를 담았다. 참조 카운트를 가진 `Arc<Thread>`, 널 가능한 `Option<NodeRef>`, 스택 링크 `Option<Arc<Transaction>>`. `self: &Arc<Self>` 메서드는 호출자가 참조를 쥐고 있지 않으면 컴파일되지 않는다. 오류 정리는 스코프 종료가 대신해 "정리를 잊을 수 없다".
- **동작은 바꾸지 않는 원칙:** 구조·문서·단언만 바꾸고 "어떻게 하는가"는 유지한다고 밝혔다. `unsafe`마다 SAFETY 주석을 붙였고, `unsafe`는 주로 binderfs 접점과 workqueue 추상화에 몰렸다고 발표는 요약했다(발표 요약). **소스 확인(2026-12-17)에서는 binderfs가 C(`rust_binderfs.c` 820줄)로 남아 있고 `unsafe` 최다 파일은 `page_range.rs`(58블록)였다.** 동시성은 `SpinLock<ProcessInner>`와 `ListArc` 침습적 리스트다(code-verification.md §7.2).
- **범위 할당기:** 레드블랙 트리를 유지했다(XArray가 맞지 않음). 키-값 매핑도 공정한 비교를 위해 레드블랙 트리로 두고 XArray 전환은 나중 과제로 남겼다.
- **전환 순서:** 패치 시리즈가 binderfs 연동 → 스레딩 → 작업 목록 → 노드·컨텍스트 매니저 → oneway → epoll → 일반 트랜잭션 → 사망 통지 → 노드 전달 → PTR/FD/FDA → 프리징 → 로그/상태 → VMA shrinker 순이고 **마지막 패치가 C 구현 삭제**다. 중간에 C와 나란히 공존시키는 설계가 아니라 한 번에 교체하는 설계(C 삭제 패치는 깨끗하게 되돌릴 수 있게 분리)다. 합류는 6.18, C 제거는 7.4 창.
- **검증:** AOSP의 Binder 정합 테스트 전부 통과, Cuttlefish 에뮬레이터와 Pixel 6 Pro에서 부팅·앱 실행. 벤치마크는 binderThroughputTest 평균 지연이 C 대비 −2%~+1.4%, binderRpcBenchmark는 약 64 KB 트랜잭션에서 3–5% 느림(마이크로벤치마크라 실제 성능은 미지라고 저자가 밝힘).
- **크기:** Rust 약 5.5 kLOC, C 약 5.8 kLOC(빈 줄·주석·binderfs·미구현 디버그 제외). 오류 처리 코드가 줄어 비슷해졌다.
- **어려웠던 것(2026):** 5년 이상. 처리량이 아니라 **꼬리 지연**이 문제였다(프레임 예산 16 ms를 넘긴 우선순위 역전 사례). 알고리즘이 같았는데 락 처리 차이로 지연이 달라, 락 밖으로 작업을 빼고 스핀락으로 바꿨다(C는 이미 스핀락이어서 Rust가 의도적으로 다르게 가다가 되돌린 셈). 작은 C 함수 호출 경계가 병목이었고 Rust로 옮기면 코드가 중복된다. tracepoint가 사실상 API가 되어 복제해야 했고, 내부 참조 카운트 값이 달라져 그 값을 읽던 클라이언트가 깨졌다. KASLR·CFI·PGO와 함께 동작해야 했고 vendor hook을 Rust에서 재현하지 못해 일부 벤더는 C에 남는다. 추상화 유지보수는 Rust 기술이 부족한 개발자 문제로 남는다. 논리 오류는 여전히 가능(양쪽에 영향을 준 버그가 학회 중 발견됨).
- **포기·유예:** binderfs, 일부 디버그 기능(상류 제출 전 추가 계획), XArray.
- **출처에 없음:** 락 계층의 상세 설계, 범위 할당기 내부, CI 구성. 커널 소스(`drivers/android/binder/`)를 직접 읽어야 하며 이번에는 목록만 확인했다(○).
- **쓰는 편:** S1-31~34(커널 Rust), S1-33, S2-24, S2-31.

## 2. pVM 펌웨어(pvmfw)와 Android의 베어메탈 Rust

출처: [Google Security Blog, Bare-metal Rust in Android (2023-10)](https://security.googleblog.com/2023/10/bare-metal-rust-in-android.html) ✔, [pvmfw README](https://android.googlesource.com/platform/packages/modules/Virtualization/+/HEAD/guest/pvmfw/README.md) ✔.

- **경계:** pKVM이 pvmfw를 보호된 메모리 영역에 올려 VM의 진입점으로 만든다. 로더(ABL)가 기기별 데이터를 바이너리 뒤에 덧붙이는 설정 구조(magic·version·엔트리 목록, 엔트리 0은 DICE 체인 필수)로 펌웨어 자체를 기기 비의존으로 유지했다. 진입은 arm64 리눅스 부트 ABI(x0=장치 트리 주소)를 따른다. VMM이 준 장치 레이아웃을 신뢰하지 않고 검증한다.
- **검증 체인:** Android Verified Boot 도구를 재사용한다. 커널 뒤에 붙은 VBMeta와 initrd 해시 서술자로 확인하고, DICE로 비밀을 파생한 뒤 커널로 점프한다.
- **어려움:** 페이지 테이블 조작은 안전한 인터페이스로 캡슐화하기 어렵다(C도 같음). MMIO·공유 메모리는 Safe Rust의 "내가 메모리를 소유한다" 가정을 깨 `unsafe`와 raw pointer가 많아진다. 인터럽트·예외 핸들러에서 락 없이 공유 가변 상태를 다루어야 하고, 복사-쓰기용 페이지 폴트처럼 끌 수 없는 예외가 있다.
- **생태계:** `virtio-drivers`의 건전성 버그를 고치고 공동 관리, `smccc`와 `aarch64-paging` 크레이트를 공개했다.
- **크기:** Rust 펌웨어 바이너리가 C의 약 두 배(저자는 부트 체인 전체로는 구성요소를 줄여 비슷했다고 설명). 크기가 중요하면 의존성 선택, 문자열 포맷팅 회피, 크기 최적화가 필요.
- **지원 한계:** Arm·RISC-V는 양호, Hexagon DSP 같은 코어는 뒤처진다. Trusty는 Rust TA를 지원하고 KeyMint 참조 TA가 Rust다.
- **출처에 없음:** pvmfw의 `no_std`·할당기 세부, QEMU 테스트 구성. README는 개발 워크플로(pvmfw-tool, run-microdroid --protected)만 설명한다.
- **쓰는 편:** S1-27~30(베어메탈, 축소), S1-39, S2-33.

## 3. Android의 Rust/C++ 상호운용 설계

출처: [Rustc interop in Android Platform (2021-06)](https://security.googleblog.com/2021/06/rustc-interop-in-android-platform.html) ✔, [Android Rust patterns](https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-patterns) ✔.

- **경계 전략:** C++ 관용구를 번역하지 않고 **FFI 경계**에 집중한다. C ABI는 C에는 충분하나 C++의 관용적 사용에는 부족하다. 기본 방향은 기존 C++을 새 Rust에서 부르는 것.
- **도구 분업:** bindgen(기본 타입·포인터, 빌드가 자동 생성), cxx(`std::string`·`std::vector`·메서드, 공유 타입을 개발자가 정의), 네이티브 지원(AIDL·protobuf는 Rust 지원을 직접 추가). AIDL은 cxx·bindgen으로 감싸기보다 네이티브 지원이 "단순하고 인체공학적"이어서 Keystore2가 광범위하게 쓴다.
- **분석 방법:** 상위 라이브러리의 `objdump` 미정의 심볼로 필요한 타입을 조사했다. 상위 10개 라이브러리의 타입 81%가 처음 세 범주, 87%가 네 범주까지 포함(모듈 88%/90%). 헤더 전용 함수는 이 분석에 잡히지 않는다.
- **함정:** `std::string` 값 전달은 cxx 미지원, 메서드 오버로딩은 bindgen·cxx 모두 약해 StatsD는 수작업 인터페이스를 만들었다. mutex·`native_handle`·`std::locale&`는 의도적으로 미지원, HIDL 미지원(AIDL로 이전). 수작업 C 래퍼가 최후 수단(profcollectd).
- **빌드 패턴:** Soong 모듈 유형 `rust_binary`/`rust_library`/`rust_ffi`/`rust_ffi_shared`/`aidl_interface`. 로깅은 `liblogger`+`log` 매크로로 logcat 출력. JNI는 `jni` 크레이트와 `rust_ffi_shared`. cxx는 `cxxbridge`를 `genrule`로 두 번(소스·헤더) 돌려 `cc_library_static`에 묶고 `static_libs`로 연결. AIDL Rust 백엔드는 `backend.rust.enabled: true`이며 기본값이 아니다. 비동기는 tokio 변형이 있고 `join_thread_pool` 주위에 `block_in_place`가 필요하다(중첩 `block_on` 패닉 방지).
- **쓰는 편:** S1-35~38, S1-24, S2-25~30.

## 4. 모바일 SDK: Bitwarden, Fullstory, Mux, matrix-rust-sdk, libsignal

### Bitwarden SDK — [아키텍처](https://contributing.bitwarden.com/architecture/sdk) ✔, [크레이트 구조](https://contributing.bitwarden.com/architecture/sdk/crate-structure) ✔, [uniffi 오류 타입](https://sdk-api-docs.bitwarden.com/src/bitwarden_uniffi/error.rs.html) ✔
- **경계:** 모노레포의 크레이트 4계층(바인딩 → 애플리케이션 인터페이스 → 기능 → 코어·유틸). 상위가 하위만 의존하고 반대는 없어 크레이트를 독립 개발·테스트·컴파일한다. `bitwarden-core`가 클라이언트 초기화·인증 상태·HTTP·공통 오류를 갖고 `bitwarden-crypto`가 암호 원시를 독점한다. 기능 크레이트는 `Client` 구조체에 도메인 메서드를 확장한다.
- **분담:** SDK가 사용자 상태·보관함 데이터·동기화 조정을 소유하고 클라이언트에는 UI·내비게이션·플랫폼 제스처·플랫폼 통합만 둔다. 모바일은 UniFFI(Kotlin·Swift), 웹은 wasm-bindgen(NPM).
- **오류 모델:** 크레이트 전체에 `BitwardenError` 열거형 하나를 UniFFI 오류로 노출한다. 도메인별 변형이 원본 오류를 `#[error(transparent)]`·`#[from]`으로 감싸 `?`가 자동 변환하고, 평탄한 오류 코드가 아니다. 외부 측에서는 `*Exception`이 되므로 이름을 `Error`로 짓지 않았다. 외부 콜백의 예상 밖 오류는 `Callback` 변형으로 매핑한다. WASM과 타입을 공유하는 변형은 손으로 `From`을 쓴다.
- **출처에 없음:** 비동기 모델, 테스트 전략, 버전·파괴적 변경 규칙(하위 페이지 미독).

### matrix-rust-sdk — [FOSDEM 2024 슬라이드](https://archive.fosdem.org/2024/events/attachments/fosdem-2024-3283-the-state-of-the-matrix-rust-sdk-in-2023/slides/22921/FOSDEM_State_of_Rust_SDK_in_2023_eFY77Fu.pdf) ✔
- **동기:** 암호 스택과 수정 지점을 하나로 두어 모든 클라이언트가 공유.
- **계층:** 핵심 SDK 위에 높은 수준의 `matrix-sdk-ui`(Room List·Encryption·Notification·Sync 서비스와 Timeline API), Sliding Sync·OIDC는 실험 기능 플래그 뒤. 저장소는 트레이트 기반(로그인 사용자당 인스턴스), sled를 버리고 SQLite 기본, 메모리·IndexedDB 백엔드. 바인딩은 UniFFI(Swift·Kotlin)이고 **UniFFI 비동기 지원을 팀이 직접 추가**했다.
- **어려움:** iOS 알림이 별도 프로세스에서 상태를 수정해 프로세스 간 가변 상태 문제가 생김. 1.0 이전이라 API 불안정. 비동기 런타임 이름은 슬라이드에 없다.
- **검증:** 높은 테스트 커버리지와 퍼징을 언급(구체 구성은 없음).

### libsignal — [저장소](https://github.com/signalapp/libsignal) ✔(README 수준)
- **경계:** `rust/`에 프로토콜·암호·zk 크레이트, `java/`·`swift/`·`node/`는 얇은 래퍼, 브리지 계층(JNI·C·Node 애드온)은 "외부 사용 비지원, API는 예고 없이 바뀜". 브리지는 코드 생성(`just generate-jni`, `generate-node`)이고, 핀 고정된 툴체인(rust-toolchain, nightly 버전 파일)과 CI 명령(`just check-pre-commit`)이 있다.
- **출처에 없음:** 브리지 매크로의 내부(소스 미독 ○).

### Mux — [Practical client-side Rust for Android, iOS and Web](https://www.mux.com/blog/practical-client-side-rust-for-android-ios-and-web) ✔
- UniFFI를 쓰지 않고 안드로이드는 Rust FFI + C++ JNI + Kotlin(두 겹의 바인딩), iOS는 swift-bridge, 웹은 wasm-bindgen. CPU 집약 루프는 Rust 안에, 경계 횟수는 최소화. 데이터는 공유하지 않고 복사하며 Android는 `free_*` 함수로 해제. 어려움: 문자열·구조체·클로저는 C ABI로 번역해야 하고, 생성된 코드가 관용적이지 않아 래퍼가 필요하며, Android Studio가 Cargo를 C++만큼 통합하지 못한다. 데모 수준 예제로 오류·테스트 설계 정보는 약하다.

### Fullstory — [Rust at Fullstory Part 2](https://www.fullstory.com/blog/rust-at-fullstory-part-2-mobile-sdk/) ✔(이전 라운드)
- `shared-core`/`shared-android`/`shared-ios`/`shared-mock` 분할, tokio 대신 futures ThreadPool.

**모바일 SDK 공통 교훈:** 경계를 얇게(코어 소유·플랫폼 통합은 클라이언트), 오류는 도메인 열거형으로 감싸 경계에서 한 번 변환, 비동기와 콜백은 바인딩 도구의 성숙도에 좌우(matrix가 직접 기여한 이유), 바인딩 코드는 생성하거나 래퍼로 감싼다. 쓰는 편: S1-56~58, S2-32.

## 5. 재작성 사례: rav1d, rust-coreutils(uutils), curl+hyper

### rav1d (dav1d의 Rust 이식) — [Porting C to Rust for AV1](https://memorysafety.org/blog/porting-c-to-rust-for-av1) ✔, [Optimizing rav1d](https://memorysafety.org/blog/rav1d-performance-optimization) ✔
- **순서:** c2rust로 동작 동일한 unsafe Rust를 먼저 얻고(새 논리 버그 없음), 8·16비트 중복 코드를 수작업 통합한 뒤 대부분의 시간을 unsafe를 안전한 관용 Rust로 손수 바꾸는 데 썼다.
- **변환 기법:** 포인터를 정수 인덱스로, 하위 구조체의 컨테이너 역참조를 매개변수 전달로, 태그 없는 union을 태그 열거형 또는 `zerocopy` 재해석으로. 공유 가변 상태는 `Mutex`로 감싼 `Rav1dState`, 분리된 구간 동시 접근용 `DisjointMut`(디버그 빌드에서만 범위 추적), 완화 순서 원자 `RelaxedAtomic`.
- **경계:** C API는 드롭인 호환, 손으로 쓴 어셈블리는 그대로(unsafe)이고 Rust가 검증된 데이터를 넘긴다. 어셈블리는 잔여 위험으로 퍼징 예정.
- **검증:** 기존 dav1d 테스트를 매 커밋 CI로 실행, 디버그 빌드의 대여 추적. 차분 테스트·적합성 결과는 글에 없다.
- **공수:** 추정 약 7인월, 실제 20인월 이상(3명). 성능은 약 6% 느림.
- **성능 원인(상세):** 초기 변환본이 3.8% 느렸다. 경계 검사는 1% 미만, 명령 수는 7% 더 많음. 패닉 경로가 큰 함수의 스택 사용을 키워 스필·분기 예측 실패를 유발(패닉 하나를 없애 `decode_coefs` 스택 296→232 바이트). 해법: 루프 전 사전 슬라이싱, 범위 타입+`assert_unchecked`, 오류 경로를 `#[inline(never)]` 함수로, `MaybeUninit`·`alloc_zeroed`, `try_lock`, 어셈블리 디스패치는 열거형 match보다 함수 포인터가 빨라 유지. 최대 약 11%→6% 미만.
- **쓰는 편:** S2-18(미디어 컴포넌트 재작성), S2-34(c2rust), S2-39.

### rust-coreutils (uutils) — [논문 "Rust Coreutils" (arXiv 2608.07135)](https://arxiv.org/pdf/2608.07135) ✔
- **경계·구조:** 유틸리티당 패키지 102개 + 공용 `uucore`(파일시스템·로케일·프로세스·오류). 정적 링크로 100개 이상 중복을 피하려고 BusyBox식 멀티콜 바이너리가 `argv[0]`으로 분기: 설치 크기 172 MiB→14 MiB(GNU 6.7 MiB).
- **목표·검증 3층:** 성공한 GNU 호출은 같은 종료 코드·stdout·파일시스템 결과(stderr는 달라도 됨). 단위 테스트, 약 4,200개 통합 테스트(40초 이내), 외부 스위트(GNU coreutils 630+ 케이스, Toybox, BusyBox)를 매 CI에서 실행. 조합 폭발은 문법 기반 **차분 퍼징**(LibFuzzer, OSS-Fuzz)으로 GNU와 비교하며, 이 과정이 GNU 자체 테스트의 빈틈(`date` 시간대)도 드러냈다.
- **어려움:** POSIX 일부 외에 GNU 동작의 엄밀한 명세가 없어 차이를 그대로 복제해야 한다. Ubuntu 25.10 배포에서 테스트가 못 잡은 버그(`date` 차이로 `unattended-upgrade` 실패, `dd` 에지 케이스로 `makeself` 실패)와 성능 회귀가 나와 CodSpeed 벤치마크 틀을 도입.
- **공급망:** 런타임 외부 크레이트 110개(개발 포함 213) 대 GNU의 개발 도구 약 15개. 의존성 심사와 방치 크레이트 포크로 대응.
- **동기:** 논문은 GNU coreutils CVE 11건 중 메모리 안전 버그가 2건뿐이라고 밝히며 메모리 안전이 원래 동기가 아니라고 한다. 감사 결과(113건)는 이 논문에 없고 이전 라운드의 2차 출처(SWAC)에서만 나온 숫자이므로 S2에서 "논문이 아닌 2차 출처의 주장"으로 구분해 표기한다. 또 "Ubuntu 감사에서 113건"은 논문에서 확인되지 않았다. (2026-12-21 추가: Ubuntu 원문 [R5]에서 Zellic 감사 2회 113건(73+40), CVE 44개, 26.04의 `cp`·`mv`·`rm` GNU 유지와 그 이유(열린 TOCTOU 8건)를 확인했다.)
- **미대체:** GNU가 기준이며 diffutils·findutils·sed가 다음 대상. Ubuntu는 기기별로 GNU로 되돌리는 스위치를 유지.
- **쓰는 편:** S2-24, S2-39, S2-40.

### curl + hyper — [dropping hyper](https://daniel.haxx.se/blog/2024/12/21/dropping-hyper/) ✔
- **경계:** libcurl(C)과 hyper(Rust) 사이에 C 바인딩 접착 계층, 선택식 HTTP/1 백엔드(libcurl이 네이티브 대신 쓸 수 있음). 테스트 스위트는 백엔드와 무관하게 "거의 전부" 동일하게 돌았다(백엔드 교체 가능성의 증거).
- **실패:** 처음 95%는 쉬웠고 마지막 몇 %의 마찰이 컸다. 사용자 수요 없음, C와 Rust를 모두 아는 개발자 부족, 유지 비용. 2024-12-21 제거, 8.12.0에 없음. 부수 효과로 HTTP 파싱이 더 엄격해졌고 hyper도 피드백을 받았다. rustls(TLS)·quiche(QUIC)는 실험 백엔드로 남았다(내부 API가 더 깔끔하다고 설명).
- **출처에 없음:** 접착 계층·빌드·CI 상세(2020년 글 "rust-in-curl-with-hyper"에 있을 수 있음 ○).
- **교훈:** 점진 전환의 마지막 5%와 인력 시장·수요가 기술보다 먼저 막는다. 쓰는 편: S2-02, S2-05, S2-35.

---

## 6. TV·셋톱박스: 이번 추가 조사 결과

- ✔ [webOS OSE의 Rust GStreamer 플러그인(GStreamer Conference 2023)](https://gstconf.ubicast.tv/videos/gstreamer-plugin-in-rust-on-webos-ose/): 발표자 Seungwook Cha, 약 3.5분. 페이지 내용은 LGE의 webOS를 다른 기기로 넓히려고 SoC 벤더의 디코더·싱크 플러그인을 묶는 GStreamer 플러그인을 webOS OSE에서 Rust로 구현해 webOS의 미래에 맞는지 시험했다는 것까지다. 소속은 LGE 맥락으로 추정(페이지에 명시는 없음). 플러그인 구조·결과는 슬라이드 ZIP·영상에 있어 ○(미독).
- ○ RDK·Amazon Vega OS·삼성/LG 제조사 오픈소스 공개 목록: 추가 검색(확장 모드)에서도 Rust 채택 1차 자료는 나오지 않았다. 검색은 RDK 일반 소개와 스트리밍 플랫폼 비교 글뿐이었다.
- **결론:** TV 제조사의 Rust 출시를 보여 주는 공개 1차 자료는 여전히 없다. TV 편은 계층 대응(커널 Binder·펌웨어·미디어 파이프라인·서비스)으로 쓰되 "우리의 해석"임을 밝힌다. 다음에 시도할 것: GStreamer Conference 슬라이드 ZIP, `gst-plugin-rs` 소스(리디렉션 문제로 못 읽음), 각 제조사의 오픈소스 공개 사이트(접근 가능 여부 미확인).

## 7. 끝내 읽지 못한 것

| 대상 | 이유 | 대체 |
|---|---|---|
| 커널 소스 `drivers/android/binder/` 구조 | 이번에는 검색 결과 목록(git.zx2c4.com 미러)만 확인 | 집필 단계에서 저장소를 직접 읽는다 |
| Rust-for-Linux 문서(RFL) | 미독 | S1-31·32 집필 시 |
| matrix-rust-sdk의 비동기 런타임 | 슬라이드에 이름 없음 | 소스 확인 필요 |
| libsignal 브리지 내부, swift/README | README 수준만 | 소스 확인 필요 |
| Bitwarden 비동기·테스트·버전 규칙 | 하위 페이지 미독 | 해당 하위 페이지 |
| webOS 발표 슬라이드·영상 | 초록만 | 슬라이드 ZIP |
| Pingora, Dropbox Nucleus, Ladybird, fish | 이번 라운드 미재독 (이전 라운드 요약만) | 집필 전 재확인 |

---

## 8. 폭넓게 본 Rust 프로젝트 (3차 조사)

Jerry가 준 예시 [rokartur/rscode](https://github.com/rokartur/rscode)부터 읽고, 같은 성격의 프로젝트(C/C++ 도구 재작성, 편집기·미디어·시스템 소프트웨어, 구조가 공개된 것)를 넓게 찾았다. **이 조사에서 코드를 직접 빌드하거나 실행한 것은 없다.** 모두 문서·README 읽기이며, 수치와 평가는 각 프로젝트의 주장이다.

### 8.1 rscode (VSRustium) — ✔ README·ARCHITECTURE.md
- **무엇:** VS Code 1.148/1.150을 GPUI 기반 네이티브 Rust 앱으로 다시 만든 포트. C/C++가 아니라 TypeScript 코드베이스를 옮긴 것이어서 우리 주제의 직접 사례는 아니고, "원본을 명세로 삼은 1:1 이식" 설계 참고용이다. README는 AI 에이전트가 작성했다고 스스로 밝히고 진행률(557개 작업 중 522개, 93%)과 비용도 자기 보고한다. 우리는 검증하지 않았다.
- **크레이트 분할:** `app`만 GPUI에 의존하고 나머지(`config`, `files`, `search`, `storage`, `exthost` 등)는 순수 데이터·I/O라 창 없이 테스트하며 대부분 `unsafe`를 금지한다.
- **프로세스·스레드:** 한 프로세스가 모든 창을 소유하고 창마다 자식 프로세스(Bun 확장 호스트, pty별 셸, 검색당 ripgrep, 웹뷰). 규칙은 "GPUI 메인 스레드는 다른 프로세스를 기다리지 않는다". 호스트 연결은 전용 `exthost-session` 스레드가 소유하고, 결과는 채널·`cx.spawn`으로 메인에 돌려준다. 락은 짧게, await·호스트 호출 중에는 잡지 않는다.
- **경계(IPC):** 확장 호스트와 Unix 소켓 + 업스트림 프레임·RPC 프로토콜. 호출은 세션 스레드 직접 응답 / 메인으로 전달 / 메인이 문서 상태를 읽을 때까지 차단의 세 경로. 송신은 워크벤치 순서대로 큐잉. 위치는 내부 char, 호스트 경계에서 UTF-16.
- **오류·테스트:** `anyhow::Result` 또는 크레이트별 오류, 있을 수 없는 값은 기본값으로 숨기지 않고 바로 써서 테스트가 실패하게 한다. 이식된 모듈은 업스트림 테스트 이름을 유지, 버그 수정에는 실패하는 테스트를 요구, `ledger`로 진행 상태를 검사하는 CI(`cargo test --workspace`를 macOS arm64·Linux x64/arm64에서).
- **쓰는 편:** S2-10(경계·모듈 설계), S2-18, S2-21(원본을 오라클로 삼는 검증), S1-46~51·54·55(프로세스 모델).

### 8.2 편집기: Helix, Zed, Xi, fresh
- **Helix** ✔([architecture.md](https://git.bendn.org/helix/plain/docs/architecture.md?h=v0.0.5), 구버전 v0.0.5 문서): 6개 크레이트(core·syntax·lsp·view·term·tui). core는 CodeMirror 6 기반의 함수형 편집 원시, 대부분의 연산이 새 복사본을 반환. 버퍼는 ropey `Rope`(복제가 싸서 스냅샷이 쉬움), 편집은 OT식 `Transaction`(역변환으로 undo, 선택·마크 위치 보정). 비동기 모델은 이 문서에 없음.
- **Zed** ✔([rope/SumTree](https://zed.dev/blog/zed-decoded-rope-sumtree)): 버퍼는 B+ 트리 SumTree 위의 Rope. 요약값이 합산되어 오프셋·행·UTF-16을 O(log n)에 탐색. 동시 접근이 필수 요건이라 영속·copy-on-write 트리와 `Arc` 참조 카운트로 스냅샷이 참조 카운트 증가일 뿐이며, 편집마다 스냅샷을 백그라운드 스레드의 Tree-sitter 재파싱에 넘긴다.
- **Xi 회고** ✔([Raph Levien, 2020](https://raphlinus.github.io/xi/2020/06/27/xi-retrospective.html)): **프론트엔드·코어 프로세스 분리는 실패**(비동기 IPC 때문에 줄바꿈·스크롤·갱신 경쟁이 어려웠고 스크롤에만 수개월), 비동기는 "복잡도 승수". 구문 강조용 플러그인 프로세스는 성공. JSON-RPC는 마찰(serde가 바이너리를 키움). 모놀리식이 커뮤니티 기여에 유리할 수 있다는 교훈. 이 글은 **프로세스 경계를 긋는 설계의 실패 사례**로 S1-46, S2-15에 쓴다.
- **fresh** ✔([ARCHITECTURE.md 0.1.56](https://docs.rs/crate/fresh-editor/0.1.56/source/docs/ARCHITECTURE.md)): 메인 스레드가 입력·프레임·상태·렌더링을 맡고 Tokio가 LSP·파일·PTY I/O를 맡아 매 루프마다 `process_async_messages`로 결과를 회수. TypeScript 플러그인은 별도 스레드에서 훅을 큐로 받고 `PluginCommand`로 되돌려 효과가 한 프레임 늦을 수 있음. 오류·테스트는 문서에 없음.
- 공통 교훈: **UI 스레드는 기다리지 않고 결과는 메시지로 회수**(rscode·fresh), **스냅샷이 싼 불변 자료구조**(Helix·Zed), **프로세스 분리는 비용이 크다**(Xi). TV·모바일 UI 서비스 설계(S1-46~48)에 대응.

### 8.3 C/C++ 시스템 도구를 Rust로 다시 쓴 것
- **sudo-rs** ✔([Three years of Rusty sudo](https://trifectatech.org/blog/three-years-of-rusty-sudo/)): 기능을 의도적으로 줄여(LDAP·원격 로그·메일·세션 재생 제외) 공격면을 줄였고 포함 기준을 CONTRIBUTING에 문서화. 권한 전환은 클로저 기반 헬퍼로 오류 검사를 일관되게. 요청한 감사에서 상대 경로 순회가 나와 원본과 함께 타임스탬프 파일을 재설계(sudo 1.9.15·sudo-rs 0.2.1). 다른 권고 4건 중 CVE-2025-64517(부분 인증 우회)을 저자들이 "Rust는 만능이 아니다"의 예로 든다. 교훈: **재작성은 기능 범위를 다시 정하는 기회**이고 메모리 안전 말고도 로직 버그가 있다. 배포판 교체(Debian·Fedora·Arch)는 여전히 어렵다. 쓰는 편: S2-05·06(범위), S2-24.
- **ntpd-rs** ✔([Prossimo 글](https://www.memorysafety.org/blog/memory-safe-ntp/), [감사 보고](https://tweedegolf.nl/en/blog/94/report-ntp-security-audit/)): 프로토콜 로직을 `ntp-proto`에 **순수 함수**로 분리(네트워크·시계 변경 없음 → 테스트 용이), `unsafe`는 OS와 닿는 곳(UDP 소켓 설정·시계 조정)에만 두고 안전 인터페이스로 감쌌다. 시스템 계층은 tokio·clap. 원본(ntpd·chrony)을 포팅하지 않고 **명세만으로** 구현했고 명세를 코드로 옮기는 일이 예상보다 어려웠다. 2023년 감사(Radically Open Security, NLnet 지원): 심각한 문제 없음, 대부분 DoS(`unwrap`, 도달 불가로 여긴 설정 조합), IPv6 속도 제한이 약함. **잘못된 상태에서는 시계를 잘못 돌리기보다 패닉(중단)하는 쪽을 의도적으로 선택**. 키 자료는 `zeroize`로 지우되 Rust의 move가 사본을 남길 수 있음. 감사 후 첫 CVE는 NTS 경로의 범위 밖 읽기였고 패닉으로 이어짐. 이것은 **상주 프로세스(daemon) 설계의 가장 좋은 공개 근거**여서 D2(오류·복구)·D6(수명주기)에 쓴다. 쓰는 편: S1-46~51·54·55, S2-09.
- **zlib-rs** ✔([zlib-rs is faster than C](https://trifectatech.org/blog/zlib-rs-is-faster-than-c/)): zlib 호환 C API(`libz-rs-sys`, cdylib)로 드롭인, Rust 사용자는 `flate2`의 `zlib-rs` 기능. Rust에 다중 버전 디스패치가 없어 기본 구현 + SIMD 변형을 직접 구현(수동 `unsafe`), 런타임 검사는 최대한 드물게. C `switch` fallthrough가 없어 작은 청크 성능이 떨어졌고 LLVM 플래그(`-enable-dfa-jump-thread`)로 대부분 회복. 벤치(저자 측정): 압축 해제는 zlib-ng보다 대부분 빠르고(1 KB 청크 약 13%), 압축은 레벨별로 −3~6%에서 +14%까지 혼재. 일부 gzip API 미구현. 교훈: **API 호환 계층 + 내부 재작성**, 벤치마크 대시보드로 회귀 추적. 쓰는 편: S2-28·29(C ABI 노출), S1-26(성능). 테스트·퍼징 설계는 이 글에 없음(○).
- **uutils/rust-coreutils**: 섹션 5.

### 8.4 미디어·시스템 영역
- **gst-plugin-rs** ✔([GitHub 미러](https://github.com/sdroege/gst-plugin-rs), 프로젝트는 GitLab으로 이전): 범주별 디렉터리(analytics·audio·generic·mux·net·text·utils·video) 아래 플러그인마다 독립 크레이트(Rust 프로젝트가 직접 의존·정적 링크 가능). 빌드는 `cargo-c`(`cargo cbuild`/`cinstall`로 C 라이브러리·pkg-config 생성)와 meson, `GST_PLUGIN_PATH`+`gst-inspect-1.0`으로 확인. `gstreamer-rs`와 별도 저장소·릴리스 주기로 gtk-rs·GNOME 주기에 맞춘다. 플러그인에는 RTP·RTSP·WebRTC·HLS/DASH·QUIC·FLV/MP4 먹서와 dav1d·rav1e 등이 있다. webOS Rust 플러그인 발표(G4)가 기댄 생태계의 실체다. 쓰는 편: S1-43, S2-18, S1-24. CI 구성은 문서에 없음(○, `.gitlab-ci.yml` 존재만 확인).
- ○ 검색 결과만 확인: RidgeRun GstD Rust API, glide(GStreamer 미디어 플레이어), ripgrep·fd·bat 등 CLI 목록([awesome-alternatives-in-rust](https://github.com/1History/awesome-alternatives-in-rust) 등), [JetBrains 2026-08 Ubuntu Rust 글](https://blog.jetbrains.com/rust/2026/08/26/ubuntu-rust/), Firefox의 zlib-rs 사용([Phoronix](https://phoronix.com/news/mozilla-firefox-zlib-rs-usage)).

### 8.5 읽지 못한 것 / 한계
- 어느 프로젝트도 직접 빌드·실행하지 않았다. 재현(A–D 등급)은 집필 단계에서 정한다.
- rscode의 진행률·비용 수치는 README의 자기 보고이고 AI 작성이라는 점을 포함해 검증하지 못했다.
- Helix 문서는 v0.0.5 시점이라 현재 구조와 다를 수 있다.
- ntpd-rs의 권한 분리·테스트·상호운용 시험, zlib-rs의 퍼징, sudo-rs의 테스트 프레임워크 설계는 읽은 글에 없다(소스 확인 필요).

---

## 9. GeekNews 조사 (2026-12-17, Jerry가 지정한 4개 + 연관 글)

GeekNews(news.hada.io)는 요약·댓글 모음이라 **GeekNews 글은 발견 경로로만 쓰고, 사실은 원문을 읽은 것만 ✔로 적는다.** 댓글은 독자 의견이며 검증되지 않았다. 이 4개는 이전 조사에서 **살펴보지 않았다.** 다만 두 개(#37377의 원문 curl, #19346은 별개)는 일부 겹치는 주제를 이미 다뤘다.

### 9.1 지정 4개

| GeekNews | 내용 | 원문 | 우리 쓰임 |
|---|---|---|---|
| [#4080](https://news.hada.io/topic?id=4080) 리눅스 커널 Rust 지원 RFC (2021) | 커널 핵심을 다시 쓰지 않고 드라이버 같은 **잎(leaf) 모듈**부터 Rust로. 단점으로 C 도구 투자, LLVM 단일 구현, 비표준화, 컴파일 속도, nightly 의존, `core`/`alloc` 과다 포함을 든다 | [lkml 원문](https://lkml.org/lkml/2021/4/14/1023) ○ (접근 차단: Anubis 페이지, 요약만 ✔) | S1-31, S2-02 "잎부터" 근거 |
| [#19346](https://news.hada.io/topic?id=19346) Greg K-H "새 코드를 Rust로" (2025-02) | 버그 대부분이 단순 실수(오류 경로 정리·use-after-free)라는 15년 경험, 3천만 줄 C는 못 바꾸니 **새 코드(드라이버)부터**, Rust로 내부 API를 명확히 정의하면 C 사용자에게도 이득. 댓글 쟁점: 내부 ABI 진화 제약, 포크 논쟁, 커뮤니티 합의가 핵심 변수 | [lore 원문](https://lore.kernel.org/rust-for-linux/2025021954-flaccid-pucker-f7d9@gregkh/) ○ (robots로 읽지 못함, GeekNews 요약만) | S1-31, S2-03(조직·합의) |
| [#8192](https://news.hada.io/topic?id=8192) Rust for Professionals (2023) | 다른 언어 경험자를 위한 Rust 입문 비교 가이드. 재작성 사례 없음 | [overexact.com](https://overexact.com/rust-for-professionals/) ○ | S1-01~10·15·16 학습 자료 후보 |
| [#37377](https://news.hada.io/topic?id=37377) 실제로 등장한 curl의 Rust 재작성들 (2026-11) | AI 에이전트가 curl을 Rust로 재작성한 두 프로젝트(urlx, kov/curl). 3주 남짓 사이 원본에 300+ 커밋, 200+ 버그 수정이 들어가 재작성본이 못 따라감. 올해 curl 취약점 81건 중 14건(17.3%)이 메모리 안전 언어로 피할 수 있었을 것, 나머지 67건은 Rust에도 남음 | [Stenberg 원문](https://daniel.haxx.se/blog/2026/11/17/actual-curl-rewrites-in-rust/) ✔ | S2-02, S2-05, S2-24, S2-40 |

**#37377 원문에서 읽은 것(✔):** kov/curl은 C 약 185,000줄을 Rust 약 340,000줄로 에이전트가 옮겼다(Stenberg가 직접 센 값). 비용 $8,600은 "API였다면 들었을 비용"이며 구독으로 돌렸다는 댓글이 있다. Stenberg의 결론은 "코드를 한 번 쓰는 것은 어려운 부분이 아니었다, 유지보수·커뮤니티·수십 년의 ABI/API 안정성이 경쟁력"이며 어떤 언어로든 재작성을 믿지 않고 지속적 개선을 선호한다.

**kov/curl 저장소 README ✔(자기 보고, 미검증):** 설계가 공개돼 있다. `inventory/`를 C 트리에서 생성해 모든 옵션·상수·구조체 레이아웃·테스트·기능을 목록화하고 재작성이 맞춰야 할 대상으로 삼는다. 산출물은 `libcurl.so.4`(드롭인), `curl` CLI, 그리고 **Rust API `curl-core`가 제품이고 C ABI는 그 위의 번역 계층**이다. `unsafe`는 나열된 모듈(C 라이브러리 바인딩, OS 인터페이스, C ABI shim)에만 둔다. C가 섞어 쓰는 정수는 별도 타입으로, 전송·연결 상태는 타입 상태(typestate)로 나눈다. C와의 의도적 차이는 `DIVERGENCE.md`. **검증은 "C 빌드와 Rust 빌드 양쪽에서 통과한 테스트만 인정"**: Linux 기준 runtests 1992/1996, pytest 949/949, 성능은 C 대비 전송률 0.81–1.11. 읽는 쪽이 지켜야 할 한계: 모든 수치는 README 자기 보고이고 우리가 돌려 보지 않았다. 이 설계(인벤토리 + 동작 오라클 + `DIVERGENCE.md` + 교차 테스트 조건)는 "전부 다시 쓰기 설계" 시리즈의 핵심 재료다. urlx 저장소는 읽지 못했다(○).

### 9.2 GeekNews에서 찾은 새 사례·관점

| GeekNews | 원문 | 핵심 | 확인 | 쓰는 편 |
|---|---|---|---|---|
| [#17572](https://news.hada.io/topic?id=17572) | [gaultier, 성공적인 Rust 재작성에서 배운 것](https://gaultier.github.io/blog/lessons_learned_from_a_successful_rust_rewrite.html) | C++ 라이브러리를 **공개 C API를 고정한 채 함수 단위로** 100% Rust로. 진행 중에도 기능 추가 가능(병행 코드베이스보다 매끄러움). `Option` 등을 `repr(C)`로 복제해야 하고 cbindgen이 불안정. `unsafe`는 진입점에 가둠. Miri는 C/어셈블리 호출 코드를 못 돌려 feature flag로 분리, Valgrind는 별칭 문제를 못 잡는다. `Drop` RAII를 못 써 `scopeguard`, 할당자는 컴파일 타임 고정이라 아레나가 아쉬움. 죽은 코드 1/3~1/2 삭제, 테스트 프레임워크 호평. "FFI가 많으면 순수 Rust와 다른 언어", 비슷한 작업이면 Zig 고려, 입문자는 FFI 없는 프로젝트부터 | ✔ | S2-25~29, S1-24, S2-02 |
| [#21807](https://news.hada.io/topic?id=21807) | [tmux-rs](https://richardscollin.github.io/tmux-rs/) | tmux 약 67,000줄 C를 약 81,000줄 Rust로 6개월 취미 포팅. c2rust 결과는 3배 크고 상수 이름이 사라져 **버리고 손으로** 번역(c2rust는 빌드·실행 타당성 확인에만 유용). **함수 단위**로 C 본문을 주석 처리하고 `extern "C"` Rust로 대체해 링크. 빌드는 autotools+정적 라이브러리에서 Rust 바이너리+`cc` 크레이트로 방향 반전. 버그: 헤더 선언 누락으로 포인터 절단, 구조체 필드 `*` 하나 누락으로 오프셋 전체 어긋남(컴파일러가 못 잡음). `goto`→라벨 블록/루프, 침입형 리스트·RB 트리 매크로→제네릭 트레이트+이터레이터, yacc→lalrpop. 지금은 100% `unsafe` raw pointer이고 safe 전환이 다음 목표. 검증 테스트 스위트는 글에 없음 | ✔ | S2-34, S2-25, S1-24 |
| [#8195](https://news.hada.io/topic?id=8195) | [quick-lint-js, C++ vs Rust 빌드 시간](https://quick-lint-js.com/blog/cpp-vs-rust-build-times/) | 일부를 Rust로 다시 써 비교했고 Rust가 비슷하거나 더 느리고 코드가 더 길어 **나머지는 포팅하지 않기로** 함 | ○ (GeekNews 요약만) | S2-02(포기 사례), S2-22 |
| [#15493](https://news.hada.io/topic?id=15493) | [Zig vs Rust at work](https://ludwigabap.bearblog.dev/zig-vs-rust-at-work-the-choice-we-made/) | 수억 명 서비스의 C/C++ 코드베이스 회사가 C 상호운용·**엔지니어 확장성(채용·유지)**을 이유로 Zig 선택 | ○ | S2-02(대안 비교), S2-38 |
| [#26941](https://news.hada.io/topic?id=26941) | [Ladybird Adopting Rust](https://ladybird.org/posts/adopting-rust/) | **C11과 중복.** 이번에 원문을 읽어 보강: Swift는 C++ 상호운용이 부족해 탈락. 바이트 동일 출력이 요건(AST·바이트코드 일치, test262 52,898건과 회귀 12,461건 무회귀), **순수 포팅 먼저·단순화는 C++ 파이프라인 폐기 후**, 코드는 일부러 C++ 패턴(레지스터 할당)을 따라 관용적 Rust가 아님, 사람이 주도하는 수백 프롬프트 + 적대적 리뷰 여러 라운드, C++이 주 언어이고 이식은 장기 부업 | ✔ | S2-18·21 |
| [#18029](https://news.hada.io/topic?id=18029) | [Goodbye Rust (r/rust)](https://old.reddit.com/r/rust/comments/1h15md8/goodbye_rust_i_wish_you_success_but_im_back_to_c/) | 코드 전환이 아니라 개인의 커리어 이동. 채용 시장에서 Rust는 도메인 지식 우선의 부가 기술이라는 주장 | ○ | S2-37(채용·교육) 인용 주의 |
| [#22613](https://news.hada.io/topic?id=22613) | [Niko, Rust 2025: 기초 소프트웨어](https://smallcultfollowing.com/babysteps/blog/2025/03/10/rust-2025-intro/) | 목표를 "기초 소프트웨어"로. 댓글: 사실상 `extern "C"`뿐인 ABI가 동적 라이브러리·점진 전환의 제약(crABI·WASM Components 거론), 자기 참조·orphan rule·부분 빌림 | ○ | S2-25·26, S1-24 |
| [#22668](https://news.hada.io/topic?id=22668) | jyn.dev "The core of Rust" | 개념이 맞물린 언어 설계 → 학습 장벽 | ○ | S1 Part 1 도입 |
| [#20903](https://news.hada.io/topic?id=20903) | corrode "학습 곡선 평탄화" | 첫 주 async 회피, 작게 시작해 `clone` 허용, 타입으로 불변식 표현 | ○ | S1-01 학습 전략, S2-37 |
| [#18648](https://news.hada.io/topic?id=18648) | Rust 게임 개발 1년 후 | Rust 게임 프로젝트 여럿 중단, 엔진·코어에는 적합하나 애플리케이션 레이어는 비추천이라는 댓글 | ○ | S2-02(적합 영역) |
| [#21401](https://news.hada.io/topic?id=21401) | Rust에 베팅한 지 10년 | async 복잡도(`'static`, 취소 안전성), Embassy 대안 | ○ | S1-19(async) |
| [#20760](https://news.hada.io/topic?id=20760) | [Collabora, Godbolt가 C++로 Rust를 설득](https://www.collabora.com/news-and-blog/blog/2025/05/06/matt-godbolt-sold-me-on-rust-by-showing-me-c-plus-plus/) | newtype·`Result`로 "구성상 올바름" | ○ | S1 타입 설계 |
| [#24366](https://news.hada.io/topic?id=24366) | [Google, move fast and fix things](https://security.googleblog.com/2025/11/rust-in-android-move-fast-fix-things.html) | **P1과 중복.** 이번에 원문(blog.google 판)을 읽어 보강: 메모리 안전 취약점이 전체의 20% 미만, C/C++ 약 1,000건/MLOC 대비 Rust 추정 0.2건/MLOC(약 500만 줄에 1건, 근접 사고 CrabbyAVIF CVE-2025-48530이 Scudo 가드 페이지로 악용 불가). 롤백률 약 4배 낮음, 수정 약 20% 적음, 리뷰 시간 약 25% 짧음, Rust 코드의 약 4%가 `unsafe`, Android 6.12 커널이 첫 Rust 활성화. **신규·활발한 코드에 집중하고 기존 재작성은 안 한다**. 댓글 비판: 신규 vs 노후 코드 비교는 공정하지 않다 | ✔ | S2-01, S2-40 |
| [#25381](https://news.hada.io/topic?id=25381), [#18617](https://news.hada.io/topic?id=18617), [#1004](https://news.hada.io/topic/1004.md) | AWS SES 서버(Axum), 한국 Rust 커뮤니티(Django), RiiR 방법(2019) | 새 프로젝트·도구 소개. 재작성 설계 정보 없음 | ○ | 사용 안 함(참고) |

### 9.3 기존 sources와의 대조

- **겹침:** Ladybird(C11), Google move-fast(P1), JetBrains(C15, R2), curl hyper(R1). 중복은 새 ID를 만들지 않고 기존 행에 "원문 직접 읽음"을 반영했다.
- **새로 들어온 것:** kov/curl·urlx(N14), gaultier(N15), tmux-rs(N16), quick-lint-js·Zig 비교(N17), GeekNews 학습·언어 글(N18).
- **관점으로 새로 얻은 것:** ①재작성본은 원본의 속도를 못 따라가며(원본이 하루 약 11커밋) 원본이 움직이는 동안의 "동결 시점 정책"이 필요하다, ②C ABI가 제품이 아니라 Rust API의 번역 계층이라는 역전(kov/curl), ③함수 단위 `extern "C"` 대체 + 방향 반전 빌드(tmux-rs), ④재작성을 중단·부분 채택한 사례(quick-lint-js, curl/hyper), ⑤Rust 대신 Zig를 고른 이유(채용·C 상호운용), ⑥"신규 코드에 집중하고 기존 재작성은 안 한다"는 Google의 전략은 우리 시리즈 2의 "전부 다시 쓰기" 방향과 긴장 관계라 판단 근거로 정면으로 다룬다.
