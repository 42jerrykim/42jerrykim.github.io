# 품질 점수판 (Quality Scoreboard)

`post-quality-loop` 루프의 세션 간 상태(state)다. 글별 최신 채점 결과를 기록해, 자율 모드가 "미채점/최저점 글"을 고르는 인덱스로 쓴다.

- **상태 값**: `미채점` / `진행중` / `통과` / `에스컬레이션`
- **점수**: 0~100 (루브릭 총점). 미채점이면 `-`.
- **채점일**: 터미널 오늘 날짜(`yyyy-MM-dd`).
- **루브릭버전**: 채점 당시 [`rubric.md`](../skills/post-quality-loop/rubric.md)의 "루브릭 버전"(예: `1.1`). 미채점이면 `-`.
- **콘텐츠해시**: 채점한 본문의 git blob 해시 앞 7자리. `git hash-object <글경로> | cut -c1-7`로 언제든 대조할 수 있다. 미채점이면 `-`.

**만료 규칙**(이 절이 정본이다 — `SKILL.md`는 이 규칙을 참조만 한다). 아래 셋 중 하나라도 해당하면 그 행의 `통과`/`에스컬레이션` 판정은 **무효**이며, 선정 로직(`SKILL.md` Stage 0)은 해당 글을 재채점 대상에 포함한다. 무효 판정 자체는 표의 `상태` 값을 바꾸지 않는다(재채점이 실제로 일어난 시점에만 갱신) — 판별은 선정 시점에 계산한다.

1. **콘텐츠 변경**: 행의 `콘텐츠해시`가 현재 파일의 해시와 다르면 무효. 통과 후 본문을 고쳤는데 `통과`가 남아 있는 상태를 막는다. **우선순위: 미채점과 동일**.
2. **기간 만료**: `채점일`로부터 **365일**이 지나면 무효. **우선순위: 미채점과 동일**.
3. **버전 불일치**: 행의 `루브릭버전`이 `rubric.md`의 현재 버전과 다르면 무효. 단 **부분 만료**로 취급해 **재채점 큐의 최하위**에 둔다 — 미채점 글을 모두 소진한 뒤에 처리한다.

> **부분 만료를 두는 이유**: 버전을 올릴 때마다 기존 통과 행이 한꺼번에 무효화되면(1.1 전환 시점 기준 226행) 미채점 1,332건과 겹쳐 큐가 사실상 소진되지 않는다. 버전 불일치는 "글이 나빠졌다"는 신호가 아니라 "잣대가 바뀌었다"는 신호이므로, 아직 한 번도 채점하지 않은 글보다 뒤에 두는 것이 옳다.
>
> **1.0 → 1.1 전환 주의**: 1.1은 앵커 척도 자체를 바꿨으므로 1.0 점수와 1.1 점수는 **서로 비교할 수 없다**. 아래 표에서 `루브릭버전`이 `1.0`인 행의 점수는 구 척도 값이다. 또한 1.1 마이그레이션 시점에 채워 넣은 `콘텐츠해시`는 "채점 당시"가 아니라 **마이그레이션 당시** 파일의 해시다(채점 시점의 내용은 기록에 남아 있지 않다). 어차피 버전 불일치로 재채점 대상이므로 실사용에 문제는 없다.

- **시딩**: 본문(아래 표)이 비어 있으면 `SKILL.md`의 "점수판 운영 — 시딩" 절차로 게시글을 1회 등록한다. 등록·스캔은 `python script/post_lint.py --scan`이 수행한다.

