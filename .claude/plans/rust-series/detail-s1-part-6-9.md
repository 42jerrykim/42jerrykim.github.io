# 시리즈 1 상세 목차 ② — Part 6–9 (33–54편)

표기와 공통 구조는 [detail-s1-part-0-5.md](detail-s1-part-0-5.md)와 같다. 52편(공급망)·54편(캡스톤)은 **유지로 확정**되었다(Jerry 결정).

## Part 6. TV·임베디드 Linux 플랫폼과 미디어

### 33. TV 플랫폼 지형 (`tv-platform-landscape`)
- **다룰 내용:** TV 플랫폼의 계층(커널·HAL·미디어 프레임워크·서비스·앱 런타임)과 Android TV/Google TV·Tizen·webOS의 위치. 각 계층에 대응하는 Rust 공개 사례를 매핑한다. **TV 제품의 Rust 채택을 직접 다룬 공개 자료는 찾지 못했다는 점을 첫머리에 밝힌다.**
- **설명 순서:** 계층 모델 → 플랫폼별 기반(Android TV/Google TV는 AOSP 기반, Tizen·webOS는 리눅스 기반이라는 배경) [V1][V2] → 계층별 매핑 표(커널=Binder·DRM, 서비스=AIDL Rust, 미디어=GStreamer·코덱 사례) → 공백과 추가 조사 방향.
- **예제·사례:** 매핑 표(계층 × 사례 × 근거 수준). 매핑은 우리의 해석임을 표기. TV 직접 사례로는 (1) GStreamer Conference 2023의 "webOS OSE에서 Rust GStreamer 플러그인" 발표(SoC 벤더별 디코더·싱크 요소를 묶는 플러그인, webOS의 미래에 Rust가 맞는지 시험; **초록만 확인**했고 발표자 소속·결과는 확인 못 함) [G4], (2) Tizen TV의 공식 Wasm 플레이어 경로(C++/Emscripten 안내, Rust 언급 없음 → Rust는 Wasm 컴파일이라는 비공식 경로) [V4], (3) 개인·커뮤니티의 webOS/Tizen용 Rust 프로젝트(Slint 백엔드, 클라이언트 크레이트 등; 비공식, 미확인) [V5]를 쓴다. Samsung의 `isrepr` 크레이트는 내부 Rust OS 프로젝트에서 나왔다고만 밝혀져 제품과의 관계는 단정하지 않는다 [V3]. 셋톱박스(RDK)·Fire TV Vega OS는 Rust 자료를 찾지 못했다고 명시한다 [V6][V7].
- **검증:** 모든 링크 재확인, 근거 수준 표기.
- **연결:** 25·27·35·36편으로 이어짐.

### 34. 임베디드 Linux 빌드와 부팅 (`embedded-linux-build-and-boot`)
- **다룰 내용:** 크로스 컴파일(aarch64/armv7, musl/glibc), Yocto에서 Rust 레시피 통합, 정적 링크와 바이너리 크기, 이미지 크기·부팅 시간 관점, 저사양 단말에서의 영향.
- **설명 순서:** 타깃·툴체인 선택 → 빌드 시스템 통합(Yocto) [T8] → 크기 최적화 → 부팅 시간에 미치는 요소.
- **예제·사례:** 샘플 서비스를 두 타깃으로 빌드해 QEMU(arm64) rootfs에서 실행하고 크기 기록.
- **검증:** CI에서 빌드·QEMU 실행, 크기는 우리가 잰 값으로 기록.
- **연결:** 22편(크기), 시리즈 2 27편.

### 35. 미디어 파이프라인과 GStreamer (`media-pipeline-gstreamer`)
- **다룰 내용:** GStreamer의 Rust 바인딩과 `gst-plugin-rs`로 요소(element) 작성, 파이프라인 구조, 버퍼 소유권, 스레딩 모델.
- **설명 순서:** 파이프라인 개념 → Rust 바인딩 사용 → 요소 구현 → 버퍼·스레드 경계의 `unsafe`·소유권.
- **예제·사례:** 호스트에서 최소 Rust 요소(예: 패스스루 필터)를 빌드해 파이프라인에서 실행. 사례로 webOS OSE에서 Rust GStreamer 플러그인으로 SoC 벤더 요소를 묶으려 한 발표 [G4]를 소개하되 결과는 알 수 없다고 밝힌다. 출처 [G1](집필 전 직접 열람 필요).
- **검증:** GStreamer 개발 패키지를 설치한 CI에서 파이프라인 실행.
- **연결:** 13편, 36편, 시리즈 2 18편.
- **추가 소절 "요소당 스레드 대신 공유 실행기"(2026-12-17, 근거 code-verification.md §17.4):** `gst-plugins-rs/generic/threadshare`는 이름 붙은 `Context`마다 전용 스레드에서 루프를 돌리고 `Future`를 올린다(`runtime/executor/mod.rs:10-25`). reactor·scheduler·timer를 자체 구현하며 `async-task`·`polling`·`flume`·`slab`을 쓴다. 이 크레이트의 `unsafe`는 42블록이다. 같은 저장소 `net/rtp`는 86,631줄에 61블록, `net/ndi`는 63블록(+fn 26)이다. 예제는 호스트에서 소수 스레드로 다수 소켓 요소를 돌리는 모사이며 TV 단말 성능이나 스레드 절감 효과는 측정하지 않았다고 쓴다.

