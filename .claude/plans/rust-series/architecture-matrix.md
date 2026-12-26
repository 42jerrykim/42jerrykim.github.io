# 대표 저장소 심층 읽기와 설계 비교표 (2026-12-17 시작)

이 문서는 대표 저장소 8개를 같은 틀로 읽은 결과다. 틀: (A) 계층과 의존 방향 (B) 상태 소유와 경계 타입 (C) 오류 전파 (D) 동시성·교착 방지 (E) 영속화·호환성·버전 (F) 테스트 (G) 설계의 대가. 각 칸은 경로(줄)를 달고 못 읽은 칸은 "미확인"으로 둔다. 판정은 이 표가 끝난 뒤 한 번에 한다(rust-architect-lessons.md §5·7의 기존 판정은 잠정).

## 1. Mullvad VPN app (`226ae617…`)

**읽은 범위:** 워크스페이스 54개 멤버의 크레이트 간 의존 그래프(Cargo.toml 파싱, 본 문서용 스크립트), `docs/architecture.md`·`docs/security.md` 앞부분, `mullvad-daemon/src/lib.rs`의 이벤트 enum·`Error` enum, `settings/mod.rs` 영속화, `migrations/mod.rs` 머리말·테스트, `mullvad-fs` `AtomicFile`, `talpid-error`, 터널 상태 머신 명령 채널 선언. **읽지 않은 것:** `lib.rs` 3,759줄의 대부분, `talpid-core` 16,460줄의 대부분, 플랫폼별 방화벽 구현, 안드로이드·iOS 쪽.

**A. 계층과 의존 방향.** 크레이트가 `mullvad-*`(제품 계층)와 `talpid-*`(OS·네트워크 계층)로 갈린다. 의존 방향을 직접 파싱해 보니 `talpid-*`가 `mullvad-*`에 의존하는 곳은 하나뿐이다: `tunnel-obfuscation`이 `mullvad-masque-proxy`를 쓴다(`tunnel-obfuscation/Cargo.toml`). 반대 방향(`mullvad-daemon` → 24개 크레이트, `talpid-core` → 14개)은 자유롭다. 가장 많이 참조되는 말단 크레이트는 `talpid-types`·`talpid-error`(각 17곳이 의존, 자신은 내부 의존 0)다. `mullvad-daemon`은 출차수 24, 입차수 2(`mullvad-setup`·`mullvad-ios` 같은 소비자 계열은 확인하지 않음)로 조립 지점이다. 단 `docs/architecture.md`의 "Mullvad vs talpid" 절은 "이 구분이 왜 있는지 설명한다. 이 구분이 맞는지 아직 모르겠다"는 작성 메모 상태로 남아 있다. 즉 이 경계는 코드(Cargo 의존)로는 지켜지지만 문서화된 설계 원칙은 아니다.

**B. 상태 소유.** 데몬이 단일 이벤트 루프로 상태를 소유한다: `InternalDaemonEvent`(`mullvad-daemon/src/lib.rs:484`)는 터널 상태 전이, 외부 명령(`DaemonCommand`, `:246`), 종료 신호, 버전·릴레이 목록 갱신, 기기 이벤트, 접근 방식 변경, 설정 변경, 누수 감지 등 모든 입력을 한 enum으로 모은다. 터널 상태 머신은 별도 태스크이고 `UnboundedReceiver<TunnelCommand>`로 명령을 받는다(`talpid-core/src/tunnel_state_machine/mod.rs:250`). 일부 이벤트는 응답 채널을 같이 싣는다: `AccessMethodEvent { endpoint_active_tx: oneshot::Sender<()> }`, `ExcludedPathsEvent(…, oneshot::Sender<Result<(),Error>>)`. 이것은 "이벤트를 보낸 쪽이 처리 완료를 기다릴 수 있게 하는" 설계로 읽히지만, 실제로 어디서 기다리는지는 호출부를 추적하지 않아 미확인이다. 문서 `docs/architecture.md`는 "API 요청이 터널 상태 머신을 막으면 교착이 날 수 있으니 API 요청 때문에 TSM이 의존하는 액터가 막히면 안 된다"고 명시한다.

**C. 오류 전파.** 크레이트마다 `thiserror` enum에 `#[source]`를 달고(`lib.rs:134-146`의 `Error`: `DaemonUnavailable`, `InitRpcFactory(#[source] mullvad_api::Error)`, `RestError(#[source] …)` 등), 공용 `ErrorExt::display_chain()`이 `source()` 체인을 `Caused by:`로 이어 문자열로 만든다(`talpid-error/src/lib.rs:1-37`). 오류를 `anyhow`로 합치지 않고 계층별로 enum을 둔다. `unwrap()`/`expect()` 줄은 `mullvad-daemon/src`에서 319이나 테스트 코드 포함 여부를 가르지 못했다(grep).

**D. 동시성.** tokio 기반. 터널 상태 머신 명령 채널은 무한 큐이고(`:250`) 상태 머신이 보유한 `command_tx`는 `std::sync::Weak<UnboundedSender<…>>`다(`:349`): 송신자 수명으로 상태 머신이 살아 있는지가 결정되지 않게 하는 선택으로 보이나 의도는 주석으로 확인하지 못했다(추정).

**E. 영속화·호환성.** 설정은 `serde_json` 문자열을 `mullvad_fs::AtomicFile`(임시 파일 `uuid` 이름 생성 → 쓰기 → `sync_all()` → `rename`, `mullvad-fs/src/lib.rs:11-35`)로 저장한다: 부분 기록을 소비자가 못 보게 한다. 설정 스키마는 버전 숫자와 연쇄 마이그레이션 `v1`~`v16`(`migrations/`)이고 각 `vN::migrate`는 N→N+1만 책임진다(`migrations/mod.rs:1-6`). 새 버전은 `vX.rs.template`을 복사해 추가하고 `CURRENT_SETTINGS_VERSION`을 올린다(`:27-28`). 테스트: 모든 마이그레이션을 거친 뒤 `settings_version == CURRENT_SETTINGS_VERSION`(`:502-509`), `migrations/snapshots/`에 30개 파일. 프런트엔드 통신 계약은 gRPC proto 2개(`management_interface.proto`에 rpc 99개). 프로토 필드 `reserved`/`deprecated`는 한 번도 안 나온다(grep).

**F. 테스트.** 단위 테스트는 §8.10 참조. 마이그레이션은 스냅샷+버전 일치 테스트. 데몬·TSM 통합 테스트는 이번에 읽지 않았다.

**G. 대가(우리의 해석, 증거 일부는 추정).** (1) 이벤트를 한 enum·한 루프로 모으면 상태가 한 곳에 있어 추론이 쉽지만 `lib.rs`가 3,759줄로 커진다. (2) 무한 큐는 생산자를 막지 않아 교착을 피하지만 폭주 시 메모리 한계가 없다(§8.10에서 Helix와 대조). (3) 마이그레이션 연쇄는 구버전에서 임의의 신버전까지 순서대로 안전하지만 파일 수가 버전 수만큼 늘고, 건너뛰기·롤백은 지원하지 않는다(롤백은 코드에서 못 찾음, 미확인). (4) `talpid`/`mullvad` 분리는 하위 계층 재사용을 가능하게 하지만 설계 원칙이 아직 문서로 정착되지 않았다.

## 2. kov/curl (`259d3f0f…`) — C curl의 Rust 재작성

**읽은 범위:** 워크스페이스 28개 크레이트의 의존 그래프와 크레이트별 줄 수(Cargo.toml 파싱), `DESIGN.md` 523줄 중 Crates·Execution model·Ownership and lifetimes·Allocation failure·Ported unit tests 절, `DIVERGENCE.md` 머리말, `SCOPE.md` 머리말, `clippy.toml`의 금지 목록. **읽지 않은 것:** `ENGINE.md` 5,770줄(설계 서술이라 앞선 라운드에서 일부만), `MILESTONES.md`, `curl-core` 286,600줄 대부분, 모든 백엔드 크레이트 내부.

**A. 계층과 의존 방향.** 포트-어댑터 구조가 Cargo 의존으로 확인된다. `curl-core`(286,600줄)는 `curl-alloc`·`curl-os`·`curl-tls-native` 셋에만 의존하고(입차수 23), 백엔드 크레이트(`curl-openssl`, `-gnutls`, `-wolfssl`, `-rustls`, `-mbedtls`, `-schannel`, `-nghttp2`, `-ngtcp2`, `-libssh(2)`, `-ldap`, `-idn2`, `-ares`, `-gssapi`, `-sspi`, `-zlib`, `-brotli`, `-zstd`, `-psl`)가 모두 `curl-core`에 의존해 core가 정의한 trait을 구현한다(`DESIGN.md:7-45`). 조립은 `curl-backends`(562줄, 22개 크레이트에 의존)가 Cargo 기능으로 하나씩 고르고, 최종 산출물 `curl-sys-abi`(C ABI, 41,520줄)와 `curl-tool`(32,753줄)이 이를 쓴다. 예외: `curl-ngtcp2`가 `curl-gnutls`·`curl-wolfssl`에 의존한다(QUIC이 그 TLS의 암호를 쓰기 때문, `DESIGN.md` 본문). 즉 백엔드끼리의 수평 의존이 존재한다. 규칙은 문서로 못박혀 있다: "C나 OS와 말하는 코드는 `curl-core`의 모듈이 아니라 별도 크레이트"(`DESIGN.md:52-58`)이고 그 결과로 `curl-core`는 `#![forbid(unsafe_code)]`를 유지한다.

**B. 상태 소유와 경계 타입.** `DESIGN.md` "Ownership and lifetimes": 멀티 핸들이 전송·연결·풀·타이머를 소유하고, 상호 참조는 포인터가 아니라 세대 키(`TransferId`/`ConnId`가 arena 슬롯을 가리키고 재사용된 슬롯 조회는 실패)다. `Easy`는 설정만 소유하고 `Multi::add`가 값으로 받고 `remove`가 돌려준다. 비동기 작업(해석 등)은 id가 아니라 "기다리는 쪽이 소유하는 객체"(드롭하면 스스로 철회)다. 상태 전이는 타입스테이트("핸드셰이크 전/후 연결, 헤더 전/후 응답"). 의미 있는 정수는 모두 newtype. 공유 캐시는 종류마다 자기 뮤텍스를 두고 "한 번에 한 사용, 콜백 걸쳐서 잡지 않는다".

**C. 오류 전파.** 외부 계약은 C ABI의 `CURLcode`(`CURLE_OUT_OF_MEMORY` 등)이고 Rust API는 별도 오류 종류(`OutOfMemory`)다. 할당 실패를 오류로 취급한다("공유 라이브러리는 로드한 프로세스를 죽이면 안 된다"). 이를 위해: 컬렉션은 `try_reserve`만, 힙 객체는 `curl-alloc`의 fallible Box·Arc만, 표준 `Mutex`는 `curl_alloc::Lock`으로 대체. `clippy.toml`에 금지 항목 72개(`path = ` 줄 수)로 `Box::new`, `std::sync::Mutex` 등을 빌드 때 거부한다(`clippy.toml:6,90`). 서드파티 크레이트는 "무한 할당 경로"가 있으면 제외한다(`openssl` 크레이트 대신 `openssl-sys`, 단 rustls는 예외로 허용 모듈 한정). 신뢰 경계 입력 크기는 reserve 전에 검증한다.

**D. 동시성.** "비동기 런타임 없음, 자체 스레드 없음"(`DESIGN.md:137-176`): 이벤트 루프는 애플리케이션이 `curl_multi_socket_action`으로 쥐고 있어 코어가 가질 수 없다. 핸들은 `Send`, 핸들러는 `Send + Sync`, share는 `Sync`, multi는 한 번에 한 스레드. 파서는 sans-IO(바이트와 현재 시간을 받아 바이트와 이벤트를 낸다), 연결은 필터 스택(TCP → 프록시 → TLS → HTTP/2). 시간은 시스템 시계이고 테스트에서만 `ManualClock`을 주입한다.

**E. 호환성·버전.** ABI 호환이 제품 요건(`SCOPE.md`: `libcurl.so.4`, 같은 export·상수·구조체 배치). 의도적 차이는 `DIVERGENCE.md`(1,551줄, 소제목 59개)에 영구 목록으로 두고 각 차이를 핀하는 테스트를 나열한다. 예: C가 성공(0)으로 처리하는 읽기 실패 업로드를 26으로 종료하며 근거로 GitHub 셸 스크립트 161개 표본을 든다(2026-10-21 측정, `DIVERGENCE.md` 첫 항목). 범위 밖 항목은 `SCOPE.md`에서 명시(NTLM).

**F. 테스트.** C의 단위 테스트를 `unitNNNN_<what>` 이름의 Rust 테스트로 이식하고, 표는 생성기(`gen/*_c_tests.py`)나 C 소스 직접 읽기로 만든다. 체커(`inventory/measure/ported.py`)가 이식 목록과 실제 테스트 이름을 대조해 누락·허위 이식을 실패시킨다(`DESIGN.md:502-523`). 할당 실패는 `CURL_MEMLIMIT`로 N번째 할당을 실패시키는 토처 테스트가 강제한다(`crates/curl-tool/tests/memdebug.rs`, `main.rs`에서 참조).