| 글 경로 | 최신점수 | 채점일 | 반복수 | 상태 | 루브릭버전 | 콘텐츠해시 | 주요 미달항목 |
|---------|---------:|--------|-------:|------|:----------:|:----------:|---------------|
| content/collection/multithreading-design-patterns/12-coroutine-reinterpretation/index.md | 93.1 | 2026-07-09 | 2 | 통과 | 1.0 | 8e3d8d7 | 없음(경미: ActiveObject 104줄 코드 블록의 문단 비율) |
| content/collection/multithreading-design-patterns/13-lockfree-reclamation/index.md | 96.1 | 2026-07-09 | 2 | 통과 | 1.0 | d518b3f | 없음 |
| content/collection/cleanarchitecture/00-clean-architecture-overview-introduction/index.md | 94.6 | 2026-09-17 | 7 | 통과 | 1.3 | fbd3584 | 없음(경미: 항목3=70 산문비율 27.9%<40%, 항목7=85 Domain-Driven-Design 태그가 45챕터 커리큘럼에 미배정) |
| content/collection/cleanarchitecture/01-architecture-history-evolution-introduction/index.md | 91 | 2026-07-18 | 2 | 통과 | 1.0 | 083e4d2 | 없음(경미: 흔한 오해 절 부재, 다음장 하이퍼링크 없음) |
| content/post/2026/2026-07-25-omniroute-ai-gateway/index.md | 100 | 2026-07-25 | 2 | 통과 | 1.0 | 55fe8f7 | 없음 |
| content/collection/cleanarchitecture/02-layered-architecture-limitations-history/index.md | 90.7 | 2026-07-20 | 4 | 통과 | 1.0 | 3dbebd1 | 없음(경미: Reenskaug 1979 인용 서지사항 검증 링크 부재, 프레임워크종속성/계층건너뛰기 절 코드 뒤 해설 여지) |
| content/collection/cleanarchitecture/03-hexagonal-architecture-ports-adapters/index.md | 96.1 | 2026-07-20 | 4 | 통과 | 1.0 | 432ede5 | 없음(경미: 장점/한계 절 일부 문단 확장 여지) |
| content/collection/cleanarchitecture/04-onion-architecture-domain-centric-design/index.md | 93.1 | 2026-07-18 | 2 | 통과 | 1.0 | 046e3cc | 없음(경미: 패키지구조 절 리드문단 부재, 코드 보조타입 미정의) |
| content/collection/cleanarchitecture/05-clean-architecture-birth-uncle-bob/index.md | 97 | 2026-07-20 | 4 | 통과 | 1.0 | 0afe484 | 없음(경미: 미승인 태그 11개 data/tags.yaml 미등재, Guide 태그 본문 근거 약함) |
| content/collection/cleanarchitecture/06-introduction-software-design-architecture/index.md | 94.6 | 2026-07-20 | 6 | 통과 | 1.0 | 69e8cff | 없음(경미: "천국: 좋은 아키텍처" 소절 리스트 후 연결문단 여지) |
| content/collection/cleanarchitecture/07-design-vs-architecture-definition/index.md | 96.1 | 2026-07-20 | 4 | 통과 | 1.0 | da53a3e | 없음(경미: 일부 절 리드 문단 보강 여지) |
| content/collection/cleanarchitecture/08-two-values-behavior-structure/index.md | 96.1 | 2026-07-20 | 5 | 통과 | 1.0 | 04a0e81 | 없음(경미: "소프트웨어의 어원"/"논리적 반박" 절 리드 문단 여지, 인용 4회 반복에 장 번호 미표기) |
| content/collection/cleanarchitecture/09-programming-paradigms-introduction/index.md | 94.0 | 2026-07-20 | 4 | 통과 | 1.0 | 518cfae | 없음(경미: Repository/MySqlRepository/MongoRepository 다중 public 공존, FP 스니펫 미래핑, 신규 태그 7개 tags.yaml 미등재) |
| content/collection/cleanarchitecture/10-paradigm-overview-three-types/index.md | 92.2 | 2026-07-20 | 4 | 통과 | 1.0 | 97e6137 | 없음(경미: goto 절 연결문단, "왜 세 가지뿐" 중복 정리 여지) |
| content/collection/cleanarchitecture/11-structured-programming-goto-elimination/index.md | 94.6 | 2026-07-20 | 5 | 통과 | 1.0 | df9e4ca | 없음(경미: L46 Dijkstra 인용 blockquote 서식 보강 여지) |
| content/collection/cleanarchitecture/12-object-oriented-programming-polymorphism/index.md | 93.1 | 2026-07-18 | 3 | 통과 | 1.0 | 520a3a0 | 없음(경미: 플러그인 절 리드문단 부재, drawAll 클래스 밖 선언) |
| content/collection/cleanarchitecture/13-functional-programming-immutability/index.md | 94.6 | 2026-07-18 | 2 | 통과 | 1.0 | 583109d | 없음(경미: 람다계산법 연도 서술 단순화, Order 생성자 방어적 복사 부재) |
| content/collection/cleanarchitecture/14-solid-principles-introduction/index.md | 94 | 2026-07-18 | 2 | 통과 | 1.0 | 7d38ec2 | 없음(경미: SRP 정의 blockquote 옆 인라인 출처 미표기) |
| content/collection/cleanarchitecture/15-srp-single-responsibility-principle/index.md | 91.6 | 2026-07-18 | 2 | 통과 | 1.0 | 6588639 | 없음 |
| content/collection/cleanarchitecture/16-ocp-open-closed-principle/index.md | 93.1 | 2026-07-18 | 2 | 통과 | 1.0 | 076b9dd | 없음(경미: "두 가지 의미"·"요구사항" 절 리스트-only) |
| content/collection/cleanarchitecture/17-lsp-liskov-substitution-principle/index.md | 97 | 2026-07-18 | 2 | 통과 | 1.0 | 879080a | 없음(경미: Algorithm 태그 본문 불일치) |
| content/collection/cleanarchitecture/18-isp-interface-segregation-principle/index.md | 91.5 | 2026-07-29 | 4 | 통과 | 1.2 | ebaf9f7 | 없음(항목4 70: 전략 절 리드인과 후행 문단 재진술 3곳). 채점 후 L45 인용문을 정본("클라이언트는 자신이 사용하지 않는 인터페이스에…")으로 교정해 해시가 어긋남 — 콘텐츠 변경 만료로 다음 실행에서 재채점 대상 |
| content/collection/cleanarchitecture/19-dip-dependency-inversion-principle/index.md | 97 | 2026-07-18 | 3 | 통과 | 1.0 | a799a0b | 없음(경미: 소스코드의존성 vs 제어흐름 절 문단 얇음) |
| content/collection/cleanarchitecture/20-component-principles-introduction/index.md | 92.2 | 2026-07-19 | 3 | 통과 | 1.0 | 1cb2803 | 없음 |
| content/collection/cleanarchitecture/21-components-deployment-units-history/index.md | 90.7 | 2026-07-19 | 2 | 통과 | 1.0 | 265801e | 없음 |
| content/collection/cleanarchitecture/22-component-cohesion-rep-ccp-crp/index.md | 96.1 | 2026-07-19 | 3 | 통과 | 1.0 | f9606a4 | 없음(경미: 문단비율 34.9%, 40% 기준 근소 미달이나 통과) |
| content/collection/cleanarchitecture/23-component-coupling-adp-sdp-sap/index.md | 97 | 2026-07-19 | 3 | 통과 | 1.0 | c4d9493 | 없음 |
| content/collection/cleanarchitecture/24-architecture-introduction-system-design/index.md | 97.0 | 2026-07-20 | 4 | 통과 | 1.0 | 31b1261 | 없음(경미: Technology/Framework-Independence 태그 근거 보강 여지) |
| content/collection/cleanarchitecture/25-what-is-architecture-system-lifecycle/index.md | 93.1 | 2026-07-20 | 5 | 통과 | 1.0 | 5d8a69e | 없음(경미: 표-헤딩 전환 2곳, MySqlOrderRepository 스텁 로직 보강 여지) |
| content/collection/cleanarchitecture/26-independence-usecase-operation-development/index.md | 90.1 | 2026-07-20 | 4 | 통과 | 1.0 | e770aae | 없음(경미: "네 가지 독립성"/"디커플링 모드" 헤딩 리드문단 여지, 신규태그 9개 tags.yaml 미등재이나 승인태그 16개로 하한 충족. 통과 후 Throughput 표기·Encapsulation 근거 보강 완료) |
| content/collection/cleanarchitecture/27-boundaries-drawing-lines-plugin-architecture/index.md | 94.0 | 2026-07-20 | 4 | 통과 | 1.0 | 1172690 | 없음(경미: PaymentGateway 예제 Payment/PaymentResult 미정의, MySqlWikiPagePersistence try-with-resources 미사용, 신규 태그 4개 tags.yaml 미등재) |
| content/collection/cleanarchitecture/28-boundary-anatomy-monolith-to-services/index.md | 91.6 | 2026-07-20 | 4 | 통과 | 1.0 | 9e77c2d | 없음(경미: package/import 서술과 코드 정합성 보강 여지) |
| content/collection/cleanarchitecture/29-policy-and-level-high-level-dependency/index.md | 93.1 | 2026-07-20 | 5 | 통과 | 1.0 | a14c08b | 없음(경미: "수준의 정의" 표·"암호화 프로그램" 하위 절 전환 문단 보강 여지) |
| content/collection/cleanarchitecture/30-business-rules-entities-usecases/index.md | 100 | 2026-07-20 | 4 | 통과 | 1.0 | 880b92e | 없음(Tier 0 개선: 인용 재검증 완료, 코드 자기완결화, 태그 재구성) |
| content/collection/cleanarchitecture/31-screaming-architecture-intent-driven-structure/index.md | 92.2 | 2026-07-19 | 2 | 통과 | 1.0 | 8000786 | 없음(경미: 표 2개 리드인 문단 보강 여지) |
| content/collection/cleanarchitecture/32-clean-architecture-concentric-circles-dependency/index.md | 93.1 | 2026-07-19 | 2 | 통과 | 1.0 | 7378c18 | 없음(경미: 일부 절 리드/해설 문단 보강 여지) |
| content/collection/cleanarchitecture/33-presenter-humble-object-testability/index.md | 90.7 | 2026-07-19 | 2 | 통과 | 1.0 | 43f3447 | 없음(경미: DB/외부서비스 경계 코드 앞 리드 문단 보강 여지) |
| content/collection/cleanarchitecture/34-partial-boundaries-cost-benefit-balance/index.md | 92.2 | 2026-07-19 | 2 | 통과 | 1.0 | a9e85e8 | 없음(경미: 표/다이어그램 앞 리드 문단 보강 여지) |
| content/collection/cleanarchitecture/35-layers-and-boundaries-practical-setup/index.md | 90.7 | 2026-07-19 | 3 | 통과 | 1.0 | b4f158d | 없음(경미: 일부 절 리드 문단 보강 여지, 종결 인용문 재검증 권고) |
| content/collection/cleanarchitecture/36-main-component-lowest-level-policy/index.md | 96.1 | 2026-07-19 | 3 | 통과 | 1.0 | da3768b | 없음 |
| content/collection/cleanarchitecture/37-services-architecture-boundaries-microservices/index.md | 91.3 | 2026-07-19 | 2 | 통과 | 1.0 | 2cb8ba1 | 없음(경미: 일부 절 리드 문단 보강 여지) |
| content/collection/cleanarchitecture/38-test-boundary-testing-as-system-part/index.md | 92 | 2026-07-19 | 1 | 통과 | 1.0 | 8d1f78e | 없음(경미: 일부 절 리드 문단 보강 여지) |
| content/collection/cleanarchitecture/39-clean-embedded-architecture-hardware-separation/index.md | 98.2 | 2026-07-19 | 3 | 통과 | 1.0 | 4a7b8d9 | 없음(경미: Mermaid 노드 ID 표기 관례 미준수) |
| content/collection/cleanarchitecture/40-details-introduction-interchangeable-parts/index.md | 96.1 | 2026-07-19 | 3 | 통과 | 1.0 | 064e378 | 없음(경미: 일부 절 문단 비율 보강 여지) |
| content/collection/cleanarchitecture/41-database-is-detail-persistence/index.md | 90.4 | 2026-07-20 | 4 | 통과 | 1.0 | cfd2d85 | 없음(경미: 항목3 문단비율 21.5%로 40% 기준 미달이나 통과, DB교체 시나리오 절 잔여 연속 블록 1곳) |
| content/collection/cleanarchitecture/42-web-is-detail-gui-history/index.md | 96.1 | 2026-07-19 | 3 | 통과 | 1.0 | bab58c2 | 없음(경미: 일부 절 문단 비율 보강 여지) |
| content/collection/cleanarchitecture/43-framework-is-detail-coupling-risk/index.md | 96.1 | 2026-07-19 | 2 | 통과 | 1.0 | 826f370 | 없음(경미: 일부 절 문단 비율 보강 여지) |
| content/collection/cleanarchitecture/44-case-study-video-sales-system/index.md | 93.1 | 2026-07-19 | 3 | 통과 | 1.0 | a31410a | 없음(경미: 태그 1개 불일치, 문단 비율 보강 여지) |
| content/collection/cleanarchitecture/45-missing-chapter-package-structure/index.md | 94.6 | 2026-07-19 | 2 | 통과 | 1.0 | 46af8cc | 없음(경미: L38 서술 완화 여지) |
| content/collection/design-patterns/00-design-patterns-overview/index.md | 92.9 | 2026-12-31 | 5 | 통과 | 1.3 | 9070755 | 없음(경미: L84 "가장 논쟁적인" 근거 없는 단정, 선택 가이드 Builder 트레이드오프 누락, 학습 목표 리드 문단·Phase 의존관계 중복 서술 여지) |
| content/collection/design-patterns/01-design-patterns-philosophy-and-history/index.md | 93.1 | 2026-07-18 | 2 | 통과 | 1.0 | ed9695b | 없음(경미: 핵심메시지/결론 중복) |
| content/collection/design-patterns/02-pattern-analysis-framework/index.md | 91.3 | 2026-07-19 | 4 | 통과 | 1.0 | 5f5ef4a | 없음 |
| content/collection/design-patterns/03-oop-design-deep-understanding/index.md | 93.1 | 2026-07-18 | 2 | 통과 | 1.0 | 9db909a | 없음(경미: 핵심메시지/결론 중복) |
| content/collection/design-patterns/04-factory-patterns-evolution/index.md | 91.6 | 2026-07-19 | 8 | 통과 | 1.0 | 7cd5027 | 없음 |
| content/collection/design-patterns/04-factory-patterns-evolution-practice/index.md | 92 | 2026-07-19 | 6 | 통과 | 1.0 | e57dadb | 없음 |
| content/collection/design-patterns/05-singleton-controversial-pattern/index.md | 93.1 | 2026-07-19 | 4 | 통과 | 1.0 | b291981 | 없음 |
| content/collection/design-patterns/05-singleton-controversial-pattern-practice/index.md | 96.1 | 2026-07-19 | 4 | 통과 | 1.0 | 7590915 | 없음 |
| content/collection/design-patterns/06-builder-prototype-deep-understanding/index.md | 93 | 2026-07-19 | 5 | 통과 | 1.0 | c720229 | 없음 |
| content/collection/design-patterns/06-builder-prototype-deep-understanding-practice/index.md | 93 | 2026-07-19 | 8 | 통과 | 1.0 | 24cac2f | 없음 |
| content/collection/design-patterns/07-adapter-facade-interface-philosophy/index.md | 90.7 | 2026-07-19 | 6 | 통과 | 1.0 | 7ef3b05 | 없음 |
| content/collection/design-patterns/07-adapter-facade-interface-philosophy-practice/index.md | 93.1 | 2026-07-19 | 4 | 통과 | 1.0 | 5ac1105 | 없음 |
| content/collection/design-patterns/08-decorator-composite-recursive-beauty/index.md | 91.3 | 2026-07-18 | 3 | 통과 | 1.0 | 692f55d | 없음(경미: GUIExample의 Window/Label 미정의, 트리구조 Mermaid 권장) |
| content/collection/design-patterns/08-decorator-composite-recursive-beauty-practice/index.md | 97 | 2026-07-19 | 6 | 통과 | 1.0 | 1de5e39 | 없음 |
| content/collection/design-patterns/09-proxy-pattern-multifaceted/index.md | 93.1 | 2026-07-19 | 5 | 통과 | 1.0 | 25e832d | 없음 |
| content/collection/design-patterns/09-proxy-pattern-multifaceted-practice/index.md | 93.1 | 2026-07-19 | 6 | 통과 | 1.0 | 2b9ac4e | 없음 |
| content/collection/design-patterns/10-bridge-flyweight-separation-efficiency/index.md | 91.3 | 2026-07-19 | 4 | 통과 | 1.0 | d38f476 | 없음 |
| content/collection/design-patterns/10-bridge-flyweight-separation-efficiency-practice/index.md | 93.1 | 2026-07-19 | 4 | 통과 | 1.0 | c27f70b | 없음 |
| content/collection/design-patterns/11-observer-event-driven-architecture/index.md | 93.1 | 2026-07-19 | 4 | 통과 | 1.0 | a0706e6 | 없음 |
| content/collection/design-patterns/11-observer-event-driven-architecture-practice/index.md | 92.2 | 2026-07-19 | 6 | 통과 | 1.0 | 0d86f91 | 없음 |
| content/collection/design-patterns/12-strategy-state-algorithm-encapsulation/index.md | 97 | 2026-07-19 | 6 | 통과 | 1.0 | 0ee37d1 | 없음 |
| content/collection/design-patterns/12-strategy-state-algorithm-encapsulation-practice/index.md | 93.1 | 2026-07-19 | 5 | 통과 | 1.0 | 876442e | 없음 |
| content/collection/design-patterns/13-command-chain-responsibility/index.md | 96.1 | 2026-07-19 | 4 | 통과 | 1.0 | 4e887f8 | 없음 |
| content/collection/design-patterns/13-command-chain-responsibility-practice/index.md | 97 | 2026-07-19 | 6 | 통과 | 1.0 | 6d343f7 | 없음 |
| content/collection/design-patterns/14-template-method-iterator-depth/index.md | 93.1 | 2026-07-19 | 9 | 통과 | 1.0 | aec71c5 | 없음(경미: L985-986 표 앞 리드 문단 1곳 부재, 본문과 결속 약한 태그 일부) |
| content/collection/design-patterns/15-interpreter-mediator-parsing-coordination/index.md | 96.1 | 2026-07-19 | 4 | 통과 | 1.0 | 52c39b6 | 없음 |
| content/collection/design-patterns/16-memento-visitor-state-operation-separation/index.md | 92.2 | 2026-07-18 | 3 | 통과 | 1.0 | cd234e0 | 없음(경미: 데모 main() 축약, 결론/주의사항 중복) |
| content/collection/design-patterns/17-pattern-combinations-interactions/index.md | 97 | 2026-07-19 | 6 | 통과 | 1.0 | 374fe0d | 없음 |
| content/collection/design-patterns/18-functional-programming-design-patterns/index.md | 93.1 | 2026-07-19 | 4 | 통과 | 1.0 | e622fe3 | 없음 |
| content/collection/design-patterns/19-concurrency-distributed-patterns/index.md | 93.1 | 2026-07-19 | 5 | 통과 | 1.0 | 3dee9ed | 없음(채점 시 안전분류기 일시 unavailable — 결과 재확인 권장) |
| content/collection/design-patterns/20-ddd-design-patterns/index.md | 100 | 2026-07-19 | 5 | 통과 | 1.0 | a520cf3 | 없음 |
| content/collection/design-patterns/20-ddd-design-patterns-practice/index.md | 97 | 2026-07-19 | 7 | 통과 | 1.0 | 2f17775 | 없음 |
| content/collection/design-patterns/21-pattern-performance-optimization/index.md | 93 | 2026-07-19 | 6 | 통과 | 1.0 | 37db6fb | 없음 |
| content/collection/design-patterns/21-pattern-performance-optimization-practice/index.md | 97 | 2026-07-19 | 7 | 통과 | 1.0 | 0e5f894 | 없음 |
| content/collection/design-patterns/22-antipatterns-refactoring/index.md | 97 | 2026-07-19 | 6 | 통과 | 1.0 | 09f7e01 | 없음 |
| content/collection/design-patterns/22-antipatterns-refactoring-practice/index.md | 94.6 | 2026-07-19 | 6 | 통과 | 1.0 | d88c7a2 | 없음 |
| content/collection/design-patterns/23-pattern-code-review-design-review/index.md | 96.1 | 2026-07-19 | 6 | 통과 | 1.0 | a405b23 | 없음 |
| content/collection/design-patterns/23-pattern-code-review-design-review-practice/index.md | 100 | 2026-07-19 | 5 | 통과 | 1.0 | 835f0f5 | 없음 |
| content/collection/design-patterns/24-discovering-defining-new-patterns/index.md | 93 | 2026-07-19 | 5 | 통과 | 1.0 | e99ea78 | 없음 |
| content/collection/design-patterns/24-discovering-defining-new-patterns-practice/index.md | 97 | 2026-07-19 | 5 | 통과 | 1.0 | d80cdab | 없음 |
| content/collection/computerterms/00-getting-started-computer-terms/index.md | 98.05 | 2026-10-28 | 4 | 통과 | 1.3 | e7a4353 | 없음(경미: 항목4 선행 챕터 안내 L68·L72·L74 중복 재진술, 산문 비율 40.2%로 문턱 근접) |
| content/collection/computerterms/aba-problem/index.md | 92.8 | 2026-07-22 | 1 | 통과 | 1.0 | 2129b5e | 없음(경미: IEEE 링크 WAF 챌린지로 자동검증 불가) |
| content/collection/computerterms/aicd/index.md | 96.1 | 2026-07-22 | 2 | 통과 | 1.0 | 31c355f | 없음 |
| content/collection/computerterms/algorithm/index.md | 94.6 | 2026-07-22 | 3 | 통과 | 1.0 | 4decbcc | 없음 |
| content/collection/computerterms/algorithm_efficiency/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | 1fc72d2 | 없음 |
| content/collection/computerterms/algotithm_classify/index.md | 98.2 | 2026-07-22 | 1 | 통과 | 1.0 | c8bb287 | 없음 |
| content/collection/computerterms/arrays-and-linked-lists/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | 22035d2 | 없음 |
| content/collection/computerterms/atomic-operations-and-cas/index.md | 100 | 2026-07-22 | 1 | 통과 | 1.0 | 96d55f5 | 없음 |
| content/collection/computerterms/authentication-and-authorization/index.md | 97 | 2026-07-24 | 2 | 통과 | 1.0 | 0c98ee5 | 없음 |
| content/collection/computerterms/cache-hierarchy/index.md | 91 | 2026-07-22 | 1 | 통과 | 1.0 | 3df470a | 없음 |
| content/collection/computerterms/caching-and-invalidation/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | f700204 | 없음 |
| content/collection/computerterms/cap-theorem-and-consensus/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 70735eb | 없음(경미: Reliability 태그 본문 근거 약함) |
| content/collection/computerterms/cdn-caching/index.md | 100 | 2026-07-22 | 3 | 통과 | 1.0 | c6d4e92 | 없음 |
| content/collection/computerterms/ci-cd-and-testing-types/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | e6697c0 | 없음 |
| content/collection/computerterms/circuit-breaker/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | e6b16e9 | 없음(경미: Release It! 장 번호 표기를 "Stability Patterns" 부로 완화) |
| content/collection/computerterms/closures-and-scope/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | cb15d88 | 없음 |
| content/collection/computerterms/code-review/index.md | 91.6 | 2026-07-24 | 2 | 통과 | 1.0 | 30402ae | 없음 |
| content/collection/computerterms/compilers-and-interpreters/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 1c680af | 없음 |
| content/collection/computerterms/containers-and-virtualization/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | 2276ee4 | 없음 |
| content/collection/computerterms/content-delivery-networks/index.md | 91.6 | 2026-07-22 | 1 | 통과 | 1.0 | c5d5896 | 없음 |
| content/collection/computerterms/content-negotiation/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 8b6ca35 | 없음 |
| content/collection/computerterms/cookies-and-local-storage/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 0625039 | 없음 |
| content/collection/computerterms/coroutines-and-async-await/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | 350c6ad | 없음 |
| content/collection/computerterms/coupling-and-cohesion/index.md | 97 | 2026-07-24 | 2 | 통과 | 1.0 | 23113e0 | 없음 |
| content/collection/computerterms/cpu-and-pipelining/index.md | 94.6 | 2026-07-22 | 3 | 통과 | 1.0 | 1159572 | 없음 |
| content/collection/computerterms/cpu-scheduling/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | cf8203e | 없음 |
| content/collection/computerterms/daemons-and-zombie-processes/index.md | 98.2 | 2026-07-22 | 2 | 통과 | 1.0 | 81d17e6 | 없음 |
| content/collection/computerterms/deadlocks/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | 8f0db19 | 없음 |
| content/collection/computerterms/design-patterns-overview/index.md | 95.2 | 2026-07-24 | 1 | 통과 | 1.0 | a26751b | 없음 |
| content/collection/computerterms/digital-signatures-and-certificates/index.md | 97 | 2026-07-24 | 2 | 통과 | 1.0 | d0ca58a | 없음 |
| content/collection/computerterms/dns-and-sockets/index.md | 97 | 2026-07-22 | 3 | 통과 | 1.0 | 1b5c24d | 없음 |
| content/collection/computerterms/dynamic-programming/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | b9d9f1d | 없음 |
| content/collection/computerterms/encryption-and-hashing/index.md | 93.4 | 2026-07-24 | 1 | 통과 | 1.0 | ca27927 | 없음 |
| content/collection/computerterms/event-driven-architecture/index.md | 94 | 2026-07-24 | 1 | 통과 | 1.0 | 8f9b011 | 없음 |
| content/collection/computerterms/event-sourcing/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | e9b4219 | 없음 |
| content/collection/computerterms/factory-pattern/index.md | 95.2 | 2026-07-24 | 1 | 통과 | 1.0 | 876b12e | 없음 |
| content/collection/computerterms/feature-flags/index.md | 94 | 2026-07-24 | 1 | 통과 | 1.0 | fb4ccb1 | 없음 |
| content/collection/computerterms/file-systems/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | a5c3a63 | 없음 |
| content/collection/computerterms/firewalls-and-nat/index.md | 92.2 | 2026-07-22 | 1 | 통과 | 1.0 | cca396c | 없음 |
| content/collection/computerterms/floating-point-representation/index.md | 91 | 2026-07-22 | 2 | 통과 | 1.0 | df26565 | 없음 |
| content/collection/computerterms/forward-and-reverse-proxies/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 4f5c2a0 | 없음 |
| content/collection/computerterms/full-text-search-indexes/index.md | 97 | 2026-07-22 | 1 | 통과 | 1.0 | 78115fd | 없음 |
| content/collection/computerterms/functional-programming-paradigm/index.md | 100 | 2026-07-24 | 3 | 통과 | 1.0 | 76b685c | 없음 |
| content/collection/computerterms/garbage-collection/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 80c3471 | 없음 |
| content/collection/computerterms/generics-and-polymorphism/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 22a01a3 | 없음 |
| content/collection/computerterms/graphs/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | d851ae8 | 없음 |
| content/collection/computerterms/greedy-algorithms/index.md | 97 | 2026-07-22 | 1 | 통과 | 1.0 | 657271a | 없음 |
| content/collection/computerterms/grpc/index.md | 95.2 | 2026-07-24 | 1 | 통과 | 1.0 | 1b51d1b | 없음 |
| content/collection/computerterms/hash-tables/index.md | 92.2 | 2026-07-22 | 1 | 통과 | 1.0 | 07581bd | 없음 |
| content/collection/computerterms/heaps-and-priority-queues/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 2433dd5 | 없음 |
| content/collection/computerterms/hexagonal-architecture/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 19ffcf2 | 없음 |
| content/collection/computerterms/http-and-https/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 0454822 | 없음 |
| content/collection/computerterms/http3-and-quic/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 07825ac | 없음 |
| content/collection/computerterms/idempotency/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | 3e2f25b | 없음 |
| content/collection/computerterms/inter-process-communication/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 10855c4 | 없음 |
| content/collection/computerterms/interrupts-and-system-calls/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | aaedf25 | 없음 |
| content/collection/computerterms/load-balancing/index.md | 91.6 | 2026-07-22 | 1 | 통과 | 1.0 | 02ce128 | 없음 |
| content/collection/computerterms/memory-management/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | f8d6ddb | 없음 |
| content/collection/computerterms/memory-safety-and-ownership/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 3362ae4 | 없음 |
| content/collection/computerterms/message-queues/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | dfc944b | 없음 |
| content/collection/computerterms/multilevel-caching/index.md | 100 | 2026-07-22 | 3 | 통과 | 1.0 | 454195d | 없음 |
| content/collection/computerterms/mvc-and-mvvm/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 1916723 | 없음 |
| content/collection/computerterms/mvcc/index.md | 96.1 | 2026-07-22 | 2 | 통과 | 1.0 | f4b2306 | 없음 |
| content/collection/computerterms/normalization-and-indexes/index.md | 97 | 2026-07-22 | 1 | 통과 | 1.0 | 86f98c9 | 없음 |
| content/collection/computerterms/nosql-and-query-optimization/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | 9bf67c4 | 없음 |
| content/collection/computerterms/oauth-and-oidc/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 8a9160a | 없음 |
| content/collection/computerterms/observer-pattern/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | f41fc24 | 없음 |
| content/collection/computerterms/osi-and-tcp-ip/index.md | 92.2 | 2026-07-22 | 1 | 통과 | 1.0 | 559d950 | 없음 |
| content/collection/computerterms/processes-and-threads/index.md | 97 | 2026-07-22 | 1 | 통과 | 1.0 | d00cf6d | 없음 |
| content/collection/computerterms/query-planner-internals/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | 3558747 | 없음 |
| content/collection/computerterms/race-conditions-and-locks/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | c62cd5a | 없음 |
| content/collection/computerterms/rate-limiting/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 315e0ad | 없음 |
| content/collection/computerterms/refactoring-and-code-smells/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | f5d779b | 없음 |
| content/collection/computerterms/registers-and-isa/index.md | 98.2 | 2026-07-22 | 2 | 통과 | 1.0 | 82a1cec | 없음 |
| content/collection/computerterms/rest-and-graphql/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 8cf40a7 | 없음 |
| content/collection/computerterms/searching-algorithms/index.md | 91.6 | 2026-07-22 | 2 | 통과 | 1.0 | ef8d2fa | 없음 |
| content/collection/computerterms/segment-trees/index.md | 92.2 | 2026-07-22 | 1 | 통과 | 1.0 | 0fbd80e | 없음 |
| content/collection/computerterms/semantic-versioning/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 9805edc | 없음 |
| content/collection/computerterms/semaphores-and-monitors/index.md | 91.6 | 2026-07-22 | 1 | 통과 | 1.0 | 030b3bb | 없음(경미: 브린치 한센 연도 정정 반영) |
| content/collection/computerterms/server-sent-events/index.md | 97 | 2026-07-24 | 1 | 통과 | 1.0 | 1a69813 | 없음 |
| content/collection/computerterms/sharding-and-replication/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | 5a738d8 | 없음 |
| content/collection/computerterms/shortest-path-algorithms/index.md | 100 | 2026-07-22 | 3 | 통과 | 1.0 | ea5b8a4 | 없음 |
| content/collection/computerterms/signals/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | 2d2d608 | 없음 |
| content/collection/computerterms/simd/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 46f8ce7 | 없음 |
| content/collection/computerterms/skip-lists/index.md | 97 | 2026-07-22 | 1 | 통과 | 1.0 | 13764c5 | 없음 |
| content/collection/computerterms/solid-principles-overview/index.md | 100 | 2026-07-24 | 3 | 통과 | 1.0 | 5a75768 | 없음 |
| content/collection/computerterms/sorting-algorithms/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | 09c8a0d | 없음 |
| content/collection/computerterms/stacks-and-queues/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | b14ea21 | 없음 |
| content/collection/computerterms/thread-pools/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | 525752b | 없음(경미: Debugging 태그를 Throughput으로 교체) |
| content/collection/computerterms/time-series-databases/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | cc98342 | 없음 |
| content/collection/computerterms/time_complexity/index.md | 92.8 | 2026-07-22 | 1 | 통과 | 1.0 | fd2e24b | 없음 |
| content/collection/computerterms/transaction-isolation-levels/index.md | 94 | 2026-07-22 | 1 | 통과 | 1.0 | 2cdb452 | 없음 |
| content/collection/computerterms/trees/index.md | 97 | 2026-07-22 | 2 | 통과 | 1.0 | 7d46066 | 없음 |
| content/collection/computerterms/tries/index.md | 93.4 | 2026-07-22 | 1 | 통과 | 1.0 | 2a4f67b | 없음 |
| content/collection/computerterms/type-systems/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 5aa2029 | 없음 |
| content/collection/computerterms/union-find/index.md | 94.6 | 2026-07-22 | 2 | 통과 | 1.0 | 31afabe | 없음 |
| content/collection/computerterms/vector-clocks/index.md | 92.2 | 2026-07-22 | 1 | 통과 | 1.0 | 5018ed2 | 없음 |
| content/collection/computerterms/version-control-internals/index.md | 94.6 | 2026-07-24 | 2 | 통과 | 1.0 | 570965c | 없음 |
| content/collection/computerterms/von-neumann-architecture/index.md | 100 | 2026-07-22 | 2 | 통과 | 1.0 | a5d6ecc | 없음 |
| content/collection/computerterms/web-application-firewalls/index.md | 100 | 2026-07-24 | 3 | 통과 | 1.0 | ee8db98 | 없음 |
| content/collection/computerterms/web-vulnerabilities/index.md | 94.6 | 2026-07-24 | 2 | 통과 | 1.0 | d3bdb45 | 없음 |
| content/collection/computerterms/webhooks/index.md | 100 | 2026-07-22 | 3 | 통과 | 1.0 | 2131df0 | 없음 |
| content/collection/computerterms/websockets-and-cors/index.md | 100 | 2026-07-24 | 2 | 통과 | 1.0 | 1b0f9f3 | 없음 |
| content/collection/computerterms/write-through-and-write-back/index.md | 95.2 | 2026-07-22 | 1 | 통과 | 1.0 | daa300f | 없음 |
| content/collection/computerterms/zero-trust-security/index.md | 94 | 2026-07-24 | 1 | 통과 | 1.0 | 9bc8dce | 없음 |
| content/post/2026/2026-07-22-p95-p99-latency-percentile-guide/index.md | 91 | 2026-07-22 | 1 | 통과 | 1.0 | cc858df | 없음(경미: "이 글을 읽은 후" 학습 성과 목표 절 부재, Bigtable SRE Book 챕터 인용 정밀도, cacm.acm.org 대체 접근 경로 미병기) |
| content/post/2026/2026-07-22-iterm2-vs-securecrt-logging-comparison/index.md | 95 | 2026-07-22 | 2 | 통과 | 1.0 | 81105ae | 없음(선택: "이 글에서 다루는 내용" 미리보기 불릿을 문단으로 축약하면 구조 항목 여지 있으나 통과에 영향 없음) |
| content/post/2026/2026-07-22-qbittorrent-vs-utorrent-comparison/index.md | 94.6 | 2026-07-22 | 3 | 통과 | 1.0 | aca82b9 | 없음(3차 채점 후 L99 Cloudwards 인용 정밀도를 추가로 정정, 재채점 생략) |
| content/collection/cmd/command-categories/index.md | 96.1 | 2026-07-22 | 3 | 통과 | 1.0 | 8da5ae3 | 없음(경미: 네트워크·기타 유틸리티 절 판단 기준 문단 여지, 코드블록 언어 태그 미통일) |
| content/post/2026/2026-07-22-pikvm-v4-mini-review/index.md | 93.1 | 2026-07-22 | 3 | 통과 | 1.0 | 76c3c5e | 없음(경미: RDP(Remote Desktop Protocol) 태그 본문 근거 약함, 종합 평가 문단이 장단점 절과 일부 재진술) |
| content/collection/TV-Show/2026/2026-07-22-young-sheldon-medford-texas-setting-filming-location/index.md | 94.6 | 2026-07-25 | 12 | 통과 | 1.0 | 0ab4af0 | 없음(경미: L96 체로키 카운티 소속 서술의 팬 위키 원문 링크 미첨부, L108 쿠퍼가 외경 거리 매체별 상이(2/3/6마일) 각주 미표기). 12회차에서 안티패딩·구조 결함 해소: "정리" 절(종합평가와 중복)을 삭제하고, "확인 전 체크리스트"·"이 글을 읽은 후 확인할 것" 중복 닫는 절을 "확인 체크리스트" 하나로 통합(읽기 전/읽은 후 하위 소절), "다른 시트콤 비교" 절의 1문장 판단기준을 질문유형·층위·절·오류 4열 표로 확장. 11회차까지의 구조적 긴장(좁은 범위 특집 vs 정식 리뷰 기대)은 critic이 "정식 Act5 리뷰가 같은 컬렉션에 상호링크로 존재하므로 이 특집에 강제하지 않음"으로 판단해 해소 |
| content/collection/optimization-00-series-overview/00-introduction/index.md | 96 | 2026-07-25 | 2 | 통과 | 1.0 | 4ffd34f | 없음(경미: "권장 큰 줄기"·"왜 이 로드맵인가" 절 그룹핑 서술 일부 중복, 일부 범용 태그 본문 결속 약함) |
| content/collection/optimization-01-profiling/00-introduction/index.md | 93.4 | 2026-09-09 | 6 | 통과 | 1.3 | 95a72e1 | 없음(경미: 항목1=85 커리큘럼 표 L81/L85/L87 1차 출처 미병기, 항목3=85 "달성할 목표"·"평가 기준" 절 도입문단 부재, 항목7=85 Throughput/C++/Debugging 태그 본문 미반영) |
| content/collection/optimization-01-profiling/01-microbenchmark-design/index.md | 100 | 2026-07-25 | 1 | 통과 | 1.0 | 4f06c40 | 없음 |
| content/collection/optimization-01-profiling/02-google-benchmark/index.md | 100 | 2026-07-25 | 1 | 통과 | 1.0 | 8527560 | 없음(1차 채점에서 릴리스일 오탐 있었으나 GitHub API 재검증 결과 본문이 정확함을 확인, 수정 없이 통과) |
| content/collection/optimization-01-profiling/03-sampling-profiling/index.md | 94.6 | 2026-07-25 | 1 | 통과 | 1.0 | ec93bf5 | 없음(경미: L74 VTune 릴리스 일자 검증 여지) |
| content/collection/optimization-01-profiling/04-tracing-profiling/index.md | 91.6 | 2026-07-25 | 1 | 통과 | 1.0 | 73d7ed2 | 없음(경미: L70 Tracy 릴리스 시기 오표기(2026 상반기→실제 2025-12), perfetto_demo.cc 트레이스 세션 시작/저장 로직 생략) |
| content/collection/optimization-01-profiling/05-flame-graph/index.md | 94.6 | 2026-07-25 | 1 | 통과 | 1.0 | be1fcdb | 없음(경미: ACM Queue 권/호 검증 여지, off-CPU 오버헤드 정량 근거 보강 여지) |
| content/collection/optimization-01-profiling/06-intel-vtune/index.md | 100 | 2026-07-25 | 1 | 통과 | 1.0 | dca17ff | 없음 |
| content/collection/optimization-01-profiling/07-linux-perf-advanced/index.md | 100 | 2026-07-25 | 1 | 통과 | 1.0 | 62a56a7 | 없음 |
| content/collection/optimization-01-profiling/08-hardware-counters/index.md | 96.1 | 2026-07-25 | 1 | 통과 | 1.0 | c585328 | 없음(경미: 코드/출력 블록 연속 구간 문단 보강 여지, Yasin 논문 직접 링크 여지) |
| content/collection/optimization-01-profiling/09-tail-latency/index.md | 100 | 2026-07-25 | 1 | 통과 | 1.0 | 82b5360 | 없음 |
| content/collection/optimization-01-profiling/10-statistical-benchmarking/index.md | 94.6 | 2026-07-25 | 1 | 통과 | 1.0 | 474d64a | 없음(경미: L72 Kalibera&Jones venue 오표기 OOPSLA/ISMM→ISMM) |
| content/collection/optimization-01-profiling/11-continuous-profiling/index.md | 94.6 | 2026-07-25 | 1 | 통과 | 1.0 | 98eab7f | 없음(경미: Pyroscope/Parca 연혁 인용 링크 여지) |
| content/collection/optimization-01-profiling/12-performance-ab-testing/index.md | 97.0 | 2026-07-26 | 1 | 통과 | 1.0 | c76ada8 | 없음(경미: L34-42 비승인 태그 9개 data/tags.yaml 미등재, L73 Spinnaker 카나리 문서 "첫머리" 배치 서술 검증 여지) |
| content/collection/optimization-01-profiling/13-amd-uprof/index.md | 97.3 | 2026-08-12 | 1 | 통과 | 1.2 | 602f20c | 없음(경미: L165/L167 uProf 5.3 발표월 오표기(5월→6월, AMD 공식 릴리스노트 대조) 수정 완료) |
| content/collection/optimization-01-profiling/14-windows-etw/index.md | 90.9 | 2026-08-18 | 1 | 통과 | 1.2 | 5f166bb | 없음(경미: L72 NPU 프로파일링·2026-01 갱신 주장 출처 미병기, L292 "마무리" 절 도입문장이 지시문뿐 요약 부재, L270 "판단 기준" 표 앞 리드 문단 부재) |
| content/collection/optimization-01-profiling/15-valgrind-callgrind/index.md | 91 | 2026-08-21 | 1 | 통과 | 1.2 | 86e00f3 | 없음(경미: 항목2 70앵커 — 00 챕터가 15장 핵심 내용으로 명시한 off-CPU/락 대기/I-O 대기 구간 식별을 본문이 다루지 않고 배제 고지도 없음, L56 "다루지 않는 것" 절에 위임 문장 추가 권고) |
| content/collection/optimization-01-profiling/16-bpf-profiling/index.md | 93.85 | 2026-08-27 | 1 | 통과 | 1.3 | e5f3d52 | 없음(경미: L156 offcputime이 sched_switch 트레이스포인트가 아닌 finish_task_switch kprobe를 사용한다는 사실 정정 여지, "당신의 수준에 맞는 경로" 표에 신규 추가 절 2개(USDT·off-CPU 분석) 미배정, L156 물결표(~)를 en dash로 교체 필요) |
| content/collection/optimization-01-profiling/17-distributed-tracing-overhead/index.md | 100 | 2026-08-28 | 1 | 통과 | 1.3 | 1592c1c | 없음 |
| content/post/2026/2026-08-27-cot-filler-tokens-hidden-reasoning/index.md | 97.3 | 2026-08-29 | 1 | 통과 | 1.3 | ad3def7 | 없음(경미: L49/L53/L61/L63/L80 직접 인용 7곳이 인라인 따옴표로만 처리되고 blockquote 미사용 — educational-content-writing §4.3) |
| content/collection/optimization-01-profiling/18-profiling-workflow-guide/index.md | 98.5 | 2026-09-03 | 1 | 통과 | 1.3 | 167083e | 없음(경미: Windows(윈도우) 태그가 Linux 전용 도구만 다루는 본문과 불일치 — 태그 제거 또는 ETW/WPR 등 Windows 대응 도구 언급 문단 추가 권장) |
| content/collection/optimization-01-profiling/19-profiler-output-interpretation/index.md | 100 | 2026-09-05 | 1 | 통과 | 1.3 | 039ccfd | 없음(개선여지: DW_TAG_ 접두사 DWARF2 이후 관례 각주 여지, recursive_demo.cpp에 -std=c++17 명시 권장, perf annotate 출력 샘플 추가 여지) |
| content/collection/optimization-01-profiling/20-memory-profiling-heap/index.md | 95.8 | 2026-09-06 | 1 | 통과 | 1.3 | db6c6e8 | 없음(경미: L91 massif blockquote 인용문이 valgrind.org 원문과 문구 불일치, L200-236 벤치마크 코드 블록이 L164-198 타입 정의에 의존해 단독 컴파일 불가) |
| content/collection/optimization-02-cpp-language/00-introduction/index.md | 96.1 | 2026-07-25 | 1 | 통과 | 1.0 | b6dbc92 | 없음(경미: L238 트랙 읽기 순서 요약이 L128과 일부 중복, 태그 표기 결합형 통일 여지) |
| content/collection/optimization-02-cpp-language/01-cpp-execution-model-fundamentals/index.md | 95.8 | 2026-09-08 | 1 | 통과 | 1.3 | bbb2b84 | 없음(경미: 파일 선두 UTF-8 BOM으로 CI lint_frontmatter.py가 파일을 건너뜀, L35-41 본문 무관 태그 7개(Data-Structures/Time-Complexity/Testing/Debugging/Documentation/Git/CI-CD), L267 cppreference storage_duration을 "표준 라이브러리" 문서로 오귀속(언어 코어 개념)) |
| content/collection/optimization-02-cpp-language/02-smart-pointer-cost-fundamentals/index.md | 96.6 | 2026-09-14 | 1 | 통과 | 1.3 | 572b7fb | 없음(경미: L1 UTF-8 BOM, L10-82 주제 무관 보일러플레이트 태그 다수, L198-203 "실무 권장과 리팩토링" 절 리드 문단 부재) |
| content/collection/optimization-02-cpp-language/03-abstraction-cost/index.md | 96.1 | 2026-09-16 | 2 | 통과 | 1.3 | 4ec5fb9 | 없음(경미: L348-355 "핵심 요약" 표가 L289-303 "한눈에 보기" 표와 내용 중복, L112-114·L268-272 핵심 개념 설명이 리스트로 대체) |
| content/collection/optimization-02-cpp-language/04-stl-container-cost/index.md | 93.1 | 2026-09-18 | 1 | 통과 | 1.3 | 2f5800b | 없음(경미: 항목3=70 prose_ratio 39.33%<40%, 항목5=85 L126-137·L176-183 함수 밖 코드 스니펫, 항목7=85 UTF-8 BOM 및 Concurrency/동시성 태그가 본문 명시 제외 범위와 불일치) |
| content/collection/optimization-02-cpp-language/05-string-optimization/index.md | 94.6 | 2026-09-19 | 0 | 통과 | 1.3 | fdc367d | 없음(경미: 항목3=70 산문비율 32.6%<40%, 항목7=85 UTF-8 BOM 및 Git/CI-CD/Linux/Windows/Backend/Embedded 태그가 본문 무관) |
| content/collection/optimization-02-cpp-language/06-object-lifetime/index.md | 97.0 | 2026-09-20 | 1 | 통과 | 1.3 | 773f9f9 | 없음(경미: 항목7=70 — tags 21개가 data/tags.yaml 승인 결합형(예: Performance(성능))을 영/한 두 줄로 분리 표기, 잔존 필러 태그 다수) |
| content/collection/optimization-02-cpp-language/07-temporary-removal/index.md | 94.6 | 2026-09-21 | 1 | 통과 | 1.3 | 1538b56 | 없음(경미: 항목4=70 "operator+ 제거"·"const T& 수명 연장" 논지가 2~3곳에서 반복, 항목7=85 Linux/Windows 태그가 승인 결합형 Linux(리눅스)/Windows(윈도우) 미표기) |
| content/collection/optimization-02-cpp-language/08-templates-constexpr/index.md | 95.5 | 2026-09-22 | 1 | 통과 | 1.3 | 06bb1e5 | 없음(경미: 항목2=85 "자주 하는 실수" 절에 "흔한 오해" 전용 소제목 없이 오개념 교정이 형식적으로만 존재) |
| content/collection/optimization-02-cpp-language/09-modern-cpp-features/index.md | 91.2 | 2026-09-23 | 1 | 통과 | 1.3 | d8afa40 | 없음(경미: L104 cppreference 인용문이 원문과 불일치, L272 C++26 확정일 하루 오차, 파일 선두 BOM, "기타 C++17/20/23 기능" 절 리스트 앞 요약 문단 부재) |
| content/collection/optimization-02-cpp-language/10-coroutine-performance/index.md | 91.3 | 2026-09-29 | 1 | 통과 | 1.3 | 751cb61 | 없음(경미: 파일 선두 UTF-8 BOM, L102 blockquote 인용문이 cppreference 원문과 불일치·출처 미병기, L156-160 "코루틴 프레임 할당" 절이 L86에서 예고한 HALO(힙 할당 제거 최적화)를 사용자 제공 allocator와 구분해 다루지 않음) |
| content/collection/optimization-02-cpp-language/11-exception-deep-dive/index.md | 96.55 | 2026-10-02 | 3 | 통과 | 1.3 | 44cff30 | 없음(경미: 항목3=85 "예외 vs expected" 전용 비교 표 누락(collection-writing-standards §2.2), 항목7=85 tags Linux/Windows가 승인 결합형 Linux(리눅스)/Windows(윈도우) 미표기). 1차 채점(77.65점) 치명결함이던 L104 Itanium ABI 환각 인용 삭제·패러프레이즈 교체, 2차 지적 태그 영/한 분리 20쌍 승인 결합형 병합·00 챕터 Tr.07 경계 중첩 해소로 3회차에 통과 |
| content/collection/optimization-02-cpp-language/12-inlining-techniques/index.md | 95.8 | 2026-10-21 | 1 | 통과 | 1.3 | ea07c4a | 없음(경미: 항목1=85 L165 -Rpass 계열(텍스트 remark)에 '구조화 출력' 귀속 — -fsave-optimization-record만 YAML/bitstream, L99 LTO 'IR을 오브젝트에 함께' 표현은 fat LTO에만 해당, 항목7=85 description의 '디버깅 트레이드오프'가 본문에 없음). 1차 채점(52.3, 치명 1) 지적인 [dcl.inline] 인용 동사 불일치(환각 인용), inline 역사 역전, devirtualization 예외 누락, GCC 15 SARIF 과장, 앞뒤 안 맞는 어셈블리·재현 불가 진단 출력(GCC 14.2 실측 출력으로 교체), main 없는 예제, 리스트 의존 절, FAQ·자주 하는 실수 중복, 보일러플레이트 태그·BOM을 1회 Revise로 해소 |
| content/collection/optimization-02-cpp-language/13-variant-optional-expected/index.md | 97.3 | 2026-10-21 | 1 | 통과 | 1.3 | 9383f0f | 없음(경미: 항목1=85 L97 optional 접근 시 '항상 한 번 분기' 서술 — operator*/->는 검사 없이 접근(빈 경우 UB)하고 value()/value_or()만 분기하므로 구분해 적어야 함). 1차 채점(73.0) 지적인 description if-let 오기, 학습 목표 절 누락, 비판적 시각 얕음(valueless_by_exception·다중 visit 코드 크기 추가), trivially-copyable 전파 서술, 리스트 의존 선택 가이드, FAQ·체크리스트 중복, expected 예제 stoi 예외 경로(from_chars로 교체), 보일러플레이트 태그 21개·BOM을 1회 Revise로 해소 |
| content/collection/optimization-02-cpp-language/14-span-and-views/index.md | 96.55 | 2026-10-21 | 1 | 통과 | 1.3 | 17364f0 | 없음(경미: 항목4=85 L102 레거시 C API의 data()/size() 연동 문장이 L154와 중복, 항목7=85 대규모 개정 후 lastmod 미갱신). 1차 채점(74.95) 지적인 span::at C++26 누락·libc++ 하드닝 매크로 값 누락, 학습 목표·흔한 오해 절 부재, 리스트 의존 절, 수명 메시지 반복·FAQ 중복, BAD/GOOD 예제의 main·Fixed·검증 절차 부재, 보일러플레이트 태그·BOM을 1회 Revise로 해소 |
| content/collection/optimization-02-cpp-language/15-lambda-performance/index.md | 98.5 | 2026-10-21 | 1 | 통과 | 1.3 | 2550dcd | 없음(경미: 항목7=85 Clean-Code(클린코드)·Type-Safety·Modularity 태그가 본문 대응 없이 잔존). 1차 채점(73.75) 지적인 std::function 힙 할당 시점(호출→생성·복사), libc++ 가상 함수 디스패치 누락, '항상 간접' 단정, 출처 없는 ns 수치(GCC 14.2 실측 어셈블리로 교체), cppreference 링크 설명 불일치, 학습 목표·흔한 오해 절 부재, 리스트 의존 절, FAQ·체크리스트 중복, 보일러플레이트 태그·BOM을 1회 Revise로 해소 |
| content/collection/optimization-02-cpp-language/16-small-buffer-optimization/index.md | 95.8 | 2026-10-21 | 1 | 통과 | 1.3 | 5f83c18 | 없음(경미: 항목1=85 L242·L275 'std::function 32–48바이트'를 구현 한정 없이 일반화(MSVC STL x64는 64바이트), 항목7=85 Readability·Maintainability·Modularity·Clean-Code(클린코드) 태그가 본문 대응 없이 잔존). 1차 채점(78.25) 지적인 cppreference SBO 노트 오귀속, '표준은 SBO를 규정하지 않는다' 오류, 출처 없는 16–32B 반복(libstdc++·libc++ 실측 표로 교체), any_cast 오버로드 설명 오류, 학습 목표 절·function 내부 구조·최소 SBO 구현 부재, SmallVector vs inplace_vector 비교 표 누락, FAQ 중복, 보일러플레이트 태그·BOM을 1회 Revise로 해소 |
| content/collection/optimization-02-cpp-language/17-parameter-passing/index.md | 97.3 | 2026-10-23 | 1 | 통과 | 1.3 | 4aecd0b | 없음(경미: 항목1=85 L188 반복 대입 setter의 추가 할당을 Item 41의 'always copied' 조건 탓으로 귀속 — 실제로는 Item 41의 별도 요점(대입 복사가 생성보다 비쌀 수 있음), L216 '같은 비용'은 할당 횟수만 같고 sink 쪽 이동 1회가 추가됨). 1차 채점(58.15, 치명 2) 지적인 Effective Modern C++ Item 41 귀속 환각 인용(C++ Core Guidelines F.16 원문으로 교체), 코드와 모순되는 벤치마크·실측 없는 5–15배 수치(할당 횟수 실측으로 교체), 함수 인자 임시 '수명 연장' 오류, C++11 RVO/NRVO 서술, Item 41 예외 미서술, main 없는 예제, 학습 목표 절 부재, 리스트 의존 비판적 시각, FAQ·체크리스트 중복, 보일러플레이트 태그·BOM을 1회 Revise로 해소 |
| content/collection/optimization-02-cpp-language/18-abi-link-performance-boundaries/index.md | 100 | 2026-10-23 | 2 | 통과 | 1.3 | bd5be82 | 없음. 1차 채점(84)의 모듈→링크 단계 서술 오류, '링커는 본문을 보지 못해' 주어 오류, semantic interposition 메커니즘 부재(GCC 매뉴얼 -fsemantic-interposition으로 서술), dlsym/가시성 숨김 메시지 4회 반복·흔한 오해 재진술, 체크리스트 근거 부재, description 길이, BOM, 보일러플레이트 태그를 1차 Revise로 해소(2차 90.4점). 2차 지적 사실 오류(코루틴을 Tr.08에 오귀속, Tr.03·Tr.08 링크 누락)·hot_sum 재현 절차(noinline)·평가 기준 도입문 중복을 2차 Revise로 해소해 3회차 채점 100점 |
| content/collection/optimization-02-cpp-language/19-type-erasure-cost-patterns/index.md | 98.05 | 2026-10-23 | 1 | 통과 | 1.3 | c83742c | 없음(경미: 항목4=85 '핵심 메시지 요약' 표의 닫힌 집합/열린 집합 행이 앞의 대안 패턴 표·판단 기준 표를 재진술). 1차 채점(78.25) 지적인 cppreference std::function 링크의 SBO 오귀속, 본문·코드·표 불일치('add가 사라짐'), '멤버 함수 포인터' 용어 오류, 정렬 조건 누락(UB), 재현 불가 벤치와 출처 없는 수치 표·지어낸 'call rax' 어셈블리(GCC 14.2 실측 어셈블리·실행 가능한 벤치로 교체), 마무리 절 뒤에 이론 절이 반복되는 구조, 체크리스트 2개·중복 절, 보일러플레이트 태그·BOM을 1회 Revise로 해소 |
| content/collection/optimization-03-compiler/00-introduction/index.md | 96.1 | 2026-07-25 | 3 | 통과 | 1.0 | c1c7577 | 없음(경미: L99/L139 추천 읽기 순서 표현 불일치) |
| content/collection/optimization-03-compiler/01-optimization-flags/index.md | 100 | 2026-10-20 | 3 | 통과 | 1.3 | 05477cd | 없음(PGO 계측/사용 -O 레벨 서술을 GCC 매뉴얼 기준으로 정정 후 재채점) |
| content/collection/optimization-03-compiler/02-lto-thinlto/index.md | 100 | 2026-10-20 | 2 | 통과 | 1.3 | 78ad97e | 없음(초회 59.2: GCC 매뉴얼 귀속 환각 인용·GCC 4.5 연도·-flto=auto 오기술·ThinLTO 메커니즘 부재·실행 예제 부재 수정) |
| content/collection/optimization-03-compiler/03-pgo-workflow/index.md | 95.4 | 2026-10-20 | 3 | 통과 | 1.3 | 7868ea5 | 없음(경미: L99 Clang 예제가 -O2 계측/-O3 사용으로 L63 "1단계와 같은 -O" 서술과 불일치 — -O2로 통일 필요; L167 실수 항목이 L114 재진술. 초회 59.3: Clang 매뉴얼 귀속 환각 인용·연도 오류·GCC .gcda 이름 불일치로 PGO 미적용 예제 수정) |
| content/collection/optimization-03-compiler/04-compiler-comparison/index.md | 97.3 | 2026-10-20 | 1 | 통과 | 1.3 | ed2acbe | 없음(경미: L182 1M=4MiB를 DRAM 대역폭 구간으로 단정 — 플랫폼 의존 명시 필요) |
| content/collection/optimization-03-compiler/05-inlining-diagnostics/index.md | 97.3 | 2026-10-20 | 1 | 통과 | 1.3 | d6173da | 없음(경미: L118 -fopt-info-inline-missed 발췌 범위 서술 — 21:22 big_func 2줄 생략을 명시 필요) |
| content/collection/optimization-03-compiler/06-code-generation-analysis/index.md | 97.3 | 2026-10-20 | 1 | 통과 | 1.3 | 0d57396 | 없음(경미: L51 objdump를 LTO 결과 확인의 "유일한 방법"으로 과장 — -flto -save-temps 대안 존재) |
| content/collection/optimization-03-compiler/07-function-multiversioning/index.md | 97.3 | 2026-10-20 | 1 | 통과 | 1.3 | c19d801 | 없음(경미: L117 ACLE 언급을 Clang Attribute Reference에 귀속 — 원문에 없음, ACLE 출처 분리 필요) |
| content/collection/optimization-03-compiler/08-compiler-intrinsics/index.md | 100 | 2026-10-20 | 1 | 통과 | 1.3 | 6211182 | 없음 |
| content/collection/optimization-03-compiler/09-sanitizer-overhead/index.md | 95.35 | 2026-10-21 | 1 | 통과 | 1.3 | 854c5d3 | 없음(경미: L202 UBSan 보안 경고를 최소 런타임에 귀속 / L152 MSan 메모리 2×(origin 3×) 누락 / L119·L182 코드 블록 연속 배치) |
| content/collection/optimization-03-compiler/10-debug-info-and-performance/index.md | 100 | 2026-10-21 | 1 | 통과 | 1.3 | edd6b8f | 없음 |
| content/collection/optimization-03-compiler/11-cpp20-modules/index.md | 98.5 | 2026-10-21 | 1 | 통과 | 1.3 | e672a2c | 없음(경미: L114 GCC 14는 .cppm을 C++ 소스로 인식하지 않을 수 있음 — -x c++ 추가 권장, 최신 GCC 매뉴얼은 .cppm 지원 명시) |
| content/collection/optimization-03-compiler/12-build-parallelization/index.md | 95.8 | 2026-10-21 | 1 | 통과 | 1.3 | 5cd69c0 | 없음(경미: L68 -s 출력 형식은 ccache 4.7 이후 기준 / L125 캐시 키 gcc14와 실제 빌드 컴파일러 불일치 — CXX=g++-14 지정 필요) |
| content/collection/optimization-03-compiler/13-static-analyzer/index.md | 91.3 | 2026-10-21 | 1 | 통과 | 1.3 | 8579e11 | 깊이 — L137 기준선(새 경고만 실패) 정책과 YAML(--warnings-as-errors 전체) 불일치 — clang-tidy-diff.py 등 diff 한정 job 추가 / 코드 — L105 scan-build는 -enable-checker(단일 대시), L97-99·L128-129 출력 줄 번호가 파일명 주석 1줄만큼 밀림 / 정확성 — L49 심볼릭 실행 설명 출처는 clang.llvm.org/docs/ClangStaticAnalyzer.html |
| content/collection/optimization-03-compiler/14-bolt-post-link-optimization/index.md | 100 | 2026-10-21 | 1 | 통과 | 1.3 | a0707a0 | 없음 |
| content/collection/optimization-03-compiler/15-autofdo/index.md | 100 | 2026-10-21 | 1 | 통과 | 1.3 | 2c5d41e | 없음 |
| content/collection/optimization-04-memory-allocation/00-introduction/index.md | 97.0 | 2026-07-25 | 2 | 통과 | 1.0 | c8f0024 | 없음(경미: Networking·IO·Testing 등 본문 결속 약한 범용 태그 다수, 16번 챕터 mimalloc 미병기) |
| content/collection/optimization-04-memory-allocation/01-container-cost-model/index.md | 95.8 | 2026-10-23 | 1 | 통과 | 1.3 | 37c380b | 없음(경미: 성장 인자 2배/1.5배 1차 출처 미병기, Advanced 태그가 기초 난이도와 불일치) |
| content/collection/optimization-04-memory-allocation/02-allocation-strategy/index.md | 95.4 | 2026-10-23 | 1 | 통과 | 1.3 | 7cb59f2 | 없음(경미: "malloc은 매 호출마다 락" 서술이 tcache 등 스레드별 캐시를 무시해 과장, 마무리·체크리스트·소멸자 설명 중복) |
| content/collection/optimization-04-memory-allocation/03-custom-allocator/index.md | 93.9 | 2026-10-23 | 1 | 통과 | 1.3 | e1b8a0f | 없음(경미: ArenaAllocator·StackAllocator에 과정렬 T static_assert 없음, "초기 구현체가 할당자를 무시" 출처 없는 일반화, construct/destroy 연혁 중복) |
| content/collection/optimization-04-memory-allocation/04-pmr-allocator/index.md | 93.1 | 2026-10-23 | 0 | 통과 | 1.3 | d40516e | 없음(경미: P0339 귀속·L91 주석↔본문 모순·출처 없는 ns 수치·무관 태그 7개는 통과 후 미수정, 다음 재점검 때 처리) |
| content/collection/optimization-04-memory-allocation/05-aos-vs-soa/index.md | 97.3 | 2026-10-23 | 1 | 통과 | 1.3 | 2bf96db | 없음(경미: 11회 측정 범위의 원본 출력·링크 미첨부, Acton 문장이 따옴표 안 의역) |
| content/collection/optimization-04-memory-allocation/06-cache-friendly-patterns/index.md | 100.0 | 2026-10-23 | 2 | 통과 | 1.3 | e00c314 | 없음(개선여지만: 프리페처 도입 시기 출처, Intel 매뉴얼 절 번호, 호출 단위 배칭 예제) |
| content/collection/optimization-04-memory-allocation/07-padding-alignment/index.md | 97.3 | 2026-10-23 | 1 | 통과 | 1.3 | 197ad67 | 없음(경미: Compiler Explorer 측정 수치의 CPU·OS 등 실행 환경 미특정) |
| content/collection/optimization-04-memory-allocation/08-large-pages/index.md | 95.4 | 2026-10-23 | 2 | 통과 | 1.3 | 85f9baa | 없음(경미: "채택이 넓어지고 있다·표준 라이브러리" 무출처 서술, "전역 오버커밋 위험" 용어 부정확, 벤치 환경 의존 경고·HugeTLB/THP 구분 중복) |
| content/collection/optimization-04-memory-allocation/09-numa-allocation/index.md | 95.8 | 2026-10-24 | 1 | 통과 | 1.3 | fee9a89 | 없음(경미: 판단 흐름도 q1/q3 분기가 표와 불일치, 벤치를 '지연' 측정이라 부르나 stride-8 순차 스캔은 처리량 측정) |
| content/collection/optimization-04-memory-allocation/10-memory-fragmentation/index.md | 91.9 | 2026-10-24 | 3 | 통과 | 1.3 | ed904bf | 없음(경미: '버디 시스템은 외부 단편화 반대' 문장 근거 없음, mimalloc 태그가 본문에 없음, 판단 표 4·5행 비권장 문구 중복) |
| content/collection/optimization-04-memory-allocation/11-memory-bandwidth/index.md | 91.9 | 2026-10-24 | 2 | 통과 | 1.3 | 4f1cfea | 없음(경미: roofline memory-bound를 컨트롤러 포화와 동일시한 서술, Meta 사례는 Panmesia 데모라는 단서 누락, 스펙-배포 시차의 실제 상용화 사례 미제시, '스펙≠배포' 요지 반복) |
| content/collection/optimization-04-memory-allocation/12-stack-vs-heap/index.md | 95.4 | 2026-10-24 | 3 | 통과 | 1.3 | 3141396 | 없음(경미: 본문 L89가 make_unique라 쓰나 코드는 new Payload, '20배 안팎'이 측정 범위 17–53배와 불일치, 오개념 2번째 항목이 앞 절 재진술) |
| content/collection/optimization-04-memory-allocation/13-virtual-memory-management/index.md | 92.5 | 2026-10-25 | 3 | 통과 | 1.3 | eeb66e8 | 없음(경미: Mermaid가 '곧 재사용 → 압박 시 PAGEOUT'으로 이어져 본문·표와 불일치, 7.6%가 SYNC 모드 측정임을 미명시, MADV_FREE/RSS·msync·MTE 단서 재진술 다수, -fsanitize=memtag 플래그 Android 문서 대조 미완) |
| content/collection/optimization-04-memory-allocation/14-memory-leak-detection/index.md | 95.0 | 2026-10-25 | 2 | 통과 | 1.3 | 4a858d4 | 없음(경미: Valgrind '1990년대 후반 개발 시작'·'3.27.1(2026-05)' 무출처·구버전 표기, 계측/배포 빌드 차이와 논리적 누수 설명 중복) |
| content/collection/optimization-04-memory-allocation/15-memory-lifetime-cacheline-intuition/index.md | 98.1 | 2026-10-25 | 1 | 통과 | 1.3 | b4bd8b9 | 없음(경미: 할당 비용 절 앞 3문장이 스택/힙 절 힙 설명과 중복, `alignas` 언급이 도입 없이 등장) |
| content/collection/optimization-04-memory-allocation/16-global-allocator-tuning/index.md | 95.5 | 2026-10-25 | 2 | 통과 | 1.3 | 863b1af | 없음(경미: description이 snmalloc 구조 비교를 약속하나 표에 snmalloc 행 없음, 'Tr.02' 약어 미정의, jemalloc 종료 논지 일부 재진술) |
| content/collection/optimization-05-cpu-microarchitecture/00-introduction/index.md | 90.6 | 2026-10-25 | 4 | 통과 | 1.3 | a9ec040 | - |
| content/collection/optimization-05-cpu-microarchitecture/01-cpu-pipeline-fundamentals/index.md | 97.3 | 2026-10-23 | 1 | 통과 | 1.3 | b5b5509 | - |
| content/collection/optimization-05-cpu-microarchitecture/02-branch-prediction/index.md | 97 | 2026-10-23 | 1 | 통과 | 1.3 | f772241 | - |
| content/collection/optimization-05-cpu-microarchitecture/03-cache-hierarchy/index.md | 100 | 2026-10-23 | 1 | 통과 | 1.3 | ff4f7f6 | - |
| content/collection/optimization-05-cpu-microarchitecture/04-cache-miss-analysis/index.md | 91.6 | 2026-10-23 | 1 | 통과 | 1.3 | 2ee9a48 | - |
| content/collection/optimization-05-cpu-microarchitecture/05-ilp-fundamentals/index.md | 97.3 | 2026-10-24 | 1 | 통과 | 1.3 | beaa57e | - |
| content/collection/optimization-05-cpu-microarchitecture/06-out-of-order-execution/index.md | 97.3 | 2026-10-24 | 1 | 통과 | 1.3 | 53a1ec3 | - |
| content/collection/optimization-05-cpu-microarchitecture/07-tlb-optimization/index.md | 94.6 | 2026-10-24 | 1 | 통과 | 1.3 | 0e12875 | - |
| content/collection/optimization-05-cpu-microarchitecture/08-modern-cpu-architecture/index.md | 92.8 | 2026-10-24 | 3 | 통과 | 1.3 | bf7969b | - |
| content/collection/optimization-05-cpu-microarchitecture/09-hardware-performance-counters/index.md | 97.3 | 2026-10-24 | 1 | 통과 | 1.3 | ba8e02e | - |
| content/collection/optimization-05-cpu-microarchitecture/10-speculative-execution/index.md | 97.3 | 2026-10-24 | 1 | 통과 | 1.3 | 9fd4323 | - |
| content/collection/optimization-05-cpu-microarchitecture/11-frequency-scaling/index.md | 97.3 | 2026-10-24 | 1 | 통과 | 1.3 | 47e075b | - |
| content/collection/optimization-05-cpu-microarchitecture/12-power-management/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 0607325 | - |
| content/collection/optimization-05-cpu-microarchitecture/13-apple-silicon-architecture/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | c73e434 | - |
| content/collection/optimization-05-cpu-microarchitecture/14-smt-hyperthreading/index.md | 93.9 | 2026-10-25 | 1 | 통과 | 1.3 | cc1665f | - |
| content/collection/optimization-05-cpu-microarchitecture/15-uop-cache-dsb/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | 5cf7bc2 | - |
| content/collection/optimization-05-cpu-microarchitecture/16-risc-v-architecture/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | 526d588 | - |
| content/collection/optimization-05-cpu-microarchitecture/17-frontend-vs-backend-bound/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | a3f7462 | - |
| content/collection/optimization-05-cpu-microarchitecture/18-dependency-chains-port-pressure/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 4a7a6b8 | - |
| content/collection/optimization-06-os-runtime/00-introduction/index.md | 96.1 | 2026-07-25 | 3 | 통과 | 1.0 | fad6466 | 없음(경미: "달성할 목표"·"평가 기준" 절 일부 중복, 네비게이션 절 2개 중복 여지) |
| content/collection/optimization-06-os-runtime/01-context-switch-cost/index.md | 94.3 | 2026-10-23 | 1 | 통과 | 1.3 | 6a86798 | 없음(경미: 판단 기준 표 1–3행이 설계 절 일부 재진술). 1차 85.2점(Tsuna·Rochester 수치 오귀속, 벤치마크 주석↔코드 모순, 본문과 무관한 태그) → 원문 대조로 수치 정정, 같은 코어/다른 코어 비교 가능하게 벤치마크 수정, 태그 교체 후 통과. g++ 부재로 벤치마크 코드는 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/02-syscall-optimization/index.md | 97.3 | 2026-10-23 | 1 | 통과 | 1.3 | 13f0cdf | 없음(경미: L76·L48 'ns' 단위 수치에 측정 환경 미명시). 1차 89.7점(SYSENTER/SYSCALL 연도 오류, kernel.org PTI 'about 100 cycles' 오인용, Gregg <0.5% 예상치를 관측치로 서술, 출처 없는 PostgreSQL 수치, writev_all EINTR·길이0 iovec 결함) → 원문 대조 정정·코드 수정 후 통과. g++ 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/03-cpu-pinning-affinity/index.md | 95.4 | 2026-10-23 | 1 | 통과 | 1.3 | be9df56 | 없음(경미: 학습 목표 앞 요약 문단 부재, rcu_nocbs 병기 이유 설명 부족). 1차 80.7점(커널 문서 틱·isolcpus 서술 오인용, pthread_setaffinity_np 경쟁 조건, 측정 검증 절 부재) → 원문 대조 정정·pthread_attr_setaffinity_np 예제·효과 검증 절 추가 후 통과. g++ 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/04-numa-cpu-affinity/index.md | 98.5 | 2026-10-23 | 1 | 통과 | 1.3 | 1dda577 | 없음(경미: 역사 서술에 출처 링크 없음, weighted-interleave 사용 조건 설명이 괄호 한 줄). 1차 68.5점(numastat -p 출력·의미 날조 치명결함, 포인터 체이싱 순차 링크로 지연이 아닌 처리량 측정, 1차 출처 0개) → man7 원문 대조 정정·무작위 순열 벤치마크·참고 자료 절 추가 후 통과. g++/libnuma 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/05-realtime-scheduling/index.md | 92.4 | 2026-10-23 | 1 | 통과 | 1.3 | 99093d6 | 없음(경미: 오개념 2·3이 앞 절 일부 재진술). 1차 71.8점(치명: Cache-Aware Scheduling 병합 상태 자기모순; RLIMIT_RTPRIO 무시, chrt 퀀텀 오기, LWN 수치 순서 오류, 존재하지 않는 CONFIG·debugfs 서술) → 원문 대조 정정, RT throttling·PI mutex·cyclictest 추가, 태그 교체 후 통과. g++ 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/06-precise-time-measurement/index.md | 96 | 2026-10-23 | 1 | 통과 | 1.3 | ad2a153 | 없음(경미: invariant TSC 도입 시점·세대 서술에 1차 출처 링크 없음). 1차 79.0점(RDTSCP가 시작 지점 순서를 보장한다는 SDM 불일치 서술, 출처 없는 AMD 연도, Windows 경로 부재) → SDM 원문 반영·LFENCE 추가, QueryPerformanceCounter 절 신설, 태그 교체 후 통과. g++ 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/07-kernel-bypass-overview/index.md | 90.9 | 2026-10-23 | 1 | 통과 | 1.3 | 2d99062 | 없음(경미: 마무리 체크리스트가 수준별 경로 표와 일부 재진술, 판단 표 두 행이 오개념과 일부 겹침). 1차 74.7점(치명: IBTA 링크 404, 출처 없는 연도 다수, 챕터 11 링크 누락, RDMA 골격 코드 자원 누수) → 링크·연도 삭제, 중복 절 삭제, 코드 출력 인자화, 무관 태그 교체 후 통과. g++/libibverbs 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/08-io-uring-overview/index.md | 95.8 | 2026-10-23 | 1 | 통과 | 1.3 | a2c54f1 | 없음(경미: libaio 한계 서술에 출처 없음, get_sqe NULL·wait_cqe 반환값 검사 생략). 1차 83.7점(출처 없는 역사·연도, CQ 슬롯 주석 오류, '2025–2026 안정화' 표현이 5.19 서술과 모순, 무관 태그 8개) → 출처 없는 서술 삭제, man 페이지 기준 정정, 태그 정리 후 통과. g++/liburing 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/09-xdp-ebpf-overview/index.md | 92.8 | 2026-10-23 | 2 | 통과 | 1.3 | 9f49473 | 없음(경미: Linux 3.18/4.8/5.3 버전 수치와 '실측 처리량' 서술에 출처 링크 없음, alloca 절 얕음). 1차 87.1점(실제 출력이 아닌 verifier 로그, 출처 없는 CVE·alloca 설계·제안자 연도, '2025–2026' 표현이 6.9 병합과 모순, 무관 태그 8개) → 날조 로그·무출처 서술 삭제, 태그 정리, 실수로 삭제된 학습 목표 절 복원 후 통과. clang 부재로 BPF 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/10-huge-tlb-pages/index.md | 95.4 | 2026-10-23 | 1 | 통과 | 1.3 | 32bf12b | 없음(경미: 단편화 실패 서술이 여러 절에 반복, 마무리 체크리스트가 절 제목 재진술). 1차 81.3점(/proc/<pid>/smaps에 노드 정보가 있다는 사실 오류, 합성 meminfo 출력 미표기, Surp 정의 오류, 출처 없는 연도·인명 귀속, 1차 출처 링크 0개, 다이어그램↔본문 불일치) → 커널 문서 기준 정정, 참고 자료 절 추가, 태그 정리 후 통과. g++ 부재로 코드 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/11-container-performance/index.md | 90.9 | 2026-10-23 | 1 | 통과 | 1.3 | ccb899a | 없음(경미: 판단 기준 표 일부 행이 오개념 절과 중복, 학습 목표 근거 정합성 정정 반영). 1차 88.0점(치명: 판단 기준 표 'limit 미설정'이 본문·다이어그램의 request=limit과 모순, arXiv 논문 입장 귀속 오류, 출처 없는 Red Hat 그래프 수치·quota 서술) → 모순 정정, 출처 없는 서술 삭제, 논문 귀속 정정 후 통과. 9,000–9,500사이클 수치는 Red Hat 본문과 일치 |
| content/collection/optimization-06-os-runtime/12-irq-optimization/index.md | 95.8 | 2026-10-23 | 2 | 통과 | 1.3 | 4c80aa3 | 없음(경미: SCHED_FIFO 50·threadirqs·irqbalance 옵션·softirq 10종에 1차 출처 링크 없음, 커널 예제 보조 함수가 선언만 있는 골격). 1차 82.8점(default_smp_affinity에 CPU 목록 사용·isolcpus 서브플래그에 nohz_full 혼용 등 실행 불가 명령, IRQF_ONESHOT 예외 오기, 출처 없는 연도·버전, 다이어그램↔본문 모순, 무관 태그 9개) → 명령·서술 정정, 2회차에 managed IRQ 서술을 kernel docs 문장과 통일해 통과. 커널 모듈 코드는 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/13-cgroups-v2/index.md | 93.4 | 2026-10-23 | 1 | 통과 | 1.3 | 70b582b | 없음(경미: 판단 기준 표 일부 행이 오개념 절과 겹침, v1 release_agent 서술에 cgroup-v2 문서 링크 미병기). 1차 89.7점(치명: Dan Luu 글에 없는 '이중 지연 분포·100ms' 귀속, 출처 없는 연도·버전, 셸 예제 경로·io 컨트롤러 위임 누락, 무관 태그) → 원문 사실로 교체, 출처 없는 서술 삭제, 셸 예제에 경로 변수 추가 후 통과. 컴파일 미검증(C++ 예제는 정독) |
| content/collection/optimization-06-os-runtime/14-memory-locking/index.md | 97.3 | 2026-10-23 | 1 | 통과 | 1.3 | 6c6b5d7 | 없음(경미: 일부 서술('실시간 커뮤니티에서 오래 권장')에 1차 출처 없음, mlock2 예제 없음). 1차 85.6점(volatile 캐스트로 최적화에 취약한 프리폴트 예제·mlockall 반환값 무시, chronyd 원문에 없는 '-P 전제·한 세트 설계' 귀속, 출처 없는 64KB 기본값, 무관 태그 3개) → 예제 수정, 귀속 원문 수준으로 한정, 수치 삭제 후 통과. 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/15-signal-handling/index.md | 93.9 | 2026-10-23 | 1 | 통과 | 1.3 | 5af3522 | 없음(경미: 일부 서술('일반 함수 호출보다 훨씬 무겁고')에 근거 없음, 오개념 절 첫 항목이 본문 재진술). 1차 89.7점(fork 마스크 상속을 스레드 풀에 적용한 근거-결론 불일치, 출처 없는 lat_sig 수치·4.2BSD 연도, sigqueue 실패 서술 모순, epoll 예제 에러 처리 생략, 무관 태그 3개) → 상속 서술 분리·원문 대조 보강, 수치 삭제, 에러 처리 보강 후 통과. 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/16-process-vs-thread/index.md | 98.1 | 2026-10-23 | 1 | 통과 | 1.3 | f82a217 | 없음(경미: 비판적 시각 일부 문장이 앞 절의 격리 서술을 재진술, 다이어그램에서 sigHandlers 노드가 스레드와 연결되지 않음). 1차 83.7점(스레드 생성 시 capability 복사 등 부정확한 서술, 출처 없는 연도·'작은 바이너리에서는 비슷' 단정, man 문구 의역을 따옴표 인용, 무관 태그 5개, 벤치마크 에러 처리 생략) → 삭제·원문 정정·태그 교체·에러 처리 추가 후 통과. 컴파일 미검증 |
| content/collection/optimization-06-os-runtime/17-ebpf-kernel-performance-safety/index.md | 91.3 | 2026-10-23 | 1 | 통과 | 1.3 | 95ba28a | 없음(경미: 00 챕터가 약속한 Tr.10·Tr.11 연계 링크 부재, 일부 부차 서술에 출처 없음). 1차 52.0점(1차 출처 0개, 메커니즘 서술 부재, 답 없는 14문항·중복 부록, 코드·명령 예제 없음, 무관 태그 다수, 산문 31.2%) → 커널 문서·man 페이지 기반으로 전면 재작성(verifier·권한·ABI·CO-RE 서술, 최소 XDP 예제와 bpftool 절차, 학습 목표·오개념·판단 표), 태그 재구성 후 통과. BPF 코드 컴파일 미검증(소스 정독) |
| content/collection/optimization-06-os-runtime/18-cloud-tail-latency/index.md | 98.5 | 2026-10-23 | 2 | 통과 | 1.3 | fb172a6 | 없음(경미: 재현 스크립트는 실제 실행·컴파일 미검증, 커널 steal/KVM 문서 링크 미병기). 1차 82.0점(재현 스크립트가 본문의 코어 오버커밋 주장과 모순, 출처 없는 벤더 동작 단정(Nitro '오직'·GCP '정식 지원'·SLA '대부분'), 반복 서술, 무관 태그) → 스크립트를 3구간 비교·100회 반복·p50/p99 출력으로 재작성하고 한계 명시, 단정 삭제·약화 후 2회차에 통과. 셸·C 코드 실행 미검증(소스 정독) |
| content/collection/optimization-07-concurrency/00-introduction/index.md | 95.2 | 2026-07-25 | 2 | 통과 | 1.0 | 58f8873 | 없음(경미: "책임지는 범위"·"다루지 않는 것" 리스트 앞 연결 문단 여지, Intel 링크 WebFetch 403이나 실제 접근 가능) |
| content/collection/optimization-07-concurrency/01-synchronization-cost-analysis/index.md | 91.45 | 2026-10-25 | 0 | 통과 | 1.3 | 7feadc6 | 없음(경미: L79·L225 SRW 문서에 없는 '커널 오브젝트 최소화' 서술 귀속, 보일러플레이트 태그 4개, 본문 '1/2/4/8' vs 코드 Threads(1/4/8) 불일치) |
| content/post/2026/2026-09-16-ai-counterfeit-utility-verification-cost/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-15-openai-agent-dsewiki-containment-breakout/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/optimization-07-concurrency/02-lock-selection-criteria/index.md | 95.8 | 2026-11-02 | 1 | 통과 | 1.3 | fd95d48 | 없음(경미: L124 ATOMIC_FLAG_INIT은 C++20에서 deprecated(atomic_flag flag_;로 대체 가능), OSSpinLock·NPTL 2003 등 역사 서술에 링크 출처 없음, libc++ '감싸는 구조'는 정확히 typedef 위임) |
| content/collection/optimization-07-concurrency/03-false-sharing-avoidance/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | da4e741 | 없음(경미: L70 'libc++ ABI 노출 때문에 비활성' 인과 서술 1차 출처 없음 — libc++ 상태표 'LLVM 19에서 매크로 구현'으로 교체 여지) |
| content/collection/optimization-07-concurrency/04-memory-model-practical/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | d66fddb | 없음(경미: L63 N2480 저자는 Boehm 단독인데 'Boehm과 Adve' 귀속, Intel TSX 2021 비활성화 출처 미부기, consume '사실상 폐기 수순' 표현이 P0371R1보다 강함) |
| content/collection/optimization-07-concurrency/05-lock-free-fundamentals/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | 04f59e3 | 없음(경미: Intel TSX 직접 인용에 intel.com 000059422 링크 미부기, Herlihy 논문 링크 없음, g++ 부재로 TaggedStack 예제 미컴파일) |
| content/collection/optimization-07-concurrency/06-lock-free-data-structures/index.md | 92.5 | 2026-10-25 | 2 | 통과 | 1.3 | a9478f4 | 없음(경미: description이 dequeue 추가 미반영, 해시맵은 개념 스케치뿐, 큐 단독 main 예제 없음, rochester PDF ~경로 WebFetch 404이나 /u/scott 경로는 정상, Edge-Cases·Comparison 태그 근거 약함) |
| content/collection/optimization-07-concurrency/07-hazard-pointers-rcu/index.md | 98.5 | 2026-10-25 | 3 | 통과 | 1.3 | c8d8635 | 없음(경미: 벤치마크 골격이 앞 절 Node·protect 정의에 의존하는 비독립 코드, Michael 2004 논문 링크 미부기, L153 합쇼체 어체 혼재, RCU grace period 도식 없음) |
| content/collection/optimization-07-concurrency/08-spsc-mpmc-queues/index.md | 92.05 | 2026-10-25 | 2 | 통과 | 1.3 | d2fba87 | 없음(경미: BlockingSpscQueue에 main·테스트 없음, L365 '실패 반환 정책만 보였다'가 백프레셔 절과 어긋남, 세마포어 지연 비용 정량 근거 없음) |
| content/collection/optimization-07-concurrency/09-cpp20-atomics/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | 7d0c87a | 없음(경미: L94 스핀 12/4회 단계 매핑은 Red Hat 글 상수 기반 추정, L109 Darwin ulock_wait 구현 서술 출처 없음, broken/fixed 조각이 main 없는 단독 비컴파일 조각) |
| content/collection/optimization-07-concurrency/10-thread-pool-optimization/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | ffb3aff | 없음(경미: L63 Cilk++·TBB·TPL·ForkJoinPool·rayon 설계 근거 귀속 출처 없음, L172 '수십 개 이하 이론적 bound와 잘 맞음' 근거 없음, ThreadPool·벤치마크 블록이 앞 블록 의존·main 없음, Blumofe-Leiserson 논문 본문 미확인) |
| content/collection/optimization-07-concurrency/11-coroutine-concurrency/index.md | 98.5 | 2026-10-25 | 1 | 통과 | 1.3 | d6dfdec | 없음(경미: ThreadPool이 선언뿐이고 main이 없으며 caller_bad가 Task를 co_await하지 않아 UAF 예제를 그대로 재현할 수 없음, 본문이 미실행·완성 프로그램 필요라고 명시) |
| content/collection/optimization-07-concurrency/12-wait-free-programming/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | 2904d52 | 없음(경미·수정 권고: L113 도입문이 p50/p99 비교를 약속해 L144 '평균만 보고'와 모순, L44 '소비자 이론' 표현 어색, helping 의사코드 없음, Herlihy·Kogan-Petrank·Alistarh PDF 본문 대조 불가) |
| content/collection/optimization-07-concurrency/13-jthread-stop-token/index.md | 91.9 | 2026-10-25 | 0 | 통과 | 1.3 | 9a0d15d | 없음(경미·수정 권고: libc++ 지원 이력이 L67·L228에서 중복, '행(hang)' 위험 재진술 5회 반복, L214 '수십 µs' 출처 없음, P1287→P0660 병합 서술·MSVC 시기 출처 없음, Linux·Windows·OS·Latency 무관 태그) |
| content/collection/optimization-07-concurrency/14-seqlock-pattern/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | 56439b3 | 없음(경미: L286 '아키텍처별 주의사항'이 rigtorp README(x86 한정)보다 과장, L67 '(jiffies·타임스탬프 갱신)' 출처 없음, 벤치 블록이 Seqlock 정의에 의존하고 라이터 경로의 Snapshot s 미초기화) |
| content/collection/optimization-07-concurrency/15-thread-local-storage/index.md | 91.3 | 2026-10-25 | 1 | 통과 | 1.3 | 1e98a27 | 없음(경미: Windows TEB ThreadLocalStoragePointer·_tls_index 서술과 glibc static TLS surplus 개선 서술 출처 없음, Drepper·Itanium ABI 링크 없음, Broken/Fixed 블록에 main 없음) |
| content/collection/optimization-07-concurrency/16-executors-fundamentals/index.md | 92.8 | 2026-10-25 | 1 | 통과 | 1.3 | 7c12bd1 | 없음(경미: L236 '컴파일 에러 메시지가 길어진다고 보고됩니다' 출처 없음, '10여 년·10년 넘는 시간' 수치 근거 없음, scheduler/sender 절이 개념 수준이고 InlineSender::connect가 즉시 실행) |
| content/collection/optimization-07-concurrency/17-senders-receivers-cpp26/index.md | 91.3 | 2026-10-25 | 2 | 통과 | 1.3 | a4f74bd | 없음(경미: Citadel Securities 링크 WebFetch 403으로 L119 요약을 원문 대조 못 함(검증 불가), spawn/spawn_future가 멤버인지 free function인지 P3149R11로 미확인, let_value 예제 없음) |
| content/collection/optimization-07-concurrency/18-parallel-execution-policies/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | b6839f7 | 없음(경미: L79 P0333·P0394 exception_list 기각 경위 출처 없음, L182·L197이 L69·L79와 일부 재진술, 제목 접두 [Concurrency 07]/[Performance 07] 불일치) |
| content/collection/optimization-07-concurrency/19-condition-variable-patterns/index.md | 96.55 | 2026-10-25 | 1 | 통과 | 1.3 | 9227fdb | 없음(경미: critic은 해시 e1895e5 본문을 96.55로 채점, 이후 description 길이만 177→157자로 줄임(린트 desc-len 지적 반영), L145·L159 이식성 서술 일부 중복, 과거 glibc requeue 사용·전환 시점에 직접 출처 없음) |
| content/collection/optimization-07-concurrency/20-barrier-latch/index.md | 90.85 | 2026-10-25 | 1 | 통과 | 1.3 | bd56106 | 없음(경미: L159 'libstdc++는 futex 기반 atomic wait/notify 사용'은 붙은 GCC 패치 링크로 확인되지 않음, 마무리 체크리스트가 앞 절 일부 재진술, 비용 절이 정성 서술과 스켈레톤 벤치뿐, 통과선 근접) |
| content/collection/optimization-07-concurrency/21-thread-per-core-io-uring/index.md | 93.85 | 2026-10-25 | 1 | 통과 | 1.3 | e301423 | 없음(경미: 오개념 절의 'Seastar·ScyllaDB는 2014년부터 epoll 기반으로도 구현' 연도·구현 방식 출처 없음, L73 '직접 확인' 문장 연속 중복, 벤치 예제에 io_uring_get_sqe null 검사와 submit·wait 반환값 검사 생략) |
| content/collection/optimization-08-optimization-techniques/00-introduction/index.md | 95.2 | 2026-07-25 | 3 | 통과 | 1.0 | ebfac67 | 없음(경미: 측정 항목 리스트 근거 문단 여지) |
| content/collection/optimization-08-optimization-techniques/01-simd-fundamentals/index.md | 93.9 | 2026-10-25 | 1 | 통과 | 1.3 | 49480b3 | 없음(경미: 오개념↔비판적 시각 중복, 벤치 스켈레톤 본문-코드 불일치·L1/L2 주석, 일부 마이크로아키텍처 단정 출처) |
| content/collection/optimization-08-optimization-techniques/02-simd-intrinsics-practical/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | c841961 | 없음(경미: dot_avx2 tail 루프 생략, load/loadu 동등성 주장 출처 없음) |
| content/collection/optimization-08-optimization-techniques/03-avx512-avx10-optimization/index.md | 93.9 | 2026-10-25 | 1 | 통과 | 1.3 | 751fdce | 없음(경미: Nova Lake 출시 전 단서 반복, Zen4/Zen5·보고 사례 일부 출처 미병기) |
| content/collection/optimization-08-optimization-techniques/04-auto-vectorization/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | 15c94ed | 없음(개선여지: 2004년경 출처, LLVM 1차 문서 링크) |
| content/collection/optimization-08-optimization-techniques/05-prefetch-strategy/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | 59c712c | 없음(경미: 간접 접근 반복 서술, 연결 리스트 문단 조건부 표현 보정 완료) |
| content/collection/optimization-08-optimization-techniques/06-branchless-programming/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | d10a113 | 없음(경미: Pentium Pro 1995·Spectre 2018 출처 미병기, 컴파일러 백엔드 의존 서술 중복) |
| content/collection/optimization-08-optimization-techniques/07-hand-written-assembly/index.md | 93.6 | 2026-10-25 | 1 | 통과 | 1.3 | d92c329 | 없음(경미: 판단 기준 표·Mermaid에 프로파일링 증거 관문 부재; L158이 L64를 재진술) |
| content/collection/optimization-08-optimization-techniques/08-lookup-table-optimization/index.md | 97.3 | 2026-11-02 | 2 | 통과 | 1.3 | 7511932 | 없음(경미: 벤치 배율 미실측(헤지 반영), 코드 미실행) |
| content/collection/optimization-08-optimization-techniques/09-bit-manipulation-optimization/index.md | 95.5 | 2026-10-25 | 2 | 통과 | 1.3 | 2c915cc | 없음(경미: 00 챕터가 배정한 정렬·배치 사례 중 배치 측면은 rank 사례로만 다룸; 초회 83.65) |
| content/collection/optimization-08-optimization-techniques/10-hotpath-extreme-tuning/index.md | 90.9 | 2026-10-25 | 1 | 통과 | 1.3 | 397cb9e | 없음(경미: ablation 어원 출처 없음, 조합 폭발·세대 종속성 서술 중복) |
| content/collection/optimization-08-optimization-techniques/11-maintainability-tradeoff/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 3bfd9ac | 없음(개선여지: 리뷰 시간 서술 출처, Tr.01 약칭) |
| content/collection/optimization-08-optimization-techniques/12-arm-neon-optimization/index.md | 92.7 | 2026-10-25 | 1 | 통과 | 1.3 | 3862f8d | 없음(경미: SVE·AMX 서술 중복, FMA3 표기) |
| content/collection/optimization-08-optimization-techniques/13-portable-simd-libraries/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | 1d2ecd5 | 없음(경미: xsimd 기원·채택 프로젝트·API 변경 사례 출처 미병기, sum_array_xsimd 중복 정의) |
| content/collection/optimization-08-optimization-techniques/14-cpp26-std-simd/index.md | 93.9 | 2026-10-25 | 2 | 통과 | 1.3 | d4da30f | 없음(경미: 런타임 디스패치 부재 서술 반복, P3275·basic_simd 표기 PDF 대조 미완) |
| content/collection/optimization-08-optimization-techniques/15-cache-oblivious-algorithms/index.md | 93.9 | 2026-10-25 | 1 | 통과 | 1.3 | 72e9a6e | 없음(경미: 검증 코드 도입 문단 중복; FLPR99 PDF 링크 403 검증 불가) |
| content/collection/optimization-08-optimization-techniques/16-gpu-offloading-fundamentals/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | 62f2432 | 없음(개선여지: PCIe 64GB/s 1차 출처 병기) |
| content/collection/optimization-08-optimization-techniques/17-ai-inference-optimization/index.md | 97.3 | 2026-10-25 | 1 | 통과 | 1.3 | 45b8cd3 | 없음(경미: GPTQ·PTQ 서술 출처, NVFP4 비교 근거 — 채점 후 완화 반영) |
| content/collection/optimization-08-optimization-techniques/18-simd-string-processing/index.md | 92.8 | 2026-10-25 | 1 | 통과 | 1.3 | da7f00f | 없음(경미: 09장 교차 참조 보정 완료; 논문 PDF 원문 대조 미완) |
| content/collection/optimization-09-io-network/00-introduction/index.md | 100 | 2026-07-25 | 2 | 통과 | 1.0 | 6161d63 | 없음 |
| content/collection/optimization-09-io-network/01-io-cost-intuition/index.md | 97.3 | 2026-10-20 | 2 | 통과 | 1.3 | 9501dec | 경미: 1(L213 'CPU 카피 두 번' 문장 — SG-DMA/checksum offload가 read/write 경로 카피를 줄이는 것처럼 읽힘, sendfile 결합 시에만 해당함을 분리 서술 권장) |
| content/collection/optimization-09-io-network/02-io-patterns-cost/index.md | 91.2 | 2026-10-20 | 1 | 통과 | 1.3 | 42606a5 | 경미: 1(L117 컨테이너·하이퍼바이저 syscall 서술 오류, L91 TLB 민감도는 Gregg의 추측, L180 수백 ns–수 µs 근거 없음, '네 가지 조합' 제목) / 4(L174 오개념 재진술) / 7(Advanced·Edge-Cases 태그, description '정량 분석' 과장) |
| content/collection/optimization-09-io-network/03-async-io-fundamentals/index.md | 91.6 | 2026-10-20 | 0 | 통과 | 1.3 | 2183481 | 경미: 1(L312 epoll 정규 파일 서술 — epoll_ctl은 EPERM 거부로 정정 권장; L66·68 연도 출처 없음) / 5(벤치마크가 FD_SETSIZE 초과 입력에서 UB — poll 대체·반환값 확인 권장) |
| content/collection/optimization-09-io-network/04-io-uring-advanced/index.md | 94.6 | 2026-10-20 | 2 | 통과 | 1.3 | ee9750c | 경미: 1(L180 2.05배를 YCSB 처리량으로 귀속 — 원문은 버퍼 관리자 end-to-end 개선; L174 '상한선' 표현; L134 SO_PREFER_BUSY_POLL 대응은 prefer_busy_poll 필드만; L195 IOPOLL은 완료 폴링; L67 2025년 2월 패치셋 출처 없음) |
| content/collection/optimization-09-io-network/05-iocp-windows-io/index.md | 90.7 | 2026-10-21 | 0 | 통과 | 1.3 | 4f63221 | 경미: 1(L206·212 IoRing을 Server 2022부터로 서술 — 실제 Build 22000+; L142 CreateThreadpoolIo/StartThreadpoolIo Remarks 귀속 혼동; L80 OVERLAPPED 첫 멤버 주석 오류; L162 본문↔벤치 코드 불일치; L62 연도 출처 없음) / 5(L164 벤치에 <vector>·main 없음, I/O 미생성) / 6(Mermaid GQCS 라벨 간선 위치) |
| content/collection/optimization-09-io-network/06-zero-copy-techniques/index.md | 94.3 | 2026-10-21 | 1 | 통과 | 1.3 | 8097536 | 경미: 1(L177·297 copy_file_range EINTR은 man ERRORS에 없음; L67 HP-UX 선행 서술 출처 없음) / 5(sendfile_all·copy_file_range_all이 n==0 조기 종료에도 0 반환 — 주석과 불일치) / 7(C++ 태그, 본문은 C 전용) |
| content/collection/optimization-09-io-network/07-memory-mapped-io/index.md | 93.9 | 2026-10-21 | 1 | 통과 | 1.3 | 6292c2c | 경미: 1(L139 SIGBUS 조건은 오프셋이 아니라 EOF 너머 페이지; L190 msync만이 → fsync/fdatasync도 해당; L74 역사 문단 출처·TOPS-20 연도; L95 직접 인용 blockquote 아님) / 4(시그널 통지 요지 5회 반복) / 5(L252 MAP_POPULATE 변형이 벤치 코드에 없음, 벤치 open/mmap 실패 미검사) |
| content/collection/optimization-09-io-network/08-direct-io/index.md | 96.6 | 2026-10-21 | 1 | 통과 | 1.3 | 8ffa47b | 경미: 4(L241 '정렬 512 고정' 오개념이 앞 절 재진술) / 5(L149 posix_memalign 실패에 perror 사용 — errno 미설정; Broken 버전 검증 절차·재현 환경 미기재, /tmp가 tmpfs일 수 있음) |
| content/collection/optimization-09-io-network/09-filesystem-characteristics/index.md | 93.1 | 2026-10-21 | 1 | 통과 | 1.3 | fd2acae | 경미: 1(L9 description 'XFS FORCEALIGN 기반'이 본문과 모순 — CoW 혼합으로 정정 필요; L71 ZFS 발표는 2004; L87 data=ordered가 막는 것은 stale 노출이지 잘림 아님; L221·233 ext4 bigalloc 다중 블록(6.16) 누락) / 5(L134 측정 구간에 pwrite 포함; atomic 예제가 2의 거듭제곱·자연 정렬 검사 누락) |
| content/collection/optimization-09-io-network/10-block-device-optimization/index.md | 91.2 | 2026-10-21 | 1 | 통과 | 1.3 | 1c08f5f | 경미: 1(L156 논문 저자는 Samsung 소속 — 'Meta·Samsung' 귀속 정정; L158 F_SET_RW_HINT는 메인라인 NVMe FDP 배치에 쓰이지 않음(LWN 'no-op'), placement는 io_uring write_stream→bi_write_stream; bi_write_stream은 bio 필드; 6.16 반영 출처 없음) / 4(L228·L203 재진술) / 5(L191 nvme-cli 앞 설명 1문장, C 주석 RUH 반영 서술) |
| content/collection/optimization-09-io-network/11-io-multiplexing-patterns/index.md | 92.4 | 2026-10-21 | 0 | 통과 | 1.3 | d62dcbf | 경미: 1(L192·206 디멀티플렉싱 직렬화를 일반화 — 단일 리액터로 한정하고 multi-reactor/Leader-Followers 언급 필요, L202 Netty와 모순) / 4(직렬화 병목 3회 반복) / 5(L88 주석 '2장' → 03장) / 7(Benchmark·Profiling 태그 본문 근거 없음) |
| content/collection/optimization-09-io-network/12-vectored-io/index.md | 100 | 2026-10-21 | 1 | 통과 | 1.3 | a373ea4 | 없음 |
| content/collection/optimization-09-io-network/13-posix-aio-vs-io-uring/index.md | 93.9 | 2026-10-21 | 2 | 통과 | 1.3 | c798d3d | 경미: 1(L134 Axboe 수치에 원문 없는 'NVMe 디바이스' 조건 귀속) / 4('어느 AIO인지 확인' 조언 3회 반복) / 7(liburing 태그 본문 근거 없음) |
| content/collection/optimization-09-io-network/14-database-io-patterns/index.md | 92.7 | 2026-10-21 | 0 | 통과 | 1.3 | b3ad01f | 경미: 1(L190·217 'XFS FORCEALIGN 기반 atomic writes' — 미머지, 6.13 단일 블록 RWF_ATOMIC로 정정; L192 SQLite는 단일 WAL 파일 끝에 추가; L190 doublewrite 링크를 innodb-doublewrite-buffer.html로; L101·215 innodb_flush_log_at_trx_commit=2는 그룹커밋 지연 손잡이 아님 → binlog_group_commit_sync_delay; L91 단계 번호; L95 fdatasync는 디스크 I/O 감소; L192 synchronous_commit=off 설명) / 4(L215 재진술) |
| content/collection/optimization-09-io-network/15-file-locking-performance/index.md | 93.1 | 2026-10-21 | 1 | 통과 | 1.3 | 5b9c4b5 | 경미: 1(L180 벤치 해석 — 스레드당 반복 고정이라 병렬이면 총 시간 일정·직렬화면 n배 증가로 정정 필요; L117 grace period는 서버 재시작 후 reclaim 기간, 클라이언트 사망 잠금은 NSM 정리) / 5(L117 '처리량' vs 출력 ms; L245 lslocks -p는 OFD 락(PID -1) 행을 못 거를 수 있음) |
| content/collection/optimization-09-io-network/16-storage-stack-customization/index.md | 91.9 | 2026-10-23 | 1 | 통과 | 1.3 | fb4e27c | 경미: 1(L103 매니지드 서비스는 2단계부터 불가 — '3단계 이하' 정정; L63 락 경합 감소는 CPU별 소프트웨어 스테이징 큐 효과) / 2(00 챕터가 배정한 특수 FS를 다루는 문단 없음 — FUSE vs 커널 FS·커스텀 FS 리스크 추가 필요) / 6(Mermaid SPDK 점선이 커널 드라이버 노드로 감) |
| content/collection/optimization-09-io-network/17-logging-performance-strategy/index.md | 95.4 | 2026-10-23 | 1 | 통과 | 1.3 | e37881f | 경미: 1(L66 '1983'은 man7 syslog(3)에 없음, Log4j AsyncAppender·spdlog 연도 출처 없음) / 4(크래시 유실·레벨 필터링 재진술 반복) |
| content/collection/optimization-10-network/00-introduction/index.md | 92.2 | 2026-07-25 | 1 | 통과 | 1.0 | 08ba5df | 없음(경미: description 118자로 하한 근접, 범위/경계 리스트 문단 비중 29%, WebTransport Baseline 기준 명시 여지) |
| content/collection/optimization-10-network/01-network-latency-intuition/index.md | 98.5 | 2026-10-20 | 1 | 통과 | 1.3 | 2c7f279 | 없음(경미: 수준별 경로 표 L59–61 범위 물결표 → en dash 필요) |
| content/collection/optimization-10-network/02-network-latency-structure/index.md | 97.3 | 2026-10-20 | 2 | 통과 | 1.3 | 124f51f | 없음(경미: L81 10–400Gbps 전송 지연 범위가 '수백 ns–수 µs'로 표기됨 → 1500B 기준 약 30ns–1.2µs로 정정 필요) |
| content/collection/optimization-10-network/03-socket-options-tuning/index.md | 100 | 2026-10-20 | 1 | 통과 | 1.3 | e010e70 | 없음 |
| content/collection/optimization-10-network/04-tcp-performance-optimization/index.md | 95.8 | 2026-10-20 | 1 | 통과 | 1.3 | 5890506 | 없음(경미: set_congestion.c에 netinet/in.h include 누락으로 IPPROTO_TCP 미선언 가능, L293 BBRv3 신기능 귀속(ECN·손실 대응은 v2 도입)을 v2 계보로 정정 필요) |
| content/collection/optimization-10-network/05-udp-optimization/index.md | 100 | 2026-10-20 | 1 | 통과 | 1.3 | 2a7a37e | 없음 |
| content/collection/optimization-10-network/06-serialization-performance-comparison/index.md | 96.6 | 2026-10-20 | 1 | 통과 | 1.3 | 104d427 | 없음(경미: 마무리 체크리스트 앞 요약 문단 부재(L324), 스키마·코드 블록 도입 문단 1문장(L143·L157·L178·L194) → 2문장 이상으로 보강) |
| content/collection/optimization-10-network/07-zero-copy-serialization/index.md | 97.3 | 2026-10-21 | 1 | 통과 | 1.3 | d2091f6 | 없음(경미: L166 '이 트랙의 커널 바이패스·io_uring 챕터'가 실재하지 않음 → 11장 DPDK·12장 XDP 링크로 교체 필요) |
| content/collection/optimization-10-network/08-next-gen-zero-copy-formats/index.md | 97.3 | 2026-10-21 | 2 | 통과 | 1.3 | 5bc430f | 없음(경미: L71 Flat 추가 비용 원인을 '앞선 필드 크기로 위치 계산'이 아니라 '2바이트 헤더 확인'으로 정정, 위치 계산은 삭제 필드 타입 보존 이유로 분리) |
| content/collection/optimization-10-network/09-protocol-design/index.md | 97.6 | 2026-10-21 | 1 | 통과 | 1.3 | b9040a0 | 없음(경미: Mermaid 흐름이 type 분기 전에 blockLength 건너뛰기를 두고 TLV를 핸들러와 병렬로 그림 → magic·version·type·핸들러·blockLength 끝·TLV 순으로 재배치, OS(운영체제) 태그 본문 근거 없음) |
| content/collection/optimization-10-network/10-message-framing/index.md | 95.8 | 2026-10-21 | 1 | 통과 | 1.3 | b395eb4 | 없음(경미: L104 SBE 원문 'may be desirable'을 '필요'로 과장·이유 왜곡 → 시작점 오류·손상 대비 권장으로 정정하고 타입별 고정 레이아웃과 균일 fixed-size 구분, consume_delimited 빈 버퍼 memchr(nullptr) UB → buf.empty() 가드, L245 미측정 '노이즈 범위 비슷' 단정 완화) |
| content/collection/optimization-10-network/11-dpdk-advanced/index.md | 95.8 | 2026-10-21 | 2 | 통과 | 1.3 | 8ed981c | 없음(경미: L182 SmartNIC 정의가 DPU와 섞임(ConnectX는 Arm 코어·OS 없음) → ASIC/FPGA SmartNIC과 DPU 분리, L71·poll_worker가 mempool-RX 큐 연결(rte_eth_rx_queue_setup에 socket_id·pool 전달)을 보여주지 않음) |
| content/collection/optimization-10-network/12-xdp-ebpf-network-advanced/index.md | 97.3 | 2026-10-21 | 1 | 통과 | 1.3 | 7e458a5 | 없음(경미: L153 'io_uring ZC RX는 여기에 더해'가 XSK zero-copy 구현을 전제로 읽힘 → XSK와 별개로 큐 관리·page pool memory provider 지원 필요로 정정) |
| content/collection/optimization-10-network/13-rdma-fundamentals/index.md | 97.3 | 2026-10-21 | 1 | 통과 | 1.3 | c0c391f | 없음(경미: L246 ib_write_bw 출력 예시 #iterations 1000이 기본값 5000(DEF_ITERS_WB)과 불일치 → 5000으로 고치거나 명령에 -n 1000 추가) |
| content/collection/optimization-10-network/14-ultra-ethernet-consortium/index.md | 100 | 2026-10-21 | 2 | 통과 | 1.3 | 54c143a | 없음 |
| content/collection/optimization-10-network/15-grpc-optimization/index.md | 97.3 | 2026-10-21 | 1 | 통과 | 1.3 | ae00959 | 없음(경미: L225 '기본값이라는 이유로 gzip 활성화'가 gzip 기본값으로 읽힘(실제 기본 무압축), L231 스트림의 백엔드 고정을 TCP HoL·QUIC과 인과 연결 → 두 문제 분리) |
| content/collection/optimization-10-network/16-quic-protocol/index.md | 95.8 | 2026-10-21 | 1 | 통과 | 1.3 | 713fb41 | 없음(경미: L117 C 주석이 SSL_write_early_data 실패를 서버 0-RTT 거부로 해석 → SSL_get_error 판별·핸드셰이크 후 SSL_get_early_data_status 확인으로 정정, L146 GRO를 NIC 하드웨어 오프로드로 서술(커널 소프트웨어 경로)) |
| content/collection/optimization-10-network/17-tls-ssl-optimization/index.md | 94.3 | 2026-10-23 | 1 | 통과 | 1.3 | 2c60d79 | 없음(경미: s_time -reuse에 -www 없으면 TLS 1.3 티켓 미수신으로 재개 안 될 수 있음, L164 '코드 포인트 조정 가능'이 RFC 10024 확정 서술과 모순, lastmod 미갱신) |
| content/collection/optimization-10-network/18-connection-pooling/index.md | 93.4 | 2026-10-23 | 0 | 통과 | 1.3 | bb5a064 | 없음(경미: HikariCP 2012→2013, slow-start-after-idle은 RTO마다 cwnd 반감, RFC·nginx 인라인 인용 blockquote화, MSG_PEEK 0바이트→1바이트, connect 실패 시 fd 누수, Mermaid 새 연결이 'handshake 생략' 노드 통과·폐기 후 후보 재확인 누락, 표 범위 물결표, C·Documentation 태그) |
| content/collection/optimization-10-network/19-websocket-optimization/index.md | 93.9 | 2026-10-23 | 1 | 통과 | 1.3 | 7d50fe4 | 없음(경미: L97 오버헤드 75%의 분모 모호(페이로드 대비 75%, 총 14B 중 43%), '루프백 소켓 쌍'은 socketpair(AF_UNIX), 벤치 write 반환값 미검사·flush_fn_ 재진입 데드락 제약 미명시, 마무리 재진술) |
| content/collection/optimization-10-network/20-http2-http3/index.md | 93.9 | 2026-10-23 | 1 | 통과 | 1.3 | def938b | 없음(경미: Priority 헤더 예시가 RFC 9218 예시와 반대(CSS u=0, 점진 이미지 u=5,i)이고 'urgency=3 기본값에 가까운'이 기본값 3과 모순, 반복 서술(L134–136·WebTransport 경고), curl 스크립트 -s가 h3 미지원 호스트 실패를 숨김) |
| content/collection/optimization-10-network/21-network-compression-strategy/index.md | 92.4 | 2026-10-23 | 1 | 통과 | 1.3 | 06c77ca | 없음(경미: 압축 속도 배율 '약 5–6배'는 계산상 LZ4 6.4배·Snappy 5.4배, 마무리 문단이 앞 절 재진술, Memory 태그 근거 없음, 딕셔너리 예제에 createCDict/freeCDict 미포함) |
| content/collection/optimization-11-design-decisions/00-introduction/index.md | 91.3 | 2026-07-25 | 2 | 통과 | 1.0 | d7d5a55 | 없음(경미: "범위와 경계" Mermaid 단독 의존, Phase별 궤적과 커리큘럼 표 일부 중복) |
| content/collection/optimization-11-design-decisions/01-performance-terminology-fundamentals/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | 4e1b372 | 없음(경미: 95th percentile billing·Tene의 coordinated omission 명명에 1차 출처 없음, 오개념 1이 평균 은폐 논리를 일부 재진술) |
| content/collection/optimization-11-design-decisions/02-when-to-optimize/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | bd412a7 | 없음(경미 개선여지: L85 "위 표는"→"위 예시는") |
| content/collection/optimization-11-design-decisions/03-when-to-stop-optimizing/index.md | 95.4 | 2026-10-25 | 1 | 통과 | 1.3 | fef3701 | 없음(경미: 암달 1967 논문이 "수식으로 보였다"는 서술 부정확 가능, 학습목표 문단과 체크리스트 중복) |
| content/collection/optimization-11-design-decisions/04-readability-vs-performance/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | d55d1fa | 없음(경미 개선여지: Per.2 원문 본문 각주, #include <cstddef>) |
| content/collection/optimization-11-design-decisions/05-performance-budgeting/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 16bdd9d | 없음 |
| content/collection/optimization-11-design-decisions/06-slo-sla-definition/index.md | 100 | 2026-10-25 | 2 | 통과 | 1.3 | 882faea | 없음(경미 개선여지: 측정 윈도우도 Appendix B에 4주로 나옴, Mermaid <br/>·</br> 혼용) |
| content/collection/optimization-11-design-decisions/07-latency-vs-throughput/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | dc993fa | 없음(경미 개선여지: Little 법칙 인용구 "거의 모든 것"→"사실상 모든 것") |
| content/collection/optimization-11-design-decisions/08-low-latency-architecture-patterns/index.md | 100 | 2026-10-25 | 2 | 통과 | 1.3 | 4ef91cb | 없음 |
| content/collection/optimization-11-design-decisions/09-caching-strategy/index.md | 95.8 | 2026-10-25 | 1 | 통과 | 1.3 | f5c3aac | 없음(경미: L62 "대중화" 평가성 단정, 확률적 조기 갱신 스케치에 cache-aside 조회·main 없음) |
| content/collection/optimization-11-design-decisions/10-database-access-optimization/index.md | 100 | 2026-10-25 | 2 | 통과 | 1.3 | 3e034c8 | 없음 |
| content/collection/optimization-11-design-decisions/11-team-performance-culture/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 27371cc | 없음 |
| content/collection/optimization-11-design-decisions/12-performance-code-review/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | f9e4382 | 없음 |
| content/collection/optimization-11-design-decisions/13-capacity-planning/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 55f2d16 | 없음 |
| content/collection/optimization-11-design-decisions/14-load-testing-design/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | b1b49bb | 없음 |
| content/collection/optimization-11-design-decisions/15-cost-performance-analysis/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 25d5d64 | 없음 |
| content/collection/optimization-11-design-decisions/16-regulated-secure-performance-tradeoffs/index.md | 94.5 | 2026-10-25 | 1 | 통과 | 1.3 | 000b558 | 없음(경미: seccomp 호출 경로 설명 보강 여지, RFC 8446 후속 RFC 병기 확인 필요) |
| content/collection/optimization-11-design-decisions/17-memory-safety-tradeoffs/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 3d1ffc7 | 없음 |
| content/collection/optimization-11-design-decisions/18-event-driven-architecture-performance/index.md | 100 | 2026-10-25 | 1 | 통과 | 1.3 | 0ed231a | 없음 |
| content/collection/optimization-12-regression-prevention/00-introduction/index.md | 97.0 | 2026-07-25 | 2 | 통과 | 1.0 | 14e23c8 | 없음(경미: Code-Review·Debugging·Logging·Git·GitHub·Cloud 태그 본문 결속 약함) |
| content/collection/optimization-12-regression-prevention/01-performance-regression-fundamentals/index.md | 97.3 | 2026-11-02 | 1 | 통과 | 1.3 | b467142 | 없음(2026-11-02 현재 본문 재채점 97.3 통과; 재채점에서 지적된 Georges 귀속·추론 표기·정적분석 서술 3곳을 수정해 재채점했고, 이후 참고목록·'별개로' 문구 2곳은 지시 문구 그대로 좁히는 수정만 적용) |
| content/collection/optimization-12-regression-prevention/02-performance-test-automation/index.md | 94.0 | 2026-11-02 | 1 | 통과 | 1.3 | dbb1f37 | 없음(2026-11-02 현재 본문 재채점 통과; 직전 채점 지적 LNT 귀속·커밋 트리거 일반화·단계 수·거버너 서술·중복 절을 수정 후 재채점; 개선여지: 판단 기준 표 근거 문단, bench_harness 주석·거버너 원복) |
| content/collection/optimization-12-regression-prevention/03-benchmark-ci-integration/index.md | 93.9 | 2026-11-02 | 1 | 통과 | 1.3 | ebaab16 | 없음(2026-11-02 재채점 초회 83.2→수정 후 93.9 통과; 이후 changelog 범위로 메모리 계측·표 2곳과 셀프호스팅 권장 표현을 좁히는 소수정만 적용; 개선여지: YAML permissions 생략 명시, 재진술 1곳, C++ 계측 연결은 실행 미확인) |
| content/collection/optimization-12-regression-prevention/04-pr-performance-gate/index.md | 91.3 | 2026-11-02 | 2 | 통과 | 1.3 | d491b5d | 없음(2026-11-02 재채점 91.3 통과; 이후 PR 게이트 사례 범위 정정·필자 해석 표기·수렴 단정 삭제 소수정만 적용; 개선여지: 임계값별 오탐/미탐 정량 사례, base_mean==0 처리) |
| content/collection/optimization-12-regression-prevention/05-performance-budgeting/index.md | 93.1 | 2026-11-02 | 1 | 통과 | 1.3 | 9de6133 | 없음(2026-11-02 재채점 93.1 통과; 이후 SRE Workbook 예시 정책 귀속·예외 명시 정정, CodSpeed 조직 리포지터리 한정, 인과 단정 완화, Case-Study 태그 삭제 소수정만 적용; 개선여지: 다이어그램에 waiver 재확인 표현) |
| content/collection/optimization-12-regression-prevention/06-baseline-management/index.md | 95.8 | 2026-11-02 | 2 | 통과 | 1.3 | ffe468d | 없음(2026-11-02 재채점 초회 87.1→수정 후 95.8 통과; 이후 description의 CodSpeed 구절·CodSpeed 태그 삭제 소수정만 적용; 개선여지: 3중 조합 저장은 필자 권장 표기, 기준선 전략 1차 출처) |
| content/collection/optimization-12-regression-prevention/07-variance-management/index.md | 93.1 | 2026-11-01 | 0 | 통과 | 1.3 | 6c73acb | 없음(채점 후 Google Benchmark repetitions 서술을 같은 프로세스 반복으로 정정·표본크기식 두 표본 기준 2배 반영(63회), 재채점 생략; repetitions 동작은 소스 미확인으로 본문에 명시) |
| content/collection/optimization-12-regression-prevention/08-observability-platform/index.md | 100 | 2026-11-01 | 1 | 통과 | 1.3 | cd5ef5b | 없음(초회 87.9→Revise 1회 100) |
| content/collection/optimization-12-regression-prevention/09-alerting-strategy/index.md | 94.5 | 2026-11-02 | 1 | 통과 | 1.3 | dd74285 | 없음(2026-11-02 재채점 94.5 통과; 이후 Prometheus 계승 단정 삭제, 다이어그램 시작 노드 라벨 정정, CloudWatch 링크 추가, PromQL sum by (le) 보강 소수정만 적용; 개선여지: 비판적 시각 절 일부 재진술) |
| content/collection/optimization-12-regression-prevention/10-canary-deployment/index.md | 95.8 | 2026-11-01 | 0 | 통과 | 1.3 | 57dceaa | 없음(채점 후 출처 없는 연대·Kayenta 귀속 삭제, PromQL sum by (le) 보정, baseline 별도 배포·미실행 명시, 재채점 생략) |
| content/collection/optimization-12-regression-prevention/11-performance-incident-response/index.md | 94.3 | 2026-11-01 | 0 | 통과 | 1.3 | 5217e68 | 없음(채점 후 챕터 번호 Ch09·Ch16 정정, bisect 스크립트 단위를 ns로 정정, 무관 태그 2개 삭제, 재채점 생략) |
| content/collection/optimization-12-regression-prevention/12-long-term-trend-analysis/index.md | 92.3 | 2026-11-01 | 1 | 통과 | 1.3 | 0ff6168 | 없음(초회 83.0 치명결함 1(Prophet 링크 404)→Revise 1회 92.3; 재채점 후 체크리스트 문구 1곳 정정, 재채점 생략) |
| content/collection/optimization-12-regression-prevention/13-performance-debt-management/index.md | 95.8 | 2026-11-01 | 0 | 통과 | 1.3 | f7bb58c | 없음(채점 후 SRE 정책 귀속을 원문 규정 범위로 정정, 코드 가정·미컴파일 명시, 재채점 생략) |
| content/collection/optimization-12-regression-prevention/14-benchmark-as-code/index.md | 95.8 | 2026-11-01 | 1 | 통과 | 1.3 | 194600c | 없음(초회 81.1→Revise 1회 95.8; 재채점 후 JSON 출력 귀속 링크를 C++ 예제 README로 정정, 재채점 생략; 개선여지: convert_to_openmetrics.py 코드 미수록) |
| content/collection/optimization-12-regression-prevention/15-monitoring-dashboard/index.md | 97.3 | 2026-11-01 | 0 | 통과 | 1.3 | 4a65fcf | 없음(채점 후 allowUiUpdates 설명을 코드 값·Grafana 설정 주석과 일치하게 정정, 재채점 생략) |
| content/collection/optimization-12-regression-prevention/16-postmortem-analysis/index.md | 94.3 | 2026-11-01 | 1 | 통과 | 1.3 | 812544d | 없음(초회 88.6→Revise 1회 94.3; 재채점 후 PagerDuty·Allspaw 귀속 완화, gh --limit 추가, 재채점 생략; 검증 불가: Etsy 원문 403이라 인용 삭제·미대조 명시) |
| content/collection/optimization-12-regression-prevention/17-distributed-cluster-performance-regression/index.md | 100 | 2026-11-02 | 2 | 통과 | 1.3 | d376cb8 | 없음(2026-11-02 현재 본문 재채점 100 통과, 수정 없음; 코드는 파이썬만 실행, 클러스터 적용 없음) |
| content/collection/Algorithm/2022/2022-01-01-BOJ-1008/index.md | 100 | 2026-07-28 | 3 | 통과 | 1.0 | 76ebd4f | 없음 |
| content/collection/Algorithm/2022/2022-07-07-BOJ-8983/index.md | 98.5 | 2026-08-13 | 2 | 통과 | 1.2 | 0eeb29d | 없음(경미: acmicpc.net/problem/8983 링크 봇차단으로 검증 불가, Refactoring/Clean-Code/Debugging 등 일부 태그 본문 결속 느슨) |
| content/collection/Algorithm/2024/2024-05-15-BOJ-1067/index.md | 90 | 2026-08-16 | 3 | 에스컬레이션 | 1.2 | 9ef0498 | 항목7(메타·링크·frontmatter) — 문제 링크 https://www.acmicpc.net/problem/1067 이 HTTP 404 반환(curl/WebFetch/insane-search 3중 확인). 도메인 루트(`/`)만 200이고 `/problem/1000` 등 다른 문제도 전부 동일 404("BOJ 채점 서비스 준비 중" 안내)라 acmicpc.net 도메인 전역의 일시 서비스 상태로 판단되나, rubric 1.2가 치명결함 면제를 403(WAF)에만 좁게 scoped해 404인 이상 문언상 치명결함 유지. 완화책으로 Wayback Machine 아카이브 대체 링크(2026-04-17 스냅샷, 접근·내용 일치 검증됨)를 이미 병기함. 나머지 6개 항목은 전부 100(경미결함 0). 사람 판단 필요: (i) BOJ 서비스 정상화 후 재확인, 또는 (ii) rubric 치명결함 예외 범위를 도메인 전역 확인 가능한 일시 장애까지 넓힐지 정책 결정 |
| content/collection/Algorithm/2024/2024-05-18-BOJ-1005/index.md | 100 | 2026-08-17 | 3 | 통과 | 1.2 | 082f7e7 | 없음(1차 채점 62.35점 미달 후 3회 Revise: 입출력 예제2 간선 오류 수정(공식 BOJ 예제와 대조, dp[7]=39 손계산 검증), C++ 코드·title 추가, Mermaid 플로우차트 추가, Kahn(1962) 1차 출처 추가, 죽은 acmicpc.net 원본 링크를 코드서식 텍스트로 전환하고 검증된 Wayback 아카이브 링크로 대체) |
| content/collection/Algorithm/2024/2024-05-18-BOJ-2206/index.md | 96.1 | 2026-08-19 | 1 | 통과 | 1.2 | 4d28d12 | 없음(1차 채점 67.0점 미달 후 1회 Revise: 태그를 본문과 무관한 것 제거하고 BFS/그래프 관련으로 교체, algorithm-post-writing 필수 섹션(문제 정보·입출력 예제·복잡도 분석·코너 케이스) 신설, 3차원 상태확장 BFS 메커니즘·오개념 교정·1차 출처(Cormen) 추가, Mermaid 상태전이 다이어그램 추가, C++ 코드 신설(로컬 cl.exe 컴파일 검증), Python·C++ 모두 예제 1/2·코너케이스 실행 검증, 죽은 원본 링크를 검증된 Wayback 아카이브 링크로 대체) |
| content/collection/Algorithm/2024/2024-05-18-BOJ-2252/index.md | 96.55 | 2026-09-02 | 3 | 통과 | 1.3 | 024bf02 | 없음(경미: 시간·메모리 제한 정보 부재(acmicpc.net 사이트 전역 점검 중으로 확인 불가), acmicpc.net 문제 링크 검증 불가(사이트 전역 점검 페이지 반환, 개별 링크 결함 아님)) |
| content/collection/Algorithm/2024/2024-09-14-BOJ-6549/index.md | 98.5 | 2026-09-04 | 2 | 통과 | 1.3 | bec2b10 | 없음(leetcode.com 링크는 WAF 차단으로 검증 불가 — 치명결함 아님, 항목7 85 상한 사유) |
| content/collection/Algorithm/2024/2024-09-19-BOJ-13141/index.md | 100 | 2026-09-24 | 3 | 통과 | 1.3 | 2e3eb22 | 없음 |
| content/collection/Algorithm/2024/2024-09-19-BOJ-13977/index.md | 98.5 | 2026-09-30 | 2 | 통과 | 1.3 | ab0a77d | 없음(경미: 항목7=85, L43·L359 acmicpc.net 링크를 Wayback URL로 교체 — rules-that-must-be-followed §3의 acmicpc.net 무수정 예외조항과 형식적으로 충돌하나 실제 링크는 200/내용 정확, 치명 아님. §3 조항과의 정합성은 사람 검토 필요) |
| content/collection/Algorithm/2024/2024-09-19-BOJ-14517/index.md | 95.8 | 2026-10-01 | 3 | 통과 | 1.3 | 974358e | 없음(경미: 항목1=85 — 코너 케이스 표의 "오버플로우 $2^{31}$ 초과 가능" 서술이 모든 dp값이 mod 10007로 묶여 사실과 불일치했던 것을 채점 직후 정정 완료(오버플로우 없음·음수 나머지 보정으로 교체, 재채점 생략). 항목7=85 acmicpc.net 링크가 BOJ 사이트 전체 점검(2026년 4월 28일까지)으로 검증 불가 — 치명결함 아님) |
| content/collection/Algorithm/2024/2024-09-19-BOJ-14942/index.md | 98.5 | 2026-10-03 | 3 | 통과 | 1.3 | f463fc0 | 없음(경미: BOJ 링크 WAF로 검증 불가, 문제 상한 수치 미확인이라 가정 문구 사용, 3차 채점 후 L47 물결표를 en dash로 교체)
| content/collection/Algorithm/2024/2024-09-19-BOJ-15678/index.md | 92.5 | 2026-10-05 | 2 | 통과 | 1.3 | 1a6f73c | 없음(경미: 항목2=85 흔한 오개념 절 형식적; 태그 1개 추가는 재채점 없이 반영) |
| content/collection/Algorithm/2024/2024-09-20-BOJ-16287/index.md | 95.8 | 2026-10-06 | 3 | 통과 | 1.3 | 3a02bd1 | 없음(경미: BOJ 문제 링크 서비스 종료로 검증 불가 — 본문에 종료 명시, 항목1·7=85 상한). 64.0→76.7(BOJ 404 치명 판정)→86.8→95.8 |
| content/collection/Algorithm/2024/2024-09-20-BOJ-17401/index.md | 87.4 | 2026-10-07 | 3 | 에스컬레이션 | 1.3 | 835e551 | 3회 반복 후 90점 근소 미달(치명결함 0). 잔여: (1) 문제 정보(시간·메모리 제한)·입출력 예제 섹션 누락 — BOJ 봇 차단으로 원문 검증 불가해 의도적 생략, 사람이 제약·예제를 확인해 추가 필요, (2) "해결 전략" 번호 리스트(L60-64)를 문단화해 산문 비율(40.4%) 상향, (3) 결론의 재진술·모호한 마지막 문장("메모리 사용을 줄이는 최적화") 삭제 또는 구체화 |
| content/collection/Algorithm/2024/2024-09-23-BOJ-1014/index.md | 98.5 | 2026-10-08 | 3 | 통과 | 1.3 | 1eff6aa | 없음(경미: 항목7=85 Memoization/Testing/Debugging 태그가 본문과 불일치). BOJ 서비스 종료로 문제 원문 링크를 텍스트 표기로 대체 |
| content/collection/Algorithm/2024/2024-09-23-BOJ-2618/index.md | 96.6 | 2026-10-12 | 3 | 통과 | 1.3 | bf6a314 | 없음(경미: 항목4=85 결론(L360-362)이 L358 판단 문단 재진술, 항목7=85 BOJ 링크 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-09-23-BOJ-3176/index.md | 82.8 | 2026-10-10 | 3 | 에스컬레이션 | 1.3 | 9110c59 | 치명결함 1: 항목7 — BOJ 문제 링크(acmicpc.net/problem/3176)가 "BOJ 서비스 종료"로 404 — 링크 처리 정책(텍스트 표기·보관 링크 대체)은 컬렉션 전체에 영향하므로 사람이 결정. 그 외 항목 1~6은 85~100(해소 시 약 92). 경미: 입출력 예제 절 부재(원문 접근 불가), 제약 1차 출처 미확인 |
| content/collection/Algorithm/2024/2024-09-25-BOJ-3653/index.md | 82.8 | 2026-10-11 | 2 | 에스컬레이션 | 1.3 | 7a12927 | 치명결함 1: 항목7 — BOJ 문제 링크(acmicpc.net/problem/3653)가 "BOJ 서비스 종료"로 404 — 링크 처리 정책(텍스트 표기·보관 링크 대체)은 컬렉션 전체에 영향하므로 사람이 결정. 그 외 항목 1~6은 85~100(해소 시 약 91~92). 1차 62.5점에서 학습 목표·불변식·추적 표·복잡도 표·코너 케이스 정정·태그/description 정리로 상승. 재채점 후 CP-Algorithms/Fenwick 1994 출처를 추가(재채점 생략, 반복 2회에서 해소 불가 결함만 남아 중단) |
| content/collection/Algorithm/2024/2024-09-25-BOJ-3679/index.md | 95.4 | 2026-10-13 | 2 | 통과 | 1.3 | 60f3fe5 | 없음(경미: 문제 제약값 c≤200·n≤2000의 출처가 BOJ 서비스 종료로 대조 불가, 샘플 2 문단과 상태 표 일부 중복). 1차 52.6점(무게중심 정렬 오류·BOJ 링크 404 치명결함) → 최하단-좌측 기준점+외적 정렬+마지막 공선 구간 뒤집기로 풀이 교체, 2회차에 통과 |
| content/collection/Algorithm/2024/2024-09-25-BOJ-5670/index.md | 95.5 | 2026-10-14 | 3 | 통과 | 1.3 | 882c9cc | 없음(경미: 항목2=85 1차 출처가 Wikipedia 하나뿐, lastmod 미추가는 운영 규칙상 의도) |
| content/collection/Algorithm/2024/2024-10-10-BOJ-11505/index.md | 91.3 | 2026-10-15 | 2 | 통과 | 1.3 | 4cca375 | 없음(경미: 참고 문헌 절 부재, acmicpc 링크 봇 차단으로 검증 불가·시간/메모리 제한 미기재, 일반 태그 Testing/Debugging/Code-Quality 연결 약함) |
| content/collection/Algorithm/2024/2024-10-10-BOJ-13334/index.md | 89.4 | 2026-10-16 | 3 | 에스컬레이션 | 1.3 | 8e8331f | 항목1·4 — L56이 제약 미확인을 밝히면서 "n은 최대 10만 수준"을 단정, 미확인 고지 문장 중복 — 단정 문장과 중복 문장 삭제; 항목7 — 본문 L42·header.teaser가 존재하지 않는 /assets/images/undefined/algorithm.png 참조(레거시 공통 패턴) — 실재 경로로 교체 또는 표 제거; 경미: 코너 케이스 표 2행뿐(d=0 등), lastmod 부재(정책상 사람만)|
| content/collection/Algorithm/2024/2024-10-10-BOJ-14725/index.md | 91.9 | 2026-10-17 | 1 | 통과 | 1.3 | 19cf2b3 | 없음(경미: 도입문 "표준 라이브러리 없는 C++"을 C로 정정 필요, 결론 재진술 1곳, BOJ 링크 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-10-BOJ-15824/index.md | 98.5 | 2026-10-18 | 1 | 통과 | 1.3 | 5c7eb26 | 없음(경미: 승인 태그 중 Go·.NET·Logging·Error-Handling·Documentation·Testing이 본문에 근거 없음, 문제 URL은 봇 차단으로 검증 불가)
| content/collection/Algorithm/2024/2024-10-10-BOJ-16565/index.md | 100 | 2026-10-19 | 2 | 통과 | 1.3 | c0e9b46 | 없음(BOJ 서비스 종료로 문제 링크는 텍스트 표기). 57→87.1→100 |
| content/collection/Algorithm/2024/2024-10-10-BOJ-2357/index.md | 94 | 2026-10-20 | 2 | 통과 | 1.3 | 9d62182 | 없음(경미: 비멱등 연산 오개념이 독립 절 아님, acmicpc 링크는 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-1214/index.md | 91.3 | 2026-10-24 | 1 | 통과 | 1.3 | bc797a8 | 없음(경미: y·Q 최대치 서술 "10^18"은 창 안에서 약 10^15 — L153·L159·L313 정정 여지, categories frontmatter 부재) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-13416/index.md | 94 | 2026-10-25 | 1 | 통과 | 1.3 | 2ad9124 | 없음(BOJ 링크 봇 차단 404 — 검증 불가, 개선여지: 입력 제약 명시·DP 변형 점화식) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-1384/index.md | 91.3 | 2026-10-26 | 1 | 통과 | 1.3 | 9e1d324 | 없음(경미: 항목7=85 본문에 없는 일반 태그 Refactoring/Clean-Code/Debugging/Testing 등 잔존, BOJ 링크 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-14752/index.md | 91.6 | 2026-10-31 | 2 | 통과 | 1.3 | ea28fad | 입출력 예제·참고 문헌 절, Mermaid 흐름도, 코드 출처 주석 없음(경미); acmicpc 링크 봇 차단으로 검증 불가 |
| content/collection/Algorithm/2024/2024-10-16-BOJ-15025/index.md | 91.3 | 2026-11-01 | 1 | 통과 | 1.3 | d187efb | 없음(경미: BOJ 원문 대조 불가로 항목1·7 상한, 비판적 시각 보강 여지) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-16349/index.md | 94 | 2026-11-02 | 2 | 통과 | 1.3 | 2752903 | 없음(경미: 학습목표의 입출력 방식 선택 기준 본문 보강 여지, 범용 태그 일부, acmicpc 링크 검증 불가) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-18406/index.md | 90.25 | 2026-11-03 | 3 | 통과 | 1.3 | a5ff179 | 없음(경미: 항목6=70 Mermaid·복잡도 표 부재, 항목2=85 문제 정보 표·입출력 예제·참고문헌 절 부재) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-20492/index.md | 94 | 2026-11-04 | 2 | 통과 | 1.3 | 9af618c | 없음(경미: BOJ 문제 링크 WAF 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-23808/index.md | 94.0 | 2026-11-05 | 3 | 통과 | 1.3 | e007930 | 없음(경미: 참고 문헌 절 부재, 백준 링크는 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-24736/index.md | 94 | 2026-11-06 | 1 | 통과 | 1.3 | 332bc33 | 없음(경미: 본문에 없는 태그 Documentation/Testing/Debugging/Performance/Optimization, 학습 목표 문장 부재, BOJ 링크 자동 검증 불가) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-28444/index.md | 91.3 | 2026-11-07 | 2 | 통과 | 1.3 | a481fa6 | 없음(경미: lastmod 미갱신은 정책상 사람 승인 시 갱신, BOJ 링크 봇 차단으로 검증 불가·시간/메모리 제한 미확인) |
| content/collection/Algorithm/2024/2024-10-16-BOJ-28702/index.md | 98.5 | 2026-11-08 | 2 | 통과 | 1.3 | 84b7029 | 없음(BOJ 링크는 사이트 중단으로 검증 불가, 복구 후 재확인) |
| content/collection/Algorithm/2024/2024-10-17-BOJ-15995/index.md | 93.9 | 2026-11-09 | 3 | 통과 | 1.3 | 79ed559 | 없음(경미: C++ 코드 설명이 리스트 위주, 백준 링크 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-17-BOJ-24051/index.md | 92 | 2026-11-10 | 2 | 통과 | 1.3 | 2fa430e | 없음(경미: 코너 케이스 표가 앞 절 일부 재진술, 범용 태그 일부가 본문과 무관, BOJ URL 검증 불가로 항목7=85, 판단 기준·1차 출처 보강 여지) |
| content/collection/Algorithm/2024/2024-10-17-BOJ-2711/index.md | 98.5 | 2026-11-11 | 2 | 통과 | 1.3 | 6e43929 | 없음(경미: BOJ 링크 봇 차단으로 검증 불가, C 코드 펜스 언어 태그 cpp) |
| content/collection/Algorithm/2024/2024-10-17-BOJ-27161/index.md | 91.3 | 2026-11-12 | 2 | 통과 | 1.3 | 128a81e | 없음(경미: 제한 조건 원문 수치 미기재, BOJ 링크 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-17-BOJ-4655/index.md | 91.3 | 2026-11-13 | 2 | 통과 | 1.3 | 11c4b1d | 없음(경미: 외부 링크 acmicpc.net 봇 차단으로 검증 불가, 학습 목표 1의 무게중심 유도 서술 여지) |
| content/collection/Algorithm/2024/2024-10-17-BOJ-5342/index.md | 94.0 | 2026-11-14 | 3 | 통과 | 1.3 | 3873c8b | 없음(경미: 제한 조건 절 부재, Type-Safety 태그 본문 근거 약함, acmicpc 링크 WAF로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-21-BOJ-11281/index.md | 92.5 | 2026-11-15 | 2 | 통과 | 1.3 | b1616af | 없음(경미: 무관 태그 Testing/Debugging 등 5개, Python 코드가 setrecursionlimit만 사용, 문제 정보 표에 시간·메모리 제한 없음, BOJ 링크 검증 불가) |
| content/collection/Algorithm/2024/2024-10-21-BOJ-19585/index.md | 92.1 | 2026-11-16 | 2 | 통과 | 1.3 | 2b1204d | 없음(경미: Trie 1차 출처 Fredkin 1960 부재, 결론 일부 재진술, BOJ 링크 검증 불가) |
| content/collection/Algorithm/2024/2024-10-23-BOJ-11689/index.md | 92.05 | 2026-11-17 | 3 | 통과 | 1.3 | e08e4e2 | 없음(경미: 결론이 앞 절 재진술, 1차 원논문 출처 미병기, BOJ 링크는 서비스 중단으로 검증 불가)
| content/collection/Algorithm/2024/2024-10-23-BOJ-3648/index.md | 90.55 | 2026-11-18 | 3 | 통과 | 1.3 | 5c98ff7 | 없음(경미: 코드 블록 출처 주석 부재, 입출력 예제 절 위치, lastmod 미갱신[규칙상 사람이 갱신], 폴더명 슬러그 없음) |
| content/collection/Algorithm/2024/2024-10-23-BOJ-3830/index.md | 91.3 | 2026-11-19 | 2 | 통과 | 1.3 | c069a55 | 없음(경미: 10^11 중간값 근거 약함, 판단 기준 독립 절 여지, BOJ 링크 봇 차단으로 검증 불가) |
| content/collection/Algorithm/2024/2024-10-23-BOJ-4225/index.md | 91.15 | 2026-11-20 | 1 | 통과 | 1.3 | be59dac | 없음(경미: 태그 Refactoring·Clean-Code·Error-Handling·Best-Practices·Code-Quality가 본문과 무관한 보일러플레이트, 결론이 접근 방식을 일부 재진술, BOJ 문제 URL 봇 차단으로 검증 불가. 마지막 문장 정정은 재채점 없이 반영)
| content/collection/Algorithm/2024/2024-10-24-BOJ-11266/index.md | 95.5 | 2026-11-21 | 1 | 통과 | 1.3 | 884cdfe | 없음(경미: 문제 정보에 시간·메모리 제한 미병기, 출처 주석 문구 통일 여지) |
| content/collection/Algorithm/2024/2024-10-24-BOJ-1533/index.md | 92.05 | 2026-11-22 | 1 | 통과 | 1.3 | 52b028e | 없음(경미: 항목4=85 결론이 접근 방식 재진술, 항목7=85 본문 근거 약한 보일러플레이트 태그, 항목2=85 입출력 예제·참고문헌 절 부재) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-10828/index.md | 98.5 | 2026-11-23 | 1 | 통과 | 1.3 | d530425 | 없음(경미: lastmod 미갱신 — 지침상 사람 승인 시 갱신) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-1225/index.md | 92.7 | 2026-11-24 | 1 | 통과 | 1.3 | 0cc6646 | 없음(경미: 항목2 학습목표·적용조건 서술 형식적, 항목4 0 분기 3중 언급, 항목6 Mermaid 흐름도 부재) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-14924/index.md | 95.5 | 2026-11-25 | 2 | 통과 | 1.3 | 66f0ab5 | 없음(경미: 항목2 판단 기준·비판적 시각 얕음) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-16189/index.md | 95.35 | 2026-11-26 | 1 | 통과 | 1.3 | de5398f | 없음(경미: 항목1=85 투 포인터·조기 종료·비교 횟수 서술이 C++에만 맞고 Python 역순 복사 동작 설명 필요, 항목3=85 학습 목표 절 요약 문단 부재·도입부 난이도 미언급) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-25501/index.md | 95.35 | 2026-11-27 | 2 | 통과 | 1.3 | 83e0085 | 없음(경미: 항목1=85 L98 "전체 비용은 호출 횟수에 비례"가 C의 strlen O(n)을 빠뜨림, 항목4=85 L247 목표 요약 문단이 목록과 중복) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-2975/index.md | 93.4 | 2026-11-28 | 1 | 통과 | 1.3 | f3d0a7d | 없음(경미: 도입부의 출처 없는 빈도 표현·난이도 언급 없음, -200 경계 예시가 본문과 코너 케이스 표에 중복) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-5544/index.md | 97.6 | 2026-11-29 | 1 | 통과 | 1.3 | ed16d62 | 없음(경미: 항목6=85 Mermaid에 경기 반복의 되돌아가는 간선 없음, 항목7=85 lastmod 미갱신(자동 실행에서 변경 금지)·Code-Quality/Best-Practices/Clean-Code 범용 태그) |
| content/collection/Algorithm/2024/2024-10-25-BOJ-7523/index.md | 100 | 2026-11-30 | 1 | 통과 | 1.3 | fa65812 | 없음 |
| content/collection/Algorithm/2024/2024-11-26-BOJ-31654/index.md | 98.5 | 2026-12-01 | 1 | 통과 | 1.3 | 6e7f10b | 없음(경미: 항목7=85 Static-Typing·Dynamic-Typing 태그의 본문 근거 약함, 제목 콜론 앞 공백) |
| content/collection/Algorithm/2024/2024-12-12-BOJ-10167/index.md | 91.3 | 2026-12-02 | 1 | 통과 | 1.3 | 9537611 | 없음(경미: 문제 정보·입출력 예제·참고문헌 절 부재, 코드 출처 주석 없음, 코너 케이스 표의 maxSub 초기값 표현이 본문과 불일치) |
| content/collection/Algorithm/2024/2024-12-12-BOJ-12928/index.md | 93.6 | 2026-12-03 | 2 | 통과 | 1.3 | 8859440 | 없음(개선여지: 학습 목표를 말미 절로 분리, 접근 방식 불릿과 코드 설명 문단의 중복 일부) |
| content/collection/Algorithm/2024/2024-12-12-BOJ-4792/index.md | 93.6 | 2026-12-04 | 2 | 통과 | 1.3 | 3fb6852 | 없음(경미: 항목4 min/max·비연결 주의점 3곳 반복, 항목2 1차 출처가 위키 2건뿐) |
| content/collection/Algorithm/2024/2024-12-26-BOJ-11280/index.md | 100 | 2026-12-06 | 2 | 통과 | 1.3 | b0c8ac3 | 없음 |
| content/collection/Algorithm/2024/2024-12-26-BOJ-11400/index.md | 95.8 | 2026-12-07 | 1 | 통과 | 1.3 | 51a75bb | 없음(경미: 항목7=85 보일러플레이트 태그 6개 Documentation·Testing·Refactoring·Clean-Code·Best-Practices·Code-Quality가 본문과 무관 — 승인 태그로 교체 필요) |
| content/collection/Algorithm/2024/2024-12-26-BOJ-14939/index.md | 91.65 | 2026-12-08 | 3 | 통과 | 1.3 | a0db802 | 없음(경미: "문제 정보" 절 부재, 접근 방식 번호 목록, 문제 설명·접근 방식·결론 간 재진술)
| content/collection/Algorithm/2024/2024-12-26-BOJ-1671/index.md | 100 | 2026-12-09 | 3 | 통과 | 1.3 | 9bb2045 | 없음(개선여지: Kuhn 출처, 문제 정보 표) |
| content/collection/Algorithm/2024/2024-12-26-BOJ-5542/index.md | 93.6 | 2026-12-10 | 2 | 통과 | 1.3 | 82ec0d1 | 없음(경미: 코너 케이스 표와 하단 문단의 S≠T 센티널 설명 중복) |
| content/collection/Algorithm/2024/2024-12-30-BOJ-16163/index.md | 91 | 2026-12-11 | 3 | 통과 | 1.3 | 7ff6d31 | 없음(경미: 도입부·문제설명·접근방식의 아이디어 재진술, 코너 케이스 표 2행, 1차 출처 DOI 없음) |
| content/collection/Algorithm/2024/2024-12-30-BOJ-20149/index.md | 92.8 | 2026-12-15 | 2 | 통과 | 1.3 | c845fc3 | 없음(경미: 1차 출처 교재 미병기, 마치며 위치) |
| content/collection/Algorithm/2024/2024-12-31-BOJ-10266/index.md | 92 | 2026-12-16 | 1 | 통과 | 1.3 | eeb8aae | 학습 목표 절 없음, 문제 설명·결론에 해법 재진술 일부, 무관 태그 일부·image가 index.png |
| content/collection/Algorithm/2024/2024-12-31-BOJ-10999/index.md | 91.3 | 2026-12-17 | 1 | 통과 | 1.3 | 3d40cf8 | 없음(경미: sqrt 분할 시간 단정·"레벨당 4개 부분겹침" 서술 부정확, 제한조건·입출력 예제 블록 부재, lastmod<date, image≠wordcloud.png, title "번 :" 표기) |
| content/collection/Algorithm/2024/2024-12-31-BOJ-2673/index.md | 91.3 | 2026-12-18 | 1 | 통과 | 1.3 | 7f36844 | 없음(경미: 항목1 실측 조건 미기재, 항목2 학습 목표 절·입출력 예제 부재, 항목7 image가 index.png)
| content/collection/Algorithm/2025/2025-01-10-BOJ-2166/index.md | 95.5 | 2026-12-19 | 2 | 통과 | 1.3 | 420e03a | 없음(경미: 판단 기준 표 분리 여지, 1차 문헌 병기 여지) |
| content/collection/Algorithm/2025/2025-01-28-BOJ-11375/index.md | 94.6 | 2026-12-20 | 1 | 통과 | 1.3 | 87ac03f | 없음(경미: 도입부에 난이도 언급 없음, visited 초기화·재귀 깊이 설명 중복, Stack 태그가 본문에 없음, date(2024-06-20)가 폴더 날짜 2025-01-28과 다름·lastmod 미갱신) |
| content/collection/Algorithm/2025/2025-01-28-BOJ-3408/index.md | 95.8 | 2026-12-21 | 2 | 통과 | 1.3 | 1e44fdb | 없음(경미: 항목1=85 k=0일 때 +1 비용 설명 누락, 항목7=85 제목 콜론 앞 공백·폴더 날짜와 date 불일치) |
| content/collection/Algorithm/2025/2025-02-03-BOJ-2336/index.md | 92.05 | 2026-12-22 | 3 | 통과 | 1.3 | f514a91 | 없음(경미: 태그 Coordinate-Compression·Pareto-Front·Offline-Query 본문 근거 없음, Fenwick 1994 논문 서지 미병기, L191·L322 중복 설명) |
| content/collection/Algorithm/2025/2025-02-03-BOJ-8217/index.md | 91.6 | 2026-12-23 | 1 | 통과 | 1.3 | 37824e3 | 없음(경미: 항목3=70 산문비율 27.8%<40%, 항목7=70 lastmod 미갱신·보일러플레이트 태그 Code-Quality/Best-Practices/Debugging·제목 형식, 항목5=85 지정 출처 주석 문구 누락) |
| content/collection/Algorithm/2025/2025-02-07-BOJ-13907/index.md | 97.6 | 2026-12-24 | 1 | 통과 | 1.3 | bc096e3 | 없음(경미: Mermaid에 레이어 반복 되돌림 분기 없음, Bellman-Ford 태그 중복, 제목의 '번 :' 띄어쓰기) |
| content/collection/Algorithm/2025/2025-02-07-BOJ-16975/index.md | 95.4 | 2026-12-25 | 1 | 통과 | 1.3 | 564b91a | 없음(경미: 평가 기준 절에 요약 문단 없음, 차분·Fenwick Tree 첫 등장 굵은 정의 없음) |
| content/collection/Algorithm/2025/2025-02-08-BOJ-16978/index.md | 95.8 | 2026-12-26 | 1 | 통과 | 1.3 | 08e6065 | 없음(채점 후 지적된 노드 수 100억→200억, 제목 콜론 공백 2건 수정, 재채점 생략) |
| content/collection/Algorithm/2025/2025-02-08-BOJ-18251/index.md | 93.9 | 2026-12-27 | 1 | 통과 | 1.3 | b0b059e | 없음(경미: L49 '내부 노드'를 '직사각형 안에 든 노드'로 교체, L211 '여유가 없으므로'를 '2초를 넘으므로'로 교체, 도입부에 난이도 언급 추가, lastmod 갱신(사람 승인 시), Recursion 태그 삭제) |
| content/collection/Algorithm/2025/2025-02-10-BOJ-1126/index.md | 100 | 2026-12-28 | 2 | 통과 | 1.3 | 33a8635 | 없음 |
| content/collection/Algorithm/2025/2025-02-10-BOJ-13361/index.md | 92.1 | 2026-12-30 | 2 | 통과 | 1.3 | 6222793 | 없음(경미: 항목2=85 오개념 교정 1개, 항목3=85 평가 기준 요약 문단·도입 난이도 없음, 항목7=85 lastmod 미갱신(자동 실행은 변경 금지)·제목 콜론 앞 공백) |
| content/collection/Algorithm/2025/2025-02-10-BOJ-15504/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-02-10-BOJ-24505/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-08-BOJ-1150/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-08-BOJ-12823/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-08-BOJ-1605/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-08-BOJ-3654/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-10746-fencing-the-herd-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-12670-the-year-of-code-jam-large-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-12736-fireworks-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-12898-selling-rna-strands-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-13725-rng-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-13727-5d-chocolate-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-14510-blazing-new-trails-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-14737-dev-please-add-this-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-14960-strongly-matchable-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-15292-journey-from-petersburg-to-moscow-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-15521-revenge-of-the-broken-door-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-15737-general-graph-matching-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-15768-duathlon-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-15939-easy-shortest-path-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-16041-double-clique-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-16191-utilitarianism-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-1659-numbers-hard-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17439-flower-shop-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17442-three-minute-graph-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17474-sequence-and-queries-26-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17517-parklife-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17625-high-voltage-line-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17642-dynamic-diameter-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17955-max-or-min-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-17973-quadrilaterals-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-18438-lcs-5-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-18473-fast-spanning-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-18586-salty-fish-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-18855-treatment-project-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-31403-a-plus-b-minus-c-python-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-3419-racing-car-trail-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-3444-robotic-sort-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-3527-jungle-outpost-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-7907-bytean-road-race-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-8235-prefixuffix-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-9063-bounding-rectangle-area-python-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-12-boj-9208-ringworld-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-13-boj-13263-tree-cutting-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-13-boj-1648-grid-tiling-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-13-boj-3878-point-separation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-10076-holiday-ioi-2014-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-10254-highway-farthest-pair-rotating-calipers-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-10538-big-picture-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11012-egg-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11385-thinksmall-ntt-crt-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11405-book-purchasing-min-cost-max-flow-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11407-book-purchasing-3-mincost-maxflow-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11408-yeolhyeolgangho-5-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-1144-cheap-cost-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-11479-distinct-substrings-suffix-array-sam/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11717-wall-making-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11808-mario-and-evil-toad-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11932-tree-kth-number-pst-lca-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-11933-factories-virtual-tree-lca-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-1210-mafia-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-12735-boat-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-12766-branch-assignment-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-12771-oil-maximum-extraction-slope-sweep/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-12858-range-gcd-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-12876-half-plane-land-2-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-12918-cleaning-up-mirror-symmetry-hungarian-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-12963-running-mincut-dsu-powers-of-three/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13034-polygon-game-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13161-division-of-sadness-st-mincut-dinic-cpp-python/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13261-prison-break-dp-dnc-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13309-tree-hld-fenwick-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13323-boj-sequence-1-slope-trick-pq-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13329-meteor-shower-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13510-tree-and-queries-1-hld-segment-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13537-sequence-and-queries-1-offline-bit-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13538-xor-query-persistent-trie-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13544-merge-sort-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13545-sequence-and-queries-0-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13546-sequence-and-queries-4-mos-sqrt-decomp-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13547-distinct-in-range-mos-algorithm-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13569-rounding-feasible-rounding-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13576-prefix-and-suffix-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13896-sky-tax-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13925-sequence-and-queries-13-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-13974-file-merge-2-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14001-mole-tunnels/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14166-robotic-cow-herd-fracturing-search-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14177-awkwardness-minimization-dp-dnc-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-1420-dont-go-to-school-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14560-communism-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14636-money-for-nothing-monge-dnc-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14869-cooking-lecture-dp-sliding-window-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14870-shell-picking-dp-fenwick-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14897-distinct-in-range-queries-1-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14898-distinct-queries-2-persistent-segtree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-14959-slot-machines-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-15337-starting-a-scenic-railroad-service/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-15338-string-puzzle-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-15773-touch-the-sky-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-15974-dinosaur-footprint-dp-sliding-window-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-15977-harmonious-matrix-cdq-3d-lis-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16074-mountaineers-minimax-mst-union-find-lca-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16124-happiness-lazy-digit-replace-segment-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16181-coloring-roads-hld-segtree-lazy-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16367-tv-show-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16404-seungbeom-company-subtree-range-add-point-query-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16583-boomerangs-dfs-edge-pairing-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16670-king-kog-reception-segment-tree/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16877-pimber-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16901-xor-mst-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16903-sequence-and-queries-20-xor-trie-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16977-histogram-queries-pbs-segtree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-16998-its-a-mod-mod-mod-mod-world-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17104-goldbach-partition-2-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-17134-lemoine-conjecture-fft-convolution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17169-eat-economically-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17353-falling-stars-r-l-plus-1-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17399-tree-circumcenter-lca-binary-lifting-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17429-international-messi-organization-hld-lazy-segtree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17526-star-trek-li-chao-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-17613-jump-range-maximum-jumpnumber-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-1763-tree-coloring-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-18123-tree-isomorphism-ahu/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-18227-water-tank-tree-bit-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-18485-nine-judges-plausible-set/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-2261-closest-pair-of-points-divide-and-conquer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-2316-city-round-trip-2-node-splitting-max-flow-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-2419-sasuatang-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-24272-more-root-nodes-better-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-2912-snow-white-and-dwarfs-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-2927-antarctic-expedition-link-cut-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-31397-half-cut-hard-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-31603-tree-quiz-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-3295-unidirectional-link-network-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-BOJ-3311-traffic-scc-interval-dp/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-3319-messengers-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-33651-vandalism-uapc-subsequence-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-3611-team-difficulty-densest-subgraph-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-3640-admiral-min-cost-max-flow-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-3683-cats-and-dogs-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-4001-minotaur-labyrinth-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-4012-convention-center-lexicographical-greedy-sparse-table-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-5250-shortest-paths-replacement-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-5466-merchant-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-5820-race-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-6171-land-grabbing-convex-hull-trick-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8131-ploughing-sliding-window-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8177-ice-skates-segment-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8202-conspiracy-split-graph-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8227-cloakroom-bitset-offline-knapsack-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8872-billabong-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8885-pirate-chest-water-displacement-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-8987-aquarium-3-cartesian-tree-segtree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-9244-pinball-line-sweep-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-9248-suffix-array-lcp-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-08-14-boj-9250-string-set-membership-aho-corasick-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-04-boj-17476-sequence-and-queries-28-segtree-beats-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-04-boj-18186-ramen-buying-large-greedy-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-04-boj-19955-invasion-war-bfs-dsu-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-04-boj-28460-card-game-mighty-simulator-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-16-boj-10854-divisions-number-of-divisors-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-16-boj-12728-n-power-calculation-last-three-digits-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-16-boj-15576-big-integer-multiplication-2-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-16-boj-16993-maximum-subarray-queries-segment-tree-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-09-16-boj-7626-rectangles-union-area-line-sweep-segment-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-10-14-boj-1031-star-battle-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-10-14-boj-13926-gcd-n-k-equals-1-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-10-14-boj-22289-big-integer-multiplication-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-10-14-boj-5051-pythagorean-mod-n-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-10-14-boj-8464-non-squarefree-numbers-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-11869-nimble-game-theory-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-13310-distant-star-convex-hull-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-13925-sequence-query-13-segtree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-14504-sequence-query-18-segtree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-15782-calculate-2-tree-segtree-lazy-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-16496-largest-number-greedy-sorting-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-1725-histogram-maxarea-stack-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-2626-helicopter-landing-site-minenc-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-4354-string-power-period-kmp-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-7577-exploration-difference-constraints-spfa-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-02-boj-8096-monochromatic-triangles-graph-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-03-boj-16481-excircle-incircle-geometry-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-03-boj-27533-walk-separately-lindstrom-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-03-boj-6567-let-it-bead-polya-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-BOJ-12844-xor/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-12850-campus-walk-matrix-exponentiation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-13182-lottery-draw-expectation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-16313-janitor-troubles-geometry-brahmagupta-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-16746-four-coloring-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-16783-bulldozer-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-16983-coin-collecting-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-17682-tents-combinatorics-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-17693-port-facility-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-18526-bomas-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-23336-sorting-problem-inversion-count-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-23575-squid-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-28489-2048-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-04-boj-29200-reducing-number-of-problems-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-08-boj-11868-nim-game-2-game-theory-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-08-boj-16741-emergency-evacuation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-08-boj-17367-public-education-gambling-expectation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-08-boj-19693-safety-stacks-smooth-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-08-BOJ-2709-smallest-k-last-digits-1-2-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-11-boj-11409-yeolhyeol-gangho-6-min-cost-max-flow-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-11-BOJ-20131-tree-making-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-11-BOJ-5920-cow-photography-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-12-BOJ-13618-rsa-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-12-boj-30853-black-box-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-12-BOJ-31222-sequence-and-not-so-hard-queries-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-12-BOJ-9817-necklace-of-beads-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-15-BOJ-14449-balanced-photo-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-15-BOJ-27046-beauty-contest-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-1185-europe-travel-mst-kruskal-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-13324-boj-sequence-2-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-13539-tree-and-query-11-link-cut-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-14853-coin-tossing-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-14899-sequence-and-queries-19-segtree-beats-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-15249-building-bridges-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-16745-what-goes-up-must-come-down-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-16895-nim-game-3-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-17441-fly-swatter-making-green-theorem-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-1777-permutation-recovery-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-17965-absolute-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-20176-needle-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-20506-kaisar-survival-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-22878-simple-problem-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-25201-board-flipping-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-2586-firetruck-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-2988-avogadro-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-3006-turbosort-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-32115-stone-placing-game-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-32190-ian-sequences-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-33543-two-in-a-team-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-3948-hongjuns-royal-guards-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-5498-batch-scheduling-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-5813-ideal-city-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-6223-cow-sorting-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-7727-byephone-hirschberg-lcs-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-19-BOJ-8155-postering-monotonic-stack-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-20-BOJ-10050-block-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-20-BOJ-13543-sequence-and-queries-2-implicit-treap-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-20-BOJ-17372-fibonacci-gcd-sum-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-20-BOJ-32231-jaewoos-third-retake-hyperbolic-geometry-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-20-BOJ-3752-gcd-matrix-determinant-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-22-BOJ-13028-minhos-wish-fenwick-offline-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-22-BOJ-13232-domain-clusters-scc-tarjan-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-23-BOJ-12012-closing-the-farm-dsu-offline-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2025/2025-12-23-BOJ-1258-problem-assignment-hungarian-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-02-BOJ-14289-bondae-walk-3-matrix-exponentiation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-05-BOJ-18874-haircut-fenwick-tree-inversion-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-05-BOJ-9120-oulipo-multilingual-kmp-string-matching-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-24-BOJ-14288-company-culture-4-tree-queries-fenwick-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-24-BOJ-24271-xor-squared-xor-permutation-segment-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-24-BOJ-25172-graduation-trip-dynamic-connectivity-dsu-offline-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-30-BOJ-12925-numbers-matrix-exponentiation-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-30-BOJ-13055-k-inversions-fft-convolution-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-01-30-BOJ-15517-array-manipulation-at-moloco-hard-fenwick-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-05-BOJ-13013-suffix-array-2-min-distinct-characters-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-05-BOJ-19646-random-generator-fenwick-tree-order-statistics-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-05-BOJ-6194-building-the-moat-convex-hull-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-06-BOJ-17481-favorite-member-bipartite-matching-hopcroft-karp-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-06-BOJ-21814-united-cows-of-farmer-john-fenwick-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-23-BOJ-16879-palace-game-grundy-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-23-BOJ-17408-sequence-and-query-24-segment-tree-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-23-BOJ-4297-ultra-quicksort-inversion-count-bit-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-02-24-BOJ-12932-karaoke/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-03-10-BOJ-11238-fibo-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-03-10-BOJ-24491-searching-for-soulmates-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-03-10-BOJ-8927-squares-cpp-python-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/00-getting-started-android-hardware-development/index.md | 97.3 | 2026-10-04 | 4 | 통과 | 1.3 | 9d57d47 | 없음(개선여지: 참고 출처 4건 URL 병기·Treble 인라인 인용). 1.2→1.3 재채점: Phase 서술↔표 모순 정리, OTA/A-B·Dynamic partitions·Mainline 배정, 15·17장 범위 구분, 5계층 정의·다이어그램 통일, ART/AVF 장 배정, Governance 태그 제거 |
| content/collection/android-hardware-development/01-hardware-fundamentals/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/02-android-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/03-kernel-development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/04-hal-development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/05-system-services/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/06-framework-customization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/07-device-drivers/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/08-bootloader-development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/09-performance-optimization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/10-security-implementation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/11-certification-compliance/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/12-android-application-development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/13-aosp-build-system/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/14-native-development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/15-graphics-media-framework/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/16-on-device-ai-ml-integration/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/17-android-graphics-engine/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/android-hardware-development/18-system-integration-testing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/ls/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/ps/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/redirection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/01-clean-code-fundamentals-what-is-clean-code/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/02-clean-code-fundamentals-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/03-meaningful-naming-conventions-variables-functions/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/04-meaningful-naming-conventions-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/05-clean-functions-single-responsibility-principle/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/06-clean-functions-refactoring-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/07-code-comments-documentation-best-practices/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/08-code-comments-documentation-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/09-code-formatting-style-consistency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/10-code-formatting-style-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/11-objects-vs-data-structures-design-patterns/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/12-objects-vs-data-structures-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/13-error-handling-exceptions-best-practices/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/14-error-handling-exceptions-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/15-api-boundaries-third-party-integration/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/16-unit-testing-tdd-test-driven-development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/17-unit-testing-tdd-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/18-clean-classes-solid-principles-oop/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/19-clean-classes-solid-principles-exercises/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/20-system-design-dependency-injection-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/21-emergent-design-simple-design-principles/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/22-concurrency-multithreading-parallel-programming/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/clean-code/23-refactoring-techniques-legacy-code-improvement/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/0_cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/del/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/rmdir/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/abstract_factory/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/adapter/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/bridge/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/builder/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/chain_of_responsibility/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/command/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/composite/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/decorator/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/facade/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/factory_method/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/final/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/flyweight/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/interpreter/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/iterator/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/mediator/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/memento/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/observer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/overview/index.md | 91.5 | 2027-01-01 | 4 | 통과 | 1.3 | 81a5491 | 없음(경미: 항목1 — 구조 패턴 절 "나머지 패턴은 호출을 위임" 서술이 Flyweight에 맞지 않음, Flyweight는 내재 상태 공유로 분리 서술 필요. 항목3 — 평가 기준 앞 요약 문단 없음. 항목4 — 결론 절이 앞 내용 재진술. 항목7 — Refactoring·Clean-Code·Software-Architecture 태그의 본문 근거 삭제됨, 태그 제거 필요. slug overview는 게시 URL이라 유지) |
| content/collection/designpattern/prototype/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/proxy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/singleton/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/state/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/strategy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/templete_method/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/designpattern/vistor/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/00-introduction/index.md | 98.5 | 2027-01-02 | 4 | 통과 | 1.3 | ae2a403 | 없음(경미: 항목7=85 lastmod 미갱신 — 게시 승인 시 사람이 갱신. 채점 밖: 컬렉션 _index.md description의 "사전학습부터"·"실습 노트북 연계" 서술이 00장과 어긋남) |
| content/collection/llm-from-scratch/01-ai-math-foundations/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/02-neural-network-training/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/03-rnn-to-transformer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/04-tokenization-and-embedding/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/05-self-attention/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/06-gpt-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/07-knowledge-storage/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/08-fine-tuning-and-lora/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/09-instruction-tuning/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/10-rlhf-and-dpo/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/11-reasoning-models/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/llm-from-scratch/12-serving-efficiency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/1997/1997-07-11-contact-1997-science-faith-cosmic-journey/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/1998/1998-07-15-theres-something-about-mary-1998/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2003/2003-01-30-good-morning-vietnam-1987-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2008/2008-06-27-wall-e-2008-love-saves-humanity/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2016/2016-10-20-doctor-strang-2016/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2017/2017-02-10-John-Wick-Chapter-2-2017/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2017/2017-10-27-coco-2017-family-memory-mexican-tradition/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2023/2023-06-06-bicentennial-man-1999-robots-quest-humanity/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2023/2023-06-29-TheGood-TheBad-TheWeird-2008/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2023/2023-11-27-The-Burial-2023/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2023/2023-12-27-Ghosted-2023/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2024/2024-01-28-wish-2024/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2024/2024-01-31-wonka-2023-chocolate-magician-origin/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2024/2024-02-27-dune-2021-desert-prophecy-begins/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2024/2024-03-05-lift-2024/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2024/2024-08-05-ghost-in-the-shell-2017-cyberpunk-identity/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2024/2024-09-20-A-Man-Called-Otto-2022/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-02-10-hugo-movie-2011-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-04-15-minecraft-movie-2025-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-07-16-thunderbolts-2025-wounded-heroes-redemption/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-05-paddington-2014-multicultural-acceptance-family-film/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-05-paddington-2-2017-kindness-justice-family-values/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-05-tangled-2010-disney-rapunzel-fairy-tale/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-10-how-to-train-your-dragon-2025-live-action-remake/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-21-ad-astra-2019-father-son-relationship-space-odyssey/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-25-mission-impossible-the-final-reckoning-2025-final-reckoning-research-dossier-plot-deep-dive/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-30-f1-the-movie-2025-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-08-31-escape-plan-2-hades-2018-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-09-08-k-pop-demon-hunters-2025-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-09-11-master-and-commander-the-far-side-of-the-world-2003-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-09-24-gullivers-travels-2010-family-fantasy-comedy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-10-17-the-fantastic-four-first-steps-2025/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-11-03-jurassic-world-rebirth-2025-survival-island/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-11-08-nobody-2-2025-deadly-vacation-revenge/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-11-22-superman-2025-dark-gods-metahuman-revelation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-12-15-mr-and-mrs-smith-2005-married-assassins-action-comedy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-12-15-zootopia-2016-bias-prejudice-coexistence/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2025/2025-12-21-the-aviator-2004-howard-hughes-aviation-obsession/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-01-01-avatar-fire-and-ash-2025-grief-hatred-cycle/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-01-01-tron-ares-2025-permanence-code-ai/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-01-02-transcendence-2014-mind-upload-singularity/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-01-05-elio-2025-loneliness-communiverse-first-contact/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-01-28-the-bad-guys-2-2025-reformed-criminals-heist/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-02-04-zootopia-2-2025-reptiles-framed-partners/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Movies/2026/2026-02-22-inception-2010-dream-within-dream/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/00-introduction/index.md | 97.3 | 2026-07-29 | 2 | 통과 | 1.2 | 8d969d7 | 없음 |
| content/collection/multithreading-design-patterns/01-concurrency-fundamentals/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/02-locking-idioms/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/03-waiting-coordination/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/04-data-flow-producer-consumer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/05-read-optimization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/06-thread-pool/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/07-future-promise/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/08-active-object/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/09-reactor/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/10-proactor-half-sync/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/multithreading-design-patterns/11-shared-avoidance/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/on-device-ai-compression/00-introduction/index.md | 94.5 | 2026-07-31 | 1 | 통과 | 1.2 | e2d6f29 | 없음(경미: 오개념 교정 문단이 Quantization 1건뿐, Pruning·Distillation 오개념 미포함으로 항목2=85) |
| content/collection/on-device-ai-compression/01-pruning/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/on-device-ai-compression/02-quantization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/on-device-ai-compression/03-knowledge-distillation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/on-device-ai-compression/04-llm-pruning/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/on-device-ai-compression/05-llm-quantization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/on-device-ai-compression/06-efficient-inference/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/aggregate-repository-pattern/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/analysis-design-core-concepts/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/architecture-design-layer-separation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/class-diagram-relationship-modeling/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/clean-hexagonal-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/dependency-management-interface-design/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/design-principles-pattern-strategy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/domain-driven-design-core-concepts/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/dynamic-modeling-sequence-state/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/event-driven-architecture-cqrs/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/extensibility-flexibility-design-techniques/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/legacy-system-modernization-strategy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/microservices-architecture-ooad/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/oop-four-principles-deep-analysis/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/oop-paradigm-essence-philosophy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/requirement-analysis-domain-modeling/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/solid-principles-practical-application/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/strategic-design-bounded-context/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/tactical-design-entity-value-object/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/ooad/usecase-based-analysis-techniques/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/00_why_python/index.md | 96.55 | 2026-08-04 | 2 | 통과 | 1.2 | ff374b0 | 없음(경미: L78-87 `import this` 블록 앞 개념 설명 문단 부재, L72-76·L128-132 리스트가 문단 없이 헤딩 직후 시작) |
| content/collection/python/01_environment_setup/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/02_basic_syntax/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/03_control_flow/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/04_functions/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/05_data_structures/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/06_file_io/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/07_error_handling/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/08_modules_packages/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/09_oop_basics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/10_oop_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/11_standard_library/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/12_regex/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/13_decorators/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/14_generators_iterators/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/15_context_managers/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/16_metaclasses/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/17_concurrency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/18_async_programming/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/19_performance_optimization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/20_memory_management/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/21_networking/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/22_database/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/23_web_development/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/24_testing_debugging/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/25_packaging_deployment/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/26_design_patterns/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/27_algorithms_data_structures/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/28_project_architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/29_code_quality/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python/30_advanced_topics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/00_overview/index.md | 91.8 | 2026-08-03 | 2 | 통과 | 1.2 | d1ded80 | 없음(경미: Section 4→5/7→2 연결 문단이 다소 일반화된 서술, 오개념 교정 사례 1건뿐, Tree/Factory 태그의 본문 연결이 간접적) |
| content/collection/python-cheatsheet/01_basic/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/02_built_in_function/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/03_strings/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/04_collections_list_tuple_set/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/05_dict_patterns/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/06_control_flow/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/07_functions_params/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/08_oop_classes/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/09_decorators/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/10_comprehensions_generators/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/11_errors_exceptions/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/12_context_managers/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/13_files_pathlib_encoding/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/14_modules_imports/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/15_venv_pip_tools/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/16_env_variables/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/17_argparse_cli/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/18_subprocess/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/19_typing_practical/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/20_dataclasses_attrs/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/21_enum_flag/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/22_copy_deepcopy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/23_match_case/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/24_abc_abstract/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/25_metaclass/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/26_descriptor/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/27_inspect/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/28_itertools_functools/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/29_operator/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/30_collections_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/31_heapq_bisect/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/32_contextlib_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/33_textwrap/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/34_pprint_reprlib/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/35_json_csv/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/36_xml/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/37_datetime_timezone/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/38_zoneinfo/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/39_regex_safely/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/40_urllib_parse/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/41_configparser_toml/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/42_pickle/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/43_struct_bytes/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/44_database/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/45_weakref/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/46_math_statistics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/47_decimal_fractions/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/48_random/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/49_uuid/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/50_hashlib_secrets/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/51_os_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/52_sys_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/53_shutil_tempfile/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/54_zipfile_tarfile/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/55_signal/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/56_atexit/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/57_logging_debugging/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/58_pdb_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/59_testing_basics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/60_unittest_mock/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/61_profiling/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/62_packaging_advanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/63_asyncio_patterns/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/64_concurrency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/65_http_requests/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/66_http_server/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/67_socket_basics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/python-cheatsheet/68_email_smtplib/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/00-introduction/index.md | 94.5 | 2026-08-01 | 1 | 통과 | 1.2 | 268b335 | 없음 |
| content/collection/rag-and-retrieval/01-classical-ir/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/02-dense-retrieval/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/03-rag-pipeline/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/04-approximate-nearest-neighbor/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/05-graph-rag/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/06-mcp-text2sql/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/rag-and-retrieval/07-cross-encoder-training/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/array-object-manipulation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/asynchronous-javascript/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/component-optimization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/configure-store/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/create-async-thunk/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/create-slice/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/es6-essential-syntax/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/getting-started-redux/index.md | 94.1 | 2026-08-10 | 2 | 통과 | 1.2 | 7a32636 | 없음(경미: "실무 능력"/"전문가 수준" H3가 리드 문단 없이 리스트로 시작, "실무 능력" 절이 학습목표 5·6번 항목을 새 정보 없이 반복, stackoverflow.com 태그 링크 WAF 검증 불가) |
| content/collection/redux/immutability-in-redux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/javascript-fundamentals/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/normalization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/practice-blog-app/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/practice-counter-todo/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/practice-rtk-app/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/react-redux-basics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/react-redux-hooks/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-core-concepts/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-data-flow/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-middleware/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-performance-debugging/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-project-structure/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-saga/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-thunk/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-toolkit-introduction/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/redux-typescript/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/rtk-query/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/selector-patterns/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/testing-ecommerce-app/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/typescript-basics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/what-is-redux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/redux/when-to-use-redux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/00-introduction/index.md | 100 | 2026-08-05 | 1 | 통과 | 1.2 | c6d33ba | 없음(경미: Mermaid 의존관계 다이어그램 보조 추가 여지, 마이크로서비스 프리미엄 판단기준을 DDD/CQRS로 확장 여지, CAP/Saga 1차 출처 병기 여지) |
| content/collection/software-architecture/01-software-architecture-fundamentals/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/02-architecture-design-principles/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/03-architecture-patterns-and-styles/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/04-modern-architecture-paradigms/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/05-quality-attributes-and-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/06-architecture-documentation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/07-architecture-evaluation-and-analysis/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/08-practical-case-studies/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/09-ddd-strategic-design-fundamentals/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/10-ddd-tactical-design/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/11-data-architecture-strategy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/12-distributed-systems-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/13-cloud-native-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/14-api-management-and-integration-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/15-enterprise-architecture-management/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/software-architecture/16-advanced-architecture-practice/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/testing/3A-arrange-act-assert/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/testing/test-smell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2021/2021-09-17-squid-game-season-1-survival-capitalism/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2024/2024-01-02-Car-Masters--Rust-to-Riches-Season-05/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-01-27-squid-game-season-2-revenge/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-07-06-squid-game-season-3-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-08-13-around-the-world-since-i-was-born-season-4-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-08-13-car-masters-rust-to-riches-season-6-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-09-08-3-body-problem-season-1-first-contact/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-11-02-loki-s01-2021-time-variance-authority/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-11-02-young-sheldon-complete-series-2017-child-prodigy-journey/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-12-13-three-idiot-in-kenya-2025-netflix-spin-off-variety/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2025/2025-12-16-mr-sunshine-2018-korean-independence-romance/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2026/2026-03-11-snowpiercer-s01-2020-class-revolution-train/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2026/2026-03-12-snowpiercer-s02-2021-wilford-power-struggle/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2026/2026-03-13-snowpiercer-s03-2022-new-eden-split/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/TV-Show/2026/2026-03-14-snowpiercer-s04-2024-final-ride-new-eden/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/anatomy-of-a-unit-test/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/four-pillars-of-good-unit-tests/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/goal-of-unit-testing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/mocking-best-practices/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/mocks-and-test-fragility/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/refactoring-toward-valuable-tests/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/styles-of-unit-testing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/testing-the-database/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/unit-testing-anti-patterns/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/unit-testing-overview/index.md | 95.2 | 2026-08-15 | 1 | 통과 | 1.2 | cf6dbee | 없음(경미: 항목3=70 — 산문 비율 26.36%<40%, 커리큘럼 표·학습결과 리스트 의존. 개선여지: 참고문헌 URL 병기, 커리큘럼 표에 챕터별 링크 추가) |
| content/collection/unittesting/what-is-a-unit-test/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/unittesting/why-integration-testing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/00-introduction/index.md | 98.5 | 2026-08-11 | 1 | 통과 | 1.2 | ed63916 | 없음(경미: 항목7 85 — lastmod 미갱신. 스케줄 작업 규칙상 게시글 lastmod는 사람 승인 시에만 갱신하므로 그대로 둠) |
| content/collection/vision-ai-foundations/01-vision-background/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/02-dnn-to-cnn/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/03-vision-transformer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/04-vit-variants/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/05-object-detection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/06-object-tracking/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/vision-ai-foundations/07-segmentation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-02-07-vocabulary-aid-meaning-and-usage/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-02-08-conception/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-02-14-giveaway/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-02-14-rash/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-02-17-illegitimate/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-02-28-sensation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-05-22-vocabulary-sauce-dressing-spread-condiment-differences/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-05-31-orthography-spelling-rules-and-importance/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-07-16-parenting-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-07-29-alienate-etymology-meaning-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-08-04-basics-vocabulary-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-08-06-consent-permission-agreement-to-something/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-08-07-mature-development-growth-completion/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-08-21-guarantee-assurance-warranty/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-02-provide-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-04-pipeline-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-09-treat-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-19-retract-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-29-cramp-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-29-scribble-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-01-root-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-10-hinge-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-13-gladiatorial-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-14-ridicule-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-24-beat-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-24-intuitively-adverb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-24-moderate-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-acquaint-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-adolescence-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-indestructible-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-inn-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-instigate-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-remedy-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-scramble-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-screen-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-syndrome-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-10-28-thatched-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-11-25-recurrent-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-08-bulk-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-08-piece-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-08-rowdy-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-08-slouch-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-12-delinquency-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-12-gray-area-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-15-cinematic-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-17-paleolithic-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-17-ripcord-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-19-cynicism-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-12-19-run-down-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2026-05-22-track-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-02-craft-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-02-earnestness-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-02-inconsequential-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-02-inhibited-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-02-in-store-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-analog-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-booth-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-close-knit-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-cue-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-dormant-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-lobbyist-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-pigment-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-24-steaming-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-28-overbearing-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-01-30-representation-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-05-ripple-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-06-inadequacy-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-11-myth-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-11-prosperous-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-burned-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-defect-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-engrave-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-fill-someone-shoes-phrase-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-grated-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-stimulation-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-superimpose-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-23-unspoiled-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-02-25-act-on-phrasal-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-06-duel-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-06-repression-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-ad-hoc-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-equal-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-ghostwrite-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-playful-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-put-down-phrasal-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-seniority-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-09-zone-out-phrasal-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-10-innocent-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-10-recognition-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-10-second-thoughts-idiom-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-10-slip-up-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-10-standout-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-18-disposition-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-19-audio-guide-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-19-esophagus-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-19-gluten-free-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-19-narrow-down-phrasal-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-19-save-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-19-spend-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-compensate-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-competent-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-ethically-adverb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-layer-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-overuse-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-whoosh-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-30-deliberate-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-04-13-consumption-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-04-13-toxicologist-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-04-21-absenteeism-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-04-21-lacquerware-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-05-08-soft-spot-phrase-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-05-26-shaggy-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-05-26-tiresome-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-01-faceless-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-01-rev-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-05-marker-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-22-need-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-22-termination-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-22-uneventful-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-06-22-whisk-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2018/2018-07-10-remove-all-docker-container/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2018/2018-12-06-install-ubuntu-16.04-on-lattepanda/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-01-31-tmux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-02-13-exit-and-exit-status/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-02-13-extrac-directory-path-and-file-name/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-02-14-exit-code-with-special-meanings/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-02-26-set-static-ip-on-ubuntu-14-04/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-03-29-launchy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-04-02-pip-install-with-proxy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2019/2019-05-31-utorrent-queueing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2020/2020-05-12-listing-files-in-order/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-06-rdp-wrapper-issue/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-07-github-desktop-update/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-07-git-reset/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-07-window10-multiuser-kakaotalk/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-13-reser-corsair-keyboard/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-14-linux-unzip/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-27-distructor-called-by-runtime/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-28-dotnet-conditional-compileation-option/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-28-MSB1008/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-04-29-get-process-environment-value/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-05-06-why-reflection-is-slow/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-05-17-shell-script-number-example/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-07-08-define-in-namespace/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-07-09-get-file-name-in-shell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-07-12-unmout-vbsbuild/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-08-05-shell-wait/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-08-18-regex-match/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-10-27-custom-loader/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-11-11-custom-signal-launcher/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-11-24-rpm-spec-comments/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/2021-12-05-sw-developers-principal-mind/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/comments/2021-04-13-comments/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/jekyll/2021-04-06-make-collections/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2021/jekyll/2021-10-13-plantuml-in-jekyll/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-01-26-class-struct/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-01-28-cpp-string-find/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-02-07-add-image-caption/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-02-07-minimal-mistake-wide-page/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-02-08-add-line-number-in-karmdown/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-02-14-convert-long-to-int/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-02-24-markdown-latex/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-02-28-add-Copy-code-to-clipboard/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-07-javascript-comment/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-15-lessons-learned-from-the-smartest-soft-engineer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-15-pair-programming-anti-pattern/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-16-css-history/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-16-there's-no-such-things-as-clean-code/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-16-windows-defender-is-enough/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-18-announcing-dotnet-7-preview-2/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-18-mistake-when-using-string/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-03-29-cpp-cout-precision/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-04-04-how-to-use-deleter-for-uniuqe-ptr/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-04-05-source-gernerator/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-04-15-btop/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-04-29-how-to-get-latest-information/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-05-19-law-of-demeter/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-06-02-garmin-workout-list/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-06-07-openverse/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-06-09-linux-filesystem/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-06-27-linux-command-loop-execute/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-06-27-markwhen/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-06-28-qbittorrent/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-07-05-hyperv-bank-remote/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-07-07-github-dev/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-07-26-git-story/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-12-11-how-to-use-candellation-token-source/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-12-30-comprehensive-rust/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2022/2022-12-30-learn-prompting/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-01-11-online-python-lecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-01-11-rust/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-01-13-restart-plex-media-server/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-01-13-size-check-with-symlink/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-01-25-nut.js/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-02-13-dlopen/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-05-31-lyft/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-06-01-gpt4-nerfing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-06-02-dynamic-loading-in-cpp/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-06-02-future-of-ai/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-06-06-cpu-vs-gpu/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-06-07-serverless-monoliths/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-06-23-api-gateway-vs-load-balancer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-07-02-solid/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-07-17-reinforcement-learning/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-07-22-design-pattern/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-09-21-builder-pattern/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-09-21-crontab/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-09-22-abstract-factory-pattern/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2023/2023-10-31-btrfs/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-07-csharp-array/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-07-csharp-async-await/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-07-csharp-data-types/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-07-csharp-variable-constant/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-08-DDD/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-08-reverse-mapped-types/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-13-Broadcast-Channel-API/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-13-Disagree-and-Commit/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-14-CSharp-fundamental/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-14-CSharp-interface-and-abstact-class/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-14-csharp-intro/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-14-CSharp-OOP/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-19-Collision-Detection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-19-PyTorch-vs-JAX/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-19-Quad-Tree/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-19-test-coverage/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-20-singleton/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-21-factory-method/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-22-abstract-factory/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-22-builder/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-22-JAX-vs-PyTorch/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-22-prototype/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-22-Relational-vs-Non-Relational-Datebase/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-26-bubble-sort/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-26-CSharp-regex/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-26-Function-programming/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-26-python-logging/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-26-python-regex/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-26-typescript-inference/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-algorithm/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-c4-model/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-coding-test/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-cpp-safty/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-Database/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-gen-ai-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-kubernetes-gateway-api/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-27-two-sum/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-28-Docker/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-28-sql-index/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-29-crdt/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-08-29-microservices-communication/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-01-aicd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-09-entity-framework/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-09-file-system/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-09-latency-metrics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-09-Refactoring/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-09-rest-vs-graphql/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-09-zkp/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-10-api-strategy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-10-LangGraph/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-10-Shell-Redirection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-10-web-font/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-13-architectual-metapattern/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-23-advenced-python/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-09-23-distrubute-system/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-02-agi/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-10-optimizing-regex/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-14-iot-optimization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-14-python-systemv/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-14-spacex-starship/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-crlf/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-csharp_record/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-csharp-class/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-csharp-generic/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-csharp-interface/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-csharp-program-structure/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-csharp-type-system/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-pythin-shutil/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-python-itertools/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-15-safe-cpp/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-16-csharp-anonymous-types/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-16-csharp-discards/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-16-csharp-object-oriented/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-16-csharp-pattern-matching/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-16-csharp-tuple/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-16-two-pointers/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-17-data-protection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-17-exception/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-17-internet-io-domain/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-17-networking-latency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-17-on-the-nature-of-time/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-17-python-decorator/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-18-event-driven-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-10-23-color-brewer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-11-08-Alonzo-Church/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-11-08-FFmpeg/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-11-08-python-clean-code/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-11-08-python-oop/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-11-27-rcu/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-11-28-reactive-html-noteboot/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-12-18-huyen-chip-blog/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-12-25-urwerk/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-12-26-red-queen-effect/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2024/2024-12-27-vscode-find-regular-expression/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-01-01-potplayer-auto-generated-subtitle/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-01-10-disable-webex-taskbar-sharing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-01-10-rdp-explorer-hiding-issue/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-01-13-automatically-add-yourself-as-cc-in-outlook/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-01-13-vscode-1password-korean-input-issue/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-04-rdp-clipboard-share-between-host-and-remote-session/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-07-self-trust-and-confidence/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-09-how-not-to-do-crypto/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-09-kanata-keyboard-remapper/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-10-mathematical-handwriting/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-10-yoonsound-brick-speaker/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-11-fake-scientific-papers/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-11-nvidia-project-digits/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-17-chuwi-hi10-max-tablet/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-17-linux-user-management/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-17-ocr4all-introduction/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-17-pocket-4-handheld-pc/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-20-kvm-over-ip-based-on-raspberry-pi-pikvm/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-20-win32-api-messagebox-topmost/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-24-network-windows-share-folder-synology-nas-cifs-nfs-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-28-csharp-lock-free-priority-queue/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-28-deepsearcher-empowering-local-deep-research-with-open-source-innovation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-02-28-the-historical-evolution-of-beatboxing-a-journey-through-vocal-art-past-and-present/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-03-04-wheel-balance-necessary-for-cars-optional-for-bikes/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-03-05-html-as-a-programming-language-exploration-centered-on-html-lang-org/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-03-05-the-300-year-history-of-coding-from-mechanical-punch-cards-to-modern-programming/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-04-02-remote-desktop-windows-remote-desktop-app-ssh-tunnel-connection-error-0x516-cause-and-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-04-04-hdmi-cec-integration-pc-tv-power-management-automation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-04-19-synology-photos-duplicate-photos-finding-and-removing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-05-20-the-secrets-of-code-optimization-pushing-conditionals-up-and-loops-down/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-05-21-how-to-display-multiple-notification-banners-in-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-05-22-automatic-file-organization-script-after-torrent-download-completion/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-05-22-one-ui-7-bug-report-galaxy-z-fold-6/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-05-23-nara-spell-checker-renewal-barun-hangul-new-features-and-characteristics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-05-24-hyper-v-virtual-machine-resolution-setting-set-vmvideo-utilization-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-07-17-windows-batch-admin-privilege-uac-elevation-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-07-29-windowing-techniques-stream-processing-data-analysis-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-07-30-chatgpt-study-mode-introduction/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-01-faststone-image-viewer-8-1-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-04-pyinstaller-python-executable-deployment-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-06-hugo-archetypes-complete-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-06-thrustmaster-sol-r-2-hosas-space-sim-duo-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-08-gpt-5-introduction/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-10-cursor-playwright-mcp-setup/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-13-cursor-agent-powershell-hang-fix-ps7/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-21-hugo-alias-noindex-canonical-seo-best-practices/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-21-protocol-buffers-proto3-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-26-grpc-proto-compatibility-and-versioning-safely-evolving-apis/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-27-windows-11-mstsc-taskbar-fix-automation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-08-29-github-pages-redirect-301-hugo-alias-seo/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-01-bermuda-triangle-facts-myths-science/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-01-big-o-notation-visual-guide-samwho/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-01-cognitive-load-in-code-practical-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-01-gitignore-cache-clear-fix/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-01-opengraph-examples-introduction-og-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-01-the-web-does-not-need-gatekeepers-open-web-agents-authz/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-09-rss-vs-ice-how-rss-beat-microsoft/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-10-kakao-openai-strategic-collaboration/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-15-cursor-cli/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-16-apple-memory-integrity-enforcement-mie/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-16-npp-vs-n-plus-equals-1/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-16-term-everything-run-gui-in-terminal/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-17-jina-ai-reader-url-to-llm-friendly-input/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-18-hugo-url-viewer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-18-windows-11-dual-monitor-1920x1080-120hz-dpi-100/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-21-chatgpt-students-100-prompts/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-09-29-gcc-finstrument-functions-usage/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-01-chatgpt-engineers-use-cases/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-01-chatgpt-for-it-teams/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-02-simucube-professional-sim-racing-equipment-manufacturer/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-13-hyperv-enhanced-session-windows-hello-fix/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-14-interval-overlap-check-half-open-demorgan/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-14-rsa-private-exponent-lambda-n-vs-phi-n/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-16-markdown-preview-enhanced/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-24-deepseek-ocr/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-28-jetkvm-next-generation-open-source-kvm-over-ip/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-29-markdown-heading-regex-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-30-cursor-composer-fast-frontier-model/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-10-30-why-cpp-still-used/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-11-18-biosphere-2-terraforming-closed-ecosystem-experiment/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-11-22-treewa-custom-keyboard-palmrest/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-11-25-generative-ai-most-popular-prompts-statistics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-12-10-easylink-u2u-mechanical-keyboard-qmk-vial-review/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-12-20-find-frontmatter-missing-description-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-12-23-hero-infographic-generator-usage/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2025/2025-12-23-privacy-marketing-anonymity-architecture/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-01-05-beancount-double-entry-accounting/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-01-28-everything-claude-code/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-03-robust-photo-management-system-immich/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-04-s-expression-syntax/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-20-cannondale-smartsense-gen2-cycling-safety/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-22-history-of-calendars-fascinating-story/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-23-flashpoint-archive-web-game-preservation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-23-modern-css-stop-writing-like-2015/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-24-hugo-build-optimization-github-pages/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-24-tag-improvement-summary/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-02-25-github-actions-hugo-webp-cache-build-time/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-03-12-speaker-diarization-stt-open-source/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-05-03-quantum-computing-bitcoin-threat/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-06-30-four-pillars-of-success-park-yonghoo/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-06-30-surface-go-1st-gen-linux-install-guide/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-01-insane-research-claude-code-deep-research-plugin/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-05-kanata-windows-capslock-rdp-race/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-08-claude-code-deep-research-plugins-comparison/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-08-rogerebert-2026-best-films-so-far/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-20-critical-path-tracing-distributed-latency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-21-k-skill-korean-agent-skills/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-04-napkin-math-performance-estimation/index.md | 97.3 | 2026-08-04 | 2 | 통과 | 1.2 | 6d76c7e | 없음(경미: 표 caption에 same-region/cross-zone 조건 미병기, 인접 성능 글로의 교차 링크 여지) |
| content/post/2026/2026-08-04-architecture-decision-record/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-05-connascence-coupling-taxonomy/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-10-ai-coding-agent-harness-engineering/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-11-fused-linear-cross-entropy/index.md | 94.6 | 2026-08-11 | 3 | 통과 | 1.2 | 3dac01d | 없음(3회차 채점 통과 후 L54 TDS 두 벤치마크 조건 혼동을 사실확인 기반으로 추가 수정, 재채점은 생략) |
| content/post/2026/2026-08-12-tla-plus-formal-methods/index.md | 100 | 2026-08-12 | 3 | 통과 | 1.2 | 22b50b0 | 없음 |
| content/post/2026/2026-07-03-insane-search-claude-code-blocked-site-plugin/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-07-22-svg-filter-image-effects-clickjacking/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-13-git-worktree-isolated-commit/index.md | 98 | 2026-08-13 | 2 | 통과 | 1.2 | 55b0d4f | 없음(경미: "실전 팁" 절이 리스트 항목에만 설명을 담아 리스트 제거 시 요지 일부 소실) |
| content/post/2026/2026-08-15-claude-code-auto-mode-default/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-16-llm-log-based-root-cause-analysis/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-17-dcg-destructive-command-guard/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-18-hot-path-vs-critical-path-embedded-tracing/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-19-tool-schema-overfitting-claude-code/index.md | 100 | 2026-08-19 | 2 | 통과 | 1.2 | 4249007 | 없음 |
| content/post/2026/2026-08-20-llm-reasoning-vs-factual-knowledge-tradeoff/index.md | 100 | 2026-08-20 | 2 | 통과 | 1.2 | e2c25da | 없음 |
| content/post/2026/2026-08-21-stealing-reasoning-traces-llm-api/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-22-cursor-cve-2026-22708-allowlist-bypass/index.md | 98.5 | 2026-08-22 | 2 | 통과 | 1.2 | 7197e90 | 없음 |
| content/collection/Algorithm/2026/2026-03-30-BOJ-15403-escape-room-permutation-lis-hint-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-04-01-BOJ-30239-tree-xor-rerooting-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Algorithm/2026/2026-04-01-BOJ-32720-permutation-increasing-window-sums-cpp-solution/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-29-cramp-verb-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2025/2025-09-30-scribble-noun-meaning-and-usage/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-23-unclaimed-adjective-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-03-27-catch-up-noun-meaning-usage-examples/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/00-getting-started-bash-shell/index.md | 92.95 | 2026-08-24 | 2 | 통과 | 1.3 | 0b178d0 | 없음(경미: L66 cron 동기 서술과 L51 범위 밖 규정 간 잔여 수사적 긴장, GNU Bash Reference Manual 링크 네트워크 차단으로 검증 불가) |
| content/collection/bashshell/01-cd-pwd-change-directory-linux-commands/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/02-ls-command-list-files-directories-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/03-cat-head-tail-commands-view-file-contents/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/04-less-more-commands-view-large-files-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/05-touch-command-create-file-update-timestamp/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/06-mkdir-rmdir-commands-create-delete-directories/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/07-cp-mv-rm-commands-copy-move-delete-files/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/08-ln-command-hard-symbolic-links-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/09-which-whereis-locate-commands-find-command-location/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/10-path-type-hash-command-shell-command-lookup/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/11-bashrc-bash-profile-login-shell-startup-files/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/12-man-history-commands-manual-pages-shell-history/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/13-grep-command-search-text-pattern-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/14-sed-command-stream-editor-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/15-awk-command-text-processing-field-records/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/16-cut-command-extract-columns-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/17-tr-command-translate-delete-characters/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/18-sort-uniq-wc-commands-sort-count-lines/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/19-pipe-operator-linux-command-chaining/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/20-io-redirection-linux-bash-tutorial/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/21-xargs-command-build-execute-command-lines/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/22-bash-quoting-escaping-special-characters/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/23-ps-command-process-status-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/24-top-command-realtime-process-monitoring/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/25-kill-jobs-commands-process-signal-job-control/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/26-nohup-command-run-process-background-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/27-if-test-command-bash-conditional-statements/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/28-for-while-loop-bash-shell-scripting/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/29-case-statement-arithmetic-expansion-bash/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/30-read-command-standard-input-bash-scripting/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/31-bash-arrays-brace-parameter-expansion/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/32-bash-shell-functions-code-reuse/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/33-exit-status-set-trap-bash-error-handling/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/34-echo-export-env-commands-shell-variables/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/35-alias-command-shell-command-shortcuts/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/36-chmod-chown-commands-file-permissions-ownership/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/37-find-command-search-files-conditions-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/38-gzip-command-compress-decompress-files/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/39-tar-command-archive-files-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/40-du-df-commands-disk-usage-linux/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/41-curl-wget-commands-download-http-files/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/42-scp-command-secure-copy-remote-files/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/bashshell/43-ssh-command-remote-login-secure-shell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-24-llm-knowledge-superposition-hallucination/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-26-claude-cybersecurity-eval-incidents/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-28-multiagent-coordination-failure-collusion/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/00-getting-started-cmd/index.md | 97.6 | 2026-08-30 | 3 | 통과 | 1.3 | 857b5bb | 없음(경미: L245-250·L262-266 닫는 리스트 절에 종합 서술 문단 여지, prose_ratio 40.63%로 40% 문턱 근소 상회) |
| content/collection/cmd/01-cmd-command-interpreter-new-instance-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/02-help-command-list-command-help-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/03-cls-command-clear-screen-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/04-prompt-command-customize-command-line-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/05-title-command-set-console-window-title-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/06-doskey-command-line-editing-macros-history-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/07-path-command-executable-search-path-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/08-cd-chdir-command-change-directory-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/09-dir-command-list-files-directories-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/10-tree-command-directory-structure-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/11-pushd-popd-command-directory-stack-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/12-md-mkdir-command-create-directory-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/13-rmdir-rd-command-remove-directory-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/14-copy-command-copy-files-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/15-xcopy-command-copy-directory-tree-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/16-robocopy-command-mirror-copy-files-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/17-move-command-move-files-directories-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/18-del-erase-command-delete-files-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/19-ren-rename-command-rename-files-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/20-type-command-display-file-contents-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/21-attrib-command-file-attributes-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/22-comp-command-compare-files-byte-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/23-fc-command-compare-files-differences-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/24-mklink-command-symbolic-hard-links-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/25-replace-command-replace-files-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/26-find-command-search-text-string-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/27-findstr-command-regex-search-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/28-sort-command-sort-text-lines-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/29-more-command-page-output-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/30-echo-command-display-message-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/31-set-command-environment-variables-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/32-if-command-conditional-batch-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/33-for-command-loop-batch-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/34-call-command-batch-subroutine-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/35-goto-command-batch-label-jump-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/36-shift-command-batch-parameters-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/37-pause-command-suspend-batch-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/38-exit-command-terminate-cmd-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/39-rem-command-batch-comments-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/40-setlocal-endlocal-command-variable-scope-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/41-break-command-extended-ctrl-c-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/42-chkdsk-command-check-disk-errors-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/43-chkntfs-command-disk-check-boot-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/44-diskpart-command-manage-partitions-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/45-format-command-format-disk-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/46-convert-command-fat-to-ntfs-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/47-compact-command-ntfs-compression-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/48-fsutil-command-file-system-utility-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/49-label-command-volume-label-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/50-vol-command-display-volume-label-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/51-subst-command-virtual-drive-letter-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/52-recover-command-recover-damaged-disk-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/53-verify-command-verify-file-writes-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/54-tasklist-command-list-running-processes-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/55-taskkill-command-terminate-process-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/56-sc-command-manage-windows-services-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/57-schtasks-command-scheduled-tasks-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/58-start-command-run-program-new-window-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/59-shutdown-command-restart-shutdown-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/60-icacls-command-file-directory-acl-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/61-cacls-command-legacy-acl-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/62-openfiles-command-remote-open-files-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/63-systeminfo-command-hardware-os-info-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/64-ver-command-windows-version-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/65-driverquery-command-device-driver-status-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/66-gpresult-command-group-policy-info-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/67-mode-command-configure-system-devices-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/68-wmic-command-wmi-query-legacy-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/69-date-time-command-system-clock-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/70-chcp-command-active-code-page-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/71-color-command-console-colors-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/72-ipconfig-command-network-configuration-windows/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/73-ping-command-test-network-connectivity-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/74-tracert-command-trace-route-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/75-netstat-command-network-connections-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/76-nslookup-command-dns-query-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/77-getmac-command-mac-address-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/78-net-user-command-manage-user-accounts-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/79-bcdboot-command-boot-configuration-data-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/80-bcdedit-command-boot-configuration-editor-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/81-assoc-command-file-extension-association-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/82-ftype-command-file-type-open-command-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/83-graftabl-command-extended-character-set-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/cmd/84-print-command-send-file-printer-windows-cmd/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-29-claude-code-auto-mode-zip-import-shadowing-bypass/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/00-introduction/index.md | 100 | 2026-08-31 | 2 | 통과 | 1.3 | 8a4faeb | 없음 |
| content/collection/jax/01-numpy-and-functional-paradigm/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/02-jit-and-xla-compilation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/03-autodiff-with-grad/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/04-vmap-and-pmap/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/05-prng-and-state-management/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/06-neural-networks-with-flax-optax/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/jax/07-migrating-from-pytorch/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/00-getting-started-powershell/index.md | 100 | 2026-09-01 | 1 | 통과 | 1.3 | 805da0f | 없음(선택: Export/Import-Clixml 언급 여지, "Part별 설계 근거" 절 소제목 분절 여지, 일부 범용 태그 구체화 여지) |
| content/collection/powershell/01-powershell-introduction-pwsh-cross-platform-shell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/02-get-help-command-powershell-help-system/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/03-get-command-cmdlet-search-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/04-get-set-new-alias-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/05-execution-policy-command-powershell-security/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/06-profile-variable-powershell-startup-script/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/07-psreadline-module-tab-completion-history/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/08-clear-host-command-console-title-color/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/09-format-table-list-wide-command-output/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/10-pipeline-mental-model-objects-not-text/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/100-get-credential-pscredential-object-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/101-get-set-acl-access-control-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/102-set-authenticodesignature-code-signing-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/103-constrained-language-mode-execution-policy-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/104-secretmanagement-module-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/105-just-enough-administration-jea-overview-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/106-dsc-concept-architecture-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/107-dsc-configuration-write-apply-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/108-dsc-resource-lcm-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/109-test-connection-ping-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/11-get-member-command-object-structure/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/110-test-netconnection-port-diagnostic-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/111-resolve-dnsname-dns-query-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/112-get-netipconfiguration-get-netadapter-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/113-invoke-webrequest-invoke-restmethod-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/114-new-guid-get-random-utility-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/115-activedirectory-module-get-aduser-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/116-new-aduser-set-aduser-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/117-get-adgroup-add-adgroupmember-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/118-get-gpo-grouppolicy-module-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/119-powershell-7-cross-platform-features/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/12-where-object-command-filter-pipeline/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/120-powershell-ise-to-vscode-transition/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/13-select-object-command-property-projection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/14-sort-object-command-sort-pipeline/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/15-foreach-object-command-pipeline-loop/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/16-group-object-command-grouping-pipeline/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/17-measure-object-command-aggregate-statistics/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/18-tee-object-command-pipeline-branch/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/19-compare-object-command-diff-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/20-comparison-operators-eq-like-contains-in/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/21-logical-operators-and-or-not-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/22-split-join-operators-powershell-strings/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/23-type-casting-type-accelerator-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/24-automatic-variables-powershell-underscore-null/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/25-common-parameters-verbose-debug-erroraction/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/26-whatif-confirm-shouldprocess-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/27-new-object-pscustomobject-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/28-add-member-command-custom-object-properties/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/29-write-host-vs-write-output-streams/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/30-psdrive-provider-concept-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/31-get-childitem-command-file-directory-list/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/32-set-location-push-pop-location-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/33-new-item-command-create-file-directory/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/34-copy-item-command-copy-file-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/35-move-rename-item-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/36-remove-item-command-delete-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/37-get-set-add-content-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/38-get-set-itemproperty-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/39-test-path-command-check-path-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/40-registry-provider-hklm-hkcu-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/41-variables-data-types-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/42-arrays-collections-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/43-arraylist-generic-list-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/44-hash-tables-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/45-string-formatting-here-string-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/46-select-string-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/47-match-replace-regex-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/48-convertto-convertfrom-json-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/49-import-export-csv-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/50-convertto-html-out-file-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/51-out-string-out-null-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/52-get-date-timespan-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/53-script-execution-ps1-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/54-if-elseif-switch-condition-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/55-switch-wildcard-regex-file-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/56-foreach-for-while-loop-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/57-function-parameter-definition-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/58-cmdletbinding-advanced-function-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/59-parameter-validation-attributes-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/60-splatting-parameter-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/61-pipeline-input-parameter-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/62-scope-global-local-script-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/63-script-block-closure-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/64-requires-directive-metadata-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/65-try-catch-finally-exception-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/66-erroractionpreference-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/67-trap-legacy-exception-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/68-write-verbose-debug-warning-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/69-start-transcript-session-record-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/70-set-psbreakpoint-debugging-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/71-pester-describe-it-should-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/72-psscriptanalyzer-static-analysis-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/73-measure-command-benchmark-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/74-module-structure-psm1-psd1-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/75-import-get-remove-module-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/76-powershell-gallery-install-find-module-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/77-powershell-class-keyword-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/78-start-job-get-job-receive-job-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/79-foreach-object-parallel-threadjob-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/80-packagemanagement-get-install-package-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/81-winget-powershell-integration-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/82-pswindowsupdate-module-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/83-powershell-remoting-winrm-enable-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/84-enter-pssession-interactive-remote-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/85-invoke-command-remote-execution-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/86-new-pssession-persistent-session-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/87-copy-item-tosession-fromsession-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/88-ssh-remoting-cross-platform-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/89-get-stop-process-command-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/90-start-process-external-program-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/91-get-start-stop-restart-service-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/92-scheduledtasks-module-register-task-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/93-get-winevent-get-eventlog-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/94-get-ciminstance-get-wmiobject-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/95-get-counter-performance-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/96-storage-module-disk-partition-volume-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/97-get-computerinfo-system-summary-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/98-env-drive-environment-variable-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/99-get-hotfix-installed-update-powershell/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/powershell/powershell-cmd-bash-command-mapping/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-30-clean-code-performance-muratori/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-08-31-stockholm-syndrome-fbi-statistics-pop-culture-myth/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-01-ai-coding-agent-velocity-quality-tradeoff/index.md | 90.10 | 2026-09-01 | 2 | 통과 | 1.3 | 9953fe8 | 없음 |
| content/post/2026/2026-09-02-claude-code-subagent-judgement-delegation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-03-openai-huggingface-agent-civilizations/index.md | 100 | 2026-09-03 | 2 | 통과 | 1.3 | 7cd22f5 | 없음 |
| content/post/2026/2026-09-04-quantization-triggered-backdoor-llm-security/index.md | 94.45 | 2026-09-04 | 2 | 통과 | 1.3 | 589af6b | 없음(경미: "흔한 오해 바로잡기" 절이 오개념 1건만 다룸) |
| content/collection/tmux/00-getting-started-tmux/index.md | 98.5 | 2026-09-15 | 3 | 통과 | 1.3 | 3e8bae4 | 없음(경미: 항목7=85, Career(커리어)·Documentation(문서화) 태그가 본문에 대응 서술 없음 — educational-content-writing §7.3. 개선여지: 터미널 기초(terminfo) 독립 챕터 부재는 컬렉션 범위 밖으로 판단) |
| content/collection/tmux/01-what-is-tmux-terminal-multiplexer-architecture/index.md | 100 | 2026-09-04 | 3 | 통과 | 1.3 | 3e1e7e2 | 없음(개선여지: 12장/20장 언급을 실제 링크로 연결, Networking 태그가 IP 네트워킹과 혼동 소지) |
| content/collection/tmux/02-install-tmux-first-session-basic-commands/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 00a5a0b | 없음 |
| content/collection/tmux/03-tmux-session-new-attach-detach-kill/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 67d4a67 | 없음 |
| content/collection/tmux/04-tmux-window-pane-basics-split-zoom/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 0ed4def | 없음 |
| content/collection/tmux/05-tmux-prefix-key-command-mode/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | a301983 | 없음 |
| content/collection/tmux/06-tmux-conf-basics-set-options-reload/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 3ba835a | 없음 |
| content/collection/tmux/07-tmux-keybinding-customization-vim-style/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | ce06e80 | 없음 |
| content/collection/tmux/08-tmux-status-bar-customization-status-line/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | fecb3af | 없음 |
| content/collection/tmux/09-tmux-layout-synchronize-panes/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 4abcf28 | 없음 |
| content/collection/tmux/10-tmux-copy-mode-buffers-clipboard/index.md | 100 | 2026-09-04 | 5 | 통과 | 1.3 | afbbab4 | 없음 |
| content/collection/tmux/11-tmux-swap-move-break-join-pane-window/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | ecbf2df | 없음 |
| content/collection/tmux/12-tmux-session-groups-multiple-clients-pairing/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 3f3f43f | 없음 |
| content/collection/tmux/13-tmux-command-line-scripting-send-keys/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | af2874b | 없음 |
| content/collection/tmux/14-tmuxinator-tmuxifier-project-layout-management/index.md | 98.5 | 2026-09-04 | 4 | 통과 | 1.3 | fdf9bb4 | 없음(경미: tmuxifier .window.sh 예시가 단독 실행 불가한 DSL임을 명시 안 함) |
| content/collection/tmux/15-tmux-plugin-manager-tpm-ecosystem/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 5b669db | 없음 |
| content/collection/tmux/16-tmux-resurrect-continuum-yank-essential-plugins/index.md | 98.05 | 2026-09-04 | 4 | 통과 | 1.3 | 21a3aa3 | 없음(경미: 비교/트레이드오프 절에 병렬 코드블록 부재) |
| content/collection/tmux/17-tmux-ssh-remote-session-persistence/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | b917f19 | 없음 |
| content/collection/tmux/18-tmux-vim-neovim-integration-navigator/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | 57452bc | 없음 |
| content/collection/tmux/19-tmux-vs-screen-zellij-wezterm-comparison/index.md | 94.45 | 2026-09-04 | 4 | 통과 | 1.3 | 053a8d6 | 없음(경미: 오개념 3개가 WezTerm/tmux 관계에 편중, screen·Zellij 독자 오개념 부재) |
| content/collection/tmux/20-tmux-troubleshooting-clipboard-colors-nested-sessions/index.md | 100 | 2026-09-04 | 4 | 통과 | 1.3 | bf507e6 | 없음 |
| content/collection/tmux/21-tmux-workflow-design-roadmap/index.md | 100 | 2026-09-04 | 3 | 통과 | 1.3 | 6363f09 | 없음 |
| content/post/2026/2026-09-05-paintnet-claude-direct2d-wine-reverse-engineering/index.md | 97.3 | 2026-09-05 | 1 | 통과 | 1.3 | 6df110c | 없음(경미: "2014년부터" 연도 주장에 별도 1차 출처 링크 부재 — Revise로 Paint.NET Blog 공식 출처 추가 반영 완료) |
| content/post/2026/2026-09-06-vectorization-ilp-mlp-not-simd-width/index.md | 98.05 | 2026-09-06 | 2 | 통과 | 1.3 | 2facca9 | 없음(경미: "평가 기준" 절 앞 리드인 문단 보강 — Revise로 반영 완료, 재채점 생략) |
| content/collection/git/00-getting-started-git/index.md | 94.5 | 2026-09-07 | 1 | 통과 | 1.3 | 62a2b2f | 없음(경미: "다루지 않는 것" 절에 git grep·rerere·bundle·replace 같은 니치 도구 배제 선언 없음, 항목2=85) |
| content/collection/git/01-git-introduction-version-control-system/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/02-git-install-config-setup/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/03-git-init-dot-git-directory/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/04-git-three-stage-model/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/05-git-add-staging/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/06-git-status-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/07-git-diff-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/08-git-commit-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/09-git-log-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/10-gitignore-file/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/11-git-branch-concept/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/12-git-switch-checkout/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/13-git-merge-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/14-fast-forward-vs-three-way-merge/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/15-git-rebase-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/16-merge-vs-rebase/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/17-git-remote-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/18-git-clone-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/19-git-fetch-vs-pull/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/20-git-push-upstream/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/21-fork-pull-request-workflow/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/22-git-tag-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/23-git-reset-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/24-git-revert-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/25-git-restore-checkout-file/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/26-git-cherry-pick-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/27-git-rebase-interactive/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/28-git-reflog-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/29-git-stash-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/30-git-clean-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/31-git-add-patch-mode/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/32-git-blame-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/33-git-bisect-command/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/34-git-object-model/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/35-git-refs-and-head/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/36-packfile-and-gc/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/37-git-submodule/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/38-git-worktree/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/39-git-hooks/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/40-gitattributes-file/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/41-git-lfs/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/42-large-repo-management/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/43-commit-signing-security/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/git/44-common-git-errors/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-09-07-sparse-table-range-minimum-query/index.md | 98.05 | 2026-09-07 | 2 | 통과 | 1.3 | c032f0b | 없음(경미: "실전 팁" 절이 리스트 위주 구성 — 항목3=85) |
| content/post/2026/2026-09-08-zsh-history-truncation-sigint-race/index.md | 94.5 | 2026-09-08 | 3 | 통과 | 1.3 | 6ae5fab | 없음(경미: "이 사례에서 가져갈 것" 절 앞에 명시적 학습목표 문장 부재 — 항목2=85) |
| content/post/2026/2026-09-09-claude-code-session-context-hygiene/index.md | 97.6 | 2026-09-09 | 2 | 통과 | 1.3 | 17ec917 | 없음(경미: "이 글을 읽은 후 확인할 것" 절 리스트 앞 요약 문단 부재 — 항목3=85) |
| content/collection/Movies/2026/2026-09-13-predator-badlands-2025-found-family-alpha/index.md | 97.3 | 2026-09-13 | 2 | 통과 | 1.3 | 3c9ea2f | 없음(경미: VFX 크레딧 문장의 인용부호 오용 — 재채점 후 수정 완료, 항목1=85 잔존 가능성) |
| content/post/2026/2026-09-14-ai-incident-automation-irony/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-17-fuzzy-title-matching-pitfalls/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-18-subnormal-float-performance-intel/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-19-pagination-boundary-density-estimation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-20-zg-zvec-grep-local-hybrid-search/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-21-cloudflare-pingora-hashring-memory-optimization/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-22-coding-agent-harness-cost-tax/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-23-ibm-agent-pass-k-consistency-gap/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-24-coding-agent-tool-choice-divergence/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-29-simd-quad-search-binary-search/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-09-30-px0-ai-code-review-ide/index.md | 95.8 | 2026-09-30 | 2 | 통과 | 1.3 | c10faaa | 없음(경미: L49 "Asli Engineering" 채널명 표현이 schema title과 다름 — 항목1=85, Prompt-Engineering 태그-본문 정합성 약함 — 항목7=85) |
| content/post/2026/2026-10-01-solo-static-binary-gpu-driver-loader/index.md | 95.8 | 2026-10-01 | 1 | 통과 | 1.3 | bfa3e18 | 없음(1차 채점 결함 2건은 Revise로 해소: L146 출처 오귀속 HN→GitHub README 정정, System-Call/Signal/Benchmark 태그-본문 불일치로 3개 제거) |
| content/post/2026/2026-10-02-zero-token-confidence-hidden-state-readout/index.md | 96.1 | 2026-10-02 | 2 | 통과 | 1.3 | 4f1bb1b | 없음(1차 채점 치명결함 image-missing·3개 이상 비교 나열 비표화는 Revise로 해소; 2차 채점 경미: "실무 판단 기준" 절 리스트 의존 — 항목3=85, GPU 태그는 본문 불일치로 제거함) |
| content/post/2026/2026-10-02-simdjson-compressed-json-frame-parallel/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-03-nvidia-openshell-sentry-agent-safety/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-04-walgit-object-storage-git-server/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-05-frequency-hard-dpo-masking-frequent-tokens/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-06-crossfit-co-cheating-self-evolving-search-agents/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-07-ride-representation-residual-on-policy-distillation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-08-mold-linker-nodejs-24x/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-09-jev-system-one-model-jgrep-test-selection/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-10-mid-harness-terminal-agent-action-scaling/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-11-fowler-sensible-default-vs-best-practice/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-12-breakaway-agent-unlimited-tokens-persistence/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/database-transactions/00-introduction/index.md | 98 | 2026-10-17 | 2 | 통과 | 1.3 | 14ddb74 | 없음(경미: 항목4=85 흔한 오해 절이 세 가지 원칙 절과 일부 중복) |
| content/collection/database-transactions/01-isolation-levels-and-anomalies/index.md | 100 | 2026-10-17 | 2 | 통과 | 1.3 | a069d8d | 없음 |
| content/collection/database-transactions/02-snapshot-isolation-and-mvcc/index.md | 100 | 2026-10-17 | 3 | 통과 | 1.3 | 5bcb9ee | 없음 |
| content/collection/database-transactions/03-lock-based-isolation/index.md | 100 | 2026-10-17 | 2 | 통과 | 1.3 | 0e83dc3 | 없음 |
| content/collection/database-transactions/04-serializable-ssi/index.md | 100 | 2026-10-17 | 3 | 통과 | 1.3 | 2d2ec4e | 없음 |
| content/collection/database-transactions/05-application-design/index.md | 100 | 2026-10-17 | 4 | 통과 | 1.3 | 97879e3 | 없음 |
| content/collection/database-transactions/06-distributed-transactions/index.md | 100 | 2026-10-17 | 2 | 통과 | 1.3 | bfe6dd1 | 없음 |
| content/collection/database-transactions/07-verifying-isolation/index.md | 100 | 2026-10-17 | 2 | 통과 | 1.3 | cec7464 | 없음 |
| content/post/2026/2026-10-13-shopify-drops-react-native-ai-agents-native/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-14-glm-5-3-post-training-scaling-and-flash/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-15-cloudflare-cf-agentic-cli-forge-openapi/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-16-sft-rlvr-opd-post-training-order/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-17-lemire-summer-of-ai-optimization/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-18-windows-batch-inline-powershell-watcher-pitfalls/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-19-hf-open-tts-leaderboard-objective-metrics/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-20-diffusiongemma-discrete-diffusion-llm-block-refinement/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-10-24-coding-is-not-solved-comprehension-gap/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-25-postgres-isnt-slow-storage-is/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-26-frontier-model-price-war-sol-opus-55/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-28-claude-code-mods-multiplayer-artifacts/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-31-glyph-serious-ai-product-checklist/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-10-27-packnfold-sleevemat-laptop-case-lineup/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-02-yodas-v3-million-hour-open-speech-dataset/index.md | - | - | - | 미채점 | - | - | - |
| content/collection/Vocabulary/2026/2026-11-03-bellwether-noun-meaning-usage-examples/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-04-openai-devday-2026-dots-decisions-api-always-on-agents/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-05-cpp-default-vs-braces-constructor-gcc-regression/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-06-kimi-k3-1-pro-open-weights-2-8t-moe/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-07-llm-judge-quality-loop-saturation-lessons/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-08-cpp-store-forwarding-failure-performance-trap/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-09-zhipu-glm-infra-agent-dense-feedback-outer-rsi/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-10-anthropic-components-of-agent-memory-dreaming/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-11-sqlite-parse-number-c-vs-rust-clinger-fast-path/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-12-google-agent-distraction-stale-todo-cost/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-13-python-3-15-pep-810-lazy-import/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-14-ssh-hardware-backed-keys-yubikey-tpm-secure-enclave/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-15-fast-float-performance-hints-branch-misprediction/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-16-lemire-python-simd-fastsimdjson-fastpybase64/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-17-no-ai-slop-manifesto-aie-code-summit/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-18-x-com-web-rebuild-ssr-three-servers-ai-agents/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-19-fable-5-2-thousand-agents-lean-fermat-shared-sql/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-20-claude-code-team-verification-e2e-property-differential/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-21-external-sandbox-pattern-coding-agents/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-22-github-rubicon-git-storage-ref-cas-agent-scale/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-22-jis-x-0208-ghost-characters-yurei-moji/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-23-openai-frontier-training-containment-offline-world/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-24-cursor-marketplace-claude-code-extension-ssh-backdoor/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-25-openai-perplexity-and-intelligence-common-limits/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-26-instructive-java-jit-machine-code-sampling/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-27-anthropic-messages-api-rust-shadow-verification/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-28-rustc-next-trait-solver-cache-key-erasure/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-29-cpp-reflection-push-vs-pull-customization/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-11-30-asan-aslr-high-entropy-startup-crash/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-01-rules-file-vs-gate-coding-agents/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-02-knuth-error-report-moratorium-llm-review-bottleneck/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-03-gguf-chat-template-appended-payload-malware/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-04-linux-memcg-socket-pressure-tcp-throttling/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-06-logi-options-plus-offline-installer/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-06-zig-std-fmt-float-unrounded-scaling-rewrite/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-07-eslint-why-not-rewrite-in-rust/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-08-anthropic-honeytokens-refusal-string-agent-containment/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-09-integer-multiplication-below-n-log-n-openai-109/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-10-byte-matching-decompilation-borland-cpp-2/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-11-x86-64-levels-vs-hardware-lemire-v3-plus/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-15-api-relay-model-integrity-cache-collapse-folkbench/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-16-ibm-programmatic-inference-proginf-self-verifying-programs/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-17-failover-often-use-it-or-lose-it-routine-operation/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-18-sjq-simdjson-jq-compatible-cli-20gbs/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-19-nist-p256-cube-root-attack-rumor-nonuniform-cracks/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-20-bun-compile-aot-typescript-without-jit/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-21-git-3-0-sha256-reftable-readiness-check/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-22-cpp26-debugging-header-breakpoint-is-debugger-present/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-23-typescript-7-1-content-mappers-vue-svelte-type-check/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-24-cpp26-counting-scope-spawn-structured-concurrency/index.md | - | - | 0 | 미채점 | - | - | - |
| content/post/2026/2026-12-25-subset-sum-linear-in-total-sum-new-sums-only/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-26-cpp-libfn-graded-error-and-then/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-27-anacron-upstream-backdoor-error-string-privilege-escalation/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-28-firecracker-vs-gvisor-agent-sandbox-isolation/index.md | - | - | 0 | 미채점 | - | - | - |
| content/collection/OPIc/00-getting-started-opic-sentences/index.md | 100 | 2026-12-29 | 2 | 통과 | 1.3 | 9dd816d | 없음 |
| content/collection/OPIc/01-self-introduction-and-movies/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-29-static-git-dumb-http-clone-hosting/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-30-dav1d-lock-free-scheduler-wakeup-policy/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2026/2026-12-31-morris-worm-original-source-reinfection-myth/index.md | - | - | - | 미채점 | - | - | - |
| content/post/2027/2027-01-01-public-domain-day-2027-us-korea-term-differences/index.md | - | - | - | 미채점 | - | - | - |
