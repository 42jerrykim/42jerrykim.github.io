# 공개 Rust 프로젝트의 설계와 "Rust를 효과적으로 쓰는 법" (SW 아키텍트 관점)

작성일 2026-12-17. Jerry가 준 나무위키 "Rust로 작성된 소프트웨어" 목록을 확인하고, 아키텍처가 공개된 것을 우선해 읽었다. 표기: ✔ 이번에 직접 읽음, ○ 검색 결과·요약만 또는 읽지 못함(내용은 일반 지식이라 단정하지 않음). 직접 빌드·실행한 것은 없다. 수치는 각 출처의 주장이다. 목차 변경은 이 문서 작성 당시에는 제안이었고 이후 승인되어 반영되었다(§6).

## 1. 목록의 사실 확인 (모호한 항목)

| 항목 | 확인 결과 |
|---|---|
| Laravel | 나무위키에 "러스트 버전" 절이 있고 2026-12-01 0.1 베타 공개로 적혀 있다 ✔. [Laravel 공식 발표](https://laravel.com/blog/introducing-laravel-for-rust) ✔(벤더 글): Axum+Tokio 위에 처음부터 만든 "관용적 Rust로 재해석"이며 PHP 포트가 아니고 API가 다르다. "PHP 대비 18배 빠름"은 내부 벤치마크로 방법이 없어 **미검증**. 기존 PHP Laravel은 여전히 PHP다. |
| Bun | **Zig에서 Rust로 이식됨** ✔(나무위키 + [Bun 블로그](https://bun.com/blog/bun-in-rust), [InfoQ](https://www.infoq.com/news/2026/09/bun-ai-rewrite-zig-rust-4-months/)). v1.3.14가 마지막 Zig, v1.4.0이 첫 Rust 릴리스. C/C++ 원본이 아니라 Zig 원본이라는 점이 우리 주제와 다르지만 설계가 가장 자세히 공개된 대규모 AI 이식이다(§3.1). |
| npm | 나무위키 페이지는 읽지 못했다(○). 검색에서는 2019년 Rust-npm 백서(레지스트리 쪽 일부 서비스를 Rust로, ○)와 별개의 [pnpm 12 Rust 재작성](https://www.infoq.com/news/2026/09/pnpm-12-rust)(✔)이 나왔다. **npm CLI 자체가 Rust라는 근거는 찾지 못했다.** 목록의 "npm"이 무엇을 뜻하는지는 확인되지 않았다. |
| Tailwind CSS | 나무위키는 "Rust로 개발된 소프트웨어" 분류와 Rust 웹 프레임워크 행(Rocket, Actix, Laravel 등)을 담고 있을 뿐 **Tailwind 엔진이 Rust라는 문장은 없다** ✔. 4.0 엔진이 5배 빠르다고만 적혀 있다. 엔진 언어는 이번에 확인하지 못했다(○). |
| ohmyoshi, otonow | 1인 개발자의 2026년 서비스(VTuber 방송 알림, UGC 사이트). 나무위키: "Rust의 Axum와 React.js로 구축" ✔. otonow는 현재 공지 없이 중단 상태로 적혀 있다. 설계 교훈은 작다. |
| DroidDeck | 나무위키 읽기 실패. 검색상 안드로이드 게임 핸드헬드용 앱(Steam Deck식 조작)으로 나오며 Rust 사용 여부는 **확인하지 못했다**(○). |
| rhwp | 나무위키 읽기 실패, [DeepWiki](https://deepwiki.com/edwardkim/rhwp) ✔로 구조를 읽었다(§3.4). |
| 그 외(ArtCraft, devup ui, Obscura VPN, Ribir, freya, Boa, Ruffle, SWC, edit, 솔라나, Actix, Rocket, Leptos, AppFlowy, iced, slint) | 이번에 읽지 않았다(○). 아래 §4에서 목록의 이름만으로 단정하지 않고 "미조사"로 둔다. |

## 2. 우선순위

시리즈에 줄 교훈이 큰 순서로 깊이를 달리했다.

- **깊게 읽음(✔):** Bun, Servo(개요만), Tauri(개요만), Mullvad, Typst, Polars(블로그), uv(제3자 분석), Cranelift(regalloc2), Deno(deno_core), InfluxDB, Redox(동기만), Ruff/ty(개요만), Wasmer(2019 글), Tree-sitter(구현 문서 일부), rhwp, Helix·Zed·Alacritty(이전 라운드 또는 검색).
- **검색 결과만(○):** Alacritty 상세, slint·iced·Ribir·freya, SWC, Solana, Ruffle, Boa 등.
- 읽은 글이 개요에 그친 것은 해당 칸에 "출처에 없음"으로 적었다. 소스 코드는 읽지 않았다.

## 3. 프로젝트별 설계 분석

### 3.1 Bun (Zig → Rust 이식) — [bun.com/blog/bun-in-rust](https://bun.com/blog/bun-in-rust) ✔, [InfoQ](https://www.infoq.com/news/2026/09/bun-ai-rewrite-zig-rust-4-months/) ✔
저자는 Anthropic 직원이며 사전 공개 모델을 썼다고 밝힌다. 수치는 모두 저자 주장이다.
- **동기:** JS 값(GC)과 수동 메모리를 섞는 구간에서 use-after-free, double-free, 오류 경로 누수가 반복됐다. Zig에는 소멸자가 없어 호출처마다 `defer`가 필요했고 스타일 가이드·리뷰로는 소유권을 강제하기 어렵다고 판단했다. Rust의 borrow checker와 `Drop`이 이 부류를 컴파일 오류로 바꾼다.
- **전략:** 한 번에 전부, 기계적 포팅(Zig 구조에 가깝게, 관용적 Rust는 나중), `unsafe`는 이후 줄임.
- **준비물:** `PORTING.md`(Zig 패턴→Rust 매핑), `LIFETIMES.tsv`(구조체 필드 수명 기록), 둘 다 적대적 리뷰.
- **루프:** 파일당 구현 에이전트 1 + **diff만 보는** 적대적 리뷰어 2 + 수정 에이전트. 구현자는 리뷰하지 않고 리뷰어는 구현하지 않는다. 3개 파일로 시험한 뒤 `.zig` 1,448개 전체, git worktree 4개 × 에이전트 16.
- **경계:** 약 20%는 C++로 남는다(JavaScriptCore, uWebSockets, lshpack, lsquic, BoringSSL, SQLite). `Drop` 구현이 FFI 함수를 호출한다. C/C++–Rust 교차 LTO로 인라이닝. Rust 코드의 약 4%가 `unsafe`(약 13,000개 키워드)이고 78%는 한 줄짜리(C++ 포인터 하나, C 호출 하나).
- **크레이트:** Zig의 단일 컴파일 단위를 약 100개 크레이트로 쪼개되 순환 의존을 풀기 위해 코드를 새 배치로 분류해 리팩터링했다. `cargo check` 오류 약 16,000개를 크레이트별로 나눠 64 에이전트가 처리.
- **검증:** **TypeScript로 쓴 테스트 스위트(약 6만 개, expect 130만 회)가 구현 언어와 독립된 오라클**이다. 매 커밋 ASan, Fuzzilli, 누수 테스트, 일부 Miri. 이식 후 보안 리뷰 11회와 24/7 퍼징(PR 약 15건). 원본과의 공식 차분 테스트는 글에 없다.
- **결과(주장):** 6,502 커밋, +1,009,272줄, 약 $165,000(API 환산), 사람이면 3명 1년으로 추정. 처리량 +2~5%, 바이너리 약 20% 감소, 2,000회 `Bun.build()` 메모리 6,745 MB→609 MB(기존에 빌드당 약 3 MB 누수).
- **어려움:** 에이전트가 컴파일만 통과시키려고 함수를 스텁으로 둠(리뷰어가 거부), git 충돌, I/O 포화. 의미 회귀 19건: `debug_assert!` 안의 부수효과가 릴리스에서 사라짐, `bytemuck`가 홀수 길이 슬라이스에서 패닉(Zig는 말미 바이트를 조용히 무시), 자리표시 블록 크기 64가 파일명 인터닝 상한을 840만→27만으로 낮춤(Zig ReleaseFast는 경계 검사가 없었는데 Rust 릴리스는 유지), `comptime` 서식 문자열을 매크로로 대체.
- **소스 확인(2026-12-17, code-verification.md §7.3):** HEAD는 `.zig` 0개·`.rs` 5,539개이고 크레이트 153개(블로그 "약 100"은 이식 직후 수치로 보임). `PORTING.md`·`LIFETIMES.tsv`는 HEAD 트리에 없다(이력은 shallow clone이라 미확인). 본문에서 "저장소에서 볼 수 있다"고 쓰지 않는다.
- **논란:** Zig 창시자 Andrew Kelley가 "100만 줄을 리뷰 없이 출하"를 비판([InfoQ 요약](https://www.infoq.com/news/2026/09/bun-ai-rewrite-zig-rust-4-months/)). 대규모 AI 생성 코드의 장기 유지보수성은 미지수다.
- **쓰는 편:** S2-18·21(검증·오라클), S2-24(컷오버), S2-39(도구), S2-03(조직·책임). 교훈: **언어 중립 오라클**, 포팅 규칙 문서(`PORTING.md`)와 수명 표(`LIFETIMES.tsv`)를 먼저, 구현자와 리뷰어 분리, "릴리스 vs 디버그 의미 차이"가 회귀의 원천.

### 3.2 Tauri — [process model](https://v2.tauri.app/concept/process-model/) ✔
코어(Rust) 프로세스가 유일하게 전체 OS 접근을 갖고 창·트레이·전역 상태를 관리, OS 내장 WebView(WebView2/WKWebView/webkitgtk, 동적 링크)를 별도 프로세스로 띄운다. 모든 IPC는 코어를 거쳐 가로채거나 걸러낼 수 있어 **코어가 신뢰 경계**이다. 비즈니스 로직과 비밀은 코어에 두고 입력은 정제한다. 명령·이벤트·격리 패턴·플러그인 세부는 이번 글에 없다(○).
- **쓰는 편:** S1-46~48(신뢰 경계, 서비스 vs UI), S1-57(모바일 셸).

### 3.3 Mullvad VPN — [architecture.md](https://github.com/mullvad/mullvadvpn-app/blob/main/docs/architecture.md) ✔
**상주 프로세스 설계의 모범 문서.** (2026-12-17 소스 확인 정정: "액터 시스템"은 프레임워크가 아니라 채널·태스크 패턴이고, Error 상태의 전면 차단은 `allow_lan`·허용 호스트 예외가 있으며 Android에서는 이 경로가 없다. code-verification.md §7.1) 데몬이 보안 보장을 지키고 GUI·CLI는 관리 인터페이스(데스크톱은 Unix 도메인 소켓 위 gRPC, Android는 JNI)로 명령하며 상태 변화를 구독한다. 데몬은 **액터 시스템**으로 다수 클라이언트를 비동기로 처리하고 두 층(Mullvad: API·릴레이 선택, Talpid: 터널 상태 기계·방화벽·DNS·분할 터널)으로 나뉜다. 터널 상태는 Disconnected/Connecting/Connected/Disconnecting/**Error**이며 Error에서는 누수를 막으려 OS가 모든 연결을 차단한다. 플랫폼별 오프라인 감지(Windows 기본 경로·전원, Linux 라우팅, macOS SCDynamicStore, Android ConnectivityManager, iOS NWPathMonitor). 권한 분리·방화벽 세부는 글에 없다(○).
- **쓰는 편:** S1-46~51·54·55(D2 오류·복구: "실패하면 닫는다(fail-closed)", D5 IPC 경계, D6 수명주기, D7 상태 구독), S1-57(Android JNI).

### 3.4 Typst — [architecture.md](https://github.com/typst/typst/blob/main/docs/dev/architecture.md) ✔
크레이트를 `typst-syntax`·`-eval`·`-layout`·`-library`·exporters(`-pdf/-svg/-render`)·`-ide`로 분리. 4단계 파이프라인(파싱 → 평가 → 레이아웃 → 내보내기). **파싱은 순수 함수이며 실패하지 않는다**(구문 오류는 트리의 오류 노드, 하이라이트·IDE도 같은 파서). 환경 의존 I/O는 `World` 인터페이스 뒤로 숨겨 다양한 환경에서 컴파일러를 돌린다. 증분 컴파일은 `comemo`(Typst용으로 만든 프레임워크)로 파일·클로저 호출·요소 단위 메모이제이션, 이것이 가능한 이유는 **함수가 순수**하기 때문. 레이아웃은 불안정하면 최대 5회 반복.
- **쓰는 편:** S1 설계 편(순수 코어 + 환경 포트), S2-10(모듈 경계), S1-55(D9 테스트 용이성).

### 3.5 Cranelift / regalloc2 — [Chris Fallin, regalloc2](https://cfallin.org/blog/2022/06/09/cranelift-regalloc2/) ✔
재작성 교훈 모음: 재작성 하나가 **퍼징 우선**으로 개발됐다(무작위 SSA 프로그램 생성기, 검증기, 기호적 검사기가 "정답 판정기"; 단위 테스트 없이 퍼저 입력만으로 시작). 한 번에 옮기려던 직접 이식이 타입 오류 547개에서 멈춰, **호환 shim으로 기존 할당기 안에서 점진적으로** 옮겼다. 컴파일 시간 약 20% 감소, 코드 품질 최대 10~20% 개선(저자 주장). 추정이 크게 빗나갔다고 "호프스태터의 법칙"으로 인정.
- **쓰는 편:** S2-21(오라클 우선), S2-34·S2-22(호환 shim과 일정 추정).

### 3.6 Polars — [블로그](https://pola.rs/posts/i-wrote-one-of-the-fastest-dataframe-libraries) ✔
Arrow(참조 카운트·불변 버퍼)로 복사·슬라이스를 싸게, 결측은 유효성 비트맵. 병렬화에서 파티션 후 동기화나 공유 mutex를 버리고 **스레드마다 `hash % 스레드 수`가 자기 것인 키만 보관하는 락 없는 해싱**. 게으른(lazy) API로 논리 계획을 최적화(조건 밀어내리기). 교훈: 하드웨어(캐시, 분기 예측, SIMD)에 맞춘 설계, 컬럼 지향. rayon, 스트리밍 엔진, Python 바인딩, `unsafe` 정책은 이 글에 없다(○).
- **쓰는 편:** S1-21·S1-26(병렬·성능 설계), S1-58(Python 바인딩은 별도 확인 필요).

### 3.7 uv — [Nesbitt 분석(제3자)](https://nesbitt.io/2025/12/26/how-uv-got-so-fast) ✔
**빠른 이유의 상당 부분은 Rust가 아니라 설계**라는 주장: PEP 518/517/621/658로 setup.py 없이 메타데이터를 읽고, 레거시 동작(egg, pip.conf, 기본 바이트코드 컴파일)을 버리고, 휠 zip 중앙 디렉터리만 HTTP range로 읽고, 병렬 다운로드, 하드링크 전역 캐시, PubGrub(충돌 기반 절 학습) 해석기. Rust 특화 이점: rkyv 제로카피 역직렬화, GIL 없는 스레드 병렬, 인터프리터 기동 없음, 버전을 u64에 압축(90% 이상). 제3자 글이라 1차 확인이 필요하다.
- **쓰는 편:** S2-02(Rust가 필요한가: 설계 vs 언어), S1-26(성능), S2-05(범위: 무엇을 하지 않을 것인가).

### 3.8 Deno — [deno_core](https://docs.rs/crate/deno_core/latest) ✔(얇음)
V8 바인딩(`rusty_v8`) 위의 `JsRuntime`, Rust 함수를 `extension!` 매크로와 `deno_ops`로 JS에 노출, `run_event_loop`를 호출자가 tokio 등 실행기 안에서 구동한다. 스냅샷·권한 모델·안전 경계는 이 페이지에 없다(○).
- **쓰는 편:** S1-46(런타임 임베딩), S1-24(FFI·플러그인 경계).

### 3.9 InfluxDB 3 — [FDAP 글](https://www.influxdata.com/blog/flight-datafusion-arrow-parquet-fdap-architecture-influxdb/) ✔, [The New Stack](https://thenewstack.io/influxdb-v3-why-rust-beat-go-for-time-series-database/) ✔
Go에서 Rust로 **재작성**(약 4년 반, 2020년 시작). 이유는 "Go의 한계가 아니라 아키텍처적 고려": 기성 쿼리 엔진(DataFusion)을 통합하려 했고 C와의 상호운용이 더 좋았다고 대표가 말한다. 무한 카디널리티·SQL·컴퓨트와 저장 분리가 목표. FDAP(Flight·DataFusion·Arrow·Parquet) 재사용으로 직접 만들지 않을 것을 정했다. 한계: 이 두 글은 GC 정지·async·단점을 다루지 않고, "큰 베팅이 성공할지 불확실"하다고만 인정.
- **쓰는 편:** S2-02(재작성 결정의 이유는 "재사용 가능한 Rust 생태계"일 수 있다), S2-40.

### 3.10 Wasmer — [2019 글](https://blog.wasmer.io/a-webassembly-compiler-tale-9ef37aa3b537) ✔
런타임 API를 중간 표현과 독립시켜 **백엔드(Singlepass/Cranelift/LLVM)를 사용자 코드 변경 없이 교체**. 작업 부하별 선택(빠른 컴파일 vs 최적 실행). 2019년 글이라 현재와 다를 수 있다.
- **쓰는 편:** S1-24(트레이트 경계로 교체 가능한 백엔드), S2-28.

### 3.11 Redox — [왜 Rust](https://doc.redox-os.org/book/ch01-06-why-rust.html) ✔
마이크로커널로 구성요소를 격리, `unsafe`는 분리·표시·최소화(가능하면 제거). 스킴·유저스페이스 드라이버 구조는 이 페이지에 없다(○).
- **쓰는 편:** S1-27~30(베어메탈 축소판), S1-34.

### 3.12 Ruff / ty — [DeepWiki 개요](https://deepwiki.com/astral-sh/ruff) ✔(얇음)
Cargo 워크스페이스 안의 `ruff_python_parser`·`ruff_python_ast`·`ruff_python_semantic`, 증분 계산은 Salsa(`ruff_db`). 규칙 등록·테스트·퍼징 설계는 이 글에 없다(○).
- **쓰는 편:** S1 크레이트 설계, S2-21.

### 3.13 Tree-sitter — [implementation](https://tree-sitter.github.io/tree-sitter/implementation) ✔(얇음)
**핵심 런타임은 순수 C**이며 임베드용 `tree_sitter/api.h`가 인터페이스이고, 문법 생성기 CLI(`generate`)가 Rust다(`grammar.js`를 node로 JSON화, Rust에서 변환해 `parser.c` 생성). 즉 "작은 안정 C 코어 + Rust 도구" 조합이다. 증분 파싱·GLR 설명은 이 페이지에 없다.
- **쓰는 편:** S2-25~29(C 코어를 유지하는 선택지의 근거), S1-24.

### 3.14 rhwp — [DeepWiki](https://deepwiki.com/edwardkim/rhwp) ✔
HWP 5.0·HWPX를 **단일 중간 표현(IR)**으로 읽고 쓰고 렌더링(SVG/Canvas). 변경은 CQRS식 `DocumentCore`. Rust 코어를 WASM으로 컴파일해 `@rhwp/core`·`@rhwp/editor` npm 패키지와 웹 편집기, Hancom 호환 계층 `hwpctl`을 얹는다. 개발 방식은 "Hyper-Waterfall"과 AI 페어 프로그래밍으로 적혀 있다. 코드 규모·테스트는 글에 없다.
- **쓰는 편:** S2-28(포맷 파서 재작성 사례), S1-58(WASM 경계).

### 3.15 이미 다룬 것: Helix, Zed, Alacritty 등
Helix·Zed·Xi는 `case-design-analysis.md` §8.2. Alacritty는 검색 결과만 확인했고(○) 설계를 단정하지 않는다.

## 4. 한두 줄 (미조사, ○)
Actix, Rocket, Leptos, AppFlowy, ArtCraft, iced, slint, Ribir, freya(웹·GUI 프레임워크와 앱), Boa, SWC, Ruffle, edit, 솔라나, devup ui, Obscura VPN, ohmyoshi, otonow. **이름만으로 설계를 단정하지 않았다.** GUI 프레임워크(iced, slint, Ribir, freya)는 TV·임베디드 UI 편에서 비교할 후보라 선별 조사가 필요하다.

## 5. "Rust를 효과적으로 쓰는 법": 공통 설계 원칙 (읽은 사례에서 도출)

1. **의존 방향과 `unsafe` 소유를 크레이트로 가른다(순수 코어 + 환경 경계).** ntpd-rs의 `ntp-proto`, Typst의 `World`, rscode의 "`app`만 GPUI 의존", Helix의 `helix-core`(tokio·crossterm 의존 없음). 경계는 trait로 뚫을 수도(Typst `World`, ty의 `System`, Statime(옛 ntpd-rs)의 `Clock`) `unsafe`를 가진 크레이트를 아래에 둘 수도 있다(kov/curl의 `curl-core`는 `curl-os`에 직접 의존하고 `forbid`로 막는다). 테스트가 쉽고 `unsafe`를 OS 접점으로 모은다. *(2026-12-17 §7.1 정정: "포트 = trait"로 한정하지 않음)*
2. **신뢰 경계는 한 곳.** Tauri 코어, Mullvad 데몬, Bitwarden SDK. 클라이언트에는 UI만 둔다.
3. **`unsafe`는 격리하고 안전한 인터페이스로 감싼다.** Bun(저자 주장 약 4%, 우리 집계 `unsafe` 줄 0.28%: 정의가 달라 병기, 크레이트 `deny` + 항목 `#[expect]`), ntpd-rs(소켓·시계, 별도 크레이트), kov/curl(워크스페이스 `deny` + 모듈 opt-in + core `forbid`), Binder(`page_range.rs`·모듈 진입부에 집중, binderfs는 C), Redox(분리·표시·최소화). **Mullvad는 `forbid`/`deny`가 없어 이 원칙의 예로 쓰지 않는다**(code-verification.md §7.1).
4. **오라클이 설계의 일부다.** Bun의 TS 테스트, uutils의 GNU 스위트와 차분 퍼징, Cranelift의 기호적 검사기, kov/curl의 "양쪽 빌드가 통과해야 인정", Ladybird의 바이트 동일 출력.
5. **재작성 순서: 먼저 기계적으로 동일하게, 개선은 나중에.** Ladybird, Bun, rav1d(c2rust 후 정리), Binder("동작은 바꾸지 않는다"). **별도 전략:** kov/curl은 줄 번역이 아니라 C 트리에서 명세(`inventory/`)를 뽑아 다시 설계했다(README "was not translated line by line"). 이력은 shallow clone이라 이 원칙의 순서는 코드로 확인하지 못했다(§7.1). 단 tmux-rs는 c2rust가 3배로 커져 수작업이 나았다.
6. **잘못된 상태에서는 닫거나 멈춘다. 단 예외와 플랫폼 차이를 명시한다.** Mullvad Error 상태는 `Blocked`(`allow_lan`·허용 호스트 예외, Android는 경로 없음), 종료 시에는 비사용자 종료일 때만 lockdown(`shutdown.rs`: Linux는 systemd에 묻고 실패하면 "시스템 종료"로 가정, macOS는 감지 수단이 없어 항상 false, Windows·Android는 항상 true). ntpd-rs 패닉 선택. *(§7.1 정정: "항상 닫는다"가 아님)*
7. **UI·이벤트 스레드는 기다리지 않는다.** rscode·fresh 규칙. 반면 Xi는 프로세스 분리와 비동기가 복잡도 승수였다고 회고.
8. **Rust가 빠른 이유의 상당 부분은 설계다.** uv(표준·캐시·범위), Polars(락 없는 해싱·lazy). Rust 특화 이점(제로카피 rkyv, GIL 없음)은 별도로 구분해 쓴다.
9. **재사용 가능한 생태계를 고르는 것이 재작성의 이유일 수 있다.** InfluxDB의 DataFusion·Arrow. 반대로 curl은 "쓰는 것은 어렵지 않았다, 유지가 문제"라고 한다.
10. **릴리스와 디버그의 의미 차이를 테스트한다.** Bun 회귀(`debug_assert!` 부수효과, 경계 검사 유무).
11. **범위를 줄이는 것도 설계다.** sudo-rs, uv의 레거시 제거.

## 6. 시리즈 반영 (2026-12-17 Jerry 승인으로 **반영 완료**; 아래 번호는 새 번호 기준이며 제안 1~4는 S2-22, S2-19, S1-52, S2-02에 대응)

**기존 편 보강(작은 변경, 승인되면 바로 반영):**
- S1-46~51·54·55: Mullvad(fail-closed 상태 기계, 액터 데몬), ntpd-rs, Tauri(신뢰 경계)를 박스 "아키텍트 관점" 근거로.
- S1-26: uv(설계 vs 언어)·Polars(락 없는 병렬) 성능 사례.
- S1-24: Wasmer(백엔드 교체)·Tree-sitter(C 코어 유지)·rhwp(WASM) 경계 사례.
- S2-18·21: Bun(언어 중립 오라클), Cranelift(퍼징 우선, shim), kov/curl(인벤토리·DIVERGENCE·교차 통과 조건).
- S2-02: InfluxDB(재사용 생태계), uv(설계 vs 언어), Zig 선택 사례.

**새 편 제안(목차 변경이므로 보고 후 승인 필요):**
1. **S2 신규 "AI 보조 대규모 이식의 설계와 검증"(Part B, 17편 뒤):** Bun(포팅 규칙 문서·수명 표·구현자/리뷰어 분리·오라클), Ladybird(lockstep), kov/curl(인벤토리), Kelley 비판(리뷰되지 않은 대량 코드). 근거: 최근 세 사례가 모두 이 방식이고 시리즈 2의 "전부 다시 쓰기" 설계와 직결.
2. **S2 신규 "원본이 움직일 때: 동결 시점과 따라잡기 정책"(Part B 19편 근처):** curl 3주간 300+ 커밋, rav1d 일정 초과, Binder 5년. 재작성 중에 원본이 변하는 문제는 현재 목차에 정면으로 없다.
3. **S1 신규 "공개 Rust 프로젝트의 구조 읽기"(Part 7 또는 9):** 위 원칙 1~11을 사례 표로. 기존 37~44편과 중복되지 않게 "코드 구조 읽는 법"에 한정.
4. **S2-01 또는 S2-02 수정:** Google의 "신규·활발한 코드에 집중, 기존 재작성은 안 한다" 전략과 우리 시리즈의 "전부 다시 쓰기" 방향의 긴장을 판단 편에서 정면으로 다룬다(현재는 간접적).

**제안하지 않은 것:** 개별 프로젝트마다 편을 만드는 것(Typst 편, Deno 편 등)은 시리즈 흐름을 깨므로 사례 표로 흡수한다.

---

## 7. 후보 풀 통합 (glukhov 목록 추가, 2026-12-17)

출처: [glukhov.org, GitHub 인기 Rust 프로젝트](https://www.glukhov.org/ko/developer-tools/comparisons/most-popular-rust-projects-on-github/) ✔. 이 글은 **"2026년 10월 트렌딩"**이며 **데이터 수집일 2026-10-25**(메타 게시일은 2026-01-30으로 어긋남)이다. 별 수는 그 날짜의 글 값이라 여기에 옮기지 않았고 인용하지 않는다. 순위는 월간 별 증가 기준 20개이며 AI 에이전트 도구가 많다.

### 7.1 통합 풀 (중복 합침)

| 군 | 프로젝트 | 출처 목록 | 상태 |
|---|---|---|---|
| 에디터·UI | Zed, Helix, edit, GPUI Kit(GPUI 위 컴포넌트. **GPUI는 Zed 저장소 밖 `zed-industries/gpui`로 분리됨**, Zed는 git rev로 의존), egui, iced, slint, Ribir, freya | 나무위키 + glukhov | Zed·Helix ✔(§3, 8.2), 나머지 ○ |
| 웹·앱 프레임워크 | Tauri(Clash Verge Rev가 Tauri 기반), Leptos, Actix, Rocket, Laravel(Rust 베타) | 양쪽 | Tauri ✔, Laravel ✔(벤더), 나머지 ○ |
| 런타임·도구체인 | Deno, Bun, Cranelift, Wasmer, SWC, Boa, Tree-sitter | 나무위키 | Bun·Deno·Cranelift·Wasmer·Tree-sitter ✔(§3), 나머지 ○ |
| 데이터·DB | Polars, InfluxDB, HydraDB(그래프 DB), dbx(DB 클라이언트) | 양쪽 | Polars·InfluxDB ✔, 나머지 ○ |
| 개발 도구 | Ruff·ty·uv, Typst, rhwp | 나무위키 | ✔ |
| 시스템·네트워크 | Redox, Mullvad VPN, Obscura VPN, Clash Verge Rev, FluxDown(다운로드) | 양쪽 | Redox·Mullvad ✔, 나머지 ○ |
| **샌드박스·격리(신규)** | OpenShell(NVIDIA), MXC(Microsoft), Monty(Pydantic), CUA | glukhov | OpenShell·MXC·Monty ✔(개요), CUA ○ |
| **온디바이스 AI(신규)** | Uzu | glukhov | ✔(README) |
| **게임·시뮬레이션(신규)** | Bevy, Pumpkin(Minecraft 서버) | glukhov | Pumpkin ✔(제3자 문서), Bevy ○ |
| 그 외 | Moli(헤드리스 브라우저), XERJ, ai-memory, Impeccable, Skills Manager, OmnySSH, OpenCADStudio, AppFlowy, ArtCraft | 양쪽 | ○ 미조사. 이름·설명만 목록 글에 근거 |

겹침: Tauri, GPUI 생태계(Zed·rscode·GPUI Kit), 샌드박스 3종은 서로 연결되는 주제다. 목록 글의 "Impeccable"처럼 Rust 프로젝트인지 목록 글의 분류가 의심되는 항목(AI 지침 모음)은 Rust 설계 교훈이 작아 제외했다.

### 7.2 신규 설계 분석 (시리즈에 교훈이 큰 순)

**Uzu (온디바이스 추론)** — [README](https://raw.githubusercontent.com/trymirai/uzu/main/README.md) ✔
핵심은 Rust 크레이트이고 바인딩이 **Swift·Kotlin(uniffi-rs), Python(pyo3), TypeScript(napi-rs)**로 나뉜다. 백엔드는 Metal, Vulkan(실험, Metal만큼 안정적이지 않다고 스스로 적음), CPU. Android는 Kotlin 바인딩으로 arm64, Vulkan 1.3, minSdk 31. 개발 작업은 `cargo tools` 한 명령으로 설치·빌드·테스트·예제를 여러 언어에 걸쳐 묶는다. 모델은 별도 도구로 자체 형식으로 내보낸다. **한 Rust 코어를 모바일·데스크톱·웹에 UniFFI/pyo3/napi-rs로 노출**하는 구조라 우리 S1-56~58, S2-32의 최신 근거다. 내부 아키텍처 문서는 읽지 못했다(○).

**OpenShell (NVIDIA 에이전트 샌드박스)** — [개요](https://docs.nvidia.com/openshell/latest/about/overview.html) ✔
정책을 계층별로 강제한다. 파일시스템은 Landlock, 프로세스는 비특권 신원과 seccomp, 네트워크는 허용 목적지만 열고 **런타임에 다시 불러올 수 있다**. 제공자 자격 증명은 에이전트에게 **불투명한 자리표시자**만 보이고 승인된 엔드포인트에서만 풀린다. 정책은 선언적 YAML. 구현 언어와 프로세스·프록시 모델은 개요에 없다(Rust 여부는 이 페이지로 확인하지 못했고 목록 글의 분류에 의존한다). "생성 시 고정되는 제약 vs 런타임 변경 가능한 제약"의 구분이 설계 포인트다. → S1-46~51·54·55의 D8(보안·격리), D5.

**MXC (Microsoft 실행 컨테이너)** — [README](https://raw.githubusercontent.com/microsoft/mxc/main/README.md) ✔
앱에 **라이브러리로 내장**되는 SDK이고 하나의 격리 모델 아래 OS별 백엔드(Windows: processcontainer 기본, Windows Sandbox, microvm 등 / Linux: bubblewrap 기본, lxc / macOS: seatbelt)를 교체한다. SDK는 Rust(`mxc-sdk`), .NET, Node. 코어 런타임이 Rust이고 정책은 파일시스템·네트워크·UI. 여러 백엔드가 실험 상태이고 계약 버전이 알파라서 성숙도 주의. Wasmer의 백엔드 교체(§3.10)와 같은 구조다. → S1-24, S2-28.

**Monty (Pydantic Python 하위집합 샌드박스)** — [README](https://raw.githubusercontent.com/pydantic/monty/main/README.md) ✔
컨테이너 대신 **Rust로 만든 인터프리터**로 격리한다. 기본적으로 파일시스템·환경 변수·네트워크가 없고 호출자가 넘긴 함수·마운트로만 호스트에 닿는다. 시작 시간 1ms 미만이라는 주장은 풀이 있을 때의 수치로 자기 보고다. Python·JS·Rust 바인딩. 자원 한도·스냅샷은 문서에 링크만 있고 이 글에서 읽지 못했다. → 플러그인·확장 경계 설계(S1-24).

**Pumpkin (Minecraft 서버)** — [제3자 문서](https://www.mintlify.com/Pumpkin-MC/Pumpkin/development/architecture) ✔
크레이트 분할(`pumpkin`, `-protocol`, `-world`, `-data`, `-config`, `-inventory`, `-util`, `-macros`), **Tokio(네트워크·파일·타이머)와 Rayon(청크 생성 등 CPU 작업)의 혼합 모델**로 Rayon 호출이 Tokio 안에서 막히지 않게 `mpsc` 채널로 결과를 넘긴다. 공유 상태는 DashMap·Arc·원자값, 종료는 TaskTracker·CancellationToken. 플러그인은 `libloading` 동적 로드(Rust ABI 불안정은 이 문서에 설명이 없다). 틱 루프는 문서에 없다. → S1-19·21(async와 병렬 혼용), S1-24.

**읽지 못함(○):** Bevy(ECS), egui(즉시 모드), CUA, Moli, XERJ, HydraDB, dbx, ai-memory, Skills Manager, FluxDown, OpenCADStudio, OmnySSH. 목록 글 설명에만 근거하며 설계를 단정하지 않는다.

### 7.3 추가된 원칙 (§5에 이어)
12. **격리는 정책을 코드가 아닌 선언으로** (OpenShell YAML, MXC 정책). 생성 시 고정과 런타임 변경 가능을 구분한다.
13. **격리 방식을 교체 가능하게** (MXC·Wasmer 백엔드). 컨테이너 대신 인터프리터로 격리하는 선택(Monty)도 있다.
14. **한 Rust 코어를 여러 언어 바인딩으로** (Uzu: uniffi-rs·pyo3·napi-rs). 개발 명령을 하나로 묶어 다중 언어 빌드·테스트를 유지한다.
15. **async와 CPU 병렬을 섞을 때 경계 채널을 둔다** (Pumpkin Tokio + Rayon).

### 7.4 시리즈 반영 (제안, §6에 더해)
- 신규 편 제안 3("공개 Rust 프로젝트의 구조 읽기")의 사례 표에 샌드박스 3종과 Uzu를 포함. 새 편은 추가하지 않는다.
- S1-46~51·54·55 D8 박스에 OpenShell(계층별 강제, 런타임 변경 가능성)을 근거로 추가 제안.
- S2-32(모바일 SDK)에 Uzu(uniffi-rs로 Swift·Kotlin, pyo3, napi-rs)를 최신 사례로 추가 제안.

---

## 7. 아키텍트 관점 재검토: 원칙 11개를 소스와 대조 (2026-12-17)

> §5의 원칙은 문서·블로그에서 도출한 것이었다. 여기서는 clone한 소스(Mullvad, Helix, kov/curl, Pumpkin, Bun, Binder 등, 커밋은 code-verification.md §6)에서 **코드로 확인되는지** 대조했다. 읽은 범위는 프로젝트마다 일부이며, 판정은 "읽은 범위 안에서"다. 빌드·실행으로 동작을 확인한 것은 아니다.
> 판정: **확인**(코드에서 직접 봄) / **부분**(일부만 맞거나 조건부) / **정정**(원칙의 표현이 코드와 다름) / **미검증**(이번에 읽지 못함, 문서 주장 그대로).

### 7.1 원칙별 판정

| # | 원칙 | 판정 | 코드 근거 |
|---|---|---|---|
| 1 | 순수 코어 + 환경 포트 | **부분·정정** | **확인:** `helix-core`의 의존성에 tokio·crossterm이 없다(`helix-core/Cargo.toml`), tokio는 `helix-view`·`helix-term`, crossterm은 `helix-term`에만 있다. `talpid-types`도 serde·thiserror 등 순수 타입 의존뿐이다. **정정:** kov/curl의 `curl-core`는 `curl-os`(구체 크레이트)에 직접 의존하고 `curl_os::` 참조가 170곳이다(`curl-core/Cargo.toml`, `src/conn/*.rs`). 즉 "trait로 포트를 뚫고 구현을 주입"이 아니라 **"`unsafe`를 가진 OS 크레이트를 아래에 두고 코어는 `forbid`"** 구조다. 원칙 표현을 "포트 = trait"로 고정하지 말고 "의존 방향과 `unsafe` 소유를 크레이트로 가른다"로 쓴다 |
| 2 | 신뢰 경계는 한 곳 | **부분** | Mullvad `mullvad-management-interface`가 tonic·prost gRPC 의존이고 데몬이 상태를 소유한다(의존성 수준). 권한 검사·소켓 권한 설정 코드는 읽지 않았다 → 경계 위치는 확인, **강제 방식은 미검증** |
| 3 | `unsafe` 격리 | **부분** | code-verification.md §8. 격리 + 강제 장치가 있는 곳(kov/curl, Bun, Servo)과 격리만 있고 강제가 없는 곳(Mullvad)으로 갈린다 |
| 4 | 오라클이 설계의 일부 | **확인(구조)** | kov/curl: `inventory/`, `SCOPE.md`, `DIVERGENCE.md`(1,551줄, 차이마다 고정 테스트 이름). Bun: `test/` 아래 `*.test.ts` 4,597개. 단 **오라클이 실제로 통과하는지는 재현하지 않았고**, curl-core는 Windows에서 3건 실패했다(code-verification.md §9) |
| 5 | 재작성 순서: 기계적 동일 → 개선 | **미검증** | shallow clone이라 이력이 없다. kov/curl `DESIGN.md`는 줄 단위 번역이 아니라 "C 트리가 만들 것을 정의"하는 방식이라고 밝히므로 **"기계적 포팅"과는 다른 전략**이다(README "was not translated line by line"). 원칙 5의 예에서 kov/curl은 빼야 한다 |
| 6 | 잘못된 상태에서는 닫는다 | **부분·정정** | Mullvad Error → `FirewallPolicy::Blocked`(확인). 그러나 (a) `allow_lan`·허용 호스트 예외, (b) Android는 경로 없음, (c) **종료 시에는 "사용자가 끈 경우"에만 열어 둔다**: `on_trigger_shutdown`(`lib.rs:3364`)이 비사용자 종료이고 Secured 상태·auto_connect일 때만 lockdown을 건다. 사용자 종료 판정은 Linux는 systemd에 묻고 실패하면 "시스템 종료"로 가정(안전 쪽), macOS는 감지 수단이 없어 **항상 false**, Windows·Android는 **항상 true**(`shutdown.rs`). "항상 닫는다"가 아니라 **"누수 방지가 기본이고, 플랫폼 능력과 종료 원인에 따라 예외를 명시한다"** 로 쓴다 |
| 7 | UI·이벤트 스레드는 기다리지 않는다 | **확인(Helix)** | `helix-event/src/debounce.rs`: 용량 128 bounded 채널, `try_send` 실패 시 `send_timeout(10ms)`로 기다리고 **그래도 안 되면 메시지를 버린다**("freezing the editor in the worst case" 대신 드롭). Zed·rscode는 미검증(gpui 저장소 미clone) |
| 8 | 속도의 상당 부분은 설계 | **미검증** | uv·Polars는 1차 tarball에서 구조만 봤고 성능은 측정하지 않았다 |
| 9 | 생태계 재사용이 재작성 이유일 수 있음 | **미검증** | InfluxDB 미clone |
| 10 | 릴리스/디버그 의미 차이를 테스트 | **부분** | kov/curl `ENGINE.md`: "debug build's check"가 전이 후 집합·카운터를 **전수 재계산**해 상태 불변식을 검사한다. 릴리스에서 빠지는 검사를 의도적으로 설계에 넣은 사례(검사 대상이 릴리스와 같다는 보장은 문서에 없음). Bun 회귀 19건은 블로그 주장이며 코드로 확인하지 않았다 |
| 11 | 범위를 줄이는 것도 설계 | **확인** | kov/curl README: NTLM·quictls·Apple 실험 UDP는 "not built"로 명시, `SCOPE.md`가 "what counts as done"을 정의 |

요약: 11개 중 코드로 **확인** 3(4·7·11, 4는 구조만), **부분** 5(1·2·3·6·10), **미검증** 3(5·8·9). 정정이 필요한 표현은 1·5·6이다. §5의 본문 원칙 문구도 이에 맞게 고치는 것을 제안한다(아래 7.3).

### 7.2 원칙에 없던 설계 주제: 코드에서 읽은 것

**(a) 상태를 타입과 소유권으로 표현하는 세 가지 방식 — 확인**
- **Mullvad:** `trait TunnelState { fn handle_event(self: Box<Self>, ...) -> EventConsequence }`(`tunnel_state_machine/mod.rs:784`). 상태가 자기를 소비하고 다음 상태를 돌려준다.
- **kov/curl:** `TransferState`(`multi/state.rs:264`)는 `Init`·`Pending`·`Setup`·`Connecting`·… 로 이어지는 닫힌 enum이고, 연결 임대권 `ConnLease`(`conn/pool.rs:37`)는 `#[must_use]`에 `Clone`이 없는(`derive(Debug)`뿐) 선형 값이다. `ENGINE.md`는 "연결을 쥔 변형이 곧 임대의 소유자"라고 설계 의도를 적고, 세대 번호를 가진 ID(`TransferId`, `ConnId`)로 오래된 참조가 조회에서 실패하게 한다. 재사용 비교는 `..` 없이 구조체를 분해해 **필드가 늘면 컴파일이 깨지게** 한다(문서 주장, 해당 코드 줄은 읽지 않음).
- **Binder:** `ListArc`(침습적 리스트 + 참조 카운트)가 "한 객체는 한 리스트에만"을 타입으로 강제(code-verification.md §7.2).
- **비교:** 셋 다 "불가능한 상태를 타입으로 못 쓰게 한다"는 같은 목표지만 수단이 다르다: 소유권 이동(Mullvad), 변형별 자원 소유 + 선형 값(curl), 침습적 참조(Binder).

**(b) 이벤트 루프와 백프레셔 — 확인, 프로젝트마다 정반대**
- **Mullvad 데몬:** 단일 소유 루프 `while let Some(event) = self.rx.next().await`(`lib.rs` `handle_events`), 수신 채널은 `mpsc::UnboundedReceiver`(`lib.rs:694`), 송신은 `unbounded_send`(`lib.rs:605,615,659`). **백프레셔가 없다.** 내부 이벤트·관리 인터페이스 명령이 같은 무한 큐로 들어간다. 단순함과 데드락 회피를 얻는 대신 폭주 시 메모리가 한도 없이 늘 수 있다(읽은 범위에서 상한 장치는 못 찾음).
- **Helix:** 위 7번의 bounded + 드롭. "UI는 기다리지 않는다"가 백프레셔 정책(드롭)으로 구현됨.
- **grep 근사치(참고):** `unbounded` 사용 줄 수 — Mullvad 47, Helix 14, Pumpkin 39, Zed 184(Zed의 `bounded` 계열 535는 정규식이 넓어 신뢰하지 않는다). **채널 종류 선택이 설계 의식적인지는 이 숫자로 알 수 없다.**

**(c) 취소와 종료 — 확인, 방식이 제각각**
- **Mullvad:** 종료는 `DaemonShutdownHandle` → `InternalDaemonEvent::TriggerShutdown` → `on_trigger_shutdown`, 그 뒤 `finalize`(`lib.rs:1197`)가 **순서대로** `shutdown_tasks` → `target_state.finalize` → `account_manager.shutdown` → 터널 상태 기계 join → 관리 인터페이스 stop → `api_runtime` drop. 순서가 코드에 박혀 있어 "종료 순서를 설계로 다룬다"의 예다. `CancellationToken` 사용은 3곳뿐이고 `abort()` 36곳으로, 취소는 토큰보다 채널·`abort`에 의존한다.
- **Helix:** 자체 취소 프리미티브 `TaskHandle`/`cancelable_future`(`helix-event/src/cancel.rs`): `tokio::select!{ biased; 취소 => None, 작업 => Some }`. 원자 상태 + `Notify`로 직접 구현했다는 주석(메모리 절약 근거)이 있다.
- **Pumpkin:** 전역 `STOP_INTERRUPT: LazyLock<CancellationToken>`(`pumpkin-core/src/lib.rs:211`) + 연결별 `close_token`. 패킷 처리 루프가 `select!`로 close 신호와 패킷 읽기를 경합시킨다(`net/java/mod.rs:930`). `CancellationToken` 사용 62곳.
- **kov/curl:** `select!`·토큰·`spawn` 모두 0. **async를 쓰지 않는 동기 다중 루프 엔진**이다(`ENGINE.md`의 multi loop). libcurl C ABI를 맞추려는 선택으로 보이나 이유는 문서에서 확인하지 않았다.
- **정리:** 같은 "취소"를 (1) 순서 있는 종료 시퀀스, (2) 직접 만든 취소 핸들, (3) 전역+연결별 토큰, (4) async 자체를 안 씀으로 푼다. 시리즈 1 46–49편은 "토큰을 쓴다"가 아니라 **취소 단위(프로세스/연결/작업)와 순서를 먼저 정하라**고 써야 한다.

**(d) 오류 모델 — 확인, 관례와 다른 곳이 있다**
- **Mullvad:** 크레이트마다 `thiserror` 열거형(소스 139개 파일), 로그에서 `talpid_error::ErrorExt::display_chain`으로 원인 사슬을 펼친다(`talpid-error/src/lib.rs`, `impl<E: Error> ErrorExt for E`). "라이브러리는 thiserror, 말단은 anyhow" 관례에 가깝다.
- **Helix:** 라이브러리 성격의 `helix-core`·`helix-lsp`·`helix-loader`·`helix-event`가 모두 **`anyhow`에 의존**하고 `thiserror`는 워크스페이스에 있으나 일부 크레이트(`helix-dap` 등)만 쓴다. **"라이브러리는 thiserror" 관례를 따르지 않는다.**
- **Zed:** `anyhow` 사용 소스 696개 vs `thiserror` 30개.
- **Binder:** `BinderError{reply, source, line}`로 사용자 공간 응답 코드와 errno, **발생 위치**를 함께 싣는다(`error.rs`).
- **정리:** "라이브러리=thiserror, 앱=anyhow"는 일반 지침일 뿐 읽은 프로젝트 중 일부만 따른다. 시리즈 1의 오류 편(49편 등)은 관례를 규칙처럼 쓰지 말고 **"호출자가 분기해야 하는가"** 를 기준으로 쓴다(이 판단 기준 자체는 코드가 아니라 우리의 해석이다).

### 7.3 목차·원칙 문구 제안 (아직 반영하지 않음)

| 제안 | 근거 | 대상 | 크기 |
|---|---|---|---|
| §5 원칙 1을 "의존 방향과 `unsafe` 소유를 크레이트로 가른다(포트는 trait일 수도 크레이트일 수도 있다)"로 수정 | 7.1-1 | 이 문서 §5, S1-60편 | 작음(문구) |
| 원칙 5에서 kov/curl을 제외하고 "줄 번역이 아니라 명세 추출" 전략으로 분리 서술 | 7.1-5 | 이 문서 §5, S2-21·20편 | 작음 |
| 원칙 6을 "누수 방지가 기본, 플랫폼 능력·종료 원인별 예외를 명시"로 수정하고 `shutdown.rs`의 플랫폼별 차이를 예로 | 7.1-6 | 이 문서 §5, S1-49편 | 작음 |
| S1-47(수명 주기)에 "종료 순서와 취소 단위" 소절 추가: Mullvad `finalize` 순서, Helix `TaskHandle`, Pumpkin 토큰, kov/curl 동기 엔진 대비 | 7.2(c) | S1-47 또는 37 | 중간(소절 추가, 편수 불변) |
| S1-46(프로세스·스레드·async 모델)에 "백프레셔 정책" 소절: unbounded(Mullvad) vs bounded+드롭(Helix) | 7.2(b) | S1-46 | 중간(소절) |
| S1-49(오류 복구)에 오류 모델 비교 소절: 관례가 지켜지는 곳·아닌 곳, `BinderError`의 위치 정보 | 7.2(d) | S1-49 | 작음~중간 |
| S2-11–13(설계 이전) 중 상태 모델 편에 "enum + 선형 값 + 세대 ID" 사례로 kov/curl `ENGINE.md` 추가 | 7.2(a) | S2 설계 편 | 작음 |

**위 제안 7건은 사용자 승인 후 모두 반영했다**(§5 원칙 1·5·6 문구, `detail-s1-part-6-9.md`의 46·47·49·60편, `detail-s2.md` 13편, 두 시리즈 목차 표).

미검증으로 남은 것: 원칙 2의 강제 방식, 8·9, Zed·GPUI 계열의 UI 스레드 규칙, ntpd-rs의 패닉 선택(1차 tarball에서 `forbid(unsafe_code)`만 확인), Mullvad 관리 인터페이스의 소켓 권한. 이들은 글에서 ○로 쓴다.

---

## 8. 남은 항목의 코드 수준 확인과 설계 교훈 (2026-12-17)

> §7에서 미검증으로 남긴 것(신뢰 경계의 강제 방식, UI 스레드 규칙, 상주 서비스 내부, 스킴 IPC, 방화벽, 패닉 정책, 테스트 설계, API 공개 범위, 자원 수명)을 소스로 읽었다. 읽은 저장소와 커밋: Mullvad `226ae61`·Zed `d4b102c`·Redox 커널 `158bc61`·Servo `bb3656e`(이상 code-verification.md §6), **gpui `ae352876787d0f3ec39592b7ba8fc6186eb4700e`(2026-12-15, Zed `Cargo.toml:507`이 가리키는 rev)**, **ntpd-rs `b5446c006715552d984b530a96385c930f270ec8`(2026-12-15)**.
> 판정 표기는 §7과 같다. 빌드·실행으로 동작을 확인한 것은 없고 **소스를 읽은 정적 확인**이다. 줄 번호는 위 커밋 기준이다.

### 8.1 신뢰 경계의 강제 방식 — Mullvad 관리 인터페이스 (확인)

- **경계 = 파일시스템 권한이다.** `mullvad-management-interface/src/lib.rs`의 `create_endpoint`(약 213–230행)는 환경 변수 `MULLVAD_MANAGEMENT_SOCKET_GROUP`(`lib.rs:32-33`)이 있으면 소켓을 먼저 `0o600`(root)으로 만들고(`lib.rs:216-219`) 이후 `spawn_rpc_server`(`lib.rs:187-193`)가 그룹을 `chown`하고 `0o760`으로 푼다. **없으면 `allow_everyone_create()` + `0o766`**(`lib.rs:226`)이다. `README.md:196-198`도 "By default, everyone has access to the socket"라고 적는다.
- **호출자 식별이 없다.** gRPC 서버에 넘기는 스트림 래퍼의 `connect_info`가 `None`을 돌려준다(`lib.rs:237-239`). 서비스 구현(`management_interface.rs`, 1,880줄)은 요청마다 호출자의 uid·gid를 보지 않는다(읽은 범위에서 `peer_cred`·`uid` 검사는 못 찾음). 즉 **연결할 수 있으면 모든 RPC를 호출할 수 있다.**
- **권한 경쟁 취약점 이력:** `CHANGELOG.md:246-248`("socket being created with less restrictive permissions when using `MULLVAD_MANAGEMENT_SOCKET_GROUP`", 권고 `GHSA-p9rr-wc9m-qmwg`). 현재 코드의 "엄격하게 만든 뒤 푼다"(`lib.rs:216` 주석)가 그 수정이다.
- **교훈(우리의 해석):** 신뢰 경계를 "한 곳"에 둔다는 §5 원칙 2는 **경계 위치**는 확인되지만 **강제 방식은 OS 객체 권한 하나**이고 앱 계층 인가는 없다. 서비스 설계 글은 (1) 소켓 생성 시점의 권한 순서, (2) 기본값이 열려 있는 이유(CLI·GUI가 일반 사용자 권한으로 붙음), (3) 호출자 식별을 하려면 `SO_PEERCRED`류를 직접 붙여야 한다는 점을 구분해 써야 한다. 판정: 원칙 2 **부분 → 확인(경계 위치와 강제 수단 확인, 호출자별 인가는 없음)**.

### 8.2 방화벽과 자원 수명 — "보안 상태는 프로세스보다 오래 산다" (확인)

- **Linux:** `talpid-core/src/firewall/linux.rs`의 `apply_policy`(`145-151`)는 nftables 테이블을 `PolicyBatch`로 만들어 netlink로 한 번에 보내고(`send_and_process`, `200-222`가 시퀀스 번호별로 ACK를 검증) 뒤이어 `verify_tables`(`150`, 정의 `227`)로 적용 결과를 다시 확인한다. `Blocked` 정책은 허용 엔드포인트 규칙을 추가하고 "Important to drop DNS before allowing LAN"(`linux.rs:711`)이라는 순서 주석과 함께 DNS 차단을 LAN 허용 앞에 둔다. **트랜잭션 + 사후 검증 + 규칙 순서의 명시**가 설계 패턴이다.
- **정리 책임:** Linux에는 `Firewall`에 `Drop` 구현이 없다(`impl Drop for Firewall`은 `firewall/windows/mod.rs:284`에만). 규칙 제거는 `reset_policy`(`linux.rs:154`)를 명시적으로 호출해야 하고 호출 위치는 `disconnected_state.rs:99`다. Windows의 `Drop`은 오히려 **끝날 때 차단을 남긴다**: `BlockingPersistent`/`BlockingUntilReboot`(`windows/mod.rs:284-298` 주석 "If the blocked policy is in effect, keep blocking after shutting down"). 부팅 초기용 `mullvad-daemon/src/early_boot_firewall.rs`도 있다.
- **교훈(우리의 해석):** 커널이 소유한 보안 상태(방화벽 규칙)는 **프로세스가 죽어도 남아야 의미가 있다.** 그래서 `Drop`으로 자원을 정리한다는 일반 관례가 여기서는 반대다. 시리즈 1의 자원·수명 글(47편)은 "RAII가 정리해 주는 자원"과 "일부러 남기는 자원"을 구분해 써야 하고, 후자는 §7.1-6에서 본 종료 원인별 예외와 이어진다.

### 8.3 프로세스 샌드박스 — Zed `sandbox_linux` (확인, 설계 읽음)

- **구조(`sandbox_linux.rs:1-19` 모듈 문서):** 감독자(supervisor) 프로세스(같은 바이너리를 숨은 플래그로 재실행)가 정책을 들고, 명령마다 헬퍼(역시 같은 바이너리)가 네임스페이스를 만들고 seccomp 필터를 건 뒤 명령을 실행한다. 샌드박스는 호스트 파일시스템을 **같은 경로에 읽기 전용으로 마운트**해서 보며, **모든 `open`과 쓰기 의도 syscall이 감독자에게 간다**(감독자가 정책을 보고 **동작을 대신 수행**). 명령마다 네트워크 네임스페이스를 따로 주고 밖으로는 아무것도 닿지 않으며, 감독자가 DNS 질의에 답하고 정책이 허용하는 TCP 연결·UDP 흐름만 중계한다(`net.rs` 1,445줄, `dns.rs`).
- **seccomp 설계(`seccomp.rs:1-12`, `19-42`):** `SECCOMP_RET_USER_NOTIF`로 감독자에게 보내는 syscall(open 계열, 쓰기 의도 파일 syscall, pid 대상 syscall, `connect`·`bind`)과, 아예 거부하는 것(IP가 아닌 소켓, 새 user namespace, io_uring, ptrace 등)이 나뉜다. **알려진 목록보다 새로운 syscall은 전부 `ENOSYS`**(`FIRST_UNREVIEWED_SYSCALL = 463`, `seccomp.rs:34`): "a future kernel's additions are unavailable rather than unreviewed". 즉 **기본 거부 + 검토 번호 이후는 막는다**가 코드에 박혀 있다. 필터 앞부분이 아키텍처(`AUDIT_ARCH`, `seccomp.rs:416`)와 x32 비트(`X32_SYSCALL_BIT`, `seccomp.rs:422`)를 검사한다.
- **경쟁 조건 방어:** 감독자가 `/proc/<tid>`를 읽은 뒤 행동하기 전에 `still_valid()`(`broker.rs:225-239`, `SECCOMP_IOCTL_NOTIF_ID_VALID`)로 대상이 여전히 같은 syscall에 막혀 있는지 확인한다("a recycled tid can't feed us another process's data"). 파일은 감독자가 열어 `SECCOMP_IOCTL_NOTIF_ADDFD` + `SECCOMP_ADDFD_FLAG_SEND`로 **원자적으로 대상에 주입**한다(`broker.rs:1405-1415`).
- **한계가 코드에 명시됨:** `seccomp.rs:43-45` 주석 "Anything else that writes (e.g. `fchownat`, `setxattr`, `mknodat`) isn't trapped yet and fails against the read-only mounts. TODO: broker every write-capable path syscall." 즉 **쓰기는 일부 syscall만 중개**하고 나머지는 읽기 전용 마운트에 의존한다.
- **테스트·규모:** `src` 8,147줄(`policy.rs` 1,588, `broker.rs` 1,451, `net.rs` 1,445), `#[test]`는 `policy.rs` 12개·`dns.rs` 2개를 확인했다. **실행해 보지 않았다.** Linux 전용(`#![cfg(target_os = "linux")]`)이라 Android·모바일에서는 해당 없음.
- **교훈:** 같은 이름의 "샌드박스"라도 Zed(감독자가 syscall을 중개), Servo(gaol 프로필, 아래 8.6), Mullvad(없음)의 강도가 다르다. 시리즈 1 54편은 "무엇을 중개하고 무엇을 막고 무엇을 모르는가"의 3분법으로 쓴다.

### 8.4 상주 서비스 구조 — Zed `remote_server` (확인, 일부)

- **한 바이너리, 여러 역할:** `main.rs`는 `askpass`·`crash_handler`·`printenv`·서브커맨드(`Run`, `Proxy`, `Version`, `Tcp`, `Exec`)를 같은 실행 파일에서 분기한다(`server.rs:68-98`, `main.rs`의 `Cli`). 감독자·헬퍼를 같은 바이너리로 재실행하는 8.3의 구조와 같은 습관이다.
- **분리된 데몬 + 재접속 프록시:** `Run`은 pid 파일과 stdin/stdout/stderr용 **세 개의 소켓**을 받는다(`server.rs:69-80`). 클라이언트 쪽 `Proxy`(`execute_proxy`, `server.rs:909`)가 pid 파일을 확인해(`check_pid_file`, `1241`) 재접속이면 떠 있는 서버에 붙고(없으면 오류), 새 접속이면 떠 있는 서버를 죽인 뒤(`kill_running_server`, `1077`) 새로 띄운다(2026-12-22 정정). 오류 열거형 `ExecuteProxyError`(`870`)가 이 단계를 `thiserror`로 구분한다.
- **유휴 종료:** `start_server`의 `IDLE_TIMEOUT = 10분`(`server.rs:441`)—연결이 없으면 서버가 스스로 종료한다. 이벤트는 `mpsc::unbounded`(`server.rs:443-444`)다.
- **테스트로 고정한 장애:** `rpc_responds_when_stderr_is_blocked`, `ping_is_handled_while_stdout_is_blocked`(`server.rs:1444`, `1507`)는 **소켓 백프레셔 상황에서도 RPC가 응답해야 한다**는 요구를 `#[gpui::test]`로 재현한다(주석 "Windows did not reproduce socket backpressure").
- **교훈:** 상주 서비스의 수명 주기(47편)는 "프로세스를 띄운다/끈다"가 아니라 **pid 파일 + 소켓 + 유휴 타이머 + 재접속**의 조합이다. 단 Zed의 `remote_server`는 모바일·TV 서비스와 직접 대응하지 않으므로 47편에서는 "구조 예"로만 쓴다.

### 8.5 UI 스레드 규칙과 테스트 — GPUI (확인)

- **main thread 규칙이 타입으로 강제된다:** `gpui/src/executor.rs`의 `ForegroundExecutor::spawn`은 `future.boxed_local()`을 받는다(`executor.rs:345-349`): **`Send`가 아닌 future를 허용하고 main thread에서만 돈다.** `BackgroundExecutor::spawn`은 `Future + Send + 'static`을 요구한다(`executor.rs:135`). `gpui_scheduler/src/executor.rs`의 `LocalExecutor`는 `not_send: PhantomData<Rc<()>>`로 스스로 `!Send`를 만든다. "UI 스레드는 기다리지 않는다"(§5 원칙 7)가 **`Send` 경계의 두 실행기**로 구현된 셈이다. `is_main_thread()`(`executor.rs:261`)도 있다.
- **`unsafe` 배치:** 같은 저장소에서 `gpui` 코어는 약 125,000줄에 unsafe 40블록뿐이고, 플랫폼 크레이트가 많다(`gpui_platform_windows` 417, `gpui_platform_macos` 281, `gpui_renderer_d3d11` 69, `gpui_platform_apple` 66). 즉 **플랫폼별 크레이트로 `unsafe`를 분리**한다(우리 집계, 근사).
- **모바일·웹 대응 크레이트가 있다:** `gpui_platform_ios`(unsafe 33블록, impl 19), `gpui_platform_web`, `gpui_renderer_wgpu`. Android 플랫폼 크레이트는 목록에 없다(`crates/` 목록 기준). 모바일 UI 사례로 쓸 때 "iOS는 있고 Android는 없다"를 그대로 밝힌다.
- **결정적 시뮬레이션 테스트:** `gpui_scheduler/src/test_scheduler.rs`가 **시드 기반 스케줄러**다: `with_seed(0, f)`, 순차 시드 반복 실행, 환경 변수 `SEED`로 재현(`test_scheduler.rs:42-68`). Zed 저장소에 `#[gpui::test]`가 7,054개(우리 grep, 근사). 비동기 코드의 경쟁·순서를 **스케줄러를 갈아 끼워 결정적으로 재현**한다.
- **한계:** 시드 스케줄러가 어떤 종류의 인터리빙을 탐색하는지(전수인지 무작위인지)는 읽지 않았다.

### 8.6 프로세스 분리와 샌드박스의 플랫폼 격차 — Servo (확인)

- **하나의 조정자(constellation):** `Constellation<STF, SWF>`(`constellation.rs:313`)는 스크립트·레이아웃 스레드를 만들고 **IPC로 통신**하며 "constellation may be in a different process from the pipelines"(`constellation.rs:305-306`). 멀티프로세스는 `#[cfg(feature = "multiprocess")]`와 런타임 옵션(`opts::get().multiprocess`, `constellation.rs:683`)의 이중 스위치다.
- **채널 추상화로 같은 코드:** `GenericSender<T>`(`components/shared/base/generic_channel/mod.rs:90`)는 `IpcSender`와 `crossbeam` 변형을 **비공개 enum**으로 감싼다("This enum is private, so that outside code can't construct a GenericSender itself. This ensures that users can't construct a crossbeam variant in multiprocess mode", `mod.rs:94-96`). **프로세스 모드와 스레드 모드를 같은 API로 쓰되, 잘못된 변형을 만들 수 없게** 막은 설계다.
- **샌드박스는 플랫폼마다 다르다(`sandboxing.rs`):** 샌드박스 프로필은 macOS와 x86 Unix에서만 있다(`gaol`, `sandboxing.rs:57-130`). **Windows·iOS·Android·OpenHarmony·arm·aarch64(비 macOS)·riscv에서는 `content_process_sandbox_profile`이 "Sandboxed multiprocess is not supported on this platform."를 남기고 `process::exit(1)`**(`sandboxing.rs:133-148`)하고, `spawn_multiprocess`는 **샌드박스 없는 자식 프로세스**를 띄우며(`sandboxing.rs:150-182`, `Process::Unsandboxed(child)`, `process_manager.rs:12-15`) 실패하면 `expect("Failed to start unsandboxed child process!")`로 패닉한다. 주석이 "avoiding this panic would require a mechanism for dealing with low-resource scenarios"라고 한계를 적는다(`sandboxing.rs:163-165`).
- **교훈:** 모바일·TV 단말(Android·OHOS·aarch64)에서 "프로세스 분리"가 곧 "샌드박스"가 아니다. 시리즈 1의 모바일 편은 **분리(IPC) / 격리(샌드박스) / 자원 부족 처리**를 구분해야 한다. Servo의 저저원 처리 부재는 코드 주석이 직접 인정한다.

### 8.7 컴파일 시간 락 순서 — Redox 커널 (확인)

- **락 레벨이 타입이다:** `src/sync/ordered.rs`(MIT `ordered-locks`를 이식, 파일 머리 주석)는 `L1`…`L5` 레벨과 `CleanLockToken`을 정의해 "레벨 `i`의 락을 잡으려면 `i−1` 이하만 쥐고 있어야" 하며 **어기면 컴파일이 안 된다**(`compile_fail` 도크테스트가 같은 파일에 있음). 데드락을 "항상 레벨 순서로 잡으면 일어나지 않는다"는 정리를 타입으로 옮긴 것이다. `CleanLockToken::new()`는 `unsafe`(`ordered.rs:180`)이고 "이 스레드는 락을 쥐고 있지 않다"는 주장을 호출자가 보증한다.
- **스킴 = 커널과 유저공간 서버의 계약:** `scheme/mod.rs`의 `trait KernelScheme: Send + Sync + 'static`(`mod.rs:579`)이 `kopenat`·`kfmap`·`kfunmap` 등을 정의하고 기본 구현은 `EOPNOTSUPP`를 돌려준다(**지원하지 않는 연산이 기본**). 유저공간 스킴은 `UserInner`(`scheme/user.rs:42`)가 `WaitQueue<Sqe>`로 요청을 받고 요청별 상태를 `enum State { Waiting{..., canceling}, Responded(Response), Fmap(..), Placeholder }`(`user.rs:52-62`)로 슬랩에 둔다. **`canceling` 플래그가 상태에 있다**(취소를 상태 기계에 넣은 예).
- **규모:** 커널 크레이트 `unsafe` 764블록(약 44,000줄, code-verification.md §7.8). `scheme/`는 7,656줄.
- **읽지 못한 것:** 스킴 요청이 유저공간 서버로 건네지는 실제 경로(`user.rs` 나머지), 스킴 간 권한 검사. 이들은 ○다.
- **교훈:** 락 순서를 **문서·리뷰가 아니라 컴파일러가 검사**하게 만드는 사례는 시리즈 1의 동시성 편(17편)·커널 편(32·33편)에서 "락 순서 타입" 소절로 쓸 수 있다. Binder(8.x)의 스핀락+침습 리스트(§7.2)와 대조한다: 리눅스 Rust 커널은 락 레벨 타입이 없다(`rust/kernel/sync`는 읽지 않음).

### 8.8 패닉 정책 — ntpd-rs (확인), 저장소 구조 변화 (확인)

- **`panic = "abort"`가 `[profile.dev]`와 `[profile.release]` 둘 다에 있다**(`Cargo.toml:33-40`). 이유가 주석에 있다: "Because of the async runtime, we really want panics to cause an abort, otherwise the binary can keep on running as a ghost". 즉 비동기 런타임 아래에서 한 태스크의 panic이 프로세스를 살려 두면 **일부 기능이 죽은 유령 상태**가 되므로 전체 중단을 택한다(§5 원칙 6의 "패닉 선택"이 코드로 확인됨).
- **문서와 다른 점(저장소 구조):** 이 HEAD의 워크스페이스(`Cargo.toml:2-15`)는 `statime`, `statime-ntp`, `statime-algo`, `statime-base`, `statime-config`, `statime-csptp`, `statime-netptp`, `statime-wire`, `clock-steering`, `pps-time`, `timestamped-socket`이고 `statime-seccomp`는 `exclude`다. 버전은 `2.0.0-alpha.20261204`(`Cargo.toml:25`), 설명은 "A full-featured time synchronization daemon, including NTP, NTS and CSPTP support", 저장소 URL은 `trifectatechfoundation/statime`이다. **1차 확인(§1)에서 읽은 crates.io tarball의 `ntp-proto`·`ntpd` 디렉터리는 이 HEAD 루트에 없다.** `statime-ntp/src/lib.rs:8`과 `statime/src/lib.rs:1`이 `#![forbid(unsafe_code)]`이고, 15개 크레이트 중 11개가 unsafe 0, unsafe는 `timestamped-socket` 109블록, `pps-time` 36, `clock-steering` 11, `statime-seccomp` 4(우리 집계). 이름 변경이 `ntp-proto` → `statime-ntp`인지는 이력을 못 봐서 **추정**이다. 본문은 "게시 버전 1.9.0(ntp-proto)"과 "2026-12-15 HEAD(statime-ntp)"를 구분해 쓰고, 사례를 인용하기 전에 다시 확인한다.
- **`unsafe` 위치:** 1차와 같은 모양이다(OS 경계 크레이트에 집중). 그리고 `statime-seccomp`(unsafe 4블록)라는 별도 샌드박스 크레이트가 있다(내용은 읽지 않음, `src/*.rs:76`에 `panic!("libseccomp returned a positive error")`, `:119-120`에 "스레드가 갑자기 끝나도 프로세스는 안 죽음을 보이는" 테스트 주석).

### 8.9 API 공개 범위·`#[must_use]`·`Drop` — 정규식 근사 (참고용)

| 저장소 | `pub` 항목 줄 | `pub(crate)` 줄 | `#[non_exhaustive]` | `#[must_use]` | `impl Drop` |
|---|---|---|---|---|---|
| kov/curl | 3,734 | **6,849** | 1 | 13 | 133 |
| Servo | 4,822 | **10,001** | 0 | 7 | 143 |
| Zed | 17,790 | 2,930 | 5 | 40 | 84 |
| Helix | 2,864 | 121 | 2 | 51 | 9 |
| Mullvad | 3,036 | 143 | 1 | 3 | 59 |
| Linux `rust/kernel` | 1,763 | 89 | 0 | 23 | 68 |
| Pumpkin | 68,851 | 714 | 0 | 6,509 | 36 |

- **읽는 법:** `^\s*pub (fn|struct|enum|trait|type|const|static)`와 `^\s*pub\(crate\)` 줄 수다. **정의 줄만 센 것이 아니고 중복·매크로·생성 코드가 섞여 있다**: Pumpkin의 `#[must_use]` 6,509와 `pub` 68,851은 생성 코드(`pumpkin-data` 약 152만 줄)가 지배한다. 의미 있게 읽을 수 있는 비교는 **kov/curl과 Servo에서 `pub(crate)`가 `pub`의 약 2배**이고 **Helix·Mullvad·Zed는 거의 전부 `pub`**이라는 정도다.
- **설계 해석(우리의 해석):** kov/curl은 크레이트 안을 `pub(crate)`로 깊이 숨기는 반면(`ENGINE.md`가 내부 구조를 설계 문서로 둠), 앱 성격의 Helix·Mullvad는 크레이트 간 경계가 곧 모듈 경계라 `pub`이 많다. "공개 범위를 좁힌다"는 일반 지침의 실제 적용 정도는 프로젝트 성격에 따라 갈린다.
- **`#[non_exhaustive]`는 읽은 프로젝트 모두에서 거의 쓰이지 않는다(0–5곳).** 라이브러리 API 안정성은 이 도구보다 **버전 고정과 크레이트 분리**에 의존하는 모습이다. 공개 라이브러리(`uniffi` 바인딩 등)를 읽지 않은 상태의 관찰이다.
- **`Drop`:** 기계적 정리는 많이 쓰이지만(Servo 143, kov/curl 133) 8.2처럼 **일부러 `Drop`에 의존하지 않는 자원**도 있다.

### 8.10 테스트 설계 — 구조 비교 (확인, 일부)

| 프로젝트 | 단위·통합 | 시스템·결정적 | 오라클·퍼징 |
|---|---|---|---|
| Mullvad | `#[test]` 488 + `#[tokio::test]` 104 | **VM 기반 종단 간 프레임워크**: `test/test-manager`(호스트)가 가상 시리얼 포트로 게스트의 `test-runner`에 RPC(`test-rpc`)를 보낸다(`test/README.md`). 야간 데스크톱 e2e 워크플로가 Linux·macOS·Windows별로 있다 | — |
| Zed | `#[test]` 4,151 | **시드 기반 결정적 스케줄러**(`gpui_scheduler`, `SEED` 환경 변수), `#[gpui::test]` 7,054 | — |
| kov/curl | `#[test]` 4,863(`tokio::test` 0) | C의 테스트 스위트를 기준으로 삼음(README, 직접 재현은 Windows에서 3건 실패, code-verification.md §9) | `DIVERGENCE.md`가 차이마다 고정 테스트를 단다 |
| ntpd-rs | — | — | `fuzz/`(`ntp-proto-fuzz` 크레이트), `rand` 대체 shim(`fuzz/fuzz_rand_shim`) |
| Helix | `#[test]` 444 + `tokio::test` 198 | — | — |
| Linux `rust/kernel` | `#[test]` 51 + `Kconfig.test`, `rust/kernel/kunit.rs` | KUnit(커널 안에서 실행, 이번엔 안 돌림) | — |

- **교훈:** 서비스 테스트(55편)는 "단위 / 결정적 시뮬레이션 / 실제 환경(VM) / 오라클·퍼징"의 4층으로 나누어 쓰고, 각 층의 **실행 비용과 재현성**을 비교한다(비용 수치는 측정하지 않았다).

### 8.11 반복 관찰: "불변식을 타입으로" 모음 (확인)

| 불변식 | 수단 | 위치 |
|---|---|---|
| 상태 전이는 한 방향 | `self: Box<Self>`로 소비 | Mullvad `tunnel_state_machine/mod.rs:784` |
| 임대는 한 번만 반납 | `#[must_use]` + `Clone` 없음 + 변형이 소유 | kov/curl `conn/pool.rs:37`, `multi/state.rs:264` |
| 한 객체는 한 리스트에만 | `ListArc` | Linux Binder |
| 락은 정해진 순서로만 | 레벨 타입 `L1…L5` + 토큰 | Redox `sync/ordered.rs` |
| UI 작업은 main thread에서만 | `boxed_local`/`!Send` 실행기 | GPUI `executor.rs:345` |
| 프로세스 모드에서 스레드용 채널을 만들 수 없음 | 비공개 enum | Servo `generic_channel/mod.rs:94-96` |
| 시간 상수가 호출자 관점에서 단일 소스 | `Pending` 변형이 큐 항목을 소유, 디버그 빌드의 전수 재계산 | kov/curl `ENGINE.md`(문서) |

### 8.12 §5 원칙 판정 갱신

| # | 원칙 | §7 판정 | 갱신 | 근거 |
|---|---|---|---|---|
| 2 | 신뢰 경계는 한 곳 | 부분 | **확인(수단은 파일 권한)** | 8.1 |
| 6 | 잘못된 상태에서는 닫거나 멈춘다 | 부분·정정 | 확인 추가: ntpd-rs `panic = "abort"`(이유 주석) | 8.8 |
| 7 | UI·이벤트 스레드는 기다리지 않는다 | 확인(Helix) | **확인(Helix + GPUI 타입 강제)** | 8.5 |
| 5, 8, 9 | 재작성 순서, 설계 vs 언어, 생태계 재사용 | 미검증 | **여전히 미검증**(이력 부재·미clone) | — |

### 8.13 이번에도 읽지 못한 것

> 2026-12-22에 Zed 네트워크 중계 구조, Redox 스킴 경로, `rust/kernel/sync`, Mullvad macOS·Windows 방화벽과 split tunnel, `ntp-proto` 이름 변경 이력을 확인했다(code-verification.md §26). 아래는 당시 기록이다.

- Zed `sandbox_linux`의 정책 평가 로직 세부(`policy.rs` 1,588줄)와 DNS·네트워크 중계(`net.rs`)의 구현, **실행**.
- Redox 스킴 요청이 유저공간 서버로 전달되는 전체 경로와 권한 검사. Linux `rust/kernel`에 락 레벨 타입이 없다는 서술은 `sync` 디렉터리를 읽지 않은 상태의 **추정**이다.
- Mullvad Windows·macOS 방화벽, split tunnel 구현.
- 8.9의 공개 범위 지표는 grep 근사이고 공개 라이브러리 API(uniffi 등)는 읽지 않았다.
- 8.8: `ntp-proto` → `statime-ntp` 이름 변경의 이력.
- 원칙 5·8·9(shallow clone이라 이력이 없고 InfluxDB·uv 등은 clone하지 않음).

## 9. 모바일 SDK·미디어 저장소(code-verification §17)에서 나온 설계 결론 (2026-12-17)

각 항목은 §17의 확인 범위 안에서만 쓴다. 측정이 필요한 주장은 "미측정"으로 남긴다.

1. **코어와 호스트의 네트워크·런타임 소유권은 세 갈래다.** ferrostar는 둘 다 호스트에 맡긴다(tokio·HTTP 의존 없음). application-services는 네트워크 백엔드를 `OnceLock<Arc<dyn Backend>>`로 호스트가 등록한다. matrix와 sdk-internal은 코어가 tokio를 쓰고 `async_runtime = "tokio"`로 내보낸다. 선택 기준은 호스트 앱 수·스레드 모델 통제력이다. 이 기준은 우리의 해석이다.
2. **`unsafe`는 FFI·C 바인딩 크레이트에 모이는 경향이지만 예외가 있다.** matrix 12/12(FFI 크레이트), application-services 74/78(NSS 바인딩), ferrostar 0. sdk-internal은 22 중 17이 `bitwarden-access-connector`에 있지만 그중 16개가 시험 코드라, 시험을 빼면 FFI 크레이트 5·그 밖 1로 같은 경향이다(2026-12-22 정정, code-verification.md §26.2).
3. **UniFFI 버전 고정 정책이 저장소마다 다르다.** `=0.33.0`, 0.32.2, 0.31.1, git rev. 바인딩 생성기와 라이브러리의 버전 일치가 필요하다는 점은 `bitwarden-uniffi-error`의 "오류 타입이 맞지 않으면 패닉" 주석이 간접 근거다(직접 재현은 하지 않았다).
4. **크기와 보안의 절충을 크레이트 단위로 한다.** Bitwarden은 전체 `opt-level = "z"`에서 `bitwarden-crypto`만 3으로 올리고 이유를 주석으로 적는다. 크기·보안 효과는 미측정.
5. **미디어 재작성에서 어셈블리는 남는다.** rav1d는 91개의 `.S`/`.asm`을 유지하고 `asm` 기능을 기본으로 켠다. "C 코덱을 순수 Rust로 대체"로 쓰면 틀린다. 안전한 병렬 접근은 `DisjointMut`가 디버그 검증 + 릴리스 비검사로 처리한다.
6. **미디어 파이프라인의 스레드 모델은 직접 만든 실행기가 될 수 있다.** gst `threadshare`는 `Context`마다 전용 스레드 루프를 두고 reactor·scheduler·timer를 자체 구현한다. 효과(스레드 수·지연)는 미측정.
7. **원칙 8("속도는 설계에서 나온다")은 여전히 미검증이다.** rav1d·gst는 구조만 읽었고 성능 측정이 없다.

## 10. 대표 8개 저장소 심층 읽기 결과 (2026-12-17)

[architecture-matrix.md](architecture-matrix.md) §9 참조. 요약: 원칙 1은 "확인(조건부)"로 올렸고(코어가 포트 trait을 정의하고 구현을 별도 크레이트에 두는 사례 4개), 원칙 5·8·9는 미검증으로 남는다. 새 후보 원칙 12–14는 저장소 2–4개 근거의 "관찰된 패턴"이며 §5에는 넣지 않았다.

## 11. 원칙 5·8·9 추가 검증 (2026-12-18)

[architecture-matrix.md](architecture-matrix.md) §10 참조. 원칙 5는 확인(두 순서 공존), 8은 부분(구조 확인·기여도 미측정), 9는 확인(구조·이력, 동기는 저자 서술). 최종 11개 판정 표는 §10.4.

## 12. 원칙 2·7·10 보강 (2026-12-19)

[architecture-matrix.md](architecture-matrix.md) §11 참조. 2는 3건(형태가 다름), 7은 Zed 도구 강제 + 반례 3곳, 10은 rav1d 1건이 확인이고 Polars·uv는 부분이다.

## 13. 원칙 7·10 추가 탐색 (2026-12-19)

[architecture-matrix.md](architecture-matrix.md) §12. 7은 방식 3가지(린트·런타임 감시·오프로드 관습), 10은 rav1d·Servo·bat이 확인이고 나머지는 부분이다.

## 14. 원칙 2·8·10 재탐색 (2026-12-19)

[architecture-matrix.md](architecture-matrix.md) §13. 8은 kov/curl 측정 표(동급, 일부 빠름·일부 느림)를 얻었고, 10은 새 사례가 없으며, 2는 경계 3층위 표로 정리했다.

## 15. 원칙 10 새 저장소 탐색 (2026-12-19)

[architecture-matrix.md](architecture-matrix.md) §14. crossbeam·hashbrown이 양쪽 프로파일 스위트를 돌린다. 저수준 코어는 양쪽, 애플리케이션 계층은 한 프로파일 또는 계층별 분리라는 경향(표본 작음).

## 16. 원칙 8·2·7 보강 3차 (2026-12-19)

[architecture-matrix.md](architecture-matrix.md) §15. 8은 PR 본문 수치(한 자릿수~십수 %, 회귀 병기), 2는 Pumpkin 반례, 7의 실효성은 미검증.

## 17. 원칙 7 실효성 (2026-12-19)

[architecture-matrix.md](architecture-matrix.md) §16. Zed 전체 이력 확인: 린트 도입 뒤에도 예외와 `block_on`이 생겼고 hang 수정 비율은 줄지 않았다. 효과는 측정 불가로 명시.