**G. 대가(우리의 해석).** (1) core 단일 크레이트가 286,600줄이라 경계 강제는 "unsafe 없음"에는 강하지만 컴파일 단위·변경 영향 면에서는 큰 덩어리다. (2) 비동기 런타임을 버리고 C의 `multi` 모델을 따라 ABI 호환을 얻지만 Rust async 생태계를 쓰지 못한다. (3) `try_reserve`·fallible 생성자·clippy 금지 목록은 라이브러리 안정성을 위한 비용이 크고(서드파티 선택 제약), 이 정책이 서버·앱에도 맞는 것은 아니다. (4) 포트-어댑터는 백엔드 교체를 쉽게 하나 `curl-ngtcp2 → curl-gnutls/wolfssl`처럼 QUIC과 TLS의 결합이 수평 의존으로 새어 나온다.

## 3. Linux Android Binder (Rust) (`db76e4b`, `drivers/android/binder`)

**읽은 범위:** 디렉터리 구성과 파일별 줄 수, `rust_binder_main.rs` 머리, `page_range.rs` 머리 주석, `allocation.rs` 문서 주석, `process.rs`의 `Process` 구조체, `range_alloc/mod.rs`(배열↔트리 전환 상수), `error.rs`의 `BinderError`, `node.rs`의 `LockedBy` 사용, `rust/kernel/sync/` 파일 목록과 `locked_by.rs` 머리. **읽지 않은 것:** `thread.rs`(1,813줄)·`transaction.rs`·`node.rs` 본문, `freeze.rs`, 락 순서가 실제로 지켜지는 호출 경로, C 쪽 `rust_binderfs.c`.

**A. 계층.** 크레이트는 `rust_binder` 모듈 하나(Rust 약 10,476줄 + C glue `rust_binderfs.c`·`rust_binder_events.c`)이고 `kernel::{list, sync, mm, page, uaccess…}` 추상화 위에 놓인다. 파일 분업은 `process`(프로세스별 상태), `thread`, `node`(바인더 객체), `transaction`, `allocation`/`range_alloc`/`page_range`(버퍼와 페이지), `freeze`, `deferred_close`로 책임별이다. binderfs·이벤트 정의는 C에 남아 `extern "C"`로 호출한다(`rust_binder_main.rs`의 `mod binderfs`).

**B. 상태 소유.** `Process`가 `ctx: Arc<Context>`, `task`, `cred`, `inner: SpinLock<ProcessInner>`, `pages: ShrinkablePageRange`, `node_refs: SpinLock<ProcessNodeRefs>`, `freeze_wait: CondVar`를 가진다(`process.rs:446-486`). 코드 주석: 노드 참조를 다른 락으로 분리한 이유는 "다른 프로세스의 노드를 증감할 때 재귀 획득을 피하려고"(`:466-467`). `Node`의 내부 데이터는 `LockedBy<NodeInner, ProcessInner>`(`node.rs:207`)로 노드 자신이 아니라 **소유 프로세스의 락**으로 보호된다: 락 증거를 제시해야 접근하고 인스턴스가 틀리면 패닉한다(`rust/kernel/sync/locked_by.rs` 문서). `Allocation`은 불변식("범위 할당기의 한 할당과 대응, 해당 페이지가 사용 중으로 표시", `allocation.rs:45-52`)을 문서로 남기고, 생성 중 래퍼는 소멸되면 "실패한 트랜잭션"으로 취급되고 성공 시 `success`로 소멸자를 건너뛴다(`:299-303`): 정리(되돌리기)가 기본이고 성공이 예외인 RAII다.

**C. 오류.** `BinderError { reply: u32, source: Option<Error>, line: ErrorLocation }`(`error.rs:41-45`)는 errno가 아니라 `BINDER_WRITE_READ` ioctl 응답 코드로 사용자에게 돌아가는 오류이며 `#[track_caller]` 생성자(`new_dead`, `new_frozen`…)가 호출 줄을 기록한다. 즉 프로토콜 수준 오류와 커널 `Error`를 한 타입에서 구분한다.

**D. 동시성·교착 방지.** 락 순서가 **주석 규약**이다: `page_range.rs:8-12` "교착을 피하려 mmap 락 → 스핀락 → LRU 스핀락 순서로 잡는다. shrinker는 순서가 달라 trylock을 쓴다". 컴파일 시간 락 레벨 타입(Redox `L1…L5`)은 읽은 범위에서 보이지 않았다. `rust/kernel/sync`에는 `lockdep.rs`와 `LockClassKey`가 있고(`condvar.rs:8,103`, `lock.rs:8`) 락 생성 시 클래스 키를 요구한다: lockdep는 **런타임** 검증이다(`lockdep.rs` 내용은 읽지 않음). 따라서 앞선 "Linux `rust/kernel`에 락 레벨 타입이 있는지 미확인"은 "파일 목록 기준으로 컴파일 시간 레벨 타입 없음(추정), 런타임 lockdep 클래스 키 있음"으로 갱신한다.

**E. 호환성·버전.** 사용자 공간 ABI는 기존 C 바인더와 같아야 하는 제약이 있고(코드에서 직접 확인한 것은 `ioctl` 응답 코드를 `BinderError.reply`로 나르는 구조까지) 커널 설정은 `ANDROID_BINDER_IPC_RUST`가 `default n`(앞선 확인). 범위 할당기는 `TREE_THRESHOLD = 8`개 범위까지 배열 구현, 넘으면 트리로 전환한다(`range_alloc/mod.rs:77-78`, `Impl::Array`/`Impl::Tree`): 작은 경우의 상수 비용과 큰 경우의 점근 비용을 한 인터페이스 뒤에 숨긴 설계다. 할당이 필요한 전환은 호출자가 미리 `EmptyArrayAlloc`/`ReserveNewTreeAlloc`을 건네는 방식으로 락 안에서 할당하지 않도록 한 것으로 읽힌다(이 의도는 주석으로 확인하지 못함, 추정).

**F. 테스트.** `drivers/android/binder`에서 `#[test]`·`kunit` 검색 결과 0건. 검증은 Rust 단위 테스트가 아니라 외부(AOSP binder 테스트, 커널 테스트 기반)에 의존하는 것으로 보이나 그 목록은 읽지 않았다. `// SAFETY` 주석은 167개(앞선 집계).

**G. 대가(우리의 해석).** (1) 소유 프로세스의 락으로 노드 데이터를 보호(`LockedBy`)하면 노드가 많은 프로세스에서도 락 수가 늘지 않지만 "증거 제시" 코드가 곳곳에 필요하다. (2) 락 순서가 주석 규약이라 타입이 강제하지 못한다: 새 코드가 순서를 어겨도 컴파일러는 모르고 런타임 lockdep가 잡는다. (3) 배열↔트리 이중 구현은 두 경로를 모두 시험해야 하는데 이 디렉터리에는 단위 테스트가 없다(F). (4) C glue가 남아 있어 언어 경계가 모듈 안에 존재한다.

## 4. Servo (`bb3656eb…`)

**읽은 범위:** `components/`·`ports/`의 78개 크레이트에 대한 의존 그래프(워크스페이스 `[workspace.dependencies]`의 키→경로→패키지명 대응으로 직접 파싱, 이 문서용 스크립트)와 크레이트별 줄 수, `components/shared/layout/lib.rs` 머리 주석, `docs/ORGANIZATION.md`(내용이 Servo book으로 이전됨), `layout/Cargo.toml`·`use script::` 위치. 앞선 라운드(§8.6)의 `constellation`·`sandboxing`·`GenericSender` 읽기는 여기에 다시 싣지 않는다. **읽지 않은 것:** `script`(295,994줄)의 본문, `net`, `paint`, Servo book, WPT 설정 내용(`tests/wpt/include.ini`는 350줄이라는 것만 확인).

**A. 계층과 의존 방향.** 크기: `servo-script` 295,994줄, `servo-layout` 53,693, `servo-net` 25,046, `servo`(조립) 15,138, `servo-constellation` 9,472, `servo-paint` 6,235. 입차수 상위는 `servo-base` 45, `servo-malloc-size-of` 42, `servo-profile-traits` 24, `servo-config`·`servo-url` 각 21, `servo-embedder-traits` 19. 계약 크레이트 17개는 `components/shared/*`(`*-traits`/`*-api`)에 모여 있다. 의도된 의존 역전이 코드 주석에 있다: `components/shared/layout/lib.rs` 머리 "이 모듈은 script에서 일반적으로 쓰는 trait을 둔다. 다른 모듈이 script에 의존하지 않게 하려고 script 밖에 둔다". 그런데 Cargo 의존을 직접 파싱하면 구현 크레이트 사이에 `servo-layout → servo-script`(`layout/Cargo.toml:55-56`, `script`·`script_traits`)가 있고 `use script::layout_dom::…`가 22개 파일에 있다(`layout/accessibility`, `context.rs`, `dom.rs`, `dom_traversal.rs` 등). 반대 방향 `script → layout`은 없고 `script → servo-layout-api`만 있다. 즉 "layout이 script에 의존하지 않게"가 아니라 "script가 layout 구현에 의존하지 않게"가 실제 지켜지는 방향이고(주석의 문구는 의도가 반대로 읽힌다), layout은 DOM 타입을 script에서 가져온다. 그 외 구현 간 간선: `constellation → net, fonts`, `devtools → net`, `net → fonts`, `script → fonts`(총 7개). 조립 크레이트 `servo`는 38개에 의존한다.

**B. 상태 소유.** 앞선 읽기(§8.6): `Constellation`이 파이프라인·브라우징 컨텍스트 상태를 소유하고 구성요소와 IPC로 통신한다. 이번에 추가로 확인한 것은 의존 형태뿐이다. `constellation`의 의존에 `net`, `fonts`, `canvas`, `webgpu`, `background-hang-monitor`가 직접 들어 있어(Cargo) 조정자가 서비스 구현 일부를 직접 안다. (그 사용이 시작 시 생성인지 메시지 전달인지는 읽지 않음.)

**C. 오류 전파.** 이번 라운드에서는 읽지 않았다(앞선 §8.6의 `sandboxing.rs`는 자식 프로세스 생성 실패에서 패닉).

**D. 동시성.** 앞선 읽기: 멀티프로세스는 기능 플래그+런타임 옵션 이중 스위치, 채널은 `GenericSender`. 이번 라운드 추가 없음.

**E. 호환성.** 웹 표준 적합성은 WPT 연동(`tests/wpt/include.ini` 350줄)과 `tests/unit`, `tests/capi`가 존재함을 확인했다. 내용은 읽지 않았다.

**F. 테스트.** 디렉터리 구성만: `tests/{blink_perf_tests, capi, dromaeo, jquery, manual, power, unit, wpt}`. 성능(blink_perf, dromaeo), 전력(power) 테스트 디렉터리가 있는 것이 특이하나 실행·결과는 보지 않았다.

**G. 대가(우리의 해석).** (1) 단일 `script` 크레이트가 296K줄이라 계약 크레이트(`shared`)로 쪼갠 효과가 "script를 건드리지 않고 다른 구성요소를 빌드"에 한정된다: layout이 script를 직접 의존해 script 변경이 layout 재빌드를 부른다(빌드 시간은 미측정). (2) 의존 역전의 의도(문서 주석)와 실제 방향이 일치하지 않는 부분이 있어 경계 규칙을 도구(예: `cargo deny` 규칙)로 강제하는지가 관건인데 `deny.toml`은 읽지 않았다. (3) 입차수 상위가 `base`·`malloc-size-of`처럼 횡단 관심사 크레이트라 변경 파급이 크다.

## 5. matrix-rust-sdk (`037f3f19…`)

**읽은 범위:** `ARCHITECTURE.md` 전체, 크레이트 11개의 줄 수와 내부 의존(각 `Cargo.toml`의 `matrix-sdk*`·`ruma*` 항목 grep), `matrix-sdk/Cargo.toml`의 기능 구성, 저장소 trait 선언 위치, `matrix-sdk-ui/src/sync_service.rs`의 `State` enum, `bindings/matrix-sdk-ffi/src/task_handle.rs`, `runtime.rs`(§17.3). **읽지 않은 것:** `matrix-sdk`(128,477줄)·`matrix-sdk-crypto`(74,054줄) 본문, 슬라이딩 싱크 구현, 오류 enum(`error.rs:297`은 위치만).