### 36. 코덱·파서 설계 (`codec-and-parser-design`)
- **다룰 내용:** 코덱·파서에서 Rust: 입력 검증, 경계 검사 비용, 어셈블리 유지 vs 재작성, rav1d·CrabbyAVIF 사례, Chrome의 폰트 파서 교체(Skrifa) 사례 인용.
- **설명 순서:** 파서가 취약점의 주요 원천이라는 일반론(출처 확인 후) → 안전한 파서 설계 → 성능 대응 → 사례.
- **예제·사례:** 작은 파서(예: 간단한 컨테이너 포맷)를 C와 Rust로 작성해 경계 검사 비용을 직접 측정, 퍼징. rav1d는 c2rust 변환 후 약 6% 느림·예상 7인월이 20인월 이상 [C10], CrabbyAVIF는 libavif 호환 C API 제공 [A6].
- **검증:** 퍼징·벤치(환경 명시).
- **연결:** 시리즈 2 18편.
- **추가 소절 "재작성 후에도 남는 어셈블리"(2026-12-17, 근거 code-verification.md §17.4):** rav1d는 `src/`에 `.S`·`.asm` 91개를 두고 `asm` 기능을 기본으로 켠다(`Cargo.toml:41-48`). README는 x86에 `nasm`, arm·riscv64에 nightly를 요구한다. 병렬 디코딩에서 서로소 영역 가변 접근은 `DisjointMut`(`src/disjoint_mut.rs`)로 하고 디버그에서 검사한다. 저장소 전체 `unsafe`는 정규식 근사로 302블록·fn 290이고 `src/`는 토큰 491개다(정의 주의). 성능은 측정하지 않았다. 이력이 없어 "점진 재작성 순서"는 미확인이다.

## Part 7. 플랫폼 서비스 설계 심화
- **추가 소절 "읽기 틀 7항목"(2026-12-17, 근거 architecture-matrix.md):** 공개 프로젝트를 읽는 고정 틀로 (A) 계층·의존 방향 (B) 상태 소유·경계 타입 (C) 오류 전파 (D) 동시성·취소 (E) 영속화·호환성·버전 (F) 테스트 (G) 설계의 대가를 쓴다. 의존 방향은 Cargo.toml을 파싱해 직접 확인한다(예: Mullvad는 `talpid-*` → `mullvad-*` 의존이 `tunnel-obfuscation` 한 곳뿐, Servo는 `layout → script`).

### 37. 플랫폼 서비스 설계 관점 개관 (`platform-service-architecture-lens`)
- **다룰 내용:** 모바일/TV 단말의 상주 서비스(Android 시스템 서비스, Linux 데몬, TV 미들웨어)를 설계할 때의 관점 D1–D10 개관, ADR 작성법, 안티패턴("한 프로세스에 모든 것").
- **설명 순서:** 서비스의 정의와 제약 → 10개 관점의 질문 목록 → ADR 템플릿 → 안티패턴.
- **예제·사례:** 요구사항 → 관점별 질문표 → ADR 예시 1건. 참고 [C17][T10].
- **검증:** 질문표·ADR이 38~45편과 일관되는지 상호 점검.
- **연결:** 38~45편의 총론, 시리즈 2 09편.

### 38. 프로세스·스레드·async 모델 (`process-thread-async-model`)
- **다룰 내용:** 서비스를 프로세스로 분리할지, 스레드 vs async, tokio `current_thread`와 멀티스레드 선택, 블로킹 호출 격리, 저사양 단말에서의 런타임 비용.
- **설명 순서:** 결정 사항 → 선택지 → 판단 기준 → 권고 → ADR.
- **예제·사례:** C epoll 서비스를 Rust 비동기로 옮기고 메모리·스레드 수를 직접 측정. Pingora가 프로세스 모델에서 스레드 모델로 가며 연결 재사용률을 높인 논거 인용 [C1].
- **추가 소절 "백프레셔 정책"(2026-12-17, 근거 rust-architect-lessons.md §7.2(b)):** 같은 이벤트 루프를 정반대로 설계한 두 사례를 읽는다. Mullvad 데몬은 단일 소유 루프(`while let Some(event) = self.rx.next().await`)에 `mpsc::unbounded` 큐(`lib.rs:694`)라 백프레셔가 없고(단순함·데드락 회피 대신 폭주 시 메모리 무한), Helix는 용량 128 bounded 채널 + `try_send` 실패 시 `send_timeout(10ms)` 후 **메시지 드롭**(`helix-event/src/debounce.rs`)으로 UI가 멈추지 않게 한다. 판단 기준(드롭 가능한 이벤트인가, 순서·유실이 허용되는가)은 우리의 해석이며, 예제는 두 정책을 호스트 테스트로 비교한다. `unbounded` 사용 줄 수 grep(Mullvad 47·Helix 14·Pumpkin 39)은 의도를 말해 주지 않으므로 싣지 않거나 "근사치"로 표기한다.
- **추가 소절 "조정자 + 프로세스/스레드 이중 모드"(2026-12-17, 근거 rust-architect-lessons.md §8.5–8.6):** Servo의 `Constellation`(`constellation.rs:313`)은 파이프라인과 IPC로 통신하며 멀티프로세스를 기능 플래그(`multiprocess`)와 런타임 옵션(`constellation.rs:683`)의 이중 스위치로 둔다. `GenericSender<T>`(`components/shared/base/generic_channel/mod.rs:90`)는 `IpcSender`와 `crossbeam` 변형을 **비공개 enum**으로 감싸 프로세스 모드에서 스레드용 채널을 만들 수 없게 막는다(`mod.rs:94-96`). GPUI는 UI 스레드 규칙을 `Send` 경계가 다른 두 실행기로 구현한다. 예제는 같은 코어를 스레드 모드·프로세스 모드로 돌리는 작은 서비스(호스트)이며 성능 비교는 측정해서 환경과 함께 기록한다.
- **검증:** 직접 측정, 수치는 환경 명시.
- **연결:** 13·15편 선행, 시리즈 2 15편.
- **추가 소절 "기다리지 않는다를 지키는 세 방식"(2026-12-19, 근거 architecture-matrix.md §12.2):** (1) 린트 금지(Zed `disallowed-methods`, sdk-internal `await-holding-invalid-types`), (2) 런타임 감시(GPUI hang monitor → Zed `hang_telemetry`, Servo `background_hang_monitor`의 transient/permanent 타임아웃), (3) 오프로드 관습(Zed `SyntaxSnapshot::drop` 전용 스레드, Helix job). 예제는 호스트에서 메인 루프의 정지를 재는 작은 감시 스레드이며 임계값은 측정 후 정한다고 쓴다.
- **추가(2026-12-19, 근거 architecture-matrix.md §16):** 규칙의 한계 소절: Zed는 2025-09 프로세스 생성 금지 린트를 도입했으나 예외 표기(`allow(disallowed_methods)` 64곳, 사유 문구 필수)가 필요했고 린트가 막지 않는 `block_on`이 이후에 들어왔다. hang 수정 커밋 비율은 감소하지 않았다(탐지 증가와 구분 불가). 글은 "규칙+탐지+예외 사유 기록" 세트로 쓴다.

