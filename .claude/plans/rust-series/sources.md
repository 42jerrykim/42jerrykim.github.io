# 조사 출처 목록 (Rust 두 시리즈 목차용)

> 2026-12-17 방향 수정(모바일·TV 중심)에 따라 A(Android), K(Linux 커널), M(모바일 SDK), G(미디어), V(TV 플랫폼) 절을 추가했다. 기존 C 절의 임베디드 사례(C12–C14, E 절)는 베어메탈 입문 Part와 펌웨어 점진 도입 편에서만 쓴다.

- 조사일: 2026-12-17
- 표기: ✔ = 본문을 직접 열어 내용을 확인한 출처, ○ = 웹 검색 결과로 존재만 확인한 출처
- 본문 집필 단계에서 모든 링크를 HTTP로 다시 확인한다(CLAUDE.md 링크 검증 규칙). 이번 조사 환경에서는 일부 호스트에 대한 직접 HTTP 요청이 네트워크 정책으로 막혀 상태 코드 확인을 하지 못했다.
- 목차 문서에서는 아래 ID(`[P1]`, `[C3]` 등)로 출처를 가리킨다.

## P. 정책·데이터·업계 동향

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| P1 | [Rust in Android: move fast and fix things (Google, 2025-11-13)](https://blog.google/security/rust-in-android-move-fast-fix-things/) | 2025년 Android 메모리 안전 취약점 비중 20% 미만, Rust 변경의 롤백률 약 4배 낮음(중간·큰 변경 기준), 새 Rust 코드의 양이 C++와 비슷한 수준(새 코드가 모두 Rust인 것은 아님), 리뷰 시간 약 25% 단축, 비슷한 크기 변경의 수정 횟수 약 20% 적음, 메모리 안전 취약점 밀도 C/C++ 약 1,000건/MLOC 대비 Rust 추정 0.2건/MLOC, 첫 Rust 메모리 안전 CVE(CVE-2025-48530) | ✔ |
| P2 | [Rust fact vs. fiction: 5 Insights from Google's Rust journey in 2022](https://opensource.googleblog.com/2023/06/rust-fact-vs-fiction-5-insights-from-googles-rust-journey-2022.html) | 학습 기간, 생산성, 코드 품질에 대한 Google 내부 설문 | ○ |
| P3 | [CISA 외, The Case for Memory Safe Roadmaps (2023-12)](https://www.cisa.gov/resources-tools/resources/case-memory-safe-roadmaps) | 소프트웨어 제조사에 메모리 안전 로드맵 수립 권고 | ✔ 2026-12-19 PDF 직접 파싱(survey-v2 §10.3). 2023-12 문서이며 2025-06 CSI 본문은 아님 |
| P4 | [Chrome, Memory safety for web fonts (2025-03-19)](https://developer.chrome.com/blog/memory-safety-fonts) | FreeType을 Rust 기반 Skrifa로 교체 | ○ |
| P5 | [LKML, rust: conclude the Rust experiment](https://lkml.iu.edu/hypermail/linux/kernel/2512.1/06411.html), [LWN 기사](https://lwn.net/Articles/1049831/) | 리눅스 커널 Rust 지원 '실험' 종료 | ✔ 2026-12-19 LKML 원문 대조(survey-v2 §9): Miguel Ojeda, 2025-12-12, 문서의 "The Rust experiment" 절 삭제 |
| P6 | [Rust for Linux, Android Binder Driver](https://rust-for-linux.com/android-binder-driver) | C Binder 드라이버를 Rust로 재작성 | ○ |
| P7 | [The Register, Microsoft is busy rewriting core Windows code in Rust (2023-04-27)](https://www.theregister.com/2023/04/27/microsoft_windows_rust/) | DWriteCore, win32kbase_rs | ○ |
| P8 | [InfoWorld, Microsoft is not rewriting Windows in Rust](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html) | 'C/C++ 2030년까지 제거' 발언 정정 경위 | ✔ 2026-12-21 원문 확인: Peter Sayer, 2025-12-24. "2030년까지 C/C++ 제거"는 Microsoft 엔지니어 Galen Hunt의 채용 공고·LinkedIn 글에서 나왔고, 본인이 "연구 프로젝트"이며 Windows 전략이 아니라고 정정 |
| P9 | [DARPA TRACTOR (Translating All C to Rust)](https://www.darpa.mil/research/programs/translating-all-c-to-rust) | C→Rust 자동 변환 연구 프로그램 | ✔ 2026-12-21 원문 확인: TRACTOR(PM Stephen Kuhn)의 목표는 숙련 개발자 수준 품질의 C→Rust 자동 번역, 정적·동적 분석과 LLM 결합, 평가는 MIT Lincoln Lab. 게시일 표시 없음 |
| P10 | [2024 State of Rust Survey Results](https://blog.rust-lang.org/2025/02/13/2024-State-Of-Rust-Survey-results/) | 사용 현황, 어려움 | ○ |
| P11 | [Rust for Embedded Systems: Current State and Open Problems (arXiv:2311.05063)](https://arxiv.org/abs/2311.05063) | 임베디드 Rust 연구 정리, 개발자 설문 | ○ |
| P12 | [Derek Molloy, The State of Rust for Embedded Development in Mid-2026](https://derekmolloy.ie/the-state-of-rust-for-embedded-development-in-mid-2026/) | Embassy 사실상 기본값, probe-rs, 무선 스택 공백, Embassy vs Zephyr 플래시/RAM 실측 | ✔ |
| P13 | [Google, Retrofitting spatial safety to hundreds of millions of lines of C++ (2024-11-15)](https://security.googleblog.com/2024/11/retrofitting-spatial-safety-to-hundreds.html) | libc++ 범위 검사를 서버 서비스에 기본 적용. 평균 성능 영향 0.30%, 버그 1,000건 이상 발견, 세그폴트 기준치 30% 감소. C++가 완전히 메모리 안전해지지는 않는다고 적음 | ✔ 2026-12-23 원문 확인 |
| P14 | [Google, Eliminating Memory Safety Vulnerabilities at the Source (2024-09)](https://security.googleblog.com/2024/09/eliminating-memory-safety-vulnerabilities-Android.html) | Android 취약점 중 메모리 안전 문제의 비중 76%(2019)→24%(2024). 연간 메모리 안전 취약점 건수의 2024년 값은 36건(9월까지 27건을 1년으로 환산한 추정), 그래프상 2023년은 2022년보다 조금 많음. 새 코드를 메모리 안전 언어로 옮긴 기간과 겹침 | ✔ |
| P15 | [Google DeepMind, Introducing Gemini 3.5 Flash Cyber (2026-07-21)](https://deepmind.google/blog/introducing-gemini-3-5-flash-cyber/) | CodeMender의 3.5 Flash Cyber가 Chrome·Android 등 Google 내부 코드베이스에서 취약점을 찾아 고치고 있다고 밝힘. 발견 건수나 월별 공지 건수와의 관계는 적지 않음. [GrapheneOS](https://discuss.grapheneos.org/d/40286-ongoing-changes-to-android-security-patches-due-to-ai-vulnerability-discovery)는 Android 취약점 대부분을 이제 Google이 내부에서, 주로 AI로 찾는다고 적었으나 2차 자료 | ✔ 2026-12-24 원문 확인 |
| P16 | [Android 월별 보안 공지](https://source.android.com/docs/security/bulletin), [NVD](https://nvd.nist.gov/), [CVE.org](https://www.cve.org/) | **직접 집계**. 2019-01~2026-12 공지 96개에서 처음 실린 CVE 중 Android 자체와 커널의 심각·높음 등급만 세고 칩 제조사·Google Play 항목은 제외. 메모리 문제는 CWE 분류와 설명 문구로 판정. 메모리/전체: 2019 134/193(69%), 2020 87/184(47%), 2021 94/211(45%), 2022 74/221(33%), 2023 88/275(32%), 2024 36/135(27%), 2025 57/257(22%), 2026 132/402(33%). 한계: 원인 미공개 CVE가 해마다 11~58건, 2019·2020년 건수는 Google 발표(223건, 그래프상 약 150건)보다 훨씬 적고 이유는 확인하지 못함. 2026년 증가분 75건 중 30건은 커널 | ✔ 2026-12-24 집계 |
| P17 | [Android security acknowledgements](https://source.android.com/docs/security/overview/acknowledgements) | P16의 취약점을 감사 명단의 발견자와 맞춘 **직접 집계**. 외부 연구자의 메모리/전체: 2019 73/102, 2020 45/84, 2021 49/114, 2022 41/123, 2023 35/112, 2024 19/79, 2025 30/153(20%), 2026 34/190(18%, 소속이 Google이 아니므로 Anthropic 7/9 포함). Google 내부(Google 소속과 이름 없음)의 메모리/전체: 2019 61/91, 2020 42/100, 2021 45/97, 2022 33/98, 2023 53/163, 2024 17/56, 2025 27/104(26%), 2026 98/212(46%). 메모리 취약점 2025→2026: 외부 30→34(Anthropic 0→7 포함), Google 소속 19→47, 이름 없음 8→51. 이름 없음을 모두 외부로 보면 외부 비율은 38/212(18%)→85/333(26%)로 오르고, 이름 없음을 빼고 Google 소속만 보면 19/45(42%)→47/69(68%)임. 2026년 커널 외 89건 중 87건은 공지의 영향 버전에 Android 16 이하가 있고 61건은 14가 있음. 한계: 이름 없음을 Google 내부 발견으로 본 것은 추정이며, Google 소속의 AI 사용 여부는 공개되지 않음 | ✔ 2026-12-24 집계 |
| P18 | [Google, Stronger with every update (2026-07-30)](https://blog.google/security/chrome-stronger-with-every-update/), [Mozilla, Hardening Firefox (2026-05)](https://hacks.mozilla.org/2026/05/behind-the-scenes-hardening-firefox/) | Chrome 149·150에서 보안 버그 1,072건 수정(이전 23개 버전 합계보다 많음), 취약점 발견과 수정안 작성에 LLM 사용. Firefox는 2026년 4월 423건 수정 중 271건을 Claude Mythos Preview가 발견하고, 외부 제보 41건, 나머지 내부 111건도 약 3분의 2는 AI로 발견, 15년·20년 된 버그 포함. Firefox 월별 수정 건수(글의 그래프에 적힌 값): 2025년 1~12월 21·20·26·31·17·21·22·17·18·26·19·20(합계 258은 직접 계산), 2026년 1~4월 25·61·76·423. AI 사용 시점은 2월에 Anthropic의 제보를 받아 고친 뒤 자체 도구를 만들었다는 설명을 따름. 271건의 등급은 높음 180, 보통 80, 낮음 11. 둘 다 메모리 문제만이 아닌 보안 버그 전체 | ✔ 2026-12-24 원문 확인 |
| P19 | [Android 월별 보안 공지](https://source.android.com/docs/security/bulletin)에 연결된 수정 커밋, [CVE.org](https://www.cve.org/), [CVE-2026-59010 수정 커밋](https://android.googlesource.com/platform/system/keymint/+/c9f980ac9c12acb7657921c18859c8889ff73d53) | P16의 2026년 메모리 취약점 132건을 도입 시기와 언어로 나눈 **직접 집계**. 예전 버그(2026년 전에 들어감) 128건, 새 버그 4건. 커널 밖 89건은 공지의 영향 버전으로 판정(87/2). 커널 43건(41/2) 중 19건은 Linux CNA 기록의 도입 버전(6.18 이하 17건, 7.1 2건: CVE-2026-80604, CVE-2026-64427), 24건은 수정 커밋으로 판정: 2025년에 작성된 수정 7건, Fixes 표시가 2022~2025년 커밋인 것 6건, android16-6.12-2025-09_r1 태그의 코드에 취약한 부분이 그대로 있는 것 11건. 언어: C/C++ 124, Java 7, Rust 1. 126건은 수정 파일로, 수정 커밋이 공개되지 않은 6건은 CVE 설명으로 분류. Rust 1건은 CVE-2026-59010(KeyMint legacy.rs, 길이 확인 없는 슬라이스, CWE-119, 공지 분류 DoS, Android 14부터 영향). 공지의 피해 종류: C/C++ EoP 83, ID 17, RCE 16, DoS 8 / Java DoS 4, EoP 3 / Rust DoS 1. 한계: 커널 밖 새 버그 2건은 영향 버전이 Android 17뿐이라는 근거만 있고 작성 날짜는 확인하지 않음. 언어별 건수는 코드 양을 고려하지 않음 | ✔ 2026-12-24 집계 |
| P20 | [OpenSSL Vulnerabilities](https://openssl-library.org/news/vulnerabilities/), [curl CVEs](https://curl.se/docs/security.html)와 [vuln.json](https://curl.se/docs/vuln.json), [NVD](https://nvd.nist.gov/) | 공개 연도별 **직접 집계**. OpenSSL 2019~2026: 7·3·8·13·19·9·6·82, curl: 8·6·13·21·18·11·9·88, Linux 커널(NVD에서 커널 CVE의 고정 문구로 검색) 2024~2026: 4,287·5,675·11,943. 발견자에 AI 회사나 도구 이름(AISLE, Anthropic, Claude, Mythos, OpenAI, Big Sleep, Xint)이 있는 것: OpenSSL 2025년 3, 2026년 34, curl 2025년 2, 2026년 42, 2019~2024년은 0. curl의 버그 나이는 처음 들어간 버전의 출시일과 공개일의 차이: 10년 이상 2025년 1, 2026년 28(20년 이상 11, 최장 25.3년). 한계: 발견자가 AI를 쓰고 적지 않은 것은 알 수 없고, AI 회사 소속이라도 사람이 함께 찾은 것이 포함됨. Linux는 2024년부터 커널 팀이 번호를 직접 붙여 이전 해와 비교할 수 없으며, AI가 주된 이유라는 설명은 언론 보도로만 확인함 | ✔ 2026-12-24 집계 |
| P21 | [RustSec Advisories](https://rustsec.org/advisories/), [NVD](https://nvd.nist.gov/), [Microsoft FORGE Lab (2026-11-09)](https://microsoft.github.io/forge-lab/posts/rust-std-memory-safety/) | **직접 집계**. RustSec에서 악성 패키지, 관리 중단 등 알림을 뺀 취약점(건전성 문제 포함) 전체/메모리: 2019 35/23, 2020 133/108, 2021 127/86, 2022 79/40, 2023 78/43, 2024 95/40, 2025 85/53, 2026 577/167. 메모리 문제는 memory-corruption 분류, Unsoundness 표시, 제목의 낱말 중 하나라도 해당하면 셈(넓은 기준). memory-corruption 분류만 세면 2025년 36, 2026년 87. OpenSSL 2026년 82건 중 메모리 30건은 CWE 번호와, 번호가 없는 것은 설명으로 판정했고 널 포인터 접근 13건은 제외. rustls 9건은 rustls 5건과 rustls-webpki 4건이고 이름만 비슷한 외부 갈래는 제외. uutils 45건(44건이 2026-04-22 공개)의 CWE에 메모리 분류 없음. GNU coreutils 2건은 NVD 검색 기준. Linux 커널의 Rust 코드 CVE는 2026년에 적어도 21건. 한계: OpenSSL과 rustls는 기능과 코드 양이 크게 다르고, RustSec은 AI 발견 여부를 집계하지 않음 | ✔ 2026-12-24 집계 |

## C. 전환·재작성 사례

| ID | 출처 | 유형 | 핵심 내용 | 확인 |
|----|------|------|-----------|------|
| C1 | [Cloudflare, How we built Pingora (2022-09-14)](https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/) | 전면 재작성(신규 설계) | NGINX 수정·포크·Envoy 이전과 비교 후 자체 개발, 프로세스→스레드 모델로 연결 재사용률 상승, CPU 약 70%·메모리 약 67% 절감 | ✔ |
| C2 | [Arti 1.0.0 is released (Tor Project)](https://forum.torproject.org/t/arti-1-0-0-is-released-our-rust-tor-implementation-is-ready-for-production-use/4446) | 전면 재작성 | C Tor를 Rust로 재구현 | ✔ 2026-12-21 원문 확인: nickm, 2022-09-02. C Tor 클라이언트와 비슷한 수준으로 "프로덕션 준비", 1.0.0 시점의 공백은 onion 서비스·브리지·바이너리 크기 |
| C3 | [Dropbox, Rewriting the heart of our sync engine](https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine), [Testing sync at Dropbox](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine) | 전면 재작성(Python→Rust) | 재작성 결정 근거, 테스트 가능성 중심 설계, 무작위 테스트 | ✔ 2026-12-21 원문 확인: Sujay Jayakar 2020-03-09(약 4년, 데이터 모델을 점진 수정으로 못 바꿔 재작성), Isaac Goldberg 2020-04-20(모든 무작위 시험은 결정적·재현 가능, 시드 출력, 매일 밤 수천만 회 실행). 출시 순서·병행 운영 방법은 글에 없음 |
| C4 | [Ubuntu, Carefully But Purposefully Oxidising Ubuntu](https://discourse.ubuntu.com/t/carefully-but-purposefully-oxidising-ubuntu/56995), [sudo-rs 기본 채택](https://discourse.ubuntu.com/t/adopting-sudo-rs-by-default-in-ubuntu-25-10/60583), [rust-coreutils 업데이트](https://discourse.ubuntu.com/t/an-update-on-rust-coreutils/80773) | 전면 재작성 후 교체 | 기존 C 도구와 동작 호환성 확보, 배포판 단위 교체 | ✔ 2026-12-21 원문 확인: jnsgruk, 2025-03-12. uutils를 25.10 기본으로 삼는 **목표**와 전환 도구 `oxidizr`. 동기는 성능이 아니라 안정성·안전 |
| C5 | [카카오, 카카오워크 메시징 엔진의 Rust 교체 개발 사례 (if(kakao) 2024)](https://speakerdeck.com/kakao/ifkakao24-68) | 운영 중 서비스 엔진 교체 | C++ 메시징 엔진을 Rust로 교체, 운영 중 안전한 교체 | ✔ |
| C6 | [Joel Spolsky, Things You Should Never Do, Part I (2000)](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/) | 반론 | 전면 재작성의 위험(축적된 버그 수정·지식 손실) | ✔ 2026-12-21 원문 확인: Joel Spolsky, 2000-04-06. 처음부터 다시 쓰기는 "최악의 전략적 실수", Netscape 4.0→6.0 베타까지 약 3년. 시장 점유율 수치는 없음 |
| C7 | [fish shell, Fish 4.0: The Fish Of Theseus](https://fishshell.com/blog/rustport/) | 점진 전환 → 전면 Rust | C++ 약 57K줄 → Rust 약 75K줄, autocxx 사용, 동작하는 상태 유지, '두 번째 90%' | ✔ |
| C8 | [Mozilla Oxidation](https://wiki.mozilla.org/Oxidation) | 점진 전환 | Firefox 구성 요소 단위 Rust 도입 | ○ |
| C9 | [ClickHouse, How to use Rust in ClickHouse: avoiding a full rewrite (2025-12-17)](https://clickhouse.com/blog/alexey-p99-2025-rust-in-clickhouse) | 점진 도입 | Corrosion, 재현 가능 빌드, 패닉, sanitizer, 의존성 수 증가(C++ 156 vs Rust 약 672) | ✔ |
| C10 | [Prossimo, Porting C to Rust for a Fast and Safe AV1 Media Decoder](https://memorysafety.org/blog/porting-c-to-rust-for-av1), [Optimizing rav1d](https://www.memorysafety.org/blog/rav1d-performance-optimization/), [rav1d 성능 현상금](https://www.memorysafety.org/blog/rav1d-perf-bounty/), [Ohad Ravid, rav1d faster](https://ohadravid.github.io/posts/2025-05-rav1d-faster) | 트랜스파일 후 정리 | c2rust로 변환 후 안전 Rust로 리팩터링, 약 6% 성능 격차, 예상 7인월 → 실제 20인월 이상 | ✔. 2026-12-24 확인: [rav1d PR 1515](https://github.com/memorysafety/rav1d/pull/1515)(2026-11-14)가 약 9% 느림 → x86-64에서 dav1d와 동등을 주장하나 아직 병합 전이고 작성자 측정값 |
| C11 | [Ladybird, Adopting Rust (2026-02-23)](https://ladybird.org/posts/adopting-rust/) | AI 보조 이식 | LibJS 약 25,000줄 2주 이식, 바이트 단위 동일 출력·lockstep 모드로 검증, 비관용적 Rust 의도적 유지 | ✔ |
| C12 | [Google, Deploying Rust in Existing Firmware Codebases (2024-09)](https://security.googleblog.com/2024/09/deploying-rust-in-existing-firmware.html) | 펌웨어 점진 도입 | 대상 선정, no_std, GlobalAlloc, panic handler, FFI shim, 단일 staticlib, 크기 최적화 | ✔ |
| C13 | [Google, Bringing Rust to the Pixel Baseband (2026-04-10)](https://blog.google/security/bringing-rust-to-the-pixel-baseband/) | 펌웨어 부품 교체 | 모뎀 DNS 파서를 hickory-proto로 교체, 약 371KB, GN에서 rustc 직접 호출, compiler_builtins의 memset 충돌 | ✔ |
| C14 | [Tweede golf, Rust is rolling off the Volvo assembly line (2024-10-07)](https://tweedegolf.nl/en/blog/137/rust-is-rolling-off-the-volvo-assembly-line/), [corrode 팟캐스트 Volvo 편](https://corrode.dev/podcast/s03e08-volvo/) | 임베디드 신규 ECU | 저전력 ECU(Cortex-M) 전원 관리·CAN·진단, 타깃 단위 테스트·커버리지 도구 공백 | ✔ |
| C15 | [JetBrains, How do you rewrite C/C++ projects to Rust?](https://blog.jetbrains.com/rust/2026/07/27/cpp-to-rust-migration/) | 전략 비교 | 전면 재작성 조건(블랙박스 테스트, 안정 API, 배포 통제), leaf부터 먹기, vertical slice | ✔ |
| C16 | [KDAB, Building Hybrid Rust and C/C++ Applications](https://www.kdab.com/kdabs-software-development-best-practices-part-7/), [KDAB, Weighing up Zngur and CXX](https://www.kdab.com/weighing-up-zngur-and-cxx-for-rustc-interop/) | 혼합 구조 | 하이브리드 애플리케이션 구성, 상호운용 도구 비교 | ○ |
| C17 | [Mastering Embedded Linux, Part 5: Platform Daemons](https://thirtythreeforty.net/posts/2020/05/mastering-embedded-linux-part-5-platform-daemons) | 임베디드 리눅스 데몬 | 플랫폼 데몬 구성 관점(언어 무관) | ✘ 2026-12-21 열람 실패(HTTP 404, 보관본도 열지 못함). **인용 보류**: 다른 출처로 바꾸거나 빼야 한다 |

## T. 상호운용·변환·빌드 도구

| ID | 출처 | 확인 |
|----|------|------|
| T1 | [CXX — safe FFI between Rust and C++](https://github.com/dtolnay/cxx) | ○ |
| T2 | [Zngur, How it compares to other tools](https://hkalbasi.github.io/zngur/how_it_compares.html) | ○ |
| T3 | [Crubit, High-level design of C++/Rust interop](https://bazel.googlesource.com/crubit/+/253ceb46ca8aae59cbce53a602a4129b6fea4636/docs/design.md) | ○ |
| T4 | [Chromium, Rust FFI 문서](https://chromium.googlesource.com/chromium/src/+/0617fa211418e43df39b94de1d10bbcf6bbe0fe6/docs/rust/ffi.md) | ○ |
| T5 | [Corrosion 사용법](https://corrosion-rs.github.io/corrosion/usage.html) | ○ |
| T6 | [c2rust](https://github.com/immunant/c2rust) | ✔ 2026-12-21 원문 확인: `c2rust transpile`은 C99를 입력을 그대로 닮은 unsafe Rust로 옮기고, 이후 정리 도구를 함께 제공. LLVM 15 이상 필요 |
| T7 | [fish RIIR 계획 문서](https://github.com/fish-shell/fish-shell/blob/27c8845075078041a3376b33bea5898f2369ebe3/doc_internal/fish-riir-plan.md) | ○ |
| T8 | [Memfault, Rust on Yocto: A Seamless Integration](https://interrupt.memfault.com/blog/rust-in-yocto), [OE-core README-rust](https://cgit.openembedded.org/openembedded-core/tree/meta/recipes-devtools/rust/README-rust.md) | ○ |
| T9 | [sd-notify 크레이트](https://docs.rs/sd-notify/), [libsystemd-rs](https://github.com/lucab/libsystemd-rs), [zbus_systemd](https://lib.rs/crates/zbus_systemd) | ✔ 2026-12-21 원문 확인: `sd-notify` 0.5.0(의존성 없는 순수 Rust, notify·watchdog·listen_fds), libsystemd-rs(순수 Rust, 기능 미완성이라고 README에 명시), zbus_systemd(D-Bus 서비스별 기능 플래그) |
| T10 | [Red Hat, 3 essentials for writing a Linux system library in Rust](https://developers.redhat.com/articles/2022/09/01/3-essentials-writing-linux-system-library-rust) | ✔ 2026-12-21 원문 확인: Gris Ge, 2022-09-01. 세 가지는 `#[non_exhaustive]`로 하위 호환, 클라이언트마다 스레드를 두지 않는 이벤트 구동, 라이브러리는 표준 출력에 쓰지 않고 `log` 파사드만 사용 |
| T11 | [Clang, AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html), [ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html) | ✔ 2026-12-23 원문 확인: 보통 ASan은 2배, TSan은 5–15배 느리다 |

## L. 학습 자료

| ID | 출처 | 확인 |
|----|------|------|
| L1 | [Comprehensive Rust (Google)](https://google.github.io/comprehensive-rust/), [Bare Metal Rust 과정](https://google.github.io/comprehensive-rust/bare-metal.html) | ○ |
| L2 | [Cliff Biffle, Learn Rust the Dangerous Way](https://cliffle.com/p/dangerust/) (C nbody를 unsafe Rust → 안전 Rust로 옮기는 튜토리얼) | ✔ 2026-12-21 원문 확인: C nbody를 unsafe Rust로 옮긴 뒤 안전한 Rust로 바꾸는 0–6부 연재 |
| L3 | [Mara Bos, Rust Atomics and Locks](https://mara.nl/atomics/) | ✔ 2026-12-21 원문 확인: Mara Bos, O'Reilly 2023-01. 원자 연산·메모리 순서, 하드웨어 동작, 락·조건 변수·채널 직접 구현 |
| L4 | [The Rust Programming Language](https://doc.rust-lang.org/book/), [The Rustonomicon](https://doc.rust-lang.org/nomicon/) | ✔ 2026-12-21 원문 확인: The Book 목차 전체(2026-12-20, 21장+부록), Nomicon 소개(미완성 문서라고 명시) |

## E. 임베디드 Rust

| ID | 출처 | 확인 |
|----|------|------|
| E1 | [The Embedded Rust Book](https://docs.rust-embedded.org/book/), [QEMU 실행 장](https://docs.rust-embedded.org/book/start/qemu.html) | ○ |
| E2 | [The Embedonomicon](https://docs.rust-embedded.org/embedonomicon/) | ○ |
| E3 | [Discovery (micro:bit v2)](https://docs.rust-embedded.org/discovery-mb2/) | ○ |
| E4 | [embedded-hal v1.0 발표](https://blog.rust-embedded.org/embedded-hal-v1/) | ○ |
| E5 | [Embassy Book](https://embassy.dev/book/) | ✔ 2026-12-21 원문 일부 확인(앞부분만 정독): 실행기, STM32·nRF·RP2040 등 HAL, 네트워크·USB·부트로더 |
| E6 | [RTIC](https://github.com/rtic-rs/rtic) | ○ |
| E7 | [Memfault, Asynchronous Rust on Cortex-M Microcontrollers](https://interrupt.memfault.com/blog/embedded-async-rust) | ○ |
| E8 | [Hubris](https://hubris.oxide.computer/), [Hubris Reference](https://hubris.oxide.computer/reference/) | ○ |
| E9 | [Tock](https://github.com/tock/tock), [Levy 외, Multiprogramming a 64 kB Computer Safely and Efficiently (SOSP 2017)](https://www.eecs.berkeley.edu/~prabal/pubs/papers/levy17tock.pdf) | ○ |
| E10 | [Espressif, esp-hal 1.0](https://developer.espressif.com/blog/2025/10/esp-hal-1/), [esp-rs 테스트 가이드](https://docs.espressif.com/projects/rust/book/application-development/testing.html) | ○ |
| E11 | [embedded-test](https://docs.rs/crate/embedded-test/0.7.0/source/README.md), [defmt-test](https://docs.rs/crate/defmt-test/0.3.3) | ○ |
| E12 | [Ferrous Systems, Ferrocene libcore 인증 발표](https://ferrous-systems.com/blog/ferrocene-libcore-news-release/), [Ferrocene 저장소](https://github.com/ferrocene/ferrocene) | ○ |
| E13 | [awesome-embedded-rust](https://github.com/Rust-embedded/awesome-embedded-Rust) | ○ |
| E14 | [Embedded WG Community Micro Survey (2024-08-22)](https://blog.rust-lang.org/inside-rust/2024/08/22/embedded-wg-micro-survey/) | ○ |

## 추가 조사가 필요한 항목

- Zephyr의 Rust 지원 현황(P12는 "제품 출하 단계는 아님"으로 평가), RAUC·SWUpdate 등 OTA 도구와 Rust 데몬 연동 사례.
- 국내 사례: C5(카카오) 외에 공개된 C/C++→Rust 전환 발표가 더 있는지 컨퍼런스(if(kakao), DEVIEW, NDC 등) 기준으로 추가 조사한다.
- MISRA C 규칙과 Rust의 대응 관계(Safety-Critical Rust Consortium 자료).

## A. Android 플랫폼

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| A1 | [Android Rust patterns (source.android.com)](https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-patterns) | `rust_binary`/`rust_library`/`rust_ffi`/`rust_ffi_shared` 모듈, AIDL Rust 백엔드(`-rust` 접미사)와 `binder_tokio` 비동기 서버·클라이언트(`block_in_place` 주의), `android_logger`로 logcat 출력, JNI(`jni` 크레이트 + `rust_ffi_shared`), cxx(`cxxbridge` genrule) | ✔ |
| A2 | [Integrating Rust into the Android Open Source Project (2021-05-11)](https://security.googleblog.com/2021/05/integrating-rust-into-android-open.html) | Cargo 대신 Soong이 `rustc` 직접 호출(C 의존성 제어·재현 가능 빌드·증분 빌드), `build.rs` 지양, 생성 코드를 크레이트로 패키징, 기기 빌드는 동적 링크 기본, protobuf/gRPC/AIDL/bindgen/cxx 지원, 커버리지·criterion·HWASAN/ASAN 퍼저 | ✔ |
| A3 | [Rust in the Android platform (2021-04-06)](https://security.googleblog.com/2021/04/rust-in-android-platform.html) | AOSP Rust 도입 시작 배경 | ✔ 2026-12-21 원문 확인: Jeff Vander Stoep·Stephen Hines, 2021-04-06. 메모리 안전 버그가 높은 심각도 취약점의 약 70%, 메모리 버그의 약 50%가 1년 미만 코드, 기존 코드 재작성은 비현실적이라 새 코드에 집중 |
| A4 | [Memory Safe Languages in Android 13 (2022-12)](https://security.googleblog.com/2022/12/memory-safe-languages-in-android-13.html) | 신규 네이티브 코드의 Rust 비중 증가와 취약점 감소 | ✔ 2026-12-21 원문 확인: 2022-12-01. 메모리 안전 취약점 연 223건→85건(2019→2022), 비중 76%→35%, Android 13 신규 네이티브 코드의 약 21%가 Rust, AOSP Rust 약 150만 줄, Rust 코드의 메모리 안전 취약점 0건. 작성자 표기가 본문(Jeff Vander Stoep)과 하단 링크로 다름 |
| A5 | [Bare-metal Rust in Android (2023-10-09)](https://security.googleblog.com/2023/10/bare-metal-rust-in-android.html) | Android Virtualization Framework의 pVM 펌웨어(기존 U-Boot 기반)를 Rust로 재작성해 Android 14에 출하, Trusty TA의 Rust 지원, `virtio-drivers`·`smccc`·`aarch64-paging`, pVM 펌웨어 바이너리 약 460kB vs C 약 220kB(부트 체인도 달라 공정 비교 아님), Hexagon DSP 등 비주류 아키텍처 지원 지연 | ✔ |
| A6 | [AOSP CrabbyAVIF](https://android.googlesource.com/platform/external/rust/crabbyavif/) | Rust AVIF 파서·디코더, libavif 호환 C API(`capi` feature), dav1d/libgav1/MediaCodec을 AV1 디코더로 사용 | ✔ (교체 대상은 페이지에 없음) |
| A7 | [AIDL backends](https://source.android.com/docs/core/architecture/aidl/aidl-backends) | AIDL의 Java/NDK/CPP/Rust 백엔드 | ✔ 2026-12-21 원문 확인: 백엔드 Java·NDK·CPP·Rust, Rust 백엔드는 Android 12에서 도입·`libbinder_ndk` 위에 구축되어 안정 인터페이스, Android 15에서 `rust_type` 추가 |
| A8 | [android-crates-io (AOSP)](https://android.googlesource.com/platform/external/rust/android-crates-io/) | AOSP가 보관하는 서드파티 크레이트 | ○ |
| A9 | [AOSP common kernel android16-6.12 rust/](https://android.googlesource.com/kernel/common.git/+/refs/heads/android16-6.12/rust) | Android 커널 트리의 Rust 지원 | ○ |

## K. Linux 커널 Rust

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| K1 | [Rust for Linux, Android Binder Driver](https://rust-for-linux.com/android-binder-driver) | Rust Binder가 v6.18-rc1에서 mainline 병합, 원 작성자 Wedson Almeida Filho, 현 유지보수 Alice Ryhl. 설계 차이·성능은 이 페이지에 없음 | ✔ |
| K2 | [Phoronix, Linux 7.4 char/misc (2026-10-25)](https://phoronix.com/news/Linux-7.4-Char-Misc) | Google의 C Binder 드라이버 제거, Rust Binder가 기능 동등이며 일부 테스트에서 더 빠름, Greg KH가 "수십억 기기에서 쓰일 것"이라 언급 | ✔ |
| K3 | [Phoronix, Rust Binder for Linux 6.18](https://phoronix.com/news/Rust-Binder-For-Linux-6.18), [Google rewriting Binder in Rust](https://Phoronix.com/news/Google-Linux-Binder-In-Rust) | Binder 재작성 경과 | ○ |
| K4 | [Phoronix, Tyr Rust DRM driver for Linux 6.18 (2025-09-16)](https://phoronix.com/news/Rust-DRM-Drivers-Linux-6.18-Tyr) | Arm Mali용 Rust DRM 드라이버, Collabora 주도·Google/Arm 지원, 초기 실험 단계, C Panthor와 같은 GPU 지원을 목표 | ✔ |
| K5 | [Phoronix, Nova driver (NVIDIA) 시리즈](https://phoronix.com/news/Rust-DRM-For-Linux-7.1), [LPC 2026 Nova](https://www.phoronix.com/news/Nova-Driver-LPC-2026), [LWN, The future for Tyr](https://lwn.net/Articles/1057099/) | Rust GPU 드라이버 동향 | ○ |
| K6 | [LPC 2025, Rust for Linux 슬라이드](https://lpc.events/event/19/contributions/2068/attachments/1859/3981/2025-12-11%20-%20LPC%202025%20-%20Rust%20for%20Linux.pdf), [Igalia, A Rusty Odyssey (DRM)](https://www.igalia.com/downloads/slides/mcanal-ARustyOdyssey.pdf) | 커널 Rust 현황, DRM 서브시스템 타임라인 | ○ |
| K7 | [Red Hat, 3 essentials for writing a Linux system library in Rust](https://developers.redhat.com/articles/2022/09/01/3-essentials-writing-linux-system-library-rust) | 시스템 라이브러리 작성 요점 | ○ |

## M. 모바일 앱·SDK

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| M1 | [Mozilla Hacks, Introducing Uniffi for React Native (2024-12-04)](https://hacks.mozilla.org/2024/12/introducing-uniffi-for-react-native-rust-powered-turbo-modules/) | 2020년경부터 Firefox Sync 코어를 Rust로 Android/iOS 공유, UniFFI가 수억 사용자 제품의 북마크·히스토리 동기화·Firefox Suggest·텔레메트리에 쓰임, React Native 터보 모듈은 초기 릴리스 | ✔ |
| M2 | [UniFFI](https://github.com/mozilla/uniffi-rs), [Mozilla shared Rust components 문서](https://firefox-source-docs.mozilla.org/rust-components/developing-rust-components/index.html) | 다언어 바인딩 생성기 | ○ |
| M3 | [Stadia Maps, Ferrostar: Building a Cross-Platform Navigation SDK in Rust (2023-11-15, 2026-07-07 갱신)](https://stadiamaps.com/news/ferrostar-building-a-cross-platform-navigation-sdk-in-rust-part-1) | Rust 코어 + UniFFI Swift/Kotlin 래퍼, `&mut self` 불가·`Send+Sync` 필요, UniFFI 변경 빠름(버전 고정), 패키징(SPM/Maven) 난점 | ✔ |
| M4 | [LY Corporation Tech Blog, Rust for iOS/Android 공유 (2024-10-02)](https://techblog.lycorp.co.jp/en/20241002a) | 탐색·평가 글(출하 사례 아님), 정적 라이브러리 약 25MB(데모 앱 약 130KB), 플랫폼 의존 기능은 네이티브에 두라는 결론 | ✔ |
| M5 | [1Password, Typeshare for Rust](https://1password.com/blog/typeshare-for-rust) | 모델 타입을 Swift/Kotlin/TS와 공유 | ○ |
| M6 | [Mozilla Oxidation / Shipping Rust in Firefox](https://hacks.mozilla.org/?p=30049) | 제품 내 Rust 구성요소 도입 경험 | ○ |

## G. 미디어 파이프라인

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| G1 | [gst-plugin-rs](https://github.com/sdroege/gst-plugin-rs), [GStreamer Rust 바인딩 문서](https://gstreamer.freedesktop.org/documentation/rust/stable/latest/docs/gstreamer/) | GStreamer Rust 바인딩과 플러그인 | ✔ 2026-12-21 원문 확인: gst-plugin-rs는 freedesktop GitLab으로 옮겨졌고 GitHub는 미러, 범주별 플러그인 크레이트. 바인딩 문서는 gstreamer 0.25.4(앞부분만 정독) |
| G2 | rav1d·dav1d: C10 참조 | 코덱 포팅 사례 | ✔ |
| G3 | [Chrome, Memory safety for web fonts](https://developer.chrome.com/blog/memory-safety-fonts) | 파서 계열 교체 사례(P4) | ✔ 2026-12-21 원문 확인: Dominik Röttsches 외, 2025-03-19. FreeType을 Rust Skrifa(Fontations)로 교체(Chrome 128·133), 2024-06 이후 퍼징으로 버그 39건·보안 치명 0건. 2026-04-24 추가 메모: Chrome 145에서 Blink의 FreeType 제거 |

## V. TV 플랫폼

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| V1 | [Tizen TV 프로파일](https://docs.tizen.org/platform/what-is-tizen/profiles/tv), [Samsung Tizen OS 라이선싱](https://news.samsung.com/my/samsung-expands-tizen-os-licensing-program-with-new-global-partners-and-enhanced-offerings) | Tizen이 TV 플랫폼이라는 배경 | ○ |
| V2 | [9to5Google, Tizen·webOS TV 브랜드](https://9to5google.com/2022/10/10/samsung-tizen-lg-webos-tv-brands/) | 스마트 TV OS 지형 | ○ |
| V3 | [Samsung Tech Blog, isrepr (2023-08-31)](https://techblog.samsung.com/blog/article/2) | Rust와 C 라이브러리 상호작용 시 잘못된 메모리 값 검증용 크레이트. 내부 Rust OS 프로젝트에서 시작했다고만 나오며 TV·모바일 제품과의 관계는 글에 없음 | ✔ |

> **조사 결과 중 중요한 한계(2차 조사 후 갱신, 아래 V 절 추가 참조)**: 제조사가 TV 제품에 Rust를 출하했다고 밝힌 공개 1차 자료는 두 차례 조사에서도 찾지 못했다. 다만 webOS OSE에서 Rust GStreamer 플러그인을 시도한 컨퍼런스 발표(G4)와 Tizen TV의 공식 Wasm 경로(V4), 비공식 커뮤니티 프로젝트(V5)는 찾았다. Android TV/Google TV는 AOSP 기반이므로 A 절 증거가 적용되고, Tizen·webOS는 리눅스 기반이므로 K·G 절과 임베디드 리눅스 빌드 자료가 적용된다. TV 편에서는 "TV에서의 Rust 도입 사례"로 쓰지 않고 "TV 플랫폼의 구성요소(HAL, 미디어 파이프라인, 커널, 서비스)에 해당하는 공개 사례"로 매핑한다. 추가 조사 대상: 각사 개발자 컨퍼런스·오픈소스 사이트, 셋톱박스(RDK 등) 생태계.

## 2차 조사 추가 (2026-12-17, "사례 더 찾기" 요청)

### V′. TV 플랫폼 추가
| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| G4 | [GStreamer Conference 2023, GStreamer plugin in Rust on webOS OSE](https://gstconf.ubicast.tv/videos/gstreamer-plugin-in-rust-on-webos-ose/) (발표자 Seungwook Cha, 2023-09) | webOS OSE에서 Rust로 GStreamer 플러그인을 구현해 SoC 벤더별 디코더·싱크 요소를 묶고, webOS를 LG TV 밖의 기기로 넓히면서 Rust가 webOS의 미래에 적합한지 시험했다는 초록. **발표자 소속은 페이지에 없고 과제·결과·어려움도 초록에는 없다.** 슬라이드 ZIP과 영상 링크는 페이지에 있으나 읽지 않음 | ✔ 2026-12-21 행사 페이지·Indico 확인: 5분 라이트닝 토크(2023-09-25), LG전자 Seungwook Cha 외 2인. 초록만 공개되고 슬라이드 PDF는 접근 제한. 결과·한계는 초록에 없음 |
| V4 | [Samsung, Tizen WASM Player 개요](https://developer.samsung.com/smarttv/develop/extension-libraries/webassembly/tizen-wasm-player/overview.html) | Tizen TV에서 WebAssembly 앱이 TV 미디어 파이프라인에 엘리멘터리 스트림 패킷을 넣는 공식 확장 API. C++ API(EMSS)와 Emscripten SDK가 안내되고 **Rust는 언급되지 않음**. 따라서 Tizen TV 앱을 Rust로 쓰려면 Wasm으로 컴파일하는 비공식 경로가 된다(우리의 해석) | ✔ |
| V5 | 커뮤니티 프로젝트(비공식, 개인 저장소): [slint-webos](https://github.com/sundermann/slint-webos), [gpui-webos](https://github.com/sundermann/gpui-webos), [lg-webos-client](https://crates.io/crates/lg-webos-client), [nsh-platform-tizen](https://github.com/teng-lin/nsh-platform-tizen), [settle-rust](https://github.com/d0null/settle-rust) | webOS/Tizen TV를 Rust로 다루려는 개인·커뮤니티 시도들. 제조사 공식 지원이 아님. 저장소 본문은 가져오기 제한으로 읽지 못함 | ○ |
| V6 | RDK(셋톱박스) 검색 | RDK-V 도입 규모 기사만 나오고 Rust 관련 1차 자료는 검색되지 않음 | 찾지 못함 |
| V7 | [Amazon Vega OS 검색](https://developer.amazon.com/apps-and-games/vega) | Fire TV의 Linux 기반 Vega OS 전환 기사만 검색되고 Rust 채택 자료는 확인하지 못함 | 찾지 못함 |

### K′. 커널·Binder 경험담
| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| K8 | [LWN, A Rust implementation of Android's Binder (2023-11-30)](https://lwn.net/Articles/953116/) | LPC 2023 발표 보도. Binder는 취약점 밀도가 높고(글에서 인용한 수치는 천 줄당 약 3.1건), 알려진 취약점의 절반 이상이 use-after-free였으며 Rust에서는 "일어나지 않는다"는 발언, 오류 경로 정리가 자동화되어 C의 `goto` 정리 체인이 닫는 중괄호로 대체, 성능은 C와 동등, 전체 크기도 비슷, `unsafe`는 binderfs 연동과 workqueue 추상화에 집중, 유지보수 책임(추상화 vs C 변경)이 미해결 쟁점, 논리 오류는 여전히 가능 | ✔ |
| K9 | [LWN, Kangrejos 2026 C Binder 제거 보도](https://lwn.net/Articles/1102982/) | 작업에 5년 이상 걸림(Rust 실험 2021, 첫 공개 패치 2023). 처리량보다 **꼬리 지연(tail latency)**이 문제였고 C와 Rust의 알고리즘이 같았는데 락 처리 차이로 지연이 늘어 스핀락으로 전환·락 밖으로 작업 이동, tracepoint가 사실상 API가 되어 보존해야 했고(참조 카운트 하나가 달라 한 클라이언트가 깨짐), KASLR·CFI·PGO와 호환 필요, 벤더 훅 일부는 Rust에서 재현 불가로 일부 벤더는 C 유지, 새 기능은 Rust에만 추가하는 정책, 7.4가 Rust Binder를 요구하는 첫 버전. (페이지 표기상 보도 일자·내용은 이 글 기준이며 Phoronix의 7.4 보도와 일치) | ✔ |
| K10 | [LPC 2023, Using Rust in the binder driver](https://lpc.events/event/17/contributions/1427/), [슬라이드](https://lpc.events/event/17/contributions/1427/attachments/1177/2423/rust_binder_plumbers2023.pdf) | K8의 원 발표 | ○ |

### R. 재작성·전환 성공/실패 사례
| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| R1 | [Daniel Stenberg, dropping hyper (2024-12-21)](https://daniel.haxx.se/blog/2024/12/21/dropping-hyper/) | curl이 2020년부터 시도한 Rust 라이브러리 hyper 기반 HTTP 백엔드를 약 95% 지점에서 포기. 사용자 수요 없음, C와 Rust를 모두 잘 아는 개발자 부족, 유지 비용을 이유로 듦. 같은 글에서 rustls(TLS)·quiche(QUIC)는 실험 백엔드로 유지. 점진 도입의 **실패 사례** | ✔ |
| R2 | [JetBrains RustRover, Rewriting in Rust: Performance, Failures, 2026 Reality Check (2026-08-10)](https://blog.jetbrains.com/rust/2026/08/10/rewriting-in-rust/) | 2차 정리 글. 성공(uutils 일부 연산, PNG 크레이트 등)과 후퇴(Prisma, Loglog Games, curl/hyper)를 나열, 재작성은 소규모 수개월·중규모 1~2년·대규모 2~5년이 걸린다는 경험칙, uutils가 GNU 테스트 스위트 대비 92.2%(2026 초)를 추적. **원 출처 링크 없음 → 각 주장은 집필 시 1차 출처로 확인 필요** | ✔ (2차). 2026-12-21 1차 대조: 원문이 403으로 다시 열리지 않음. "GNU 시험 92.2%"는 uutils 릴리스 노트에서 찾지 못했다(0.10.0은 645/690=93.48%, 0.13.0은 684/718=95.26%). 재작성 기간 경험칙도 1차 출처 없음 → **두 주장 모두 인용 보류** |
| R3 | [SWAC, Migration To Rust: What The Evidence Shows](https://swac.blog/migration-to-rust-evidence/) | 2차 정리 글. Binder(5년+), Ubuntu rust-coreutils(25.10 기본, Zellic 감사에서 두 라운드에 걸쳐 113건 발견, GNU `cp/mv/rm`은 TOCTOU 이슈로 유지), Bun(Zig에서 Rust로, C/C++ 아님) 사례 요약. 공식 연구는 없다고 명시. **1차 출처로 재확인 필요** | ✔ (2차). 2026-12-21 1차 대조: 113건·두 라운드·`cp`/`mv`/`rm` 유지는 R5 원문과 일치(단 R5는 이유를 TOCTOU로, 시점을 26.04로 적음). "25.10 기본"은 C4의 목표 발표만 확인 → **기본 채택 사실은 인용 보류**. Binder 5년 이상은 K9로 확인 |
| R4 | [Prisma, From Rust to TypeScript](https://www.prisma.io/blog/from-rust-to-typescript-a-new-chapter-for-prisma-orm) | Rust 쿼리 엔진을 TypeScript로 되돌린 사례(C/C++ 전환은 아니나 "Rust로 갔다가 되돌린 이유" 참고용) | ✔ 2026-12-21 원문 확인: Jon Harrell, 2025-01-30. 이유는 기여 장벽, OS·OpenSSL별 바이너리 배포 부담, 서버리스·엣지 호환성. 번들 약 14MB→1.6MB, 질의 최대 3.4배 빠름(자사 측정) |
| R5 | [Ubuntu, rust-coreutils 업데이트](https://discourse.ubuntu.com/t/an-update-on-rust-coreutils/80773) | 배포판 단위 교체의 현황과 남은 문제 | ✔ 2026-12-21 원문 확인: ravi-sharma, 2026-04-22. Zellic 외부 감사 2회(2025-12~2026-01, 2026-02~03)에서 **113건(73+40)**, CVE 44개(CVE-2026-35338~35381, 113건과의 대응은 글에 없음). 26.04는 rust-coreutils 0.8.0이며 `cp`·`mv`·`rm`은 열린 TOCTOU 8건 때문에 GNU 유지, 26.10에 전부 Rust가 목표. GNU 시험 통과율은 글에 없음. 2026-12-24 [26.10 릴리스 노트](https://documentation.ubuntu.com/release-notes/26.10/) 원문 확인: `cp`·`mv`·`rm`까지 Rust로 전환됨 |
| R6 | [RisingWave 관련 글(일본어 note)](https://note.com/chuanwei_peng/n/n8869833cc2d1?hl=en) | C++ 약 276,406줄을 포기하고 Rust로 이전했다는 스타트업 글(검색 요약만) | ○ |

### M′. 모바일 SDK·공유 코어 추가
| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| M7 | [Fullstory, Rust at Fullstory Part 2: Mobile SDK (2020-04-28)](https://www.fullstory.com/blog/rust-at-fullstory-part-2-mobile-sdk/) | 모바일 SDK 코어를 Rust로 작성. `shared-core`(공통 로직·플랫폼 트레이트) + `shared-android`(JNI) + `shared-ios`(FFI, cbindgen) + `shared-mock`(데스크톱 실행) 구조, tokio 대신 futures `ThreadPool`, nightly→stable 전환, Xcode LLVM 버전 문제, SDK 1.0 출하, 바이너리 크기는 다루지 않음 | ✔ |
| M8 | [Bitwarden SDK Architecture](https://contributing.bitwarden.com/architecture/sdk) | 비즈니스 로직·상태·API·암호를 Rust SDK에 두고 Kotlin/Swift/TS 바인딩 제공, UI·내비게이션·플랫폼 통합은 클라이언트에 둠. UniFFI 사용 여부는 이 페이지에 없음 | ✔ |
| M9 | [Signal libsignal](https://github.com/signalapp/libsignal), [Element Meet Element R](https://element.io/blog/meet-element-r-our-new-unified-crypto-implementation/), [matrix-rust-sdk](https://github.com/matrix-org/matrix-rust-sdk) | 암호·프로토콜 코어를 Rust 하나로 통합하는 흐름 | ○ |

### 3차 조사 추가 (설계 분석 근거, 직접 빌드한 것 없음)

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| N1 | [rokartur/rscode](https://github.com/rokartur/rscode) 및 ARCHITECTURE.md | VS Code를 GPUI 기반 Rust 앱으로 이식. app만 GPUI 의존, 확장 호스트와 소켓 IPC, 메인 스레드 비대기 규칙. 진행률·비용은 자기 보고 | ✔ |
| N2 | [Helix architecture](https://git.bendn.org/helix/plain/docs/architecture.md?h=v0.0.5) | 6 크레이트, ropey, OT식 Transaction (v0.0.5) | ✔ |
| N3 | [Zed Decoded: Rope & SumTree](https://zed.dev/blog/zed-decoded-rope-sumtree) | 영속 B+ 트리, Arc 스냅샷, 백그라운드 Tree-sitter | ✔ |
| N4 | [Xi retrospective](https://raphlinus.github.io/xi/2020/06/27/xi-retrospective.html) | 프로세스 분리·비동기 실패 교훈 | ✔ |
| N5 | [fresh-editor ARCHITECTURE](https://docs.rs/crate/fresh-editor/0.1.56/source/docs/ARCHITECTURE.md) | 메인 스레드 + Tokio + 플러그인 스레드 | ✔ |
| N6 | [Trifecta, Three years of Rusty sudo](https://trifectatech.org/blog/three-years-of-rusty-sudo/) | 기능 축소, 감사 결과, CVE 사례 | ✔ |
| N7 | [Prossimo, Memory safe NTP](https://www.memorysafety.org/blog/memory-safe-ntp/), [Tweede golf 감사 보고](https://tweedegolf.nl/en/blog/94/report-ntp-security-audit/) | ntpd-rs: 순수 프로토콜 크레이트, unsafe 격리, 감사 결과 | ✔ |
| N8 | [zlib-rs is faster than C](https://trifectatech.org/blog/zlib-rs-is-faster-than-c/) | API 호환 cdylib, 다중 버전 디스패치, 벤치 | ✔ |
| N9 | [gst-plugin-rs](https://github.com/sdroege/gst-plugin-rs) | 플러그인별 크레이트, cargo-c, meson | ✔ |
| N10 | [Mux, Practical client-side Rust](https://www.mux.com/blog/practical-client-side-rust-for-android-ios-and-web) | UniFFI 없이 JNI·swift-bridge·wasm-bindgen | ✔ |
| N11 | [arXiv 2608.07135, Rust Coreutils](https://arxiv.org/pdf/2608.07135) | uutils 구조·검증 3층·차분 퍼징 | ✔ |
| N12 | [LKML, Rust Binder RFC v1](https://lore.kernel.org/lkml/20231101-rust-binder-v1-0-08ba9197f637@google.com/), [Android Rust interop 2021](https://security.googleblog.com/2021/06/rustc-interop-in-android-platform.html), [Bare-metal Rust 2023](https://security.googleblog.com/2023/10/bare-metal-rust-in-android.html), [pvmfw README](https://android.googlesource.com/platform/packages/modules/Virtualization/+/HEAD/guest/pvmfw/README.md), [matrix-rust-sdk FOSDEM](https://archive.fosdem.org/2024/events/attachments/fosdem-2024-3283-the-state-of-the-matrix-rust-sdk-in-2023/slides/22921/FOSDEM_State_of_Rust_SDK_in_2023_eFY77Fu.pdf), [libsignal](https://github.com/signalapp/libsignal), [Bitwarden crate-structure](https://contributing.bitwarden.com/architecture/sdk/crate-structure) | 사례 설계 분석(case-design-analysis.md)의 근거. 이번에 직접 읽음 | ✔ |
| N13 | RidgeRun GstD Rust, glide, awesome-alternatives-in-rust, Firefox zlib-rs(Phoronix) | 검색 결과만 확인 | ○ |
| N14 | [kov/curl](https://github.com/kov/curl), [Stenberg, Actual curl rewrites in Rust (2026-11-17)](https://daniel.haxx.se/blog/2026/11/17/actual-curl-rewrites-in-rust/), urlx(github.com/jonwiggins/urlx) | AI 에이전트 curl 재작성. 인벤토리·DIVERGENCE·교차 테스트 조건, curl-core가 제품이고 C ABI는 번역 계층. README 수치는 자기 보고. Stenberg 글: 2026년에 확인된 curl 취약점 81건 중 14건(17.3%)이 메모리 안전 언어였다면 피했을 가능성이 큰 실수 | ✔(kov/curl·Stenberg), ○(urlx) |
| N15 | [gaultier, Lessons learned from a successful Rust rewrite](https://gaultier.github.io/blog/lessons_learned_from_a_successful_rust_rewrite.html) | 공개 C API 고정, 함수 단위 재작성, Miri 한계, cbindgen 불안정 | ✔ |
| N16 | [tmux-rs](https://richardscollin.github.io/tmux-rs/) | c2rust 폐기 후 수작업, 함수 단위 `extern "C"` 대체, 빌드 방향 반전, goto·침입형 리스트·yacc 이식 | ✔ |
| N17 | [quick-lint-js 빌드 시간](https://quick-lint-js.com/blog/cpp-vs-rust-build-times/), [Zig vs Rust at work](https://ludwigabap.bearblog.dev/zig-vs-rust-at-work-the-choice-we-made/) | 부분 포팅 후 중단, 채용·C 상호운용을 이유로 Zig 선택 | ○ (GeekNews 요약만) |
| N18 | GeekNews [#4080](https://news.hada.io/topic?id=4080), [#19346](https://news.hada.io/topic?id=19346), [#8192](https://news.hada.io/topic?id=8192), [#37377](https://news.hada.io/topic?id=37377), #22613, #20903, #18648, #21401, #20760, #24366, #18029 | 발견 경로. 원문 중 lkml·lore(Greg KH)는 접근 차단으로 ○ | ○ |
| N19 | [Bun in Rust](https://bun.com/blog/bun-in-rust), [InfoQ](https://www.infoq.com/news/2026/09/bun-ai-rewrite-zig-rust-4-months/) | Zig→Rust AI 이식. PORTING.md·LIFETIMES.tsv, 구현/리뷰 분리, TS 테스트 오라클, 회귀 19건. 수치는 Anthropic 직원의 주장 | ✔ |
| N20 | [Laravel for Rust 발표](https://laravel.com/blog/introducing-laravel-for-rust) | Axum+Tokio 기반 재해석 베타. 18배 주장은 방법 미공개 | ✔ (벤더 글) |
| N21 | [pnpm 12 Rust 재작성(InfoQ)](https://www.infoq.com/news/2026/09/pnpm-12-rust) | 외부 동작 유지 재작성, 벤치 주장, 호환 주의점 | ✔ |
| N22 | [Tauri process model](https://v2.tauri.app/concept/process-model/) | 코어가 신뢰 경계, WebView 별도 프로세스, IPC는 코어 경유 | ✔ |
| N23 | [Mullvad architecture.md](https://github.com/mullvad/mullvadvpn-app/blob/main/docs/architecture.md) | 액터 데몬, gRPC/JNI 관리 인터페이스, 터널 상태 기계(Error에서 전면 차단) | ✔ |
| N24 | [Typst architecture.md](https://github.com/typst/typst/blob/main/docs/dev/architecture.md) | 순수·무실패 파서, World 인터페이스, comemo 증분 | ✔ |
| N25 | [regalloc2 (Chris Fallin)](https://cfallin.org/blog/2022/06/09/cranelift-regalloc2/) | 퍼징 우선 재작성, 호환 shim 점진 이식 | ✔ |
| N26 | [Polars 블로그](https://pola.rs/posts/i-wrote-one-of-the-fastest-dataframe-libraries), [Nesbitt, how uv got so fast](https://nesbitt.io/2025/12/26/how-uv-got-so-fast) | 락 없는 해싱, lazy 계획 / uv 속도는 설계가 상당 부분(제3자 분석) | ✔ |
| N27 | [deno_core](https://docs.rs/crate/deno_core/latest), [Tree-sitter implementation](https://tree-sitter.github.io/tree-sitter/implementation), [Redox why Rust](https://doc.redox-os.org/book/ch01-06-why-rust.html), [Ruff DeepWiki](https://deepwiki.com/astral-sh/ruff), [Wasmer 2019](https://blog.wasmer.io/a-webassembly-compiler-tale-9ef37aa3b537) | 각 프로젝트 개요(상세 설계는 글에 없음) | ✔(얇음) |
| N28 | [InfluxData FDAP](https://www.influxdata.com/blog/flight-datafusion-arrow-parquet-fdap-architecture-influxdb/), [The New Stack](https://thenewstack.io/influxdb-v3-why-rust-beat-go-for-time-series-database/), [rhwp DeepWiki](https://deepwiki.com/edwardkim/rhwp) | Go→Rust 재작성 이유와 재사용 스택 / HWP IR+WASM | ✔ |
| N29 | 나무위키 Laravel·Bun·Tailwind CSS·ohmyoshi·otonow 항목 | 목록 사실 확인용. npm·DroidDeck·rhwp 항목은 읽기 실패 | ✔/○ |
| N30 | [glukhov.org, 인기 Rust 프로젝트(2026-10 트렌딩, 수집일 2026-10-25)](https://www.glukhov.org/ko/developer-tools/comparisons/most-popular-rust-projects-on-github/) | 후보 풀 20개. 별 수는 글 시점 값이라 인용하지 않음 | ✔ |
| N31 | [Uzu README](https://raw.githubusercontent.com/trymirai/uzu/main/README.md) | Rust 코어 + uniffi-rs/pyo3/napi-rs, Metal·Vulkan·CPU | ✔ |
| N32 | [NVIDIA OpenShell 개요](https://docs.nvidia.com/openshell/latest/about/overview.html), [MXC README](https://raw.githubusercontent.com/microsoft/mxc/main/README.md), [Monty README](https://raw.githubusercontent.com/pydantic/monty/main/README.md) | 샌드박스 3종: Landlock/seccomp 정책, 교체 가능한 격리 백엔드, 인터프리터 격리 | ✔(개요) |
| N33 | [Pumpkin 아키텍처(제3자 문서)](https://www.mintlify.com/Pumpkin-MC/Pumpkin/development/architecture) | 크레이트 분할, Tokio+Rayon 혼합 | ✔ |

## O. 테스트 자산이 부족할 때의 전환 기법 (2026-12-20)

| 번호 | 자료 | 확인한 내용 | 상태 |
|---|---|---|---|
| O1 | [Michael Feathers, Characterization Testing (2016-08-08)](https://michaelfeathers.silvrback.com/characterization-testing) | 특성화 테스트는 바라는 동작이 아니라 실제 동작을 기록한다. 버그로 판정하기 전까지는 테스트를 남기는 편이 낫다. 리팩터링·재작성 때 동작 변화를 바로 알 수 있다 | ✔ |
| O2 | [Martin Fowler, Strangler Fig (2024-08-22)](https://martinfowler.com/bliki/StranglerFigApplication.html) | 일괄 교체는 대부분 실패하는 것을 봤고 기존 동작의 세부를 알아내기 어렵다. 이음새(seam)를 찾아 작은 조각씩 옮기고, 공존을 위한 과도기 코드의 비용을 감수한다 | ✔ |
| O3 | [GitHub Scientist README](https://github.com/github/scientist) | 원본(control) 결과를 반환하면서 후보(candidate)를 함께 돌려 비교한다. 데이터를 바꾸는 메서드를 감싸기에는 안전하지 않다. 양쪽에 원본을 넣어 잡음을 먼저 재고 후보를 넣는다. 라이브러리는 Ruby이며 여기서는 개념만 쓴다 | ✔ |

## 목차 보강 근거 (2026-12-20)

| ID | 자료 | 확인 |
|----|------|------|
| L5 | [Rust API Guidelines Checklist](https://rust-lang.github.io/api-guidelines/checklist.html) | ✔ 목차 확인 |
| L6 | [Tokio Tutorial](https://tokio.rs/tokio/tutorial) | ✔ 목차 확인 |
| L7 | [Serde](https://serde.rs/) | ✔ 목차 확인 |
| L8 | [The Rust Book 11장, Writing Automated Tests](https://doc.rust-lang.org/stable/book/ch11-00-testing.html) | ✔ 개요 확인 |
| L9 | [std::net](https://doc.rust-lang.org/stable/std/net/index.html), [std::process](https://doc.rust-lang.org/stable/std/process/index.html) | ✔ 개요 확인 |
| Q1 | [Michael Nygard, Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) | ✔ |
| Q2 | [SEI, Quality Attribute Workshops, Third Edition](https://www.sei.cmu.edu/library/quality-attribute-workshops-qaws-third-edition/) | ✔ 개요 확인 |
| Q3 | [AOSP, Avoid priority inversion](https://source.android.com/docs/core/audio/avoiding_pi) | ✔ |
| Q4 | [SQLite, Atomic Commit In SQLite](https://www.sqlite.org/atomiccommit.html) | ✔ 앞부분 정독, 뒷부분 요약만 |
| Q5 | [Android, AtomicFile](https://developer.android.com/reference/android/util/AtomicFile) | ✔ |
| Q6 | [AOSP, A/B system updates](https://source.android.com/docs/core/ota/ab) | ✔ |
| Q7 | [Alistair Cockburn, 약력과 용어 목록](https://alistaircockburn.com/Bio) | ✔ 2026-12-21: "(1996) Walking Skeleton: A thinly connected functioning architecture" |
| Q8 | [Gojko Adzic, Forget the walking skeleton – put it on crutches (2014-06-09)](https://gojko.net/2014/06/09/forget-the-walking-skeleton-put-it-on-crutches/) | ✔ 2026-12-21: Cockburn이 *Crystal Clear*에서 쓴 정의(끝에서 끝까지 작은 기능을 하는 작은 구현, 최종 구조가 아니어도 주요 구성요소를 잇는다)를 인용하고, 뒷단을 단순한 대용품으로 먼저 내보내는 변형을 제안 |
| Q9 | Steve Freeman·Nat Pryce, *Growing Object-Oriented Software, Guided by Tests* (Addison-Wesley, 2009) 4장 "First, Test a Walking Skeleton"·10장 "The Walking Skeleton" | ○ 목차만 검색으로 확인. [O'Reilly 장 페이지](https://www.oreilly.com/library/view/growing-object-oriented-software/9780321574442/ch10.html)는 403. 책 원문으로 확인해야 인용 |
| Q10 | [uutils coreutils 0.10.0 릴리스 노트](https://github.com/uutils/coreutils/releases/tag/0.10.0), [0.13.0](https://github.com/uutils/coreutils/releases/tag/0.13.0) | ✔ 2026-12-21: GNU 시험 0.10.0 645/690(93.48%), 0.13.0 684/718(95.26%, 실행된 시험만 보면 684/707=96.7%). 페이지에 연도가 보이지 않아 날짜는 집필 때 확인 |
| Q11 | [Tizen Docs, Get Started with Tizen TV Applications](https://docs.tizen.org/application/profiles/tv), [Learn About .NET](https://docs.tizen.org/application/dotnet/learn-about-dotnet) | ○ 검색 결과로만 확인: TV 앱 종류는 .NET(C#)과 웹. 집필 때 원문을 읽고 인용 |
