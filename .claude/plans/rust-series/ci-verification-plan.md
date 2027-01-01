# 예제 검증·CI 계획과 외부 사례 재현 계획

## 원칙 (요구사항 그대로)

1. 본문에 싣는 코드는 **직접 실행해 검증한 것만** 싣는다.
2. 외부 사례의 코드는 **조사자(Claude)가 다시 돌려본 것만** 싣는다. 못 돌린 것은 링크로 인용하고 코드는 싣지 않는다.
3. 예제는 C/C++ 코드를 Rust로 옮기는 방식이며, 양쪽 모두 CI에서 빌드·실행·비교한다.
4. 수치는 "출처가 주장한 값"과 "우리가 잰 값"을 구분해 적는다. 측정값에는 플랫폼·컴파일러·플래그를 적는다.

## 저장소 구성안

```
examples/rust-series/
  Cargo.toml                 # 워크스페이스
  s1/NN-slug/                # 시리즈 1 편별 예제 (c/ + rust/)
  s2/NN-slug/                # 시리즈 2 편별 예제
  s2/legacy-mediad/          # 시리즈 2 연속 예제의 원본(C++)과 골든 데이터
  s2/mediad/                 # 다시 설계한 서비스(Rust), 편별 시작 코드는 태그로 구분
  tools/                     # 공통 스크립트(크기 측정, 차분 비교 하네스)
.github/workflows/rust-examples.yml
```

글 번들(`content/collection/.../NN-slug/index.md`)에는 코드 발췌만 두고, 발췌 위치를 예제 디렉터리 경로와 커밋으로 표기한다.

## 검증 계층

| 계층 | 도구 | 대상 | 실행 위치 |
|------|------|------|-----------|
| 1. 형식·정적 | `cargo fmt --check`, `cargo clippy -D warnings`, `cargo check` | 모든 Rust 예제 | GitHub Actions(ubuntu) |
| 2. 단위·문서 | `cargo test`, doctest(`compile_fail` 포함) | 개념 편(S1-01–26) | GitHub Actions |
| 3. UB·동시성 | Miri, `loom`, ASan/UBSan/TSan(C 쪽) | unsafe·원자·FFI 편(S1-18, 21, 24, 25) | GitHub Actions(nightly 필요 시 고정 날짜) |
| 4. 크로스·크기 | `cargo build --target thumbv7m-none-eabi` 등, `cargo bloat`/`size` | 베어메탈 편(S1-27–30) | GitHub Actions |
| 5. 에뮬레이션 | QEMU(Cortex-M, aarch64 베어메탈), QEMU(arm64) + 최소 rootfs | 부팅·인터럽트(S1-28, 29, 30), 서비스 통합(S1-42, 46–55) | GitHub Actions(QEMU 설치) |
| 5a. 커널 Rust | Rust 지원으로 빌드한 리눅스 커널 + QEMU, 샘플 모듈 로드 | S1-31, 32, S2-31 | GitHub Actions(빌드 시간·캐시 필요, 별도 워크플로) |
| 5b. JVM 상호운용 | 호스트 JVM + JNI, UniFFI Kotlin 바인딩 | S1-38, 56–58, S2-32 | GitHub Actions(JDK) |
| 5c. 미디어 | GStreamer 개발 패키지 + Rust 요소 빌드·파이프라인 실행 | S1-43, 44, S2-18 | GitHub Actions(apt) |
| 6. 차분 | C 구현을 `cc` 크레이트로 링크한 하네스에서 같은 입력을 C와 Rust에 넣어 출력 비교 | 시리즈 2 Part B(06, 18, 19, 21) | GitHub Actions |
| 7. 성능 | `criterion` 또는 `hyperfine`, 임계값 회귀 검사(노이즈가 큰 공유 러너 한계를 명시) | S1-26, S2-03·22 | 로컬 측정 + CI는 회귀 경고만 |
| 8. 실보드(선택) | probe-rs, HIL | 실보드 필요한 일부 | 로컬만, 본문에 "실보드 측정" 표기 |

## 재현이 불가능한 항목의 처리