### 39. 수명 주기·init·워치독 (`lifecycle-init-and-watchdog`)
- **다룰 내용:** 시작 순서·의존성(Android init·systemd), 정상 종료, 재시작 정책, 워치독, 부팅 시간에 미치는 영향.
- **설명 순서:** 서비스 상태 모델 → systemd `Type=notify`·`WatchdogSec`과 `sd-notify` [T9] → Android init은 개념과 문서 발췌 → 실패 시나리오.
- **예제·사례:** systemd 컨테이너/QEMU에서 워치독 만료·재시작 실험. Volvo 저전력 ECU의 전원 관리·웨이크 사례 인용 [C14].
- **추가 소절 "종료 순서와 취소 단위"(2026-12-17, 근거 rust-architect-lessons.md §7.2(c)):** 취소를 다루는 네 가지 방식을 비교한다. (1) Mullvad `finalize`(`lib.rs:1197`)의 **순서 있는 종료**: `shutdown_tasks` → `target_state.finalize` → `account_manager.shutdown` → 터널 상태 기계 join → 관리 인터페이스 stop → `api_runtime` drop(`CancellationToken` 3곳, `abort()` 36곳). (2) Helix의 자체 취소 핸들 `TaskHandle`/`cancelable_future`(`helix-event/src/cancel.rs`, `select!{biased; ...}`). (3) Pumpkin의 전역 `STOP_INTERRUPT` + 연결별 `close_token`(`pumpkin-core/src/lib.rs:211`, `net/java/mod.rs:930`). (4) kov/curl은 async·토큰이 없는 동기 다중 루프. 결론은 "토큰을 쓴다"가 아니라 **취소 단위(프로세스·연결·작업)와 종료 순서를 먼저 정한다**이며, 사용자 종료 vs 시스템 종료 구분(Mullvad `shutdown.rs`)도 사례로 쓴다. 예제는 순서 있는 종료를 호스트 서비스로 재현하고 "AOSP·커널에서 실행한 것이 아님"을 표기한다.
- **검증:** 실험 결과 기록.
- **연결:** 41편.

### 40. IPC와 인터페이스 경계 (`ipc-and-interface-boundary`)
- **다룰 내용:** Binder/AIDL·Unix 소켓·D-Bus·공유 메모리 비교, 스키마 버전 관리·입력 검증, 신뢰 경계.
- **설명 순서:** 경계의 계약 정의 → 방식 선택 → 호환성 전략 → 보안 관점(D8).
- **예제·사례:** 직렬화 스키마 호환 테스트(구 버전 메시지 수용). 출처 [A1][T9][T10].
- **추가 소절 "로컬 IPC의 신뢰 경계는 무엇이 강제하는가"(2026-12-17, 근거 rust-architect-lessons.md §8.1·8.7):** Mullvad 관리 인터페이스는 Unix 소켓 권한이 경계다. `MULLVAD_MANAGEMENT_SOCKET_GROUP`이 있으면 `0o600`으로 만든 뒤 그룹에 `0o760`으로 풀고(`mullvad-management-interface/src/lib.rs:187-193,216-219`), 없으면 `allow_everyone_create()` + `0o766`(`lib.rs:226`)이며 gRPC 서버 스트림의 `connect_info`는 `None`이라(`lib.rs:237-239`) **호출자별 인가는 없다.** 권한이 느슨하게 생성되던 경쟁이 권고 `GHSA-p9rr-wc9m-qmwg`로 수정됐다(`CHANGELOG.md:246-248`). 대조: Redox는 커널 `trait KernelScheme`(`scheme/mod.rs:579`)이 기본 `EOPNOTSUPP`이고 유저공간 서버 요청을 `UserInner`의 `WaitQueue`·상태 슬랩으로 중개한다(`scheme/user.rs:42-62`, 나머지 경로는 미확인). 예제는 소켓을 `0o600` → `0o760`으로 푸는 순서와 `SO_PEERCRED` 호출자 확인을 호스트에서 비교한다(Unix 한정).
- **검증:** 호환성 테스트 CI.
- **연결:** 28편, 시리즈 2 07편.
- **추가 소절 "경계를 타입으로 모으기"(2026-12-19, 근거 architecture-matrix.md §11.1):** Linux `UserSlice`(사용자 메모리 접근의 단일 입구, 이중 가져오기는 호출자 책임이라는 문서 예제), kov/curl `ForOrigin<T>`+`OriginTrusted`(읽기는 토큰이 있어야 컴파일). 예제는 호스트에서 같은 모양의 타입(토큰 없이는 읽을 수 없는 래퍼)을 만들어 컴파일 오류를 확인하는 것으로 제한하고, 커널 안에서 실행한 것이 아니라고 쓴다.
- **추가(2026-12-19, 근거 architecture-matrix.md §15.2):** 반례: Pumpkin은 패킷 전체 크기는 디코더 한 곳(`MAX_PACKET_DATA_SIZE`)에서 걸러도 필드 길이 한도 검사가 32개 파일에 흩어져 있다. 새 패킷 추가 시 검사를 빠뜨리지 않게 타입으로 모으는 설계를 연습 문제로 둔다.

