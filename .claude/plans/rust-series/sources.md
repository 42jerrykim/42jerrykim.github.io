# 조사 출처 목록 (Rust 두 시리즈 목차용)

- 조사일: 2026-12-17
- 표기: ✔ = 본문을 직접 열어 내용을 확인한 출처, ○ = 웹 검색 결과로 존재만 확인한 출처
- 본문 집필 단계에서 모든 링크를 HTTP로 다시 확인한다(CLAUDE.md 링크 검증 규칙). 이번 조사 환경에서는 일부 호스트에 대한 직접 HTTP 요청이 네트워크 정책으로 막혀 상태 코드 확인을 하지 못했다.
- 목차 문서에서는 아래 ID(`[P1]`, `[C3]` 등)로 출처를 가리킨다.

## P. 정책·데이터·업계 동향

| ID | 출처 | 핵심 내용 | 확인 |
|----|------|-----------|------|
| P1 | [Rust in Android: move fast and fix things (Google, 2025-11-13)](https://blog.google/security/rust-in-android-move-fast-fix-things/) | 2025년 Android 메모리 안전 취약점 비중 20% 미만, Rust 변경의 롤백률 약 4배 낮음, 리뷰 시간 약 25% 단축, 첫 Rust 메모리 안전 CVE(CVE-2025-48530) | ✔ |
| P2 | [Rust fact vs. fiction: 5 Insights from Google's Rust journey in 2022](https://opensource.googleblog.com/2023/06/rust-fact-vs-fiction-5-insights-from-googles-rust-journey-2022.html) | 학습 기간, 생산성, 코드 품질에 대한 Google 내부 설문 | ○ |
| P3 | [CISA 외, The Case for Memory Safe Roadmaps (2023-12)](https://www.cisa.gov/resources-tools/resources/case-memory-safe-roadmaps) | 소프트웨어 제조사에 메모리 안전 로드맵 수립 권고 | ○ |
| P4 | [Chrome, Memory safety for web fonts (2025-03-19)](https://developer.chrome.com/blog/memory-safety-fonts) | FreeType을 Rust 기반 Skrifa로 교체 | ○ |
| P5 | [LKML, rust: conclude the Rust experiment](https://lkml.iu.edu/hypermail/linux/kernel/2512.1/06411.html), [LWN 기사](https://lwn.net/Articles/1049831/) | 리눅스 커널 Rust 지원 '실험' 종료 | ○ |
| P6 | [Rust for Linux, Android Binder Driver](https://rust-for-linux.com/android-binder-driver) | C Binder 드라이버를 Rust로 재작성 | ○ |
| P7 | [The Register, Microsoft is busy rewriting core Windows code in Rust (2023-04-27)](https://www.theregister.com/2023/04/27/microsoft_windows_rust/) | DWriteCore, win32kbase_rs | ○ |
| P8 | [InfoWorld, Microsoft is not rewriting Windows in Rust](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html) | 'C/C++ 2030년까지 제거' 발언 정정 경위 | ○ |
| P9 | [DARPA TRACTOR (Translating All C to Rust)](https://www.darpa.mil/research/programs/translating-all-c-to-rust) | C→Rust 자동 변환 연구 프로그램 | ○ |
| P10 | [2024 State of Rust Survey Results](https://blog.rust-lang.org/2025/02/13/2024-State-Of-Rust-Survey-results/) | 사용 현황, 어려움 | ○ |
| P11 | [Rust for Embedded Systems: Current State and Open Problems (arXiv:2311.05063)](https://arxiv.org/abs/2311.05063) | 임베디드 Rust 연구 정리, 개발자 설문 | ○ |
| P12 | [Derek Molloy, The State of Rust for Embedded Development in Mid-2026](https://derekmolloy.ie/the-state-of-rust-for-embedded-development-in-mid-2026/) | Embassy 사실상 기본값, probe-rs, 무선 스택 공백, Embassy vs Zephyr 플래시/RAM 실측 | ✔ |

## C. 전환·재작성 사례

| ID | 출처 | 유형 | 핵심 내용 | 확인 |
|----|------|------|-----------|------|
| C1 | [Cloudflare, How we built Pingora (2022-09-14)](https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/) | 전면 재작성(신규 설계) | NGINX 수정·포크·Envoy 이전과 비교 후 자체 개발, 프로세스→스레드 모델로 연결 재사용률 상승, CPU 약 70%·메모리 약 67% 절감 | ✔ |
| C2 | [Arti 1.0.0 is released (Tor Project)](https://forum.torproject.org/t/arti-1-0-0-is-released-our-rust-tor-implementation-is-ready-for-production-use/4446) | 전면 재작성 | C Tor를 Rust로 재구현 | ○ |
| C3 | [Dropbox, Rewriting the heart of our sync engine](https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine), [Testing sync at Dropbox](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine) | 전면 재작성(Python→Rust) | 재작성 결정 근거, 테스트 가능성 중심 설계, 무작위 테스트 | ○ |
| C4 | [Ubuntu, Carefully But Purposefully Oxidising Ubuntu](https://discourse.ubuntu.com/t/carefully-but-purposefully-oxidising-ubuntu/56995), [sudo-rs 기본 채택](https://discourse.ubuntu.com/t/adopting-sudo-rs-by-default-in-ubuntu-25-10/60583), [rust-coreutils 업데이트](https://discourse.ubuntu.com/t/an-update-on-rust-coreutils/80773) | 전면 재작성 후 교체 | 기존 C 도구와 동작 호환성 확보, 배포판 단위 교체 | ○ |
| C5 | [카카오, 카카오워크 메시징 엔진의 Rust 교체 개발 사례 (if(kakao) 2024)](https://speakerdeck.com/kakao/ifkakao24-68) | 운영 중 서비스 엔진 교체 | C++ 메시징 엔진을 Rust로 교체, 운영 중 안전한 교체 | ✔ |
| C6 | [Joel Spolsky, Things You Should Never Do, Part I (2000)](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/) | 반론 | 전면 재작성의 위험(축적된 버그 수정·지식 손실) | ○ |
| C7 | [fish shell, Fish 4.0: The Fish Of Theseus](https://fishshell.com/blog/rustport/) | 점진 전환 → 전면 Rust | C++ 약 57K줄 → Rust 약 75K줄, autocxx 사용, 동작하는 상태 유지, '두 번째 90%' | ✔ |
| C8 | [Mozilla Oxidation](https://wiki.mozilla.org/Oxidation) | 점진 전환 | Firefox 구성 요소 단위 Rust 도입 | ○ |
| C9 | [ClickHouse, How to use Rust in ClickHouse: avoiding a full rewrite (2025-12-17)](https://clickhouse.com/blog/alexey-p99-2025-rust-in-clickhouse) | 점진 도입 | Corrosion, 재현 가능 빌드, 패닉, sanitizer, 의존성 수 증가(C++ 156 vs Rust 약 672) | ✔ |
| C10 | [Prossimo, Porting C to Rust for a Fast and Safe AV1 Media Decoder](https://memorysafety.org/blog/porting-c-to-rust-for-av1), [Optimizing rav1d](https://www.memorysafety.org/blog/rav1d-performance-optimization/), [rav1d 성능 현상금](https://www.memorysafety.org/blog/rav1d-perf-bounty/), [Ohad Ravid, rav1d faster](https://ohadravid.github.io/posts/2025-05-rav1d-faster) | 트랜스파일 후 정리 | c2rust로 변환 후 안전 Rust로 리팩터링, 약 6% 성능 격차, 예상 7인월 → 실제 20인월 이상 | ✔ |
| C11 | [Ladybird, Adopting Rust (2026-02-23)](https://ladybird.org/posts/adopting-rust/) | AI 보조 이식 | LibJS 약 25,000줄 2주 이식, 바이트 단위 동일 출력·lockstep 모드로 검증, 비관용적 Rust 의도적 유지 | ✔ |
| C12 | [Google, Deploying Rust in Existing Firmware Codebases (2024-09)](https://security.googleblog.com/2024/09/deploying-rust-in-existing-firmware.html) | 펌웨어 점진 도입 | 대상 선정, no_std, GlobalAlloc, panic handler, FFI shim, 단일 staticlib, 크기 최적화 | ✔ |
| C13 | [Google, Bringing Rust to the Pixel Baseband (2026-04-10)](https://blog.google/security/bringing-rust-to-the-pixel-baseband/) | 펌웨어 부품 교체 | 모뎀 DNS 파서를 hickory-proto로 교체, 약 371KB, GN에서 rustc 직접 호출, compiler_builtins의 memset 충돌 | ✔ |
| C14 | [Tweede golf, Rust is rolling off the Volvo assembly line (2024-10-07)](https://tweedegolf.nl/en/blog/137/rust-is-rolling-off-the-volvo-assembly-line/), [corrode 팟캐스트 Volvo 편](https://corrode.dev/podcast/s03e08-volvo/) | 임베디드 신규 ECU | 저전력 ECU(Cortex-M) 전원 관리·CAN·진단, 타깃 단위 테스트·커버리지 도구 공백 | ✔ |
| C15 | [JetBrains, How do you rewrite C/C++ projects to Rust?](https://blog.jetbrains.com/rust/2026/07/27/cpp-to-rust-migration/) | 전략 비교 | 전면 재작성 조건(블랙박스 테스트, 안정 API, 배포 통제), leaf부터 먹기, vertical slice | ✔ |
| C16 | [KDAB, Building Hybrid Rust and C/C++ Applications](https://www.kdab.com/kdabs-software-development-best-practices-part-7/), [KDAB, Weighing up Zngur and CXX](https://www.kdab.com/weighing-up-zngur-and-cxx-for-rustc-interop/) | 혼합 구조 | 하이브리드 애플리케이션 구성, 상호운용 도구 비교 | ○ |
| C17 | [Mastering Embedded Linux, Part 5: Platform Daemons](https://thirtythreeforty.net/posts/2020/05/mastering-embedded-linux-part-5-platform-daemons) | 임베디드 리눅스 데몬 | 플랫폼 데몬 구성 관점(언어 무관) | ○ |

## T. 상호운용·변환·빌드 도구

| ID | 출처 | 확인 |
|----|------|------|
| T1 | [CXX — safe FFI between Rust and C++](https://github.com/dtolnay/cxx) | ○ |
| T2 | [Zngur, How it compares to other tools](https://hkalbasi.github.io/zngur/how_it_compares.html) | ○ |
| T3 | [Crubit, High-level design of C++/Rust interop](https://bazel.googlesource.com/crubit/+/253ceb46ca8aae59cbce53a602a4129b6fea4636/docs/design.md) | ○ |
| T4 | [Chromium, Rust FFI 문서](https://chromium.googlesource.com/chromium/src/+/0617fa211418e43df39b94de1d10bbcf6bbe0fe6/docs/rust/ffi.md) | ○ |
| T5 | [Corrosion 사용법](https://corrosion-rs.github.io/corrosion/usage.html) | ○ |
| T6 | [c2rust](https://github.com/immunant/c2rust) | ○ |
| T7 | [fish RIIR 계획 문서](https://github.com/fish-shell/fish-shell/blob/27c8845075078041a3376b33bea5898f2369ebe3/doc_internal/fish-riir-plan.md) | ○ |
| T8 | [Memfault, Rust on Yocto: A Seamless Integration](https://interrupt.memfault.com/blog/rust-in-yocto), [OE-core README-rust](https://cgit.openembedded.org/openembedded-core/tree/meta/recipes-devtools/rust/README-rust.md) | ○ |
| T9 | [sd-notify 크레이트](https://docs.rs/sd-notify/), [libsystemd-rs](https://github.com/lucab/libsystemd-rs), [zbus_systemd](https://lib.rs/crates/zbus_systemd) | ○ |
| T10 | [Red Hat, 3 essentials for writing a Linux system library in Rust](https://developers.redhat.com/articles/2022/09/01/3-essentials-writing-linux-system-library-rust) | ○ |

## L. 학습 자료

| ID | 출처 | 확인 |
|----|------|------|
| L1 | [Comprehensive Rust (Google)](https://google.github.io/comprehensive-rust/), [Bare Metal Rust 과정](https://google.github.io/comprehensive-rust/bare-metal.html) | ○ |
| L2 | [Cliff Biffle, Learn Rust the Dangerous Way](https://cliffle.com/p/dangerust/) (C nbody를 unsafe Rust → 안전 Rust로 옮기는 튜토리얼) | ○ |
| L3 | [Mara Bos, Rust Atomics and Locks](https://mara.nl/atomics/) | ○ |
| L4 | [The Rust Programming Language](https://doc.rust-lang.org/book/), [The Rustonomicon](https://doc.rust-lang.org/nomicon/) | ○ (공식 문서, 집필 시 재확인) |

## E. 임베디드 Rust

| ID | 출처 | 확인 |
|----|------|------|
| E1 | [The Embedded Rust Book](https://docs.rust-embedded.org/book/), [QEMU 실행 장](https://docs.rust-embedded.org/book/start/qemu.html) | ○ |
| E2 | [The Embedonomicon](https://docs.rust-embedded.org/embedonomicon/) | ○ |
| E3 | [Discovery (micro:bit v2)](https://docs.rust-embedded.org/discovery-mb2/) | ○ |
| E4 | [embedded-hal v1.0 발표](https://blog.rust-embedded.org/embedded-hal-v1/) | ○ |
| E5 | [Embassy Book](https://embassy.dev/book/) | ○ |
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
