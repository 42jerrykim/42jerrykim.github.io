---
draft: false
collection_order: 0
title: "[Design Patterns] 00. 디자인 패턴 마스터 시리즈 개요"
slug: "design-patterns-overview"
description: "GoF 23개 패턴을 철학적 배경부터 실무 적용까지 체계적으로 다루는 24편 분량의 디자인 패턴 마스터 시리즈입니다. 기초 이론과 분석 프레임워크, 생성·구조·행동 패턴을 단계별로 학습하며 전문가 수준의 설계 역량을 기를 수 있습니다."
image: "wordcloud.png"
date: 2024-11-30T10:00:00+09:00
lastmod: 2026-07-18T10:00:00+09:00
categories:
- Design Patterns
- Software Architecture
- Programming Education
- Software Engineering
tags:
- Design-Pattern(디자인패턴)
- GoF(Gang of Four)
- Software-Architecture(소프트웨어아키텍처)
- OOP(객체지향)
- SOLID
- Creational-Pattern
- Structural-Pattern
- Behavioral-Pattern
- Singleton
- Factory
- Observer
- Strategy
- Builder
- Adapter
- Facade
- Proxy
- Command
- State
- Decorator
- Iterator
- Mediator
- Visitor
- Template-Method
- Clean-Code(클린코드)
- Refactoring(리팩토링)
- Code-Review(코드리뷰)
- Best-Practices
- Implementation(구현)
- Tutorial(튜토리얼)
- Guide(가이드)
---

요구사항이 바뀔 때마다 `if` 분기가 늘어나고, 클래스 하나를 고치면 엉뚱한 곳의 테스트가 깨지는 경험은 대개 "무엇이 변하고 무엇이 변하지 않는가"를 코드 구조에 반영하지 못한 데서 온다. 디자인 패턴은 이런 반복되는 설계 문제와, 그 문제를 푼 객체 배치를 이름 붙여 정리한 어휘다. 패턴을 배우는 이유는 정답 코드를 외우기 위해서가 아니라, 변경이 어디에서 올지 예상하고 그 비용을 어느 클래스가 부담할지 근거를 가지고 결정하기 위해서다.

이 시리즈는 총 24편으로 GoF 23개 패턴을 모두 다룬다. 패턴이 태어난 배경과 분석 방법에서 출발해 생성·구조·행동 패턴을 익히고, 함수형·동시성·DDD 맥락의 변형과 코드 리뷰까지 이어진다.

## 학습 목표

이 시리즈를 완주한 독자는 다음을 **할 수 있어야** 한다. 추상적인 이해가 아니라 구체적으로 검증 가능한 역량을 목표로 삼는다.

- 특정 설계 문제 앞에서 왜 패턴 A가 아니라 패턴 B가 적절한지 트레이드오프를 근거로 **설명할 수 있다**(예: State 대신 Strategy를 선택하는 기준).
- GoF 23개 패턴 각각의 의도(Intent)·구조·참여자를 원저 카탈로그와 대조해 **재현할 수 있다**.
- 실제 코드 리뷰에서 오·남용된 패턴(안티패턴)을 식별하고 리팩토링 방향을 **제시할 수 있다**.
- 기존 GoF 패턴으로 포착되지 않는 반복 문제를 발견했을 때, 이를 명세화해 **새로운 패턴으로 정의할 수 있다**.

## 1차 출처와 흔한 오개념

이 시리즈가 다루는 패턴 분류·정의는 Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides(이른바 "Gang of Four")가 1994년 Addison-Wesley에서 출간한 *Design Patterns: Elements of Reusable Object-Oriented Software*(ISBN 0-201-63361-2)를 1차 출처로 삼는다. 이 책이 정의한 생성 5·구조 7·행동 11 = 23개 패턴 카탈로그가 4–16편의 뼈대이며, 17편 이후는 이 카탈로그를 현대적 맥락(함수형·동시성·DDD)으로 확장한다.

패턴을 처음 접하는 학습자가 특히 자주 빠지는 오해 네 가지를 먼저 짚는다.