**A. 계층과 의존 방향.** 문서의 계층도(`ARCHITECTURE.md:3-25`)는 `common` → `store(base + store 구현)` → `crypto`·`main(matrix-sdk)` → `UI(matrix-sdk-ui)` → `bindings(matrix-sdk-ffi)` 순이다. 크레이트별 줄 수: `matrix-sdk` 128,477, `matrix-sdk-crypto` 74,054, `matrix-sdk-ui` 42,008, `matrix-sdk-base` 39,791, `matrix-sdk-indexeddb` 17,821, `matrix-sdk-common` 16,441, `matrix-sdk-sqlite` 13,383. Cargo 의존으로 확인한 방향: `base → {common, crypto, store-encryption}`, `sqlite·indexeddb → {base, common, crypto, store-encryption}`, `crypto → {common, qrcode}`, `ui → {matrix-sdk, base, common}`, `matrix-sdk → {base, common, sqlite, indexeddb, search, ffi-macros}`. 즉 `matrix-sdk`(주 크레이트)가 저장소 구현 크레이트(sqlite·indexeddb)에 의존하고 저장소 구현은 `base`에 의존한다(기능 플래그로 선택, `default`에 `sqlite` 포함, `Cargo.toml:18`). `matrix-sdk-ui`가 `matrix-sdk-ffi`에 의존하지 않고 반대(ffi → ui)인 것은 문서대로다. 문서 `ARCHITECTURE.md`는 계층 경계를 "sans I/O" 두 크레이트로 규정한다: `matrix-sdk-base`("네트워크·저장소 I/O 없음, `StateStore`·`EventCacheStore` trait과 메모리 더미 구현")와 `matrix-sdk-crypto`("E2EE 상태 머신, `CryptoStore` trait"). trait 위치를 확인했다: `StateStore` `base/src/store/traits.rs:79`, `EventCacheStore` `base/src/event_cache/store/traits.rs:42`, `CryptoStore` `crypto/src/store/traits.rs:47`.

**B. 상태 소유.** `matrix-sdk-ui`의 `SyncService`는 "두 개의 하위 싱크(방 목록·암호화)를 한 단위로 관리하는 supervisor"다(`sync_service.rs:115-121`). 상태는 `State { Idle, Running, Terminated, Error(Arc<Error>), Offline }`(`:65-100`)이고 `Error`를 `Arc`로 싸서 `State`를 `Clone`이면서 가볍게 한다(주석 `:88-91`). `Offline`은 서버 동기화 실패 시 `/_matrix/client/versions`를 주기적으로 확인해 200이면 `Running`으로 돌아가는 상태다(`:93-100`, `with_offline_mode` 설정 시만). 이 수명 주기는 모바일 앱의 백그라운드·네트워크 변화를 코어가 상태 머신으로 흡수하는 예다. FFI에서는 `TaskHandle { handle: JoinHandle<()> }`(`task_handle.rs:23-25`)가 `cancel()`(= `abort()`)을 노출하고 `Drop`에서 `cancel()`을 호출한다(`:49-53`): 호스트가 핸들을 놓으면 작업이 중단된다는 규칙을 `Drop`으로 강제한다.

**C. 오류.** 크레이트별 오류 enum(`matrix-sdk/src/error.rs:297`)은 위치만 확인했고 변환 규칙은 읽지 않았다. FFI 쪽 `uniffi::Error` 34건(§17.2)과의 대응은 미확인.

**D. 동시성.** `matrix-sdk-ffi`는 tokio 핸들을 `get_runtime_handle()`로 얻어 `spawn`한다(§17.3). wasm 변형에서는 같은 이름의 더미 `Handle`로 같은 호출 코드를 컴파일한다: 플랫폼 차이를 trait이 아니라 `cfg` 아래 같은 이름의 타입으로 감춘다(`runtime.rs`). 취소는 `JoinHandle::abort()`이므로 협조적 종료가 아니다(진행 중인 쓰기가 어디서 끊기는지는 미확인).

**E. 호환성·버전.** 문서와 코드가 어긋난 곳: `ARCHITECTURE.md`는 `bindings/matrix-sdk-crypto-ffi/`를 "`wasm-bindgen`으로 웹용 FFI"(Element Web 등, 2024-11-07 기준)라고 서술하지만 실제 `bindings/matrix-sdk-crypto-ffi/Cargo.toml`은 `crate-type = ["cdylib", "staticlib"]`이고 `uniffi`(cli 기능)에 의존한다(`:16,49`). 문서의 날짜 이후 바뀌었거나 문서가 낡았다(어느 쪽인지는 이력이 없어 미확인). 또 `sync_service.rs:58-60`의 문서 주석은 "애플리케이션이 `Running`에서 시작한다"고 쓰지만 같은 파일의 `State::Idle` 주석은 "한 번도 시작되지 않았거나 중지됨"이라 서로 맞지 않는다(주석 내부 불일치). 저장소 trait마다 공용 통합 테스트 trait(`StateStoreIntegrationTests`, `EventCacheStoreIntegrationTests`)를 제공해 새 저장소 구현이 같은 테스트를 상속하게 한다(`store/integration_tests.rs:73`, `event_cache/store/integration_tests.rs:201`).

**F. 테스트.** `crates/`에서 `#[test]`·`#[async_test]`·`#[tokio::test]` 줄이 3,317(grep). 통합 테스트는 `testing/matrix-sdk-integration-testing/`에서 Synapse를 docker-compose로 띄워 돌린다(`ARCHITECTURE.md`). 스냅샷 테스트용 `insta`는 프로파일에서 확인(`Cargo.toml`, §17.3). 실행은 하지 않았다.

**G. 대가(우리의 해석).** (1) sans-I/O 코어 + 저장소 trait + 통합 테스트 trait 조합은 백엔드 추가 비용을 낮추지만 `matrix-sdk`가 구현 크레이트에 의존하는 모양은 계층도와 다르다(의존이 "선택적"이어도 `default` 기능에 포함). (2) `matrix-sdk` 단일 크레이트가 128K줄이고 `-ui`가 42K줄로 UI 편의 계층까지 SDK가 소유한다: 호스트 앱이 코드를 덜 짜는 대신 SDK 변경이 앱 동작에 직접 영향한다. (3) `abort()` 기반 취소는 단순하지만 정리 작업이 필요한 작업에는 부적합할 수 있다(추정).

## 6. application-services (Mozilla) (`c30bf768…`)

**읽은 범위:** 컴포넌트 크레이트의 의존 그래프와 줄 수(Cargo.toml 파싱), `docs/adr/` 11개 목록, ADR 0010(async 브리지)·0002(DB 손상)·0003(Swift 패키징) 머리, `components/support/sql/src/open_database.rs`의 손상 판정, `TaskRunner` 검색, §17.3의 viaduct·프로파일. **읽지 않은 것:** `places`·`logins`·`sync15` 본문, `megazords/` 내부, ADR 0001·0004–0009의 본문, `docs/design/`.

**A. 계층과 의존 방향.** 기능 컴포넌트(`places` 28,089줄, `nimbus-sdk` 27,382, `nimbus-fml` 22,403, `suggest` 19,776, `autofill` 12,440, `sync15` 11,894, `fxa-client` 10,788, `logins` 9,595 …)가 `components/support/*`의 횡단 크레이트에 의존한다. 입차수: `error-support` 37, `viaduct` 18, `sql-support` 13, `interrupt-support` 12, `remote_settings`·`rc_crypto`·`sync15` 각 8, `sync-guid` 7. `logins`·`places`·`autofill`·`tabs`·`webext-storage`는 `sync15`(동기화 프로토콜)와 `sql-support`(DB)를 공유한다. 컴포넌트끼리의 직접 간선은 `fxa-client → sync15`, `search`·`suggest`·`nimbus-sdk → remote_settings`, `ads-client`·`push`·`merino → viaduct` 정도다. 즉 "공통 하부 + 수평 컴포넌트"의 얕은 계층이고 컴포넌트 사이 순환은 이 표본에서 보이지 않는다(전체 순환 검사는 하지 않음). 이 계층은 "하나의 앱에 모든 컴포넌트를 묶는 `megazords`"(`full`, `ios-rust`, `cirrus`, `nimbus-experimenter`)로 다시 합쳐 배포한다(내부 미확인).

**B. 상태 소유.** 컴포넌트마다 "Store" 객체가 DB를 소유한다(예: `LoginStore`는 생성자가 SQLite를 즉시 열고 `SuggestStore`는 지연해서 연다, ADR 0010 본문). 네트워크는 `viaduct::Backend`를 호스트가 등록한다(§17.3, `backend.rs:15,19`).

**C. 오류.** 크레이트 입차수 1위가 `error-support`(37)다: 컴포넌트가 공통 오류 도구를 쓴다(내용은 읽지 않음). DB 열기 오류 중 `ErrorCode::DatabaseCorrupt | NotADatabase`만 `Error::Corrupt`로 분류하고(`open_database.rs:63-65`), 이는 ADR 0002의 결정(A2: 열 때만 알려진 손상 오류와 비교, B1: 파일을 지우고 다시 만든다)과 일치한다. 삭제 실패는 별도 오류(`:53`).

**D. 동시성·비동기.** ADR 0010(Accepted, 2026-10-14, 의견 마감 2026-11-10): 현재 방식은 "동기·블로킹 Rust 함수를 UniFFI로 노출하고 앱 계층에서 async로 감싼다"인데 어느 함수를 감싸야 하는지 모호하고(취소 함수·빌더·생성자), 데스크톱은 C++ glue의 TOML 설정으로 별도 처리하며, 대기 중에도 스레드를 점유한다는 세 문제를 든다. 제안: `TaskRunner` trait(`run(&self, task: Arc<dyn Fn()>)`)을 앱이 구현(Kotlin `Dispatchers.IO`, Swift 전역 큐, 데스크톱은 Rust 구현)하고 Rust에 `spawn_blocking`을 둔다. 코드에는 `TaskRunner`가 없다(`components` 아래 `.rs`·`.udl` 검색 0건): 결정은 있으나 이 HEAD에는 구현이 없다. `async fn`이 있는 파일은 `logins/src/store.rs`, `db-crypto/src/encryption.rs`, `viaduct*`뿐이다(§17.3의 24곳). `tokio`는 `viaduct-backend-rust`에만 있다.

**E. 호환성·배포.** UDL 파일 13개와 매크로(`uniffi::export` 79)를 혼용(§17.2), UniFFI는 git rev 고정(`Cargo.toml:169`, 주석: 0.31 기반 실험적 ffi). ADR 0003: iOS 배포를 Carthage 프레임워크에서 Swift 패키지로 바꾼 사유로 M1(Apple Silicon) 비호환 등을 든다. ADR 0006: 신속 릴리스와 모노레포로의 이동. 즉 결정 근거가 기록으로 남아 있다.

**F. 테스트.** 이번 라운드에서는 읽지 않았다(`.circleci`, `taskcluster/`, `testing/` 디렉터리가 있다는 것만 확인).

**G. 대가(우리의 해석).** (1) 컴포넌트 단위로 Store가 DB를 소유하면 격리는 쉽지만 앱 하나가 컴포넌트 수만큼 DB와 스레드 정책을 가진다(ADR 0010의 문제 의식). (2) 손상 복구를 "열 때만, 삭제"로 단순화해 데이터 손실 위험을 알려진 오류 코드로 제한했다(ADR이 근거를 "보수적으로 식별하므로 삭제 확신이 높다"로 적음). 그 판정이 열린 뒤의 손상에는 적용되지 않는 한계(C안 3번 옵션은 채택 안 함)가 따른다. (3) 호스트별 async 브리지를 앱에 맡긴 현재 구조는 iOS에서 이슈의 원인이었다고 ADR이 적는다(자체 서술, 우리가 확인한 것은 아님).

## 7. gst-plugins-rs (`cf2f3b28…`)

**읽은 범위:** 최상위 구성(플러그인 분류 디렉터리, `meson_options.txt`, `ci/`), `generic/threadshare`의 `runtime/mod.rs`·`executor/mod.rs`·`reactor.rs`·`scheduler.rs`·`context.rs` 머리와 선언부, 플러그인 정의 매크로 수, 크레이트 형태(`crate-type`). **읽지 않은 것:** `net/rtp`(86,631줄)·`net/ndi` 본문, `threadshare` 요소 구현(`udpsrc`, `queue` 등), 스케줄러의 실제 throttling 알고리즘, 테스트 내용.

**A. 계층과 의존 방향.** 저장소는 분류 디렉터리(`analytics`, `audio`, `generic`, `mux`, `net`, `text`, `utils`, `video`, `plugins`)에 83개 크레이트를 두고 플러그인마다 독립 크레이트다(`plugin_define!` 82곳). 각 플러그인 크레이트는 `crate-type = ["cdylib", "rlib"]`(`generic/threadshare/Cargo.toml:61`, `net/rtp/Cargo.toml:59`)로 GStreamer가 동적 로드하는 C ABI 플러그인과 Rust 라이브러리 양쪽으로 쓰인다. 빌드는 `meson`과 `cargo_wrapper.py`가 잇고 플러그인별 meson 옵션이 `auto` 기능이다(`meson_options.txt`). 즉 "플러그인 = 배포 단위 = 크레이트"로 일치하고 플러그인 간 Rust 의존은 `sdp-types-gst`·`version-helper` 같은 소수 공용 크레이트를 통한다(전체 간선은 파싱하지 않음).