### 41. 오류 복구와 감독 (`error-recovery-supervision`)
- **다룰 내용:** 복구 가능/불가능 오류 분류, 컨텍스트별 panic 정책(커널·시스템 서비스·앱 SDK), 감독 트리·재시작 백오프·크래시 루프 방지.
- **설명 순서:** 오류 분류 → panic 정책 → 감독 → 폭주 방지.
- **예제·사례:** 일부러 panic하는 하위 작업을 감독하는 예제. ClickHouse의 Rust 라이브러리 panic 문제 [C9], Google 가이드의 panic handler [C12].
- **추가 소절 "오류 모델 비교"(2026-12-17, 근거 rust-architect-lessons.md §7.2(d)):** "라이브러리는 `thiserror`, 앱은 `anyhow`"는 읽은 프로젝트 중 일부만 따른다. Mullvad는 크레이트별 `thiserror` + `ErrorExt::display_chain`(`talpid-error`)이고, Helix는 `helix-core`·`helix-lsp`·`helix-loader`·`helix-event` 같은 라이브러리 크레이트도 `anyhow`에 의존하며, Zed는 `anyhow` 696개 소스 vs `thiserror` 30개다. Binder의 `BinderError{reply, source, line}`은 응답 코드·errno·**발생 위치**(`#[track_caller]`)를 함께 싣는다. 판단 기준 "호출자가 분기해야 하는가"는 코드가 아니라 우리의 해석이라고 밝힌다.
- **추가 소절 "패닉이 프로세스를 죽이게 할 것인가"(2026-12-17, 근거 rust-architect-lessons.md §8.8):** ntpd-rs는 `[profile.dev]`·`[profile.release]` 모두 `panic = "abort"`이고 이유를 주석으로 적는다: "Because of the async runtime, we really want panics to cause an abort, otherwise the binary can keep on running as a ghost"(`Cargo.toml:33-40`). 반대편에서 Servo는 자식 프로세스 생성 실패에 `expect("Failed to start unsandboxed child process!")`로 패닉하고 "저자원 상황을 다루는 장치가 필요하다"고 주석으로 한계를 인정한다(`sandboxing.rs:163-175`). ntpd-rs HEAD는 이름이 `statime-*` 계열로 바뀌어 있어(`Cargo.toml:2-15`) 게시 버전 1.9.0(`ntp-proto`)과 구분해 인용한다.
- **검증:** 재시작 횟수·백오프 테스트.
- **연결:** 08·39편.

### 42. 관측성 (`observability`)
- **다룰 내용:** 로깅·트레이싱·메트릭·크래시 덤프, 로그량과 저장소 마모, 고객 단말 진단 설계.
- **설명 순서:** 무엇을 볼 것인가 → 로그 수준 설계 → 구조화 로그·트레이싱 → 현장 진단.
- **예제·사례:** 로그 수준별 CPU·쓰기량 측정, 코어 덤프 분석. Android는 logcat 연동 [A1].
- **검증:** 측정 기록.
- **연결:** 29편.

### 43. 자원 예산 (`resource-budgeting`)
- **다룰 내용:** 메모리·플래시·CPU·부팅 시간 예산, 의존성이 자원에 미치는 비용, 저사양 TV·보급형 단말 고려.
- **설명 순서:** 예산 수립 → 측정 → 의존성 비용 분석 → 예산 위반 시 대응.
- **예제·사례:** 크레이트 추가 단위로 RSS·크기를 재는 스크립트. LY의 정적 라이브러리 약 25MB 사례 인용 [M4], ClickHouse 바이너리 크기 사례 [C9].
- **검증:** 직접 측정.
- **연결:** 22·38편.

### 44. 업데이트와 보안 (`update-and-security`)
- **다룰 내용:** OTA·롤백, 서명 검증, 권한 분리·샌드박스, 상태 마이그레이션, 서비스 보안 경계.
- **설명 순서:** 위협 모델 → 업데이트 구조(A/B 개념) → 권한 분리 → 상태 마이그레이션.
- **예제·사례:** 설정 마이그레이션 테스트, A/B 개념 시뮬레이션(QEMU 가능 범위). 정책 문서 [P3]. 권한 분리 사례: Zed `crates/sandbox_linux`(2026-12-17 설계를 읽음, 근거 rust-architect-lessons.md §8.3). 감독자가 `SECCOMP_RET_USER_NOTIF`로 모든 `open`·쓰기 의도 syscall을 받아 정책을 검사하고 **동작을 대신 수행**하며(`sandbox_linux.rs:1-19`), 파일은 `ADDFD`+`SEND`로 원자적으로 주입한다(`broker.rs:1405-1415`). 대상이 같은 syscall에 아직 막혀 있는지 `NOTIF_ID_VALID`로 확인해 tid 재사용을 막는다(`broker.rs:225-239`). 검토된 syscall 번호(463) 이후는 모두 `ENOSYS`(`seccomp.rs:34`). **한계가 주석에 있다**: 일부 쓰기 syscall(`fchownat`·`setxattr`·`mknodat`)은 중개하지 않고 읽기 전용 마운트에 의존(`seccomp.rs:43-45`). 정책 평가·네트워크 중계 구현과 실행은 **미확인**. Linux 전용이라 모바일 단말에는 직접 적용되지 않으며 "3분법(중개·차단·모름)"의 사례로 쓴다. 대조로 Servo는 macOS·x86 Unix에서만 샌드박스 프로필이 있고 Android·OHOS·aarch64(비 macOS)에서는 **샌드박스 없는 자식 프로세스**를 띄운다(`sandboxing.rs:133-182`, `process_manager.rs:12-15`).
- **추가 소절 "보안 상태의 수명"(2026-12-17, 근거 rust-architect-lessons.md §8.2):** Mullvad Linux 방화벽은 nftables 배치를 netlink로 보내고 ACK 시퀀스를 검증한 뒤 `verify_tables`로 다시 확인한다(`talpid-core/src/firewall/linux.rs:145-151,200-222`). `Drop`이 규칙을 지우지 않고(Linux에는 `impl Drop for Firewall`이 없음) Windows `Drop`은 오히려 차단을 남긴다(`firewall/windows/mod.rs:284-298`). 정리는 명시적 `reset_policy`(`linux.rs:154`, 호출 `disconnected_state.rs:99`)다.
- **검증:** 마이그레이션 테스트 CI.
- **연결:** 40편.