- **"패턴을 안다 = 적용할 줄 안다"**: 패턴의 이름과 구조를 암기하는 것과, 실제 설계 문제 앞에서 어떤 패턴이 적절한지 판단하는 것은 서로 다른 역량이다. 이 시리즈가 이론 챕터와 별도로 실습 파일을 제공하는 이유가 여기에 있다.
- **"패턴은 많이 쓸수록 좋은 설계다"**: GoF 저자들도 1장의 패턴 사용법 설명에서 패턴을 무분별하게 적용해서는 안 된다고 경고했다. 불필요한 패턴 적용은 오버엔지니어링으로 이어지며, 이 문제는 22편(안티패턴과 리팩토링)에서 정면으로 다룬다.
- **"GoF 패턴은 모든 언어에 원문 그대로 적용된다"**: 원저의 예제는 C++·Smalltalk 기반이다. 일급 함수·클로저·덕 타이핑을 지원하는 언어에서는 Strategy·Command 같은 일부 패턴이 별도 클래스 계층 없이 함수로 대체되기도 한다. 이 언어별 차이는 18편(함수형 프로그래밍과 디자인 패턴)에서 다룬다.
- **"안티패턴은 패턴의 반대말이다"**: 안티패턴은 애초에 나쁜 코드가 아니라, 처음엔 합리적 해법처럼 보였지만 반복 적용 시 문제를 일으키는 것으로 검증된 해법을 가리킨다. 정확한 정의는 22편에서 다시 다룬다.

## 커리큘럼 구성

### Phase 1: 기초 토대 구축 (1-3편)

패턴 자체보다 패턴을 낳은 사고방식을 먼저 다룬다. 역사적 맥락과 분석 프레임워크 없이 패턴 목록부터 외우면 "언제 왜 쓰는지" 판단력은 남지 않는다는 것이 이 순서의 근거다.

1. [디자인 패턴의 철학과 역사](/post/design-patterns/design-patterns-philosophy-and-history/)
2. [패턴 분석의 프레임워크](/post/design-patterns/pattern-analysis-framework/)
3. [객체지향 설계의 심층 이해](/post/design-patterns/oop-design-deep-understanding/)

### Phase 2: 생성 패턴 마스터하기 (4-6편)

GoF 23패턴 중 가장 논쟁적인 생성 패턴 5개(Factory Method, Abstract Factory, Singleton, Builder, Prototype)로 시작한다. 객체를 "어떻게 만들지"에 대한 결정이 이후 구조·행동 패턴의 전제가 되기 때문에 가장 먼저 배치했다.

4. [Factory 패턴군의 진화와 철학](/post/design-patterns/factory-patterns-evolution/)
5. [Singleton - 가장 논란이 많은 패턴](/post/design-patterns/singleton-controversial-pattern/)
6. [Builder와 Prototype의 깊은 이해](/post/design-patterns/builder-prototype-deep-understanding/)

### Phase 3: 구조 패턴의 예술 (7-10편)

클래스·객체를 조합해 더 큰 구조를 만드는 7개 패턴(Adapter, Facade, Decorator, Composite, Proxy, Bridge, Flyweight)을 다룬다. 생성 패턴으로 만든 객체를 실제로 어떻게 엮어 쓰는지가 이 Phase의 초점이다.

7. [Adapter와 Facade - 인터페이스 설계의 철학](/post/design-patterns/adapter-facade-interface-philosophy/)
8. [Decorator와 Composite - 재귀적 구조의 미학](/post/design-patterns/decorator-composite-recursive-beauty/)
9. [Proxy 패턴의 다면성](/post/design-patterns/proxy-pattern-multifaceted/)
10. [Bridge와 Flyweight - 분리와 효율성의 패턴](/post/design-patterns/bridge-flyweight-separation-efficiency/)

### Phase 4: 행동 패턴의 복잡성 (11-16편)

GoF 23패턴 중 가장 많은 11개(Observer, Strategy, State, Command, Chain of Responsibility, Template Method, Iterator, Interpreter, Mediator, Memento, Visitor)를 다루는 만큼 6편에 걸쳐 배치했다. 객체 간 책임과 통신 방식을 다루므로 구조 패턴에 대한 이해를 전제로 한다.