**B. 상태 소유.** `threadshare` 문서(`runtime/mod.rs:9-35`): "많은 GStreamer 요소가 내부에서 OS 스레드를 만든다. 스트림이 많은 응용에서는 스레드 수 때문에 컨텍스트 스위치·스케줄러 오버헤드·대기 스레드로 효율이 떨어진다"는 문제 의식에서, 여러 요소가 적은 수의 OS 스레드를 공유하는 경량 스레딩 런타임을 만든다. `Context`는 이름(`Context::acquire(context_name, wait: Duration)`, `executor/context.rs:148`)으로 식별되고 같은 이름을 얻으면 같은 스레드를 공유한다(이 공유 규칙은 이름 기반 획득이라는 데까지만 확인, 읽지 않은 구현 부분 있음). 요소 구현은 `PadSrc`·`PadSink`를 쓴다.

**C. 오류.** 이번 라운드에서는 읽지 않았다.

**D. 동시성.** 실행기는 smol 계열을 기반으로 한 자체 구현이다: `reactor.rs:2` "This is based on https://github.com/smol-rs/async-io", 문서 `runtime/mod.rs:25`도 smol 생태계 기반이라 적는다. 스케줄러는 `enum Scheduler { Blocking(Blocking), Throttling(ThrottlingHandleWeak) }`(`scheduler.rs:34-37`)이고 `Context::acquire`가 `wait`(Duration)으로 throttling 스케줄러를 시작한다(`context.rs:158-163`). `wait_duration()`은 컨텍스트가 모으는 대기 시간(`:180`)이다. 즉 지연을 `wait`만큼 허용해 깨우기를 묶는 방식이다(동작 확인은 안 함, 이름과 인자 기준의 추정). `executor/` 하위 `unsafe {`는 `async_wrapper.rs` 10, `scheduler.rs` 1, `task.rs` 1.

**E. 호환성.** 플러그인 ABI는 GStreamer C 플러그인 규약이고 저장소에 `validate-plugins/`와 `ci/check-documentation-diff.py`, `ci/check-readme-against-plugins-list.py`가 있다(내용은 읽지 않음). 문서 목록과 플러그인 목록의 일치를 CI가 확인하는 구조로 보인다(추정).

**F. 테스트.** `generic/threadshare/tests/`에 요소별 통합 테스트(`appsrc.rs`, `queue.rs`, `proxy.rs`, `pad.rs`, `pipeline.rs` 등)가 있다. 내용과 실행은 읽지 않았다.

**G. 대가(우리의 해석).** (1) 스레드 공유는 스트림 수가 많은 서버·게이트웨이 시나리오에서 이득이라고 저자가 서술하지만(문서 링크의 발표·블로그가 근거, 우리는 측정하지 않았다) TV 단말처럼 스트림이 적은 환경에서의 이득은 근거가 없다. (2) 자체 실행기는 `unsafe` 12블록과 smol 파생 코드를 저장소가 직접 유지해야 한다. (3) 플러그인을 `cdylib`로 배포하므로 Rust 쪽 타입이 GStreamer ABI 경계를 넘지 않는다는 제약이 있다. (4) 이 저장소의 `AGENTS.md`는 AI 에이전트가 MR·이슈·댓글을 올리는 것을 금지하고 AI가 쓴 MR 설명을 금지한다: 오픈소스 기여를 계획하면 지켜야 할 규칙이다.

## 8. rav1d (`1cdd0406…`, 2026-09-19)

**읽은 범위:** README·`Cargo.toml` 기능·프로파일, `src/lib.rs` 머리, `doc/retranspile.md`·`retranspile.sh` 앞부분, 디렉터리 구성(`tests/`, `tools/`, `doc/`), `src/disjoint_mut.rs`·`ffi_safe.rs` 머리(§17.4). **읽지 않은 것:** 디코더 본문(`decode.rs`, `ipred.rs`, `itx_*`), 어셈블리, `tests/checkasm`·`libfuzzer` 내용, 스레딩 구현(`thread_task`), 성능.

**A. 계층.** 이 저장소는 단일 크레이트(`rav1d`, `crate-type = [staticlib, rlib]`)이고 `tools/`의 `dav1d` CLI가 두 번째 크레이트다. 모듈 61개를 한 `src/lib.rs`에서 선언한다. 계층 분리는 크레이트가 아니라 모듈 단위다: 입력 파싱·디코드·재구성(`ipred`, `itx`, `cdef`, `lr`, `filmgrain`, `mc`)·루프 필터·출력. 어셈블리 91개는 `src/arm/`·x86에 두고 `asm` 기능으로 선택한다. `src/`에는 C 원본 `.c` 45개와 `.h`가 같이 남아 있다("retranspile" 때문으로 읽히나 빌드에 쓰이는지는 읽지 않았다).

**B. 상태 소유와 경계 타입.** 병렬 디코딩을 위해 서로소 영역을 동시에 가변 대여하는 `DisjointMut`(`src/disjoint_mut.rs`)와 `AlignedVec`, `CArc`·`CBox`(`c_arc.rs`, `c_box.rs`, C 호환 소유 래퍼 추정)가 핵심 경계 타입이다. `FFISafe<'a, T>`(`ffi_safe.rs`)는 Rust 호출자 → `extern "C" fn` 포인터 → Rust 피호출자로 참조를 왕복시킨다(어셈블리 호출 규약을 맞추는 용도로 읽히나 호출부 미확인).

**C. 오류.** `src/error.rs`가 있다는 것만 확인했다(내용 미확인). `[profile.dev] panic = "abort"`.

**D. 동시성.** 읽지 않았다(`unsafe`·`DisjointMut` 사용처를 추적하지 않음).

**E. 이식·호환성·버전.** `doc/retranspile.md`: C 상위(dav1d) 변경을 따라가는 절차가 문서화되어 있다. C를 고치고 `retranspile.sh transpile`로 c2rust(`../c2rust-for-rav1d`, 브랜치 `perl/c11_atomics`를 직접 clone해 빌드)를 돌린 뒤, 함수별로 새 버전과 `initial-transpile` 대비 diff를 만들어 **사람이** 기존 Rust 함수에 diff를 수작업으로 이식하고 `commit`·`cleanup`한다. 즉 "한 번 번역하고 끝"이 아니라 "상위 C와 동기화를 유지하는 재변환 파이프라인"이 이식 설계의 일부다. 툴체인은 `nightly-2026-02-05`로 고정(`rust-toolchain.toml`), README는 stable로 x86·x86_64·aarch64 라이브러리를 빌드할 수 있다고 쓴다.

**F. 테스트.** `tests/checkasm/`(C 소스 `cdef.c`, `filmgrain.c`, `ipred.c`, `itx.c` 등과 `arm/`), `tests/libfuzzer/`, `tests/dav1d_argon.bash`, `tests/dav1d-test-data/`. `checkasm`은 dav1d 원본의 "어셈블리와 C 구현 결과 일치" 검사 계열로 보이나 rav1d에서 어떻게 쓰는지는 읽지 않았다.

**G. 대가(우리의 해석).** (1) `lib.rs`에서 `#![expect(clippy::…)]`로 억제하는 린트가 약 55개다(`clippy::` 출현 55줄): c2rust 출력 스타일을 유지해 상위 diff 이식을 쉽게 하는 대신 린트 위반을 쌓아 둔 상태로 읽힌다(의도는 주석으로 확인하지 못함). (2) 어셈블리 91개 유지로 성능 경로는 유지하지만 "메모리 안전" 범위가 어셈블리까지는 미치지 않는다. (3) 안전한 병렬 접근(`DisjointMut`)은 디버그에서만 검사하는 설계라 릴리스에서 위반이 있어도 잡지 못한다(문서 주석의 "debug mode ... checked" 서술에 근거, 릴리스 동작은 코드로 확인하지 않음).

## 9. 비교표와 설계 결론

위 §1–8을 한 표로 모은다. 각 칸은 해당 절의 근거를 요약한 것이고 "—"는 이번에 읽지 않은 칸이다.

| 항목 | Mullvad | kov/curl | Binder | Servo | matrix-sdk | app-services | gst-plugins-rs | rav1d |
|---|---|---|---|---|---|---|---|---|
| **계층 구분 방식** | 크레이트 접두어(`mullvad-`/`talpid-`), 의존 방향 일방향(예외 1) | 코어가 trait 정의, 백엔드 크레이트가 구현, 조립 크레이트 1 | 모듈 1개 + `kernel` 추상화 | 계약 크레이트 17개(`shared`) + 구현 | sans-I/O 코어(`base`,`crypto`) + 저장소 trait + 구현 | 횡단 `support/*` + 수평 컴포넌트 | 플러그인 = 크레이트(`cdylib`) | 단일 크레이트, 모듈 61개 |
| **가장 큰 단위** | `mullvad-daemon` 24,178줄(`lib.rs` 3,759) | `curl-core` 286,600줄 | `process.rs` 1,880줄 | `servo-script` 295,994줄 | `matrix-sdk` 128,477줄 | `places` 28,089줄 | `net/rtp` 86,631줄 | `src/` 55,099줄 |
| **의존 역전을 쓰는가** | 부분(방향만) | 예(trait + feature 조립) | 해당 없음 | 의도 있음, 실제는 layout→script 존재 | 예(`StateStore` 등) | 예(`viaduct::Backend`) | 해당 없음 | 해당 없음 |
| **상태 표현** | 터널 상태 enum + 단일 이벤트 루프 | 세대 키 + 타입스테이트 | `LockedBy` + RAII `Allocation` | Constellation 조정자 | `SyncService::State` enum(Offline 포함) | Store 객체(DB 소유) | `Context`(이름 기반 공유 스레드) | `DisjointMut` |
| **오류 모델** | 계층별 `thiserror` + `display_chain` | C ABI 코드 + Rust 오류, 할당 실패도 오류 | 프로토콜 오류 `BinderError`(`#[track_caller]`) | — | enum(위치만) | DB 손상 분류(`Corrupt`) | — | — |
| **동시성·취소** | tokio, 무한 큐, `Weak` 송신자 | 런타임·스레드 없음, 앱이 이벤트 루프 | 스핀락 + 락 순서 주석, trylock | 멀티프로세스 이중 스위치 | tokio 핸들 + `abort()` + `Drop` 취소 | 호스트 `Backend` 등록, async는 ADR만 | 자체 실행기(smol 파생) + throttling | — |
| **영속화·버전** | `AtomicFile` + 마이그레이션 v1–v16 | — | — | — | 저장소 trait + 공용 통합 테스트 trait | DB 손상 → 삭제 후 재생성(ADR 0002) | — | — |
| **테스트 구조** | 마이그레이션 스냅샷 + 버전 일치 | 이식 단위 테스트 + 체커 + 토처(`CURL_MEMLIMIT`) | `#[test]`·kunit 0건 | WPT 등(내용 미확인) | 3,317건 + Synapse 통합 | — | 요소별 통합 테스트 | checkasm·fuzz 디렉터리 |
| **결정·차이 기록** | `architecture.md`(일부 작성 메모 상태) | `DESIGN.md`·`DIVERGENCE.md`(59소제목)·`SCOPE.md` | 주석 | Servo book(외부) | `ARCHITECTURE.md` | ADR 11개 | `AGENTS.md`·README 검사 CI | `doc/retranspile.md` |
| **문서-코드 불일치** | `Mullvad vs talpid` 절 미완 | — | — | `layout-api` 주석 의도와 실제 의존 방향 | `crypto-ffi` 서술, `State` 주석 | ADR 0010 Accepted이나 구현 없음 | — | — |

### 9.1 이 표에서 읽히는 설계 결론 (우리의 해석, 근거 저장소 수 표기)

1. **"계약은 얇게, 구현은 한 덩어리"가 반복된다(4개 저장소).** kov/curl(trait은 `curl-core`, 구현은 별도 크레이트이나 `curl-core` 자체가 286,600줄), Servo(계약 17개, `script` 296K줄), matrix(`matrix-sdk` 128K줄), Mullvad(`mullvad-daemon` 24K줄). 경계는 "변경이 퍼지는 방향"을 제한하지만 중심 크레이트가 커지는 것은 막지 못한다. 중심이 커지는 대가(빌드 시간, 변경 파급)는 측정하지 않았다.
2. **의존 역전은 Cargo로 강제되는 부분과 주석으로만 의도된 부분이 갈린다.** kov/curl은 코어가 백엔드를 모르고(Cargo로 확인), matrix는 `base`가 저장소 구현을 모른다. 반면 Servo `layout-api` 주석("script에 의존하지 않게")과 달리 `servo-layout → servo-script`가 있다. 의도를 도구(`cargo deny`, 아키텍처 테스트)로 고정하는 곳은 이번에 읽은 8개 중 확인하지 못했다.
3. **"드롭하면 취소"가 서로 다른 저장소에서 따로 나온다(2개).** matrix `TaskHandle`의 `Drop → cancel() → JoinHandle::abort()`, kov/curl의 "기다리는 쪽이 소유하는 해석 객체는 드롭하면 스스로 철회"(`DESIGN.md` Ownership). 취소를 API 호출이 아니라 소유권으로 표현한다. 단 matrix는 `abort()`라 협조적 정리가 없다.
4. **저장소·백엔드 trait에는 공용 테스트를 함께 제공한다(matrix 확인, kov/curl은 C 테스트 이식으로 유사).** matrix는 `StateStoreIntegrationTests`·`EventCacheStoreIntegrationTests` trait으로 새 구현이 같은 테스트를 상속한다.
5. **영속 상태의 호환성 전략이 서비스마다 다르다.** Mullvad는 N→N+1 연쇄 마이그레이션(롤백 미확인), app-services는 DB 손상 시 삭제·재생성(ADR 0002), matrix는 저장소 trait로 구현 교체. 정답이 아니라 "복구 가능한 데이터인지"에 따른 선택이다.
6. **성능·안전 절충을 빌드 모드로 나누는 사례가 둘이다.** rav1d `DisjointMut`(디버그 검사, 릴리스 비검사 — 문서 주석 기준), kov/curl 디버그 빌드의 불변식 전수 재계산(§7 원칙 10). 릴리스에서 검사가 빠졌을 때 위반이 드러나지 않는다는 위험은 둘 다 갖는다.
7. **이식은 일회성 번역이 아닐 수 있다.** rav1d는 상위 C 변경을 따라가기 위해 c2rust 재변환과 수작업 diff 이식 절차를 문서화했다. kov/curl은 명세를 뽑아 재설계했다. 두 방식의 선택 기준은 "상위 프로젝트가 계속 움직이는가"로 보이나 이력이 없어 둘의 결과 품질은 비교하지 못했다.
8. **문서와 코드는 8개 중 4개에서 어긋났다.** Mullvad(작성 메모), Servo(주석 의도), matrix(2건), app-services(승인된 ADR 미구현). 어긋남의 원인은 이력이 없어 알 수 없다. 문서를 CI로 대조하는 장치는 gst-plugins-rs(`ci/check-readme-against-plugins-list.py`, 이름 기준)에서만 보았다.