### 45. 서비스 테스트 전략 (`service-test-strategy`)
- **다룰 내용:** 호스트 단위·속성 기반·퍼징·결정적 시뮬레이션·에뮬레이터 통합·실기기 계층, 테스트 피라미드.
- **설명 순서:** 계층별 목적 → 장애 주입 → 퍼징 → 한계(실기기 필요 영역).
- **예제·사례:** 소켓 끊김·저장소 가득 장애 주입, 퍼징 타깃 1개. Volvo의 타깃 테스트 도구 공백 [C14], AOSP의 커버리지·퍼저 지원 [A2].
- **추가 소절 "테스트 4층 구조 비교"(2026-12-17, 근거 rust-architect-lessons.md §8.4–8.5·8.10):** (1) 단위: Mullvad `#[test]` 488 + `#[tokio::test]` 104, Helix 444 + 198. (2) **결정적 시뮬레이션**: GPUI `gpui_scheduler/src/test_scheduler.rs`의 시드 기반 스케줄러(`with_seed`, 환경 변수 `SEED`로 재현, `:42-68`), Zed `#[gpui::test]` 7,054개(grep 근사). Zed `remote_server`는 소켓 백프레셔 장애(`stderr`/`stdout` 막힘)를 이 방식으로 고정한다(`server.rs:1444,1507`). (3) **VM 기반 종단 간**: Mullvad `test/test-manager`(호스트)와 게스트 `test-runner`가 가상 시리얼 포트로 RPC(`test-rpc`)하고 야간 e2e가 3개 OS별로 돈다(`test/README.md`). (4) **오라클·퍼징**: kov/curl의 C 스위트와 `DIVERGENCE.md`, ntpd-rs의 `fuzz/`(`ntp-proto-fuzz`, `rand` 대체 shim). 각 층의 실행 비용·재현성은 우리가 측정한 값이 아니므로 비교 표는 "구조"만 싣는다.
- **검증:** CI 실행.
- **연결:** 22·50편.

## Part 8. 모바일 앱·SDK
- **추가(2026-12-19, 근거 architecture-matrix.md §11.3):** CI 프로파일 구성: rav1d는 같은 스위트를 release·release-no-asm·opt-dev(디버그 어서션 유지, `opt-level = 1`)로 돌린다(`build-and-test-x86.yml`). Polars·uv는 읽은 워크플로가 dev 프로파일 위주였다. 독자 과제: 자기 프로젝트의 `debug_assert` 개수와 CI가 릴리스 프로파일을 도는지 점검.
- **추가(2026-12-19, 근거 architecture-matrix.md §12.1):** 프로파일 구성 3종 비교: rav1d `opt-dev`, Servo `checked-release`(release + 어서션·오버플로 검사)와 `production`, bat의 debug+`--release` 양쪽. 기본 CI가 dev 프로파일뿐인 프로젝트가 많다는 관찰은 읽은 워크플로 범위로 한정한다.
- **추가(2026-12-19, 근거 architecture-matrix.md §13.1):** 성능 비교는 측정 절차를 먼저 쓴다. kov/curl `perf.md`처럼 같은 조건·번갈아 실행·IQR·부하 평균을 기록하고 결과는 "동급, 일부 빠름·일부 느림"으로 한정한다. 독자 과제: 자기 코드에 `hyperfine`으로 같은 표 만들기.
- **추가(2026-12-19, 근거 architecture-matrix.md §14):** 프로파일 전략 3유형: (1) 양쪽 같은 스위트(crossbeam `ci/test.sh`, hashbrown `ci/run.sh`), (2) 어서션 켠 릴리스급 프로파일(Servo `checked-release`, rav1d `opt-dev`), (3) 계층별 분리(Firecracker: 단위=`ci` dev, 통합=`release`). 저수준 코어일수록 (1)이라는 경향은 표본 11곳 안의 관찰로 한정한다.
- **추가(2026-12-19, 근거 architecture-matrix.md §15.1):** 성능 PR 본문의 구성: 기준 커밋, 반복 횟수와 중앙값, 이득과 회귀를 같이 적는 형식(uv `d3524d245`, `08c394201`). 독자 과제: 자기 최적화 PR에 같은 표를 적고 느려진 항목을 숨기지 않는다.