| 항목 | 이유 | 처리 |
|------|------|------|
| 실보드 지연·전력 측정 | 하드웨어 필요 | 에뮬레이터 값과 구분해 표기하거나 생략 |
| 안전 인증(Ferrocene 등) | 상용 인증 | 인용만 |
| AOSP 빌드(Soong), Android 에뮬레이터 상의 Binder 실행 | AOSP 체크아웃·빌드가 수백 GB·수 시간 단위로 CI에 부적합 | 문서 발췌 + 호스트 모사(같은 구조를 Cargo/트레이트로 재현). 본문에 "AOSP에서 실행한 것이 아님"을 표기. AOSP 직접 실습 포함 여부는 Jerry 결정 사항 |
| Tizen·webOS·Android TV 실기기 | 하드웨어·SDK 제한 | 해당 환경 실행 결과는 싣지 않음. QEMU(arm64)·호스트로 대체하고 표기 |
| Google 펌웨어·pVM 펌웨어 일부·Volvo·카카오·Dropbox 내부 코드 | 비공개 | 인용 + 같은 구조의 최소 예제를 직접 구성 |
| 상용 SoC SDK | 라이선스·하드웨어 | QEMU가 지원하는 타깃으로 대체 |

## 외부 사례 재현 절차 (사례당)

1. 저장소·버전·커밋을 고정해 기록한다.
2. 빌드 가능 여부를 먼저 확인하고 로그를 남긴다(실패하면 그 사실을 기록하고 본문에서 코드는 인용하지 않는다).
3. 사례가 주장하는 핵심(예: 성능 격차, 크기, 구조)을 재현 가능한 가장 작은 실험으로 줄여 직접 측정한다.
4. 결과를 표로 정리한다: 출처 주장값 / 우리 측정값 / 환경 / 차이 원인 추정.
5. 재현 등급을 붙인다: A(전체 재현) / B(부분 재현) / C(개념 재현) / D(재현 불가, 인용만).

## CI 운영 전략

- **워크플로를 둘로 나눈다.** 기본 CI(`rust-examples.yml`)는 모든 PR에서 빠르게 돈다: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test`(doctest 포함), C/C++ 원본과의 차분 비교(계층 1·2·6). 무거운 계층(5a 커널 Rust, 5 QEMU, 5b JVM, 5c GStreamer, 3의 nightly 도구)은 별도 워크플로로 두고 해당 경로가 바뀔 때(`paths` 필터)와 수동 실행(`workflow_dispatch`), 주 1회 정기 실행으로만 돌린다. 무거운 워크플로의 실패는 기본 CI를 막지 않고, 해당 편을 게시하기 전에만 통과를 요구한다.
- **툴체인을 고정한다.** 예제 디렉터리 루트에 `rust-toolchain.toml`을 두어 stable 버전과 `rustfmt`·`clippy` 구성요소를 못 박는다. 새 stable이 나오면 버전을 올리는 PR을 따로 만들어 경고·출력 변화를 한 번에 확인한다. nightly가 필요한 Miri·sanitizer 작업은 날짜를 고정한 nightly를 그 워크플로 안에서만 쓴다.
- **본문에 버전을 적는다.** 예제를 싣는 편은 검증에 쓴 Rust·C/C++ 컴파일러 버전과 커밋을 적는다. C++ 쪽은 러너 이미지 버전에 따라 바뀌므로 컴파일러 버전을 로그로 남긴다.

## 이번 목차 작업에서 한 검증과 하지 않은 검증

- 한 것: 출처 본문을 열어 핵심 주장·수치를 확인한 항목(sources.md ✔), 기존 컬렉션 규칙(00 챕터, slug, 이론 우선) 조사, `examples/`의 시리즈 2 11·12편 재설계 비교 예제(C++ 원본과 Rust 재설계)를 로컬에서 빌드·실행하고 `compare.ps1`로 표준 출력 차분 테스트(의도한 차이 D1·D2 외 불일치 없음, 결함을 넣은 사본에서 비교기가 실패하는지도 확인), `examples/class-design-differences/`의 언어 차이 재현(`run.ps1`, 결과는 `result.txt`).
- 2026-12-21 추가: 기본 CI 초안 `.github/workflows/rust-examples.yml`과 `examples/rust-toolchain.toml`(1.100.1)을 만들었다. 지금 예제는 저장소 구성안의 `examples/rust-series/`가 아니라 `.claude/plans/rust-series/examples/`에 있고, 본문 집필 때 옮긴다. 로컬(Windows)에서 같은 단계를 실행해 통과를 확인했으나 Linux 경로(g++ 빌드, 소켓 모드, ASan·UBSan)는 CI에서 처음 확인된다.
- 하지 않은 것: CI에서의 실행 결과 확인(이 문서를 쓴 시점), 편별 예제 코드 작성, 모든 출처의 HTTP 상태 확인, 내부 링크 slug 확정, `data/tags.yaml` 기반 태그 선정(본문 집필 단계에서 수행).