### 9.2 원칙 판정 갱신 (§7.1 표 대비)

| # | 기존 | 갱신 | 근거 |
|---|---|---|---|
| 1 순수 코어 + 환경 포트 | 부분·정정 | **확인(조건부)** | 코어가 포트 trait을 정의하고 구현은 별도 크레이트인 사례 4개: kov/curl, matrix(`StateStore`·`CryptoStore`·메모리 구현), app-services(`Backend`), Servo(`layout-api`). 조건: 포트가 trait이 아니라 크레이트 경계인 경우(kov/curl `curl-os`)도 있고, Servo는 의도와 실제 방향이 어긋난다 |
| 2 신뢰 경계는 한 곳 | 확인(§8.1) | 유지 | Mullvad만 코드로 확인. Binder의 신뢰 경계(ioctl)는 읽지 않았다 |
| 3 `unsafe` 격리 | 부분 | 유지 | 새 8개 중 Binder(`page_range.rs`)와 rav1d(어셈블리 포함 범위 밖)는 격리 강제 장치를 확인하지 못했다 |
| 5 재작성 순서 | 미검증 | **미검증, 단 반례 추가** | rav1d는 "번역 후 동기화", kov/curl은 "명세 재설계". "기계적 동일 → 개선" 하나로 일반화할 수 없다는 근거(원칙 문구는 이미 완화됨) |
| 8 속도는 설계 | 미검증 | **미검증** | rav1d·gst 모두 성능을 측정하지 않았다 |
| 9 생태계 재사용 | 미검증 | **미검증** | InfluxDB 미clone |

**후보 원칙(아직 §5에 넣지 않음):** (12) 계약과 구현을 크레이트로 가르되 중심 크레이트가 커지는 비용을 인정한다(위 결론 1·2, 4개 저장소). (13) 취소는 소유권으로 표현한다(결론 3, 2개). (14) 결정과 차이를 코드 옆에 기록하고 문서-코드 대조를 CI에 넣는다(결론 8: 기록 존재 3개 — kov/curl, app-services, matrix; CI 대조 1개). 저장소 수가 2–4개라 "원칙"이라기보다 "관찰된 패턴"으로 쓴다.

### 9.3 이번에도 읽지 못한 것

- 8개 모두 빌드·테스트를 새로 실행하지 않았다.
- Mullvad `talpid-core`의 플랫폼 구현, kov/curl `ENGINE.md` 본문과 백엔드 크레이트, Binder `thread.rs`·`transaction.rs`·`node.rs` 본문, Servo `script`·`net`·`paint` 본문, matrix `matrix-sdk`·`crypto` 본문, app-services `places`·`logins`·`sync15` 본문, gst `net/rtp` 본문, rav1d 디코더 본문.
- 변경 이력(shallow clone)이 없어 설계 변화의 원인은 모두 추정이다.

## 10. 추가 검증 (2026-12-18): 원칙 5·8·9

새로 받은 저장소(`--depth 1`): astral-sh/uv `ca3944db80ebaad0ae504156b32e6dba244c72c4`(2026-12-17), pola-rs/polars `2421d95d9525c1f97dbc360c84bd6399a2899d12`(2026-12-17), influxdata/influxdb `185688a5a813016c0d26ec10abbad2ca770670ed`(2026-10-23). 이력은 `git fetch --unshallow --filter=blob:none`으로 받았다: rav1d(8,334 커밋, dav1d 이력 포함), kov/curl(43,783 커밋, C curl 이력 포함), influxdb(49,928 커밋). influxdb는 파일명 문자 때문에 Windows에서 작업 트리 체크아웃이 실패(`core/iox_query_influxql/.../*Error during planning: limit out of range.snap`)해 `git show`·`git grep`으로 트리를 직접 읽었다.

### 10.1 원칙 5 "재작성 순서" — 이력으로 확인

**rav1d(dav1d의 Rust 포트).** Rust 작업은 2023-02-21의 `c048d92e Initial c2rust output`으로 시작한다(`git log --grep transpil`로 51개 커밋 확인). 같은 달 `e219a79f Disable asm and re-transpile`, `ea83e8f6 Hack together Rust tests`(2023-02-27)가 이어진다. 시점별 `src/*.rs` 상태(`git grep`, `unsafe`는 단어가 들어간 줄 수, `extern "C" fn`은 해당 줄 수):

| 시점 | 커밋 | `src/*.rs` 줄 | `unsafe` 줄 | `extern "C" fn` 줄 |
|---|---|---|---|---|
| 2023-03-01 | `4950b165` | 170,779 | 1,792 | 1,791 |
| 2023-06-01 | `e6687830` | 170,545 | 2,273 | 2,165 |
| 2023-10-01 | `9717d2a2` | 62,641 | 713 | 445 |
| 2024-02-01 | `1c56f79a` | 50,609 | 551 | 162 |
| 2024-06-01 | `32a89d3a` | 50,428 | 484 | 140 |
| 2025-01-01 | `8e1a34ec` | 49,559 | 479 | 145 |
| 2025-09-01 | `16d897f3` | 54,304 | 508 | 154 |
| 2026-09-01 | `d3d1cd67` | 54,905 | 506 | 154 |

읽기: (1) 기계 변환 직후에는 8비트·16비트 템플릿이 펼쳐져 줄이 17만이고 변환된 `extern "C" fn`이 그대로다. (2) 2023-06 → 2023-10 사이 줄이 6만으로 줄어든다(중복 제거로 추정, 해당 커밋 군은 읽지 않았다). (3) 2024년부터 `unsafe` 줄은 약 480~510에서 평탄하고 `extern "C" fn`도 140~154에서 멈춘다: 0으로 수렴하지 않는다. 커밋 저자 시간(author date)은 재기반(rebase)으로 순서가 섞여 월별 커밋 수 분포는 인용하지 않는다. 결론: 이 사례는 "기계적 동일 변환 → 구조 개선" 순서를 이력이 보여 준다(원칙 5의 원래 표현에 부합). 단 "동일성"을 보장한 방법은 이력의 첫 달 커밋(`Hack together Rust tests`)까지만 확인했고 상위(dav1d) 동기화 절차는 §8(E)와 같다.

**kov/curl(C curl의 Rust 재작성).** 저장소에 C curl 전 이력(43,783 커밋)이 있고 재작성은 2026-10-20에 시작한다. `git log --reverse` 첫 커밋들: `21ba3560d Add project guidance and the rewrite's scope decisions`, `5fdd40e46 inventory: add the pytest suite and built exports to the baseline`, `3004fa03f Take NTLM out of scope…`, `d03733b9d inventory: add a performance baseline of the C reference`, `649727d37 rust: add the Cargo workspace and its design notes`, `fea1997ee inventory: score a Rust build against the C test suite`, 그다음에야 `error kinds`, `injected clock`, `arena of generational ids`, `URL parser`, `networkless connection pool`, `Easy and the transfer state machine`가 나온다(`crates/curl-core`의 첫 커밋 순서). 즉 범위·기준선·점수 도구가 코드보다 먼저다. 줄 번역이 아니라 "오라클 먼저, 코어 부품은 의존이 적은 것부터"다. `crates/`를 건드린 커밋은 2026-10-20~2026-12-16에 2,476개이고 저자는 Gustavo Noronha Silva 2,446개, 이름이 `Claude`인 커밋 30개다(`git log --format=%an -- crates`). 저장소에 `CLAUDE.md`가 있다.

**판정:** 원칙 5는 **확인(두 가지 순서가 공존)**: rav1d는 "기계 변환 → 개선", kov/curl은 "오라클·범위 → 부품별 재설계". 한 문장으로 일반화하지 말고 상위 프로젝트가 계속 움직이는가(rav1d는 dav1d 동기화 필요)에 따라 갈린다는 해석을 "우리의 해석"으로 병기한다. 두 프로젝트의 최종 품질 비교는 하지 않았다.

### 10.2 원칙 8 "속도의 상당 부분은 설계" — 구조는 확인, 기여도는 미측정

**uv(`ca3944db…`).** 93개 크레이트, 611,043줄, `unsafe` 74블록(`uv-windows` 21 포함), `unsafe` 없는 크레이트 81개. 설계 장치를 코드로 확인했다: (a) 캐시 직렬화에 `rkyv`(`Cargo.toml:285`, 사용 파일 34개, `uv-client/src/cached_client.rs`·`httpcache/mod.rs`에 `rkyv::Archive`·`OwnedArchive` 설명: 파싱 없이 아카이브를 그대로 읽는 설계), (b) 설치 링크 방식 `LinkMode { Clone, Copy, Hardlink, Symlink }`(`uv-fs/src/link.rs:26-37`)와 실패 시 다음 방식으로 내려가는 자동 폴백 체인(`link.rs:1,225-275`), (c) `astral-pubgrub` 기반 해석기(`Cargo.toml:232`), (d) `rayon`·`tokio` 병렬. **문서와 코드가 어긋난 곳:** `BENCHMARKS.md`는 "macOS에서 reflink, Linux에서 hardlink"라고 쓰지만 `link.rs:39-51`의 기본값은 macOS·iOS·**Linux**에서 `Clone`이고 그 외 `Hardlink`다(`link.rs:15` 주석도 macOS와 Linux의 CoW라고 적음). 또 같은 문서는 "벤치마크는 macOS, Python 3.12.4, 파일시스템과 패키지 집합에 따라 크게 달라진다"고 밝히고 그림(이미지 링크)만 있어 수치를 우리가 대조할 수 없다.

**Polars(`2421d95d…`).** 46개 크레이트, 688,051줄, `unsafe` 3,304블록(+fn 1,526, impl 198), `unsafe` 없는 크레이트 17개. 상위: `polars-core` 919블록, `polars-arrow` 402, `polars-ops` 316, `polars-compute` 311, `polars-expr` 308, `polars-stream` 232. 설계 장치: 쿼리 최적화 패스 파일 35개(`polars-plan/src/plans/optimizer`: `predicate_pushdown`, `projection_pushdown`, `cse`, `slice_pushdown_*`, `join_order`, `join_runtime_filter`, `parquet_metadata_prune` 등), 별도 스트리밍 엔진 크레이트 `polars-stream`(74,177줄). 즉 "속도는 설계(지연 평가·최적화)에서 나온다"는 구조는 코드에 있지만 **같은 프로젝트가 `unsafe` 3,304블록을 쓴다**: 속도를 설계만으로 얻는 것이 아니라 안전하지 않은 코드를 대가로 쓴다는 반례가 같은 저장소 안에 있다. `AI_POLICY.md`는 AI 에이전트의 저장소 상호작용을 금지한다. 저장소에 TPC-H/PDS-H 벤치마크 정의는 이번 검색(`md`·`toml`·`py`)에서 SQL 문서와 테스트 파일만 나왔고 벤치마크 스위트는 찾지 못했다(`tools/`는 파이썬 스크립트 2개).

**판정:** 원칙 8은 **부분(구조 확인, 기여도 미측정)**. "설계"가 "언어"보다 얼마나 기여했는지는 같은 알고리즘을 다른 언어로 돌린 비교가 없어 어떤 수치로도 답할 수 없다. 시리즈 본문에서는 "설계 장치 목록 + unsafe 비용 + 측정은 독자 환경에서"로 쓰고 "N배 빠르다"는 주장은 출처 인용으로만 둔다.

### 10.3 원칙 9 "생태계 재사용이 재작성의 이유일 수 있다" — 이력으로 확인