### 46. 공유 코어 아키텍처와 UniFFI (`shared-core-architecture-uniffi`)
- **다룰 내용:** Rust 공유 코어 + Swift/Kotlin 얇은 래퍼 구조, UniFFI의 매크로 방식, 플랫폼 기능(UI·네트워크 등)은 네이티브에 두는 경계.
- **설명 순서:** 공유 대상 선정 → 코어/래퍼 책임 분리 → UniFFI 사용 → 한계.
- **예제·사례:** Rust 코어 + UniFFI Kotlin 바인딩(JVM) 및 Swift 바인딩 생성(가능 환경). Mozilla가 Firefox Sync 코어를 Android/iOS에 공유 [M1], Ferrostar의 구조 [M3], LY의 "플랫폼 비의존 로직만 Rust" 결론 [M4], Fullstory의 크레이트 분리(`shared-core`/`shared-android`/`shared-ios`/`shared-mock`)와 tokio 대신 `futures` ThreadPool을 쓴 선택 [M7](2020년 글), Bitwarden의 "프레젠테이션 외 모든 로직은 SDK" 원칙 [M8].
- **검증:** JVM 테스트 실행.
- **연결:** 시리즈 2 31편.
- **추가 소절 "네 저장소의 공유 코어 경계"(2026-12-17, 근거 code-verification.md §17.2–17.3):** matrix-rust-sdk(0.32.2)·sdk-internal(`=0.33.0`)·application-services(git rev, UDL 13개)·ferrostar(0.31.1)를 비교한다. 코어의 네트워크·런타임 소유를 셋으로 나눈다: 호스트에 전부 위임(ferrostar, `with_foreign` trait 7개), 백엔드 주입(application-services `viaduct::Backend`, `backend.rs:15,19`), 코어가 tokio 소유(matrix `get_runtime_handle`, sdk-internal `async_runtime = "tokio"` 46곳). `unsafe` 위치 대조: matrix 12/12가 FFI 크레이트, ferrostar 0, application-services 74/78이 NSS 바인딩. UniFFI 소스 동기화는 직접 재현하지 않았다.

### 47. 모바일 패키징과 크기 (`mobile-packaging-and-size`)
- **다룰 내용:** AAR/XCFramework 패키징, 정적 라이브러리 크기 관리, 버전 고정과 UniFFI 변경 속도 대응.
- **설명 순서:** 산출물 형태 → 크기 요인 → 버전 전략.
- **예제·사례:** 프로파일별 크기 측정, 패키징 스크립트. Ferrostar의 패키징 난점·버전 고정 권고 [M3], LY의 크기 사례 [M4]. 다중 타깃 빌드·CI의 예로 Servo의 Android·OpenHarmony 워크플로(`android.yml`, `ohos.yml`)와 Bun의 Android 타깃 목록(`rust-toolchain.toml`)을 소개한다. 워크플로 파일명과 타깃 목록만 확인했고 내용은 미확인(○)이므로 본문 전에 열어 읽는다.
- **검증:** 크기 측정 CI.
- **연결:** 43편.
- **추가 소절 "프로파일 설정 비교"(2026-12-17, 근거 code-verification.md §17.3):** release 프로파일: Bitwarden `opt-level = "z"`+`lto = true`+`codegen-units = 1`이며 `bitwarden-crypto`만 `opt-level = 3`(주석 이유: 민감값 스택 복사 억제, 크기 약 0.1MB 증가), application-services `"s"`+`debug = true`+thin LTO, ferrostar `"s"`+thin LTO. matrix는 dev `debug = 0`과 `reldev` 프로파일(실기기 반복용)만 읽었다. 배포 단위: ferrostar `Package.swift:12-24`가 로컬 xcframework와 릴리스 URL+checksum을 분기한다. 실제 바이너리 크기는 측정하지 않았다. 예제 크기 측정은 글에서 직접 한다.

### 48. 모바일 스레딩과 수명 주기 (`mobile-threading-and-lifecycle`)
- **다룰 내용:** 외부 스레드에서 호출되는 객체(`&mut self` 불가, `Send+Sync`·내부 가변성 필요), 앱 수명 주기·백그라운드 제약, 콜백 경계.
- **설명 순서:** 외래 스레드 호출 모델 → 상태 설계 → 콜백·취소 → 수명 주기 연계.
- **예제·사례:** JVM 스레드 풀에서 코어를 호출하는 테스트. 출처 [M3][M1].
- **추가 소절(2026-12-17, 근거 rust-architect-lessons.md §8.5–8.6):** 모바일 UI·프로세스 사례. GPUI는 `gpui_platform_ios`·`gpui_platform_web` 크레이트가 있으나 Android 플랫폼 크레이트는 `crates/` 목록에 없다(gpui `ae352876`). Servo는 Android·OHOS·aarch64에서 멀티프로세스를 **샌드박스 없이** 띄운다. 모바일에서 "프로세스 분리 = 격리"라고 쓰지 않고 분리·격리·자원 부족 처리를 구분한다.
- **검증:** JVM 테스트.
- **연결:** 13편.

## Part 9. 심화·검증·생태계
- **추가 소절 "호스트 스레드와 코어 런타임의 연결"(2026-12-17, 근거 code-verification.md §17.3):** matrix는 `TaskHandle`로 spawn 결과를 호스트에 돌려주고(`client.rs:997,1027,1053`), wasm에서는 더미 `Handle`로 같은 코드를 컴파일한다(`runtime.rs`). Bitwarden은 Android에서 `JavaVM::from_raw`와 심볼 조회로 JVM을 얻는다(`android_support.rs:22,73-88`). 예제는 호스트에서 가능한 범위로 제한하고 "JVM·Android에서 실행한 것이 아님"이라고 쓴다.
- **추가(2026-12-19, 근거 architecture-matrix.md §11.2):** "메인 스레드에서 기다리지 않는다"를 도구로 강제하는 예: Zed `clippy.toml`의 `disallowed-methods`(프로세스 생성 계열). 반례: Zed의 비테스트 UI 코드 `block_on` 3곳. matrix FFI는 `block_on`이 wasm 더미뿐이다. 글에서는 "도구가 막는 호출 목록"과 "막지 못하는 호출"을 나눠 쓴다.