11. [Observer - 이벤트 기반 아키텍처의 시작](/post/design-patterns/observer-event-driven-architecture/)
12. [Strategy와 State - 알고리즘과 상태의 캡슐화](/post/design-patterns/strategy-state-algorithm-encapsulation/)
13. [Command와 Chain of Responsibility](/post/design-patterns/command-chain-responsibility/)
14. [Template Method와 Iterator의 깊이](/post/design-patterns/template-method-iterator-depth/)
15. [Interpreter와 Mediator - 해석과 중재의 패턴](/post/design-patterns/interpreter-mediator-parsing-coordination/)
16. [Memento와 Visitor - 상태 보존과 연산 분리](/post/design-patterns/memento-visitor-state-operation-separation/)

### Phase 5: 고급 주제와 현대적 관점 (17-20편)

GoF 23패턴을 모두 배운 뒤에야 의미가 있는 응용 주제들이다. 패턴 조합, 함수형 대안, 동시성·분산 환경, DDD 맥락에서 패턴이 어떻게 변형되는지를 다루므로 1-16편 완주를 전제로 한다.

17. [패턴의 조합과 상호작용](/post/design-patterns/pattern-combinations-interactions/)
18. [함수형 프로그래밍과 디자인 패턴](/post/design-patterns/functional-programming-design-patterns/)
19. [동시성과 분산 시스템에서의 패턴](/post/design-patterns/concurrency-distributed-patterns/)
20. [도메인 주도 설계(DDD)와 패턴](/post/design-patterns/ddd-design-patterns/)

### Phase 6: 실무 마스터 레벨 (21-24편)

지식을 실무 판단력으로 전환하는 마지막 단계다. 성능 분석, 안티패턴 리팩토링, 코드 리뷰, 새 패턴 발견까지 다루며, 시리즈 전체를 관통하는 목표인 "패턴을 아는 것"에서 "패턴으로 사고하는 것"으로의 전환을 이 4편이 완성한다.

21. [패턴의 성능 분석과 최적화](/post/design-patterns/pattern-performance-optimization/)
22. [안티패턴 식별과 리팩토링](/post/design-patterns/antipatterns-refactoring/)
23. [패턴을 활용한 코드 리뷰와 설계 리뷰](/post/design-patterns/pattern-code-review-design-review/)
24. [새로운 패턴 발견과 정의](/post/design-patterns/discovering-defining-new-patterns/)

### Phase 간 의존관계

여섯 개 Phase는 임의로 나눈 챕터 묶음이 아니라, 앞 Phase의 산출물이 다음 Phase의 전제 지식이 되는 단방향 의존 사슬이다. Phase 1(기초 토대)이 정의하는 분석 프레임워크와 OOP 원칙은 이후 모든 패턴 학습에서 반복 사용되는 공통 어휘이므로 가장 먼저 온다. Phase 2(생성 패턴)는 "객체를 어떻게 만들 것인가"를 다루는데, Phase 3(구조 패턴)이 다루는 "만들어진 객체를 어떻게 조합할 것인가"는 이미 생성된 객체의 존재를 전제하므로 Phase 2를 먼저 익히는 편이 이해하기 쉽다. 같은 논리로 Phase 4(행동 패턴)는 조합된 구조 안에서 객체들이 어떻게 협력·통신하는지를 다루므로 Phase 3의 구조를 전제로 삼는다. Phase 5(고급 주제)와 Phase 6(실무 마스터)은 GoF 23패턴(Phase 2–4) 전체를 완주한 뒤에야 의미가 있는 응용·평가 단계다 — 패턴 조합이나 안티패턴 판단은 개별 패턴을 모르는 상태에서는 논할 대상 자체가 성립하지 않기 때문이다.

이 의존 관계를 건너뛰고 예컨대 Phase 4부터 시작하면, Observer·Strategy 같은 패턴의 구조는 이해하더라도 "왜 Decorator가 아니라 Strategy로 풀어야 하는가" 같은 Phase 3와의 경계 판단은 흔들린다. 아래 다이어그램은 이 선형 의존(실선)과, Phase 2에서 Phase 5까지 앞 단계의 결과가 다음 단계의 재료가 되는 이유(점선)를 함께 보여준다.