InfluxDB 3 현재 워크스페이스는 외부 `datafusion 52.5.0`·`arrow 57.3.0`·`parquet 57.3.0`·`object_store 0.12.4`(aws·azure·gcp)·`tonic 0.14`(`Cargo.toml:140-236`)에 의존한다. `core/`(IOx 공용 크레이트, `core/README.md`가 "InfluxDB 3 Core·Enterprise·IOx가 공유"라고 설명)는 `.rs` 215,724줄이고 `influxdb3_*`·`object_store_*`·`cli_types`는 188,894줄이다(`git grep`). `datafusion`을 언급하는 `.rs`가 240개다. 이력: Rust 프로토타입 첫 커밋 `8ed3a1b44`(2020-09-08, "Initial prototype of WriteBuffer and WAL", 프로젝트명 `delorean`)의 `Cargo.toml`에 `arrow`·`datafusion`이 `apache/arrow` git rev(`62dfa114…`)로 이미 들어 있고(`git log -S datafusion -- Cargo.toml`의 첫 결과, `git show 8ed3a1b44 -- Cargo.toml`), 워크스페이스에 `delorean_tsm`·`delorean_parquet` 크레이트가 있다(`delorean_tsm`이 기존 TSM 형식을 읽는 크레이트라고 이름으로 추정, 내용은 읽지 않았다). 저장소 자체는 2013-04-11의 Go 시절 첫 커밋부터 49,928개 커밋의 이력을 가진다.

**판정:** 원칙 9는 **확인(구조 + 이력)**: 이 프로젝트의 Rust 작업은 첫 프로토타입부터 Arrow·DataFusion에 얹혀 시작했다. 단 "그것이 재작성의 이유였다"는 동기는 코드·이력만으로는 확인되지 않고 저자 서술(§3.9의 블로그·The New Stack)에 의존한다. 반례·한계: 같은 생태계(Arrow·DataFusion)의 버전 상승을 따라가는 비용(`datafusion 52.5.0`, `arrow 57.3.0`)과 `core/`의 21만 줄을 직접 유지하는 비용은 측정하지 않았다.

### 10.4 원칙 판정 최종 표

| # | 원칙 | 판정 |
|---|---|---|
| 1 | 순수 코어 + 환경 포트 | 확인(조건부) |
| 2 | 신뢰 경계는 한 곳 | 확인(Mullvad 1건, 일반화 불가) |
| 3 | `unsafe` 격리 | 부분(강제 장치 유무로 갈림, Polars 3,304블록) |
| 4 | 오라클이 설계의 일부 | 확인(구조) |
| 5 | 재작성 순서 | 확인(두 순서 공존: rav1d 기계 변환 → 개선, kov/curl 오라클 → 부품별 재설계) |
| 6 | 잘못된 상태에서는 닫는다 | 부분·정정 |
| 7 | UI 스레드는 기다리지 않는다 | 확인(Helix 1건) |
| 8 | 속도는 설계 | 부분(구조 확인, 기여도 미측정) |
| 9 | 생태계 재사용이 이유일 수 있음 | 확인(구조 + 이력), 동기는 저자 서술에 의존 |
| 10 | 릴리스/디버그 의미 차이를 테스트 | 부분 |
| 11 | 범위를 줄이는 것도 설계 | 확인 |

**남은 미검증:** 원칙 2·7은 단일 사례, 원칙 10은 kov/curl과 rav1d에서만, 원칙 8은 측정 없음. 이번 라운드도 빌드·테스트·벤치마크를 실행하지 않았다.

## 11. 원칙 2·7·10 사례 보강 (2026-12-19)

새 clone 없이 이미 받은 저장소(linux, curl, gpui, zed, rav1d, polars, uv, matrix-rust-sdk)를 읽었다. 빌드·테스트는 실행하지 않았다.

### 11.1 원칙 2 "신뢰 경계는 한 곳" — 사례 3개, 경계 형태는 다르다

| 사례 | 경계의 형태 | 코드 근거 | 한계 |
|---|---|---|---|
| Mullvad 관리 소켓 | OS 파일 권한 | §8.1(앞선 라운드): 그룹 환경 변수로 `0o760`, 기본 `0o766`, `connect_info` `None` | 호출자별 인가 없음, 권고 이력 |
| Linux Binder → 사용자 메모리 | 타입 `UserSlice`/`UserSliceReader` | `drivers/android/binder`에서 `UserSlice*` 참조 46곳, `bindings::copy_*_user` 직접 호출 0곳(`copy_from_user_slice`라는 이름의 자체 래퍼 함수 4줄만 있고 이는 `page_range.rs:535`의 `unsafe fn`). 문서: `rust/kernel/uaccess.rs`가 `UserSlice::new`를 같은 주소에 여러 번 부르면 TOCTOU가 된다는 예제를 싣는다(`:110-145`) | 타입은 접근 경로를 하나로 모을 뿐 같은 주소를 두 번 읽는 이중 가져오기(double fetch)는 호출자가 피해야 한다고 문서가 인정 |
| kov/curl 자격 증명 | 타입 `ForOrigin<T>` + 토큰 `OriginTrusted` | `crates/curl-core/src/auth/gate.rs:165` `pub struct ForOrigin<T>(T)`, 읽기는 `get(&self, _: OriginTrusted)`만(`HARDENING.md:80-93`, 사용 `auth/creds.rs:83,197`). "애플리케이션 핸들러에 닿는 문은 `deliver` 하나"(`HARDENING.md:263-268`) | 규칙은 문서이고 `deliver::rtp`처럼 예외가 문서에 남아 있다("upstream fix pending") |

추가로 kov/curl `CLAUDE.md:200-212`는 경계 규칙을 문장으로 고정한다: "신뢰 경계에서는 입력이 우리를 죽이면 안 된다. 내부 불변식 위반은 `assert`, 악의적·비정상 입력은 오류로 거부한다. 경계에서 검증하고 그 뒤에서는 단언한다". `HARDENING.md`는 소제목 패턴 약 25개이며(`### The peer does not choose how long we work`, `### Lengths come from the thing they measure` 등) 입력 크기 상한 상수 `MAX_*`가 `curl-core/src`에 74곳 있다(`grep`). **판정: 확인(3건)**. 단 "한 곳"의 의미가 소켓 권한, 타입, 타입+문서 규칙으로 다르고, 세 곳 모두 경계가 완전하다는 보증은 아니다.

### 11.2 원칙 7 "UI·이벤트 스레드는 기다리지 않는다" — 도구로 강제하는 곳과 어기는 곳

- **Zed — 강제:** `clippy.toml`의 `disallowed-methods`가 `std::process::Command::{spawn, output, status}`를 막고 사유를 "현재 스레드를 알 수 없는 시간 동안 막을 수 있다"로 적으며 `smol::process`로 대체하게 한다. `smol::Timer::after`도 "테스트에서 비결정성"이라는 사유로 막는다(`zed/clippy.toml`). 비동기 `block_on`은 `gpui` 실행기에서 "`block_with_timeout`을 고려하라"는 문서와 함께 노출된다(`gpui/crates/gpui/src/executor.rs:428-443`).
- **Zed — 반례:** 같은 저장소의 비테스트 UI 코드가 `block_on`을 쓴다: `crates/agent_ui/src/profile_selector.rs:473` `self.foreground.block_on(match_strings(…))`, `threads_archive_view.rs:1365,1390` `gpui::block_on(match_siblings(…))`·`fuzzy::match_strings`(두 파일 모두 `#[cfg(test)]` 모듈보다 앞쪽 줄). 후보 문자열 매칭을 백그라운드 실행기에 넘기고 포그라운드에서 완료를 기다리는 형태로 읽히나 소요 시간·상한은 확인하지 못했다. 전체 `block_on` 호출은 77개 파일에 걸쳐 있다(`grep`, 테스트 포함).
- **matrix-rust-sdk — FFI에서 `block_on` 부재:** `bindings/matrix-sdk-ffi/src`의 `block_on`은 wasm용 더미 핸들 정의(`runtime.rs:81-85`) 하나뿐이고 나머지 FFI는 `spawn`+`TaskHandle`로 호스트에 돌려준다. 호스트가 메인 스레드에서 부르는 호출이 어떤 것이 동기인지는 `uniffi::export` 함수별로 읽지 않았다.
- **sdk-internal(Bitwarden):** `bitwarden-uniffi`·`bitwarden-ffi`에서 `block_on`·`spawn_blocking` 검색 0건(`grep`). `async_runtime = "tokio"` 46곳(앞선 §17.2).
- **Helix(앞선 §7.1):** 용량 128 bounded 채널 + `try_send` 실패 시 10ms 대기 후 드롭.

**판정: 확인(Helix·Zed 도구 강제·matrix), 단 Zed에 반례 3곳**. "기다리지 않는다"가 원칙이지만 도구가 막는 것은 프로세스 생성 같은 특정 호출이고 `block_on`은 막지 않는다.

### 11.3 원칙 10 "릴리스/디버그 의미 차이를 테스트" — rav1d만 양쪽을 돌린다

- **rav1d(확인):** `Cargo.toml:53-56`은 `opt-dev` 프로파일을 "디버그 빌드는 테스트가 느리니 디버그 어서션을 유지하면서 `opt-level = 1`로 최적화한다"는 주석과 함께 둔다. CI 매트릭스가 같은 `meson test` 스위트를 `release`, `release-no-asm`, `opt-dev`(x86, `timeout_multiplier` 3)와 macOS aarch64의 `release`·`release-no-asm`·`debug`(`timeout_multiplier` 3)로 돌린다(`.github/workflows/build-and-test-x86.yml:17-19,55-61`, `build-and-test-aarch64-darwin.yml:11-14`). 즉 `DisjointMut`의 디버그 전용 겹침 검사(§17.4)가 켜진 빌드와 꺼진 빌드가 같은 입력으로 돈다. `cfg(debug_assertions)` 77곳, `debug_assert*` 108곳.
- **Polars·uv(부분):** 읽은 워크플로(`test-rust.yml`의 `cargo test --all-features`, uv `test.yml`의 `cargo nextest run --locked`)는 기본(dev) 프로파일로 돌고 릴리스 프로파일 테스트 실행은 이 파일들에서 확인하지 못했다. 둘 다 디버그 전용 검사가 많다: Polars `debug_assert*` 804곳(`cfg(debug_assertions)` 117), uv `debug_assert*` 63곳(`uv-resolver/src/resolution/output.rs:246`의 `#[cfg(debug_assertions)]` 블록 등). 릴리스에서 같은 입력의 결과가 같은지는 이 CI만으로는 알 수 없다(다른 워크플로·Python 테스트 경로는 읽지 않음).
- **kov/curl(미확인):** `debug-hooks`·`test-util` 기능이 있으나(`curl-core/Cargo.toml:23-26`) 저장소 `.github/workflows`는 업스트림 C용 16개뿐이라 Rust 빌드의 CI 프로파일 구성은 확인하지 못했다.

**판정: 확인(rav1d 1건), 부분(Polars·uv는 디버그만)**. 관찰된 흔한 형태는 "디버그 검사를 많이 두되 CI는 dev 프로파일만 돈다"이고, 양쪽을 도는 프로젝트는 이번에 읽은 범위에서 rav1d뿐이다.

### 11.4 최종 판정 갱신

| # | 원칙 | 직전 | 갱신 |
|---|---|---|---|
| 2 | 신뢰 경계는 한 곳 | 확인(1건) | **확인(3건: 형태가 소켓 권한·타입·타입+문서로 다름)** |
| 7 | UI 스레드는 기다리지 않는다 | 확인(1건) | **확인(Helix·Zed 도구·matrix), Zed 반례 3곳 병기** |
| 10 | 릴리스/디버그 의미 차이를 테스트 | 부분 | **확인(rav1d 1건), 부분(Polars·uv)** |

나머지 8개(1·3·4·5·6·8·9·11)는 §10.4와 같다. **여전히 약한 곳:** 원칙 10은 양쪽 프로파일 CI를 가진 사례가 1개이고, 원칙 7은 "도구로 강제"가 Zed 한 곳이며, 원칙 2의 세 사례는 서로 다른 형태다.

## 12. 원칙 10·7 사례 추가 탐색 (2026-12-19, 사용자 요청 "사례 더 찾기")

이미 받은 저장소 전체(20여 개)를 같은 방법으로 훑었다: 워크플로의 `cargo test`·`nextest` 줄과 프로파일 인자, 모든 `Cargo.toml`의 `debug-assertions`·`overflow-checks`, 모든 `clippy.toml`의 금지 목록, 그리고 "블로킹 금지"를 말하는 주석·문서 검색(`must never block` 등). 새 clone·빌드·실행 없음.

### 12.1 원칙 10 — 프로파일 구성 사례 3건 추가