### 49. FFI와 ABI (`ffi-abi`)
- **다룰 내용:** C ABI·`extern "C"`·`#[no_mangle]`, 소유권 규칙(할당한 쪽이 해제), 패닉이 경계를 넘지 않게, 바인딩 생성 개요.
- **설명 순서:** ABI 기본 → 규칙 → 안전하게 감싸기 → 테스트.
- **예제·사례:** C 라이브러리 양방향 호출 쌍 예제, sanitizer 실행. 참고 [C15][C12][T1].
- **검증:** sanitizer CI.
- **연결:** 11·30편, 시리즈 2 24편.
- **추가(2026-12-17, 근거 code-verification.md §17.3):** UniFFI 경계의 오류 타입 불일치는 오류가 아닌 패닉이 된다는 `bitwarden-uniffi-error` 주석을 소재로 쓴다. 재현은 글에서 호스트 Rust로 `uniffi::custom_type!`을 만들어 확인하거나, 못 하면 "주석 인용"으로 남긴다.

### 50. 검증: Miri·loom·퍼징 (`verification-miri-loom-fuzz`)
- **다룰 내용:** Miri로 UB 검출, loom으로 동시성 모델 검사, 퍼징·속성 기반 테스트.
- **설명 순서:** 각 도구의 검출 범위와 한계 → 적용 시점 → CI 통합.
- **예제·사례:** 일부러 UB를 넣은 코드를 Miri가 잡는 예제.
- **검증:** CI 실행.
- **연결:** 14·16편.

### 51. 성능 엔지니어링 (`performance-engineering`)
- **다룰 내용:** 측정 중심 최적화, 벤치마크 방법론, 컴파일러 플래그, C와 성능 비교의 공정성 조건.
- **설명 순서:** 측정 설계 → 병목 분석 → 최적화 → 회귀 방지.
- **예제·사례:** 동일 알고리즘 C vs Rust 벤치(플랫폼·컴파일러·플래그 명시). 사례 인용 [C10][C1][M4].
- **검증:** 직접 측정.
- **연결:** 시리즈 2 03·20편.
- **추가(2026-12-18, 근거 architecture-matrix.md §10.2):** uv와 Polars의 "설계 장치"를 목록으로 쓴다: uv `rkyv` 캐시, `LinkMode` 폴백 체인(`uv-fs/src/link.rs`), `astral-pubgrub`; Polars 최적화 패스 파일 35개와 `polars-stream`. 대가도 같이 쓴다: Polars `unsafe` 3,304블록. 속도 배수는 출처 인용으로만 두고 "설계 대 언어" 기여도는 측정하지 않았다고 밝힌다. uv `BENCHMARKS.md`의 "Linux는 hardlink"와 코드 기본값(Clone)이 다르다는 점을 "문서도 가설" 사례로 쓴다.

### 52. 공급망과 크레이트 거버넌스 (`supply-chain-and-crate-governance`) — [유지 확정]
- **다룰 내용(현재 안):** 크레이트 선택 기준, `cargo-audit/deny/vet`, 의존성 수 관리, Android의 크레이트 반입 정책과 비교.
- **예제·사례:** 정책 파일 적용 CI. 출처 [C9][P3][A2].
- **메모:** 시리즈 2 38편과 겹치므로 52편은 "도구·정책 설명"을 시리즈 2 38편에 위임하고, 모바일·TV 플랫폼 개발자 관점(크레이트 크기·AOSP 반입 정책 비교·서비스 단말의 의존성 예산)에 집중하도록 범위를 좁힌다.