```mermaid
flowchart LR
    Phase1["Phase 1</br>기초 토대(1~3편)"] --> Phase2["Phase 2</br>생성 패턴(4~6편)"]
    Phase2 --> Phase3["Phase 3</br>구조 패턴(7~10편)"]
    Phase3 --> Phase4["Phase 4</br>행동 패턴(11~16편)"]
    Phase4 --> Phase5["Phase 5</br>고급 주제(17~20편)"]
    Phase5 --> Phase6["Phase 6</br>실무 마스터(21~24편)"]
    Phase2 -.->|"생성된 객체를 조합 대상으로 전달"| Phase3
    Phase3 -.->|"조합된 구조가 협력 대상이 됨"| Phase4
    Phase4 -.->|"GoF 23패턴 완주 후 응용 확장"| Phase5
```

## 사용법

처음 패턴을 배우는 독자는 1편부터 순서대로 읽는 편이 좋다. 분석 프레임워크와 OOP 원칙을 건너뛰면 이후 챕터의 트레이드오프 설명이 근거 없는 주장처럼 읽히기 때문이다. 이미 클래스 설계에 익숙한 실무자는 1–3편을 훑은 뒤 당장 마주한 문제에 해당하는 패턴 편으로 바로 가도 되며, 아래 [패턴 선택 가이드](#패턴-선택-가이드)가 진입점을 고르는 데 도움이 된다. GoF 23개 패턴만 빠짐없이 정리하려면 1–16편이 범위이고, 17편 이후는 그 지식을 설계 판단에 적용하는 단계다.

## 실습 파일 제공

앞서 "흔한 오해"에서 짚었듯 패턴을 안다는 것과 적용할 줄 안다는 것은 다른 역량이다. 그래서 15개 챕터(4–13편, 20–24편)는 이론 글과 별도로 실습 글을 제공한다. 대부분은 핵심 로직을 TODO로 비워 두어 직접 채우게 하고, 브릿지·플라이웨이트(10편)와 옵저버(11편) 실습은 참조 구현을 읽은 뒤 스스로 다시 구현하는 방식이다. 이론을 읽은 직후에 풀어야 "구조를 안다"와 "구현할 수 있다" 사이의 간극이 드러난다.

생성 패턴 실습은 객체를 만드는 결정을 코드로 옮긴다. [팩토리 실습](/post/design-patterns/factory-patterns-evolution-practice/)에서는 결제 시스템과 게임 캐릭터 생성을, [싱글톤 실습](/post/design-patterns/singleton-controversial-pattern-practice/)에서는 구현 방식별 멀티스레드 안전성과 DI 대안을, [빌더·프로토타입 실습](/post/design-patterns/builder-prototype-deep-understanding-practice/)에서는 HTTP 클라이언트 빌더와 깊은 복사를 다룬다.

구조 패턴 실습은 기존 코드를 조합하고 감싸는 문제다. [어댑터·파사드 실습](/post/design-patterns/adapter-facade-interface-philosophy-practice/)은 레거시 결제 연동과 이커머스 복잡성 숨기기, [데코레이터·컴포지트 실습](/post/design-patterns/decorator-composite-recursive-beauty-practice/)은 음료 주문과 파일 시스템 모델링, [프록시 실습](/post/design-patterns/proxy-pattern-multifaceted-practice/)은 지연 로딩·접근 제어·원격 호출·동적 프록시, [브릿지·플라이웨이트 실습](/post/design-patterns/bridge-flyweight-separation-efficiency-practice/)은 다중 플랫폼 구현 분리와 메모리 공유를 연습한다.

행동 패턴 실습은 객체 사이의 통신과 책임을 다룬다. [옵저버 실습](/post/design-patterns/observer-event-driven-architecture-practice/)의 주식 시세·센서 알림에서는 구독 해지를 빠뜨렸을 때의 메모리 누수를, [전략·상태 실습](/post/design-patterns/strategy-state-algorithm-encapsulation-practice/)에서는 할인 정책과 자판기 상태 전이를, [커맨드·책임 연쇄 실습](/post/design-patterns/command-chain-responsibility-practice/)에서는 에디터의 Undo/Redo와 HTTP 미들웨어 체인을 구현한다.

고급·실무 실습은 패턴을 설계 판단에 적용한다. [DDD 실습](/post/design-patterns/ddd-design-patterns-practice/)은 도서관 도메인과 이벤트 소싱·CQRS, [성능 최적화 실습](/post/design-patterns/pattern-performance-optimization-practice/)은 JMH 벤치마크와 객체 풀, [안티패턴 리팩토링 실습](/post/design-patterns/antipatterns-refactoring-practice/)은 God Object 분해, [코드 리뷰 실습](/post/design-patterns/pattern-code-review-design-review-practice/)은 리뷰 체크리스트와 검증 도구, [패턴 발견 실습](/post/design-patterns/discovering-defining-new-patterns-practice/)은 분산 데이터 일관성 문제에서 패턴 명세서를 작성하는 과제다.

## GoF 23개 패턴 완전 커버리지

### GoF 패턴 종합 분류표

| 분류 | 패턴명 | 핵심 목적 | 다루는 편 |
|------|--------|----------|----------|
| **생성 패턴** | Factory Method | 객체 생성을 서브클래스에 위임 | 4편 |
| | Abstract Factory | 관련 객체 군을 일관성 있게 생성 | 4편 |
| | Singleton | 인스턴스를 하나만 생성하고 전역 접근 제공 | 5편 |
| | Builder | 복잡한 객체를 단계별로 생성 | 6편 |
| | Prototype | 기존 객체를 복제하여 새 객체 생성 | 6편 |
| **구조 패턴** | Adapter | 호환되지 않는 인터페이스를 연결 | 7편 |
| | Facade | 복잡한 서브시스템에 단순한 인터페이스 제공 | 7편 |
| | Decorator | 객체에 동적으로 새로운 책임 추가 | 8편 |
| | Composite | 객체들을 트리 구조로 구성하여 부분-전체 계층 표현 | 8편 |
| | Proxy | 다른 객체에 대한 접근을 제어하는 대리자 | 9편 |
| | Bridge | 추상화와 구현을 분리하여 독립적 변경 | 10편 |
| | Flyweight | 많은 수의 유사 객체를 효율적으로 공유 | 10편 |
| **행동 패턴** | Observer | 객체 상태 변경 시 의존 객체들에 자동 통지 | 11편 |
| | Strategy | 알고리즘을 캡슐화하여 교환 가능하게 만듦 | 12편 |
| | State | 객체의 상태에 따라 행동 변경 | 12편 |
| | Command | 요청을 객체로 캡슐화하여 매개변수화 | 13편 |
| | Chain of Responsibility | 요청을 처리할 기회를 여러 객체에 부여 | 13편 |
| | Template Method | 알고리즘 골격을 정의하고 일부 단계를 서브클래스에 위임 | 14편 |
| | Iterator | 컬렉션 요소를 순차적으로 접근하는 방법 제공 | 14편 |
| | Interpreter | 언어의 문법을 정의하고 해석 | 15편 |
| | Mediator | 객체들 간의 상호작용을 캡슐화 | 15편 |
| | Memento | 객체의 내부 상태를 저장하고 복원 | 16편 |
| | Visitor | 객체 구조를 변경하지 않고 새로운 연산 추가 | 16편 |

### 패턴 선택 가이드

위 분류표가 각 패턴의 정의를 보여준다면, 아래 표는 실무에서 실제로 부딪히는 선택의 순간을 다룬다. 같은 문제를 두 가지 패턴으로 풀 수 있을 때 어느 쪽을 골라야 하는지는 "어느 쪽이 더 좋은가"가 아니라 "무엇을 얻는 대신 무엇을 포기하는가"의 문제다. 트레이드오프 열은 추천 패턴을 선택했을 때 얻는 이득과 치르는 비용을, 대안 패턴을 선택했을 때의 이득·비용과 대비해 명시한다.

| 해결하려는 문제 | 추천 패턴 | 대안 패턴 | 트레이드오프 |
|----------------|----------|----------|-------------|
| 객체 생성 로직이 복잡함 | Factory Method | Abstract Factory, Builder | Factory Method는 새 제품마다 생성자 서브클래스가 늘어나는 대신 OCP를 지킨다. Abstract Factory는 제품군 간 일관성을 얻지만 제품을 하나 추가할 때마다 모든 구체 팩토리를 수정해야 한다. |
| 전역적으로 하나의 인스턴스만 필요 | Singleton | 의존성 주입 컨테이너 | Singleton은 전역 접근의 편의성을 얻는 대신 테스트 시 목(mock) 교체가 어려워지고 숨은 의존성을 만든다. DI 컨테이너는 초기 설정 비용이 더 들지만 결합도를 낮추고 테스트 대체가 쉽다. |
| 기존 클래스와 인터페이스가 맞지 않음 | Adapter | Facade, Proxy | Adapter는 기존 코드를 건드리지 않는 대신 어댑터 계층이 하나 더 늘어난다. Facade는 하위 시스템 전체를 단순화하지만 세부 기능 접근권을 일부 포기해야 한다. Proxy는 인터페이스를 바꾸지 않고 접근만 제어하므로 호환성 문제 자체는 풀지 못한다. |
| 객체에 기능을 동적으로 추가해야 함 | Decorator | Strategy, Proxy | Decorator는 런타임 조합의 유연성을 얻지만 데코레이터를 여러 겹 감쌀수록 호출 스택이 길어져 디버깅이 어려워진다. Strategy는 알고리즘 단위 교체에는 적합하나 책임을 겹겹이 쌓는 용도로는 부적합하다. Proxy는 구조가 비슷하지만 목적이 접근 제어라 기능 조합에는 맞지 않는다. |
| 상태에 따라 객체 행동이 바뀌어야 함 | State | Strategy | State는 상태 전이를 명시적 클래스로 표현해 가독성을 얻지만 상태 개수만큼 클래스가 늘어난다. Strategy는 전이 개념이 없어 구조는 가볍지만 상태 기계 자체를 표현하기엔 부적합하다. |
| 알고리즘을 런타임에 교체해야 함 | Strategy | Template Method | Strategy는 런타임 교체 유연성을 얻는 대신 클라이언트가 어떤 전략을 주입할지 알아야 하는 책임이 생긴다. Template Method는 골격 재사용에는 유리하나 알고리즘이 상속 시점에 고정되어 런타임 교체가 불가능하다. |
| 요청을 취소/재실행해야 함 | Command | Memento | Command는 Undo/Redo 이력 관리가 쉬워지는 대신 명령마다 실행·취소 로직을 각각 구현해야 한다. Memento는 상태 스냅샷 저장이 간단하지만 메모리 사용량이 저장 대상 상태 크기에 비례해 커진다. |
| 복잡한 객체 구조를 순회해야 함 | Iterator | Visitor | Iterator는 순회 로직을 컬렉션에서 분리해 여러 순회 방식을 병행할 수 있지만, 순회 중 컬렉션이 바뀌면 반복자가 무효화될 수 있다. Visitor는 순회 대상에 새 연산을 추가하긴 쉬우나 새 원소 타입을 추가할 때마다 모든 Visitor 구현체를 수정해야 한다. |
| 객체 간 결합도를 낮추고 싶음 | Observer, Mediator | Event Bus | Observer는 1:N 통지에 적합하지만 통지 순서 보장이나 순환 참조 관리가 어려워질 수 있다. Mediator는 N:N 상호작용을 한 곳에서 통제하기 쉬운 대신, 중재자 자체가 비대해지면 God Object로 변질될 위험이 있다. Event Bus는 발행자와 구독자를 서로 모르게 만드는 대신 호출 흐름을 추적하기 어려워진다. |

다음 단계로 [디자인 패턴의 철학과 역사](/post/design-patterns/design-patterns-philosophy-and-history/)부터 읽으면, 위 분류표의 패턴들이 어떤 문제의식에서 나왔는지부터 확인할 수 있다.