| 저장소 | 구성 | 근거 | CI에서 양쪽을 도는가 |
|---|---|---|---|
| Servo | `checked-release`(release 상속 + `debug-assertions = true` + `overflow-checks = true`, 주석: "CI용 최적화 빌드, 단 디버그 어서션 켬")와 `production`(release 상속 + `debug-assertions = false` + `lto = true` + `codegen-units = 1`) | `Cargo.toml:433-437,454-458` | 워크플로 입력의 기본 프로파일이 `checked-release`이고 선택지는 `checked-release`·`release`·`debug`·`production`(`linux.yml:11,65-67`), `mach test-unit --profile ${{ inputs.profile }}`(`linux-common.yml:179`). `production` 프로파일에서 테스트를 돌리는지는 확인하지 못함 |
| bat | MSRV 작업은 `cargo test --locked`(dev), 별도 단계가 `cargo test --locked --release`와 `--release --test assets -- --ignored` | `.github/workflows/CICD.yml:91,123,125` | 예(양쪽 프로파일). 단 bat은 `unsafe` 0이라 디버그 전용 검사 대조 의미는 약함 |
| Bun | `[profile.shim]`이 `debug-assertions = false`, `overflow-checks = false`를 명시 고정하고 주석이 이유를 적는다: "bun 자신의 프로파일과 무관하게 shim PE가 바이트 단위로 동일하도록, `rust.ts`가 환경변수로 `release`에 덮어쓰기 때문" | `Cargo.toml:205-226`. 또 `bun_asan`·`bun_debug`·`bun_fuzzilli`·`bun_hardened` 같은 cfg를 RUSTFLAGS로 켜고 `Cargo.toml`에 `check-cfg`로 등록 | CI 구성은 읽지 않음(`.github/workflows`에서 `cargo test` 5줄, release 인자 0) |
| uzu | `[profile.dev]`·`[profile.test]`에 `overflow-checks = true`, `[profile.release]`는 `lto = "thin"`만 | `Cargo.toml:262-278` | 릴리스에서 오버플로 검사가 꺼진 채 테스트를 도는 구성은 확인 못함 |

종합: 이번에 읽은 범위에서 **"릴리스급 최적화 + 어서션 켠 프로파일"을 이름 붙여 CI 기본으로 둔 곳은 Servo(`checked-release`)와 rav1d(`opt-dev`)**, 양쪽 프로파일을 모두 돌리는 곳은 rav1d·bat이다. Polars·uv·Zed·Helix 등 나머지는 읽은 워크플로가 dev 프로파일 위주다.

### 12.2 원칙 7 — 세 가지 방식으로 나뉜다

1. **정적 금지(린트):** Zed `clippy.toml`의 프로세스 생성 금지(§11.2). 추가로 sdk-internal `clippy.toml`의 `await-holding-invalid-types`: `bitwarden_crypto::KeyStoreContext`는 "`RwLock` 가드를 담고 있어 `await` 지점을 걸쳐 들고 있으면 동시성이 떨어지고 교착할 수 있다", `tracing::span::EnteredSpan`은 "`await`을 걸쳐 들면 트레이스가 틀린다"(둘 다 사유 문구 그대로 요약). UI 스레드 규칙이 아니라 **실행기를 막는 패턴**의 금지다. 또 Bun(115항목)·kov/curl(72)·Zed(13)·uv·gpui가 `disallowed-methods`로 표준 API를 프로젝트 래퍼로 돌려보내는 같은 장치를 쓴다(사유가 "블로킹"인 것은 Zed의 프로세스 생성뿐이고 Bun의 `std::fs::*` 금지는 "use bun_sys::file"만 적는다).
2. **런타임 감시:** GPUI는 포그라운드 정지를 감지하는 `hang monitor`를 두고(`gpui::App::start_hang_monitor`, `profiler/hang.rs`), Zed `crates/hang_telemetry`가 이를 소비해 "Hang Incidents" 텔레메트리로 보낸다(보고 사건 수 상한 10, 기여자 상한 8·20·512 등 상수, `hang_telemetry.rs:1-40`). Servo는 `components/background_hang_monitor`가 `transient_hang_timeout`·`permanent_hang_timeout`으로 스레드 정지를 구분하고 `HangAlert`를 구성 요소(`constellation`)에 보내며 OS별 샘플러(`sampler_linux/mac/windows.rs`)가 있다. 즉 "기다리지 않는다"를 규칙으로만 두지 않고 위반을 측정한다. 임계값(밀리초)은 읽지 않았다.
3. **오프로드 관습(코드 주석으로 확인):** Zed `language/src/syntax_map.rs:46-59`는 tree-sitter 트리 해제가 느려 `SyntaxSnapshot::drop`에서 전용 스레드(`SyntaxSnapshot::drop`)로 보낸다. `project/src/lsp_store/semantic_tokens.rs:770`은 큰 파일에서 "수백 ms 메인 스레드 정지"를 피한다. Helix는 `commands.rs:1362` "language server를 기다리는 `goto_file_impl`이 UI를 막지 않게 job으로", `helix-lsp/src/client.rs:813` "느린 서버 때문에 종료가 막히지 않는다". gpui는 macOS·Windows `system_notifications`에서 "단일 워커가 센터를 소유해 대기가 UI를 막지 않는다"(`gpui_platform_macos/src/system_notifications.rs:9`, `gpui_platform_windows/…:5`). Mullvad는 `docs/architecture.md:42`에 "한 메시지의 처리가 다른 메시지를 막으면 안 된다"를 규칙으로 쓰고 `CHANGELOG.md:1516`에 "터널 모니터를 시작하는 동안 터널 상태 머신을 막지 않는다"는 수정 이력이 있다(코드 위치는 확인하지 않음).

**판정:** 원칙 7은 **확인(복수)**: 도구 강제(Zed·sdk-internal), 런타임 감시(GPUI+Zed, Servo), 오프로드 관습(Zed·Helix·gpui·Mullvad) 세 방식이 있다. 단 §11.2의 Zed `block_on` 반례 3곳, 그리고 감시·규칙이 실제 위반을 얼마나 줄였는지는 측정하지 않았다.

### 12.3 최종 판정 (원칙 7·10)

| # | 원칙 | 직전 | 갱신 |
|---|---|---|---|
| 7 | UI 스레드는 기다리지 않는다 | 확인(Zed 반례 3곳) | **확인(방식 3가지·저장소 7곳 이상), Zed 반례 병기** |
| 10 | 릴리스/디버그 의미 차이를 테스트 | 확인(rav1d)·부분(Polars·uv) | **확인(rav1d·Servo·bat), 부분(Bun·uzu·Polars·uv)** |

**남은 약점:** 원칙 10의 "양쪽을 돈다"는 rav1d·bat뿐이고, 둘 중 디버그 전용 검사가 실제로 의미 있는 쪽은 rav1d 1곳이다. Servo는 `production` 프로파일 테스트 여부를 확인하지 못했고 Bun은 CI를 읽지 않았다.

## 13. 약한 원칙 2·8·10 재탐색 (2026-12-19, "사례 더 찾기" 2차)

새 clone·빌드·실행 없음. 저장소 사본의 문서·워크플로·측정 산출물을 읽었다.

### 13.1 원칙 8 "속도는 설계에서 나온다" — 측정된 사례 1건 추가

- **kov/curl `inventory/perf.md`(생성 파일):** 같은 C 커밋(`8f47ee1b6821`)의 C 구현과 Rust 구현을 릴리스 빌드로 8코어 aarch64 머신에서 번갈아 측정하고(2026-11-15), `tests/perf` 프로그램 10개를 각 9회 돌려 Rust/C 비율(1 미만이 Rust가 빠름)과 IQR을 표로 남긴다. 예: `base64enc` 0.79, `urlencode` 0.57, `numparser` 0.92, `snprintf` 0.96, `dateparser` 1.01, `urlparser` 1.06, `urldecode` 1.07. 스코어카드(HTTP/1.1 다운로드 등)는 1MB single 0.90, 10MB parallel 1.01, 100MB parallel 0.96처럼 대부분 1 부근이다. 즉 **"Rust가 항상 빠르다"가 아니라 "비슷하고 일부는 빠르고 일부는 느리다"를 같은 조건으로 수치화한 사례**다. 파일이 "Do not edit; regenerate"라고 밝히는 생성물이며 이 수치를 내가 재현한 것은 아니다(미실행). 스코어카드 셀 전체의 분포는 방향(1 초과가 빠름 / 미만이 빠름)이 표마다 달라 집계하지 않았다.
- **rav1d:** `benchmark.py`(커밋 구간별 `hyperfine` 측정)와 `.github/workflows/build-and-benchmark-x86.yml`(자체 호스트에서 `perf stat -r3 -- target/release/dav1d …`)이 있다. 수치 표는 저장소에서 확인하지 못했다.
- 판정: 8은 **부분 → 확인(구조 + kov/curl의 측정 표 1건, 수치 자체는 저장소 생성물 인용)**. uv·Polars의 "설계가 속도를 만든다"는 구조 확인이고 기여도 측정은 여전히 없다. 글에서는 kov/curl 표를 "측정 방법의 모범"(번갈아 실행, IQR 기재, 부하 평균 기록)으로 쓰고 결과 해석은 "동급"으로 한정한다.

### 13.2 원칙 10 — 양쪽 프로파일 CI 사례는 늘지 않았다

- 이번 라운드에서 워크플로를 20여 개 저장소에서 다시 훑었으나 새로 확인된 "디버그 검사 + 릴리스 같은 스위트" CI는 없다. helix는 릴리스 워크플로가 `--profile opt`로 빌드만 하고, Pumpkin·sdk-internal·uzu의 `--release`는 빌드·배포 용도이며 테스트 실행이 아니다.
- kov/curl은 CI가 아니라 설계 문서에서 접근한다: `DESIGN.md:384` 모든 테스트가 할당 1000회·피크 1MB로 제한되고, `debug-hooks` 기능이 C의 디버그 빌드 동작(GSS 스텁, `CURL_DEBUG` 추적)을 맞춘다(`DESIGN.md:477`, `ENGINE.md:161,503,532,636`). 이는 "디버그 빌드의 의미를 일부러 재현"하는 사례이나 릴리스에서 같은 테스트를 도는 증거는 아니다.
- 판정 유지: **확인(rav1d·Servo·bat) / 부분(나머지)**. 더 찾으려면 이 사본에 없는 저장소(예: Firefox/Android 쪽 Rust, Chromium)나 CI 비공개 설정이 필요하다.

### 13.3 원칙 2 일반화 — 경계의 세 층위로 정리

| 층위 | 사례 | 경계가 지키는 것 | 깨지는 지점 |
|---|---|---|---|
| OS가 거는 경계 | Mullvad 관리 소켓(파일 권한) | 누가 접속하는가 | 접속 후 호출자별 인가 없음 |
| 타입이 모으는 단일 입구 | Binder `UserSlice` | 어떤 코드 경로가 사용자 메모리를 읽는가 | 같은 주소 이중 읽기는 호출자 책임 |
| 타입 + 능력 토큰 | kov/curl `ForOrigin<T>` + `OriginTrusted` | 어떤 값이 어떤 조건에서 읽히는가 | 문서에 남은 예외(`deliver::rtp`) |

세 층위는 서로 대체가 아니라 겹쳐 쓰는 방어다. 일반화 문장은 "경계는 한 곳에 두되 그 한 곳의 의미(누가·어떤 경로·어떤 조건)를 명시한다"로 쓰고, 사례가 3건이라 통계적 주장은 하지 않는다. 판정은 **확인(3건, 층위 3)** 유지.

### 13.4 갱신된 판정 요약

| # | 원칙 | 직전 | 갱신 |
|---|---|---|---|
| 2 | 신뢰 경계 | 확인(3건) | 확인(3건, 층위 표 추가) |
| 8 | 속도는 설계 | 부분 | **확인(구조) + 측정 표 1건(kov/curl 생성물 인용)**, 기여도 측정은 없음 |
| 10 | 의미 차이 테스트 | 확인(rav1d·Servo·bat) | 변화 없음 |

## 14. 원칙 10 새 저장소 탐색 (2026-12-19, "새 저장소로 더 찾기")