### 53. 공개 Rust 프로젝트의 구조 읽기 (`reading-public-rust-architectures`) — [신규, 승인됨]
- **다룰 내용:** 아키텍처가 공개된 Rust 프로젝트를 읽는 방법과 거기서 뽑은 설계 원칙. 크레이트 경계, 프로세스·스레드·async 모델, 오류 처리, `unsafe` 경계, FFI·플러그인·바인딩 경계, 의존성·빌드·CI, 성능 설계 순서로 같은 질문을 모든 사례에 적용한다.
- **설명 순서:** 읽는 질문 목록 → 사례 표(Mullvad·Tauri·Typst·ntpd-rs·Bun·Polars·uv·Wasmer·Cranelift·OpenShell·MXC·Monty·Uzu·Pumpkin 등) → 원칙 15개(순수 코어+환경 포트, 신뢰 경계는 한 곳, `unsafe` 격리, 오라클을 설계의 일부로, fail-closed, 격리 교체 가능성, 한 코어 다중 바인딩 등) → 안티패턴(Xi의 프로세스 분리 실패 등).
- **원칙 문구(2026-12-17, rust-architect-lessons.md §5·7 반영):** 원칙 1은 "포트=trait"가 아니라 "의존 방향과 `unsafe` 소유를 크레이트로 가른다"(Helix `helix-core` vs kov/curl `curl-core`→`curl-os` 대조), 원칙 5에서 kov/curl은 "명세 추출 후 재설계"로 분리, 원칙 6은 "예외와 플랫폼 차이를 명시"(Mullvad `shutdown.rs`)로 쓴다. 판정표(확인·부분·정정·미검증)를 사례 표 옆에 싣는다.
- **소스 확인 반영(2026-12-17 소스 확인, code-verification.md §7·8):** `unsafe` 격리의 예로 Mullvad를 "모범"으로 들지 않는다(`forbid`/`deny` 0개, 경계 크레이트에 몰려 있을 뿐 강제 장치 없음). 강제 장치가 있는 예는 kov/curl(워크스페이스 `deny` + 모듈 opt-in + `curl-core` `forbid`)과 Bun·Servo(`deny` + 항목별 `#[expect(unsafe_code)]`). 사례 표에 Redox는 GitHub 저장소가 빌드 시스템이므로 커널(gitlab `redox-os/kernel`)을 기준으로 쓴다. Pumpkin은 wasmtime 기반 Wasm 플러그인 호스트 구조를 포함한다. Uzu의 바인딩은 uniffi·napi만 확인(pyo3는 미확인).
- **예제·사례:** 순수 코어 크레이트 + 환경 포트(trait) + 얇은 바이너리로 나눈 작은 서비스를 직접 구현해 `cargo test`로 코어를 하네스 없이 검증. 사례 분석은 [rust-architect-lessons.md](rust-architect-lessons.md)·[case-design-analysis.md](case-design-analysis.md)에서 가져오되 읽지 못한 부분은 "읽지 못함"으로 표기.
- **검증:** 사례 수치는 출처의 주장으로 표기, 직접 빌드하지 않은 프로젝트는 명시. 예제는 CI.
- **연결:** 16편, 37편, 38~45편(관점 심화와 중복하지 않고 "코드 구조 읽는 법"에 한정), 49편, 시리즈 2 10·23편.
- **추가(2026-12-17, 근거 architecture-matrix.md §9):** 8개 저장소 비교표(계층·상태·오류·동시성·영속화·테스트·결정 기록·문서 불일치)를 본문의 중심 자료로 쓴다. 표의 "—"(미확인 칸)는 지우지 않고 남긴다. 문서-코드 불일치 4건(Mullvad, Servo, matrix, app-services)을 "문서도 가설로 읽는다" 사례로 쓴다.

### 54. 캡스톤: 플랫폼 서비스와 SDK (`capstone-platform-service-and-sdk`) — [유지 확정]
- **다룰 내용(현재 안):** Rust 플랫폼 서비스(호스트·QEMU에서 실행 가능) + 공유 코어 SDK(UniFFI) + 미디어 요소를 D1–D10으로 설계·구현·검증.
- **검증:** 호스트·QEMU·JVM에서 CI 통합(Android 실기기·AOSP는 제외, 표기).
- **메모:** AOSP·실기기는 CI 밖이므로 호스트·QEMU·JVM에서 도는 모사 구성으로 만들고, 본문에 "AOSP에서 실행한 것이 아님"을 표기한다(확정).

---

## 설계 분석 반영 (Part 6~9)

근거: [case-design-analysis.md](case-design-analysis.md). 직접 빌드·실행한 사례는 없다.
- **S1-31·19~22 (펌웨어):** pvmfw의 설정 데이터 덧붙임 구조, 입력 비신뢰 검증, 페이지 테이블·MMIO가 만드는 `unsafe`, 바이너리 약 2배 크기와 저자의 해명(§2).
- **S1-35:** gst-plugin-rs의 플러그인별 크레이트·cargo-c 빌드(§8.4)와 webOS Rust GStreamer 발표(초록만, G4)를 함께 다룬다.
- **S1-38~45 (플랫폼 서비스):** ntpd-rs의 순수 프로토콜 크레이트 + OS 접점에만 unsafe, 잘못된 상태에서는 시계를 틀리게 돌리느니 중단하는 선택(D2·D6); rscode·fresh의 "UI 스레드는 기다리지 않고 메시지로 회수"(D1); Xi의 프로세스 분리 실패 교훈(§8.2). 편집기 사례는 서비스 설계 비유임을 밝힌다.
- **S1-46~48 (모바일 SDK):** Bitwarden 4계층 크레이트와 도메인 오류 열거형을 경계에서 한 번 변환, matrix-rust-sdk가 UniFFI 비동기를 직접 기여한 점, Mux의 UniFFI 없는 3중 바인딩, libsignal의 생성형 브리지(§4).
- **S1-51 (성능):** zlib-rs의 다중 버전 디스패치·fallthrough 부재·LLVM 플래그, rav1d 최적화 기법(사전 슬라이싱 등)(§5, §8.3).

---

## 승인된 보강 (2026-12-17, 3차 조사 반영)

- **신규:** 53편(공개 Rust 프로젝트의 구조 읽기), 캡스톤은 54편으로 이동.
- **S1-38~45:** Mullvad(채널로 메시지를 주고받는 태스크 구조, `self: Box<Self>`를 소비하는 터널 상태 기계. "액터 프레임워크"는 쓰지 않음. fail-closed는 `allow_lan`·허용 호스트 예외가 있고 Android는 경로가 다름 (2026-12-17 소스 확인, code-verification.md §7.1), Tauri(코어가 신뢰 경계), OpenShell(계층별 강제, 생성 시 고정 vs 런타임 변경, 자격 증명 자리표시자), ntpd-rs [N22][N23][N32].
- **S1-49:** Wasmer·MXC(교체 가능한 격리·컴파일 백엔드), Tree-sitter(C 코어 + Rust 도구), Monty(인터프리터 격리), rhwp(WASM), Pumpkin(`libloading` 플러그인) [N27][N28][N32][N33].
- **S1-51:** uv(설계 vs 언어), Polars(락 없는 병렬), zlib-rs, Pumpkin의 Tokio+Rayon 경계 [N26][N33].
- **S1-46~48:** Uzu(한 Rust 코어 + uniffi-rs·pyo3·napi-rs, `cargo tools`로 다중 언어 빌드 일원화) [N31].