`C:\Jerry05\GitHub\rust-verify-src5\`에 얕은 clone(`--depth 1`) 7개: tokio `acee732`, ripgrep `3e85c6c`, hashbrown `b904f42`, crossbeam `2a23da6`, rustls `8745f77`, crosvm `c6d318d`, firecracker `102366d`. 선정 이유는 동시성·메모리·보안처럼 디버그/릴리스 차이가 의미 있을 법한 라이브러리와 VMM이다. 워크플로·CI 스크립트·`Cargo.toml` 프로파일만 읽었고 빌드·테스트는 실행하지 않았다.

| 저장소 | 구성 | 근거 | 판정 |
|---|---|---|---|
| crossbeam | 같은 스위트를 dev와 `--release` 둘 다 돌리고(호스트·교차 타깃 모두), 추가로 Miri와 sanitizer(`asan`·`msan`·`tsan`, 모두 `--release`)·loom(`--release`)을 돈다 | `ci/test.sh:9-10,16-17`, `ci/san.sh:18,30,35`, `ci/crossbeam-epoch-loom.sh:11`, `ci.yml:164-187`(miri 작업). `debug_assert` 24줄 | 확인 |
| hashbrown | `ci/run.sh`가 build·test 모두 기본(dev) 프로파일과 `--release`를 각각, feature 조합별로 돈다 | `ci/run.sh:47-53`(`OP`는 `build` 또는 `test`, 34-37줄). `debug_assert` 47줄 | 확인 |
| rustls | `cargo test --locked --release --all-features --all-targets`가 주 스위트이고 doc 테스트도 `--release`. dev 프로파일은 `rustls-provider-test`만 별도로 돈다. 주석: fips 기능 세트는 Windows 때문에 `--release`가 필요하다 | `.github/workflows/build.yml:85-101`. `debug_assert` 43줄 | 부분(주 스위트가 릴리스 위주, 디버그는 일부 패키지) |
| Firecracker | 프로파일을 용도로 나눈다: `ci`(dev 상속, `panic = "unwind"`)는 clippy·단위 테스트·커버리지용, 통합 테스트는 `release` 바이너리(`panic = "abort"`, `lto`)로 돈다. 주석이 "통합 테스트는 `release` 바이너리를 돈다"고 명시 | `Cargo.toml:34-49`, `tests/integration_tests/build/test_clippy.py:25`. `debug_assert` 15줄 | 확인(같은 입력이 아니라 계층별로 프로파일이 다름) |
| tokio | 주 테스트는 `cargo nextest run --features full`(dev). Miri 작업(`rust_miri_nightly` 핀)과 `--cfg tokio_unstable` 변형이 있다. 읽은 구간에서 릴리스 프로파일 테스트는 찾지 못했다 | `ci.yml:20-21,74-126,308-412`. `debug_assert*`·`cfg(debug_assertions)` 98줄 | 부분 |
| ripgrep | `cargo +nightly test -p ignore --benches` 외에 릴리스 프로파일 테스트는 읽은 구간에서 확인 못함 | `ci.yml:266` | 부분 |
| crosvm | `.github`에는 이슈 템플릿 2개뿐이고 CI는 저장소 밖 인프라(Chromium Luci 추정, 근거 없음)여서 확인 못함 | `.github/` 파일 목록 | 미확인 |

**종합:** 이번 라운드에서 양쪽 프로파일을 같은 스위트로 도는 곳이 **crossbeam·hashbrown 2곳 추가**되어 rav1d·bat과 합쳐 4곳이다(Servo는 어서션을 켠 릴리스급 프로파일로 한 쪽). 공통점은 동시성 프리미티브·해시 테이블처럼 `debug_assert`와 최적화 의존 동작(메모리 모델, 인라인)의 차이가 의미 있는 저수준 라이브러리다. 애플리케이션 계층(tokio, ripgrep, uv, Polars)은 dev 위주였고, Firecracker는 "단위=dev(ci), 통합=release"로 계층에 따라 나눈다. 일반화 문장: **저수준 코어는 양쪽 프로파일, 애플리케이션 계층은 어서션을 켠 한 프로파일(또는 계층별 분리)**. 근거는 읽은 11곳 안의 경향이며 표본이 작다.

**판정(원칙 10): 확인(crossbeam·hashbrown·rav1d·bat, Servo·Firecracker는 변형), 부분(rustls·tokio·Polars·uv 등)**. 미확인: crosvm CI.

## 15. 원칙 8·2·7 보강 3차 (2026-12-19, "사례 더 찾기" 3차)

uv·Polars의 얕은 clone을 `git fetch --unshallow --filter=blob:none`으로 커밋 이력만 받았다(uv 11,790개, Polars 16,796개 커밋, 파일 내용은 받지 않음). 그 외는 이미 받은 사본. 빌드·테스트 미실행.

### 15.1 원칙 8 — "설계가 속도를 만든다"의 기여도를 커밋 본문 수치로

PR 본문에 측정 수치를 적은 커밋을 읽었다(작성자가 적은 값이며 내가 재현하지 않았다). uv의 성능 관련 커밋 메시지(`perf|faster|speed` 정규식)는 523개, Polars는 1,442개다.

| 커밋 | 변경의 성격 | 본문의 수치 | 비고 |
|---|---|---|---|
| uv `d3524d245` PubGrub 체크포인트 | 알고리즘·자료구조(포크 간 incompatibility arena 재사용) | 7,777패키지 해결: RSS 5.9%·4.6% 감소, 실행 2.6%·2.3% 빠름. #22770과 합치면 RSS 10.9%·8.1% 감소, 실행 4.8%·6.9% 빠름 | 6회 반복 중앙값, 기준 커밋 명시 |
| uv `08c394201` 마커 인터너 저장 축소 | 자료구조(노드 1회 저장, 캐시 키 정규화) | MTEB 내보내기 15.0% 빠름, 최대 RSS 299→191 MiB. **다른 벤치마크는 8.8%·16.3% 느려졌고 CodSpeed 시뮬레이션 비용이 5.9% 높게 보고되며 원인 미해결이라고 본문이 밝힘** | 회귀를 숨기지 않음 |
| uv `ed4f7d682` codegen unit 1 | 빌드 설정 | 바이너리 크기 −17~18%, 빌드 시간 −48~60%, 런타임 변화는 +6.4% 빠름~2.7% 느림 범위 | 설계가 아니라 빌드 설정의 효과 |
| Polars `4be4470d2` 외 | 개별 함수 최적화 | 지속시간 문자열 파싱 2~5배, `date_range` 약 10배, `.dt.weekday` 20배, `truncate` 4배 | 제목에 배율을 적는 관례. 전체 쿼리 속도에는 환산되지 않음 |

**해석(주장 범위):** 본문 수치가 있는 uv 커밋은 설계 변경(arena 재사용, 인터닝)이 **한 자릿수~십수 % 범위**의 개선을 주고, 일부 경로는 느려질 수 있음을 PR이 스스로 기록한다. Polars의 배율은 개별 연산에 대한 값이다. 따라서 "속도는 설계에서 나온다"는 **구조(원 §10)와 PR 단위 측정 습관**까지 확인이고, "Rust 재작성 자체가 X배 빠르게 했다"는 근거는 아니다(kov/curl 측정표 §13.1도 동급). 글에서는 "설계 개선의 효과는 PR마다 한 자릿수~십수 %이며 회귀를 함께 기록한다"로 쓴다.

### 15.2 원칙 2 — 경계가 흩어진 반례: Pumpkin

- `pumpkin-protocol/src`에서 "너무 길다/크다/한도 초과" 검사 문장이 51곳, 32개 파일에 흩어져 있다(`grep -E "exceeds|too long|too large"`). 예: `bedrock/network_item.rs`의 "user_data_len exceeds 1MB limit"가 `:64, 226, 331, 585`에 반복, `bedrock/client/item_stack_response.rs:96`의 "count exceeds 4096".
- 한편 패킷 전체 크기는 한 곳에서 거른다: `bedrock/packet_decoder.rs:79-113`이 `MAX_PACKET_DATA_SIZE`로 압축 해제 전후 크기를 검사하고 `.take(MAX+1)`로 읽기를 제한한다.
- 즉 "크기는 디코더 한 곳, 필드 길이는 패킷마다"의 두 층이다. kov/curl의 `MAX_*` 74개 상수·`deliver` 단일 문(§11.1)과 대비되고, 필드별 상한을 각 파일에 흩어 두면 새 패킷을 추가할 때 검사를 빠뜨릴 수 있다는 점을 설계 질문으로 삼을 수 있다. 빠뜨린 실제 사례는 확인하지 않았다.
- **원칙 2 판정 유지(확인 3건). 반례(Pumpkin)로 "경계가 한 곳"이 구현에서 자동으로 지켜지지 않는다는 한정을 추가.**

### 15.3 원칙 7 — 규칙이 실제 위반을 줄였는지

- 이 질문에 직접 답하는 근거는 찾지 못했다. Zed·Mullvad 모두 사본이 얕거나(Zed는 1커밋) 변경 이력이 규칙 시행 시점과 연결되지 않는다. Mullvad는 `CHANGELOG.md:1516`에 "터널 모니터 시작 중 상태 머신을 막지 않는다" 수정이 있다는 것까지만 확인(이전 라운드). Zed 전체 이력 clone(수 GB급)은 이번에 하지 않았다.
- **원칙 7 판정 유지(확인, 방식 3가지). 실효성은 미검증으로 남기고 글에서는 "규칙·감시를 둔다"까지만 쓴다.**

### 15.4 판정 변화

| # | 원칙 | 직전 | 갱신 |
|---|---|---|---|
| 8 | 속도는 설계 | 확인(구조)+측정 표 1건 | **확인(구조), 기여도는 PR 수치로 "한 자릿수~십수 %, 회귀 병기"까지** |
| 2 | 신뢰 경계 | 확인(3건) | 확인(3건) + 반례 1(Pumpkin) |
| 7 | UI 스레드 | 확인(3방식) | 변화 없음, 실효성 미검증 명시 |

## 16. 원칙 7 실효성 — Zed 전체 이력 확인 (2026-12-19)

Zed 사본을 `git fetch --unshallow --filter=blob:none`으로 41,322 커밋 이력까지 받았다(`.git` 112MB, 파일 내용 없이 `git log`·`git grep`·`git show`로 읽음). 빌드·테스트 미실행.

### 16.1 시점 확인

| 사건 | 커밋 | 날짜 |
|---|---|---|
| 프로세스 생성 금지 린트 + `smol` 대체 | `c69912c76a` "Forbid `std::process::Command` spawning, replace with `smol` where appropriate"(31파일, +220/−141). 본문: "std 명령은 임의 시간 동안 막힐 수 있어 태스크를 너무 오래 막을 위험이 있다" | 2025-09-26 |
| GPUI 포그라운드 hang 감시·보고 | `1861e58f98` "gpui: Journal foreground work between frames and report hang incidents" | 2026-08-19 |
| `hang_telemetry` 크레이트 분리 | `1b572a2bd0` | 2026-09-28 |
| `profile_selector.rs`의 `block_on` | `73d935330e` "Integrate scheduler crate into GPUI"(2026-01-10)가 이 파일의 `block_on` 변경에 처음 잡히고, 되돌림(`8b4ab260e6`)과 재적용(`4aa3cd07c3`)이 이어졌다. **린트 도입(2025-09) 뒤에 들어온 `block_on`이다** | 2026-01 |

### 16.2 "hang·freeze·메인 스레드 차단 수정" 커밋 비율

제목·본문 정규식 `(fix|avoid|prevent).*(hang|freeze|frozen|block(ing)? the (main|ui) thread|jank|unresponsive)`의 매치 수 / 전체 커밋 수(`git log --grep -E -i`):

| 구간 | 매치 / 전체 | 비율 |
|---|---|---|
| 2023 | 42 / 9,006 | 0.47% |
| 2024 | 64 / 7,835 | 0.82% |
| 2025 상반기 | 60 / 5,102 | 1.18% |
| 2025 하반기(린트 2025-09-26 포함) | 67 / 4,666 | 1.44% |
| 2026 상반기 | 90 / 4,858 | 1.85% |
| 2026 하반기(감시 2026-08 포함, 12월 중순까지) | 75 / 2,578 | 2.91% |

비율은 **감소하지 않고 증가**한다. 이 지표는 규칙의 효과를 재지 못한다: 정규식이 "수정 커밋을 얼마나 적었는가"를 세므로 감시·텔레메트리가 늘면 발견·수정도 늘고, 코드베이스·팀도 커졌다. 또 정규식이 거칠어 오탐·누락이 있다(수동 검토 안 함).

### 16.3 린트의 예외

- 린트 도입 전(`c69912c76a~1`)엔 `disallowed_methods` 허용 표기가 0건, HEAD엔 64곳(`#[allow(clippy::disallowed_methods)]` 등). 이 64곳은 프로세스 생성 외에 `smol::Timer::after`·`serde_json::from_reader` 금지도 포함하므로 프로세스 생성 예외 수가 아니다. 사유 문구 예: "doesn't run in the main binary"(`auto_update_helper/src/updater.rs:232,252`), "build scripts are exempt"(`cli/build.rs:1`), 테스트·eval 코드(`agent/src/tools/evals/*.rs`).
- `std::process::Command::new` 직접 호출은 HEAD에 43곳(`git grep`) 남아 있고 `crates/agent_servers/src/acp/*.rs` 등이 포함된다(허용 표기와의 대응은 하나씩 맞추지 않음).

### 16.4 결론

- **원칙 7의 "규칙이 위반을 줄였는가": 근거가 규칙의 효과를 보이지 못한다.** 린트는 도입 후에도 예외 64곳 이상(프로세스 생성 한정 수는 미확인)이 필요했고, 린트가 막지 않는 `block_on`은 린트 도입 뒤에 신규 UI 코드에 들어왔다(§11.2 반례와 연결). 감시(2026-08)는 도입 4개월이라 효과를 평가하기 이르다.
- 판정: **원칙 7 "확인(방식 3가지)" 유지, "실효성"은 "측정 불가, 린트는 예외·우회 존재, 감시는 도입 초기"로 명시.** 글에서는 "규칙은 탐지 도구와 같이 둔다, 예외는 사유와 함께 남긴다"로 쓰고 "규칙이 문제를 없앤다"고 쓰지 않는다.
