---
title: "[JavaScript] Bun AOT 컴파일: JIT 없이 타입으로 기계어 만들기"
description: "Bun의 실험적 AOT 컴파일러는 TypeScript를 빌드 타임에 기계어로 바꾸고 JIT를 뺀다. 타입을 추측으로 쓰는 방식, 가드, 읽기 전용 내장 객체, --explain 진단과 도입할지 판단하는 기준을 공식 문서 근거로 정리한다."
date: 2026-12-20T04:30:00+09:00
lastmod: 2026-12-20
draft: false
image: "wordcloud.png"
categories:
  - JavaScript
  - Compiler
tags:
  - JavaScript
  - TypeScript
  - Node.js
  - JIT(JIT컴파일)
  - Compiler(컴파일러)
  - Interpreter(인터프리터)
  - Performance(성능)
  - Optimization(최적화)
  - Memory(메모리)
  - Memory-Management(메모리관리)
  - Garbage-Collection(가비지컬렉션)
  - Profiling(프로파일링)
  - Cache(캐시)
  - Type-System(타입시스템)
  - Type-Safety
  - Static-Typing(정적타입)
  - Dynamic-Typing(동적타입)
  - Debugging(디버깅)
  - Security(보안)
  - Deployment(배포)
  - CI-CD(Continuous Integration/Continuous Deployment)
  - Open-Source(오픈소스)
  - Software-Architecture(소프트웨어아키텍처)
  - Software-Engineering(소프트웨어공학)
  - Data-Structures(자료구조)
  - Code-Quality(코드품질)
  - Benchmark(벤치마크)
  - Backend(백엔드)
  - JSON(JavaScript Object Notation)
  - Linux(리눅스)
  - macOS
  - Windows(윈도우)
  - Web(웹)
  - Guide(가이드)
  - Technology(기술)
---

JavaScript를 빠르게 만드는 방법은 오랫동안 하나였다. 인터프리터로 일단 실행하면서 객체의 모양을 관찰하고, 자주 도는 함수를 **JIT(Just-In-Time) 컴파일러**가 기계어로 바꾼다. Bun의 새 기능 `bun compile`은 이 순서를 뒤집는다. 프로그램 전체를 **AOT(Ahead-Of-Time, 실행 전) 컴파일**로 빌드 타임에 기계어로 만들고, 실행 파일에는 JIT를 아예 넣지 않는다. 이 글은 관찰 없이 어떻게 최적화하는지, 그 대가로 무엇이 달라지는지, 어떤 프로젝트에 맞는지를 Bun 공식 문서와 내부 구조 설명을 근거로 정리한다. 2026년 11월 기준 공식 문서는 이 기능을 <strong>실험적(experimental)</strong>이라고 표시하며, 아래 예제와 수치는 문서의 것이고 필자가 직접 실행하거나 측정한 것은 아니다.

---

## bun compile은 무엇을 만드는가

`bun compile`은 `bun build --compile --aot`의 줄임말이다. 진입점에서 import를 따라가며 TypeScript 타입을 검사하고, 도달 가능한 모든 함수(npm 패키지 포함)의 기계어를 만들어 Bun 런타임 복사본에 붙인 단일 실행 파일을 쓴다. Bun이 설치되지 않은 머신에서도 돌아간다.

```bash
# AOT로 컴파일해 실행
bun compile ./server.ts
./server

# 비교 기준선: JavaScript를 담고 JIT로 실행하는 실행 파일
bun compile --no-aot ./server.ts --outfile server-jit
```

런타임 자체는 여전히 Safari의 JavaScript 엔진인 **JavaScriptCore**다. 값 인코딩, 객체 구조(Structure), 가비지 컬렉터, 배열, 문자열, 인터프리터는 그대로이고 JIT 계층만 빠진다. 컴파일 파이프라인은 다음과 같이 구성된다. 프로파일 입력이 없고, 빌드 중에 사용자 코드를 실행하지 않으며, 빌드 사이에 캐시도 없다.

```mermaid
flowchart LR
    front["Load, Check, Lower</br>파싱, 타입 검사, SSA 변환"] --> scan["Scan</br>함수별 요약"]
    scan --> link["Link</br>전체 프로그램 고정점 분석"]
    link --> walk["Plan, Walk</br>최적화"]
    walk --> emit["Emit, Image</br>x64, arm64 기계어"]
```

여기서 <strong>SSA(Static Single Assignment)</strong>는 모든 변수가 한 번만 대입되도록 바꾼 중간 표현으로, 값의 흐름을 추적하기 쉽게 만든다. 문서가 말하는 이득은 네 가지다. 파싱할 소스와 워밍업이 없어 시작이 빠르고, 큰 애플리케이션은 바이트코드·JIT 코드·프로파일 데이터가 없어 메모리를 덜 쓰며, 타입이 있는 코드는 빨라지고, 작은 프로그램은 `bun` CLI와 JIT가 빠져 파일이 작아진다. 반대로 큰 프로그램은 기계어 분량이 그 절약분을 넘을 수 있다.

## 핵심: 타입은 증명이 아니라 추측이다

JIT는 실행을 지켜보며 "이 객체는 늘 이런 모양"이라는 사실을 배운다. AOT 컴파일러는 지켜볼 수 없으므로 빌드 타임에 분석으로 알아내야 한다. 여기서 흔한 오해가 "TypeScript 타입을 선언했으니 검사가 사라진다"는 것이다. 내부 설명은 정반대를 말한다. **선언된 타입만으로는 어떤 검사도 제거하지 않는다.** 선언 타입은 무엇을 추측할지 고르는 데 쓰이고, 값의 타입은 정의 지점, 앞선 검사, 전체 프로그램 분석(Link), 호출자가 이미 증명한 사실 중 하나로만 확정된다.

접근마다 지식 수준이 셋으로 나뉜다.

| 지식 수준 | 생성되는 코드 | 비용 |
|---|---|---|
| 증명됨(Proven) | 고정 오프셋에서 바로 load | 검사 없음 |
| 예상됨(Expected) | 모양 비교 후 load, 실패 시 일반 경로 | 검사 1회, 가능하면 루프 밖으로 이동 |
| 모름(Unknown) | 이름으로 런타임 조회 | 가장 느림 |

타입이 "거짓말"을 해도 프로그램은 깨지지 않아야 한다. TypeScript는 `any`, `as`, `!`, `JSON.parse`를 통해 숫자가 아닌 값이 `number`로 통과하는 것을 허용하기 때문이다. 그래서 컴파일된 코드는 선언 타입에 기대기 전에 값을 확인하는데, 이를 <strong>가드(guard)</strong>라고 한다. 공식 문서의 예시는 다음과 같다.

```typescript
function double(n: number): number {
  return n * 2;
}

// body는 any라서 문자열 "3"이 number 자리로 들어간다
const body: any = JSON.parse('{"visits":"3"}');
console.log(double(body.visits));
```

컴파일해서 실행해도 `bun run`과 똑같이 `6`이 출력된다. 가드가 문자열을 발견하면 평범한 JavaScript처럼 동작하는 느린 버전의 `double`로 빠지기 때문이다. 타입은 예외를 던지지도, 값을 변환하지도 않는다. 틀리면 결과가 아니라 속도만 달라진다.

```mermaid
flowchart TD
    call["double 호출"] --> guard{"n이 number인가"}
    guard -->|"예"| fast["빠른 본문</br>언박싱된 double 연산"]
    guard -->|"아니오"| slow["느린 본문</br>일반 JavaScript 의미론"]
    fast --> result["같은 결과"]
    slow --> result
```

### JIT 없이 추측이 틀리면

JIT에서는 추측이 빗나가면 **OSR exit**(실행 중인 최적화 코드를 버리고 하위 계층의 실행 상태를 재구성해 넘어가는 것)를 한다. AOT에는 되돌아갈 baseline 프레임이 없으므로, 실패 경로도 미리 컴파일된 다른 코드로 간다. 방식은 세 가지다.

- **다이아몬드**: 빠른 팔과 일반 팔이 다시 합쳐진다. 합류 이후에는 쌓아 둔 사실과 언박싱 표현을 잃는다.
- **루프 버전**: 타입이 정해진 루프와 일반 루프를 각각 컴파일한다. 루프 안 검사가 실패하면 아직 관찰 가능한 효과가 없는 경우에 한해 그 반복을 일반 버전에서 처음부터 다시 실행한다.
- **함수 버전**: 인자를 검사하는 진입부, 검사 없는 본문, 추측 없는 느린 본문으로 나눈다. 이미 타입을 증명한 호출자는 본문을 바로 호출한다.

추측이 비싼 이유가 JIT의 "재컴파일"이 아니라 "코드를 두 벌 갖는 것"이라는 점이 이 설계의 특징이다. 그래서 큰 프로그램에서 파일 크기가 늘 수 있다. JIT가 만든 기계어를 직접 들여다보며 병목을 찾는 방법은 [Java instructive 글](/post/2026-11-26-instructive-java-jit-machine-code-sampling/)에서 다뤘는데, 그곳의 관심사가 "실행 중에 결정된 코드"였다면 여기서는 "빌드 때 결정되어 바뀌지 않는 코드"다.

## 대가 1: 내장 객체가 읽기 전용이 된다

JIT는 `Array.prototype.push`가 원본이라고 가정했다가 누가 바꾸면 **watchpoint**(감시 지점)가 울려 코드를 폐기한다. AOT 코드는 폐기할 수 없으므로 가정을 언어 규칙처럼 강제한다. 기존 내장 멤버는 교체하거나 삭제할 수 없다.

```javascript
// 허용: 새 멤버 추가
Array.prototype.last = function () {
  return this[this.length - 1];
};
// 금지: 기존 멤버 교체 (항상 실행되는 대입이면 빌드가 TS100014로 실패)
Array.prototype.push = function () {};
```

| 가능 | 불가능 |
|---|---|
| `Array.prototype.last` 같은 멤버 추가, `??=` 폴리필 | `Array.prototype.push`, `Promise.prototype.then` 교체 |
| `class List extends Array {}` | `Object.prototype`에 무엇이든 추가 |
| `Date.now`, `Math.random`, `JSON.parse`, `fetch`, 타이머 교체(테스트 목업) | `Array`, `Map`, `Math`, `JSON` 같은 전역 자체의 교체 |
| `globalThis.Promise = Bluebird` | `eval` 문자열 안에서의 내장 교체 |

몽키 패치에 의존하는 오래된 폴리필이나 계측 라이브러리가 있다면 여기서 걸린다. 모듈을 로드할 때 끼어드는 방식의 트레이서(문서는 OpenTelemetry를 예로 든다)는 컴파일된 모듈을 계측하지 못한다. 관측 도구를 붙이는 서비스라면 가장 먼저 확인할 항목이다.

## 대가 2: 문자열에서 만든 코드는 느리다

`eval`, `new Function`, `node:vm`은 동작한다. 다만 JIT가 없으므로 실행 중 생성한 코드는 인터프리터(LLInt)가 돌린다. 설정 파일이나 템플릿 한 번이면 괜찮지만, **핫 패스를 문자열로 생성하는 라이브러리**는 `bun run`보다 느려진다. 문서가 꼽는 예는 zod 4, ajv, fast-json-stringify, Elysia다. zod 4는 스키마를 만들기 전에 `z.config({ jitless: true })`를 호출하라고 안내하고, Fastify는 직렬화기를 `JSON.stringify`로 바꾸고 검증기를 미리 파일로 생성하는 방법을 권한다.

비슷하게 런타임에 내려받거나 생성한 WebAssembly는 인터프리터로 실행되어 훨씬 느리다. 반면 상수 경로로 import하는 `.wasm`은 빌드 때 컴파일된다.

## 느린 곳을 찾고 고치기: --explain

타입을 아무리 써도 컴파일러가 값을 추적하지 못하는 지점은 생긴다. `bun compile --explain`은 그런 줄을 심각한 순으로 나열하고 고치는 법을 함께 알려 준다. 빌드 없이 보려면 `bun check --aot --explain`을 쓴다. 대표적인 원인과 처방은 세 가지다.

```typescript
const query: any = { page: "2" };
// 나쁨: 캐스트는 런타임에 아무 일도 안 해서 가드가 필요하다
const bad = query.page as number;
// 좋음: 변환하면 컴파일러가 number임을 안다
const page = Number(query.page);
```

```typescript
// JSON.parse 결과는 선언 타입과 무관한 평범한 객체다.
// 필요한 필드만 꺼내 내 객체를 만들면 고정 레이아웃을 얻는다
type User = { id: string; name: string };
declare const text: string;

const { id, name } = JSON.parse(text);
const user: User = { id, name };
```

첫 번째 예에서 `bad + 1`은 컴파일 여부와 무관하게 문자열 연결로 `21`이 된다. 즉 이 처방은 성능뿐 아니라 버그를 고친다. 세 번째는 **계산된 키**다. `(obj as any)[key] = value` 형태의 저장은 객체 모양을 바꿀 수 있어 해당 클래스의 모든 접근을 느리게 만들므로, 동적 키는 `Map`에 담는 편이 낫다.

객체를 수백만 개 만든다면 `bun`의 `int32` 타입도 쓸 수 있다. 실행 파일에서 8바이트 대신 4바이트를 쓰고 소수 검사를 생략한다. 대신 저장하는 모든 값이 범위 안의 정수임을 빌드가 증명해야 하며, 못 하면 `TS100031`로 멈춘다. `| 0`이 흔한 해결책이다.

참고로 타입 오류가 있으면 `bun compile`은 실행 파일을 만들지 않고 종료 코드 1로 끝난다. `bun run`은 타입을 지우기만 하므로, 그동안 눈감아 주던 오류가 이때 한꺼번에 드러날 수 있다.

## 안전장치와 그 비용

컴파일러는 불필요하다고 증명한 검사를 지운다. 증명에 버그가 있으면 잘못된 메모리를 읽거나 쓸 수 있다. 기본 빌드는 타입이 증명된 매개변수·필드·변수로 값이 들어올 때 확인하고, 신뢰할 수 없는 입력을 다루는 프로그램을 위해 `--aot-harden`이 검사를 추가한다.

| 옵션 | 하는 일 | 타입 있는 객체를 도는 좁은 루프 |
|---|---|---|
| `proof-checks` | 읽을 때마다 타입 재확인, 객체를 힙에 유지 | 약 5배 느림 |
| `bounds-checks` | 인덱스를 사용 지점에서 길이와 비교 | 약 1.7배 느림 |

두 옵션 모두 모든 컴파일러 버그를 잡는 것은 아니다. 실험 단계라는 점을 고려하면 보안 경계에 놓이는 서버를 AOT로 배포하기 전에는 이 위험을 평가해야 한다.

## 도입 판단 기준

공식 문서는 다음 경우 JIT를 유지하라고 권한다.

- 핫 코드가 타입 없는 npm JavaScript다.
- 한 플랫폼에서 빌드해 다른 플랫폼에 배포한다. AOT 빌드는 크로스 컴파일을 지원하지 않는다.
- 라이브러리가 `new Function`으로 핫 코드를 생성한다.
- 의존성이 내장 객체의 메서드를 교체한다.
- 런타임에 받는 WebAssembly가 시간을 대부분 쓴다.
- 실행 파일에서 브레이크포인트가 필요하다.

| 상황 | 판단 |
|---|---|
| 짧게 실행되고 자주 시작하는 CLI | 유력 후보. 시작 시간과 워밍업 비용이 사라진다 |
| 타입이 잘 잡힌 TypeScript 서버 | 시험해 볼 만함. `--explain`으로 확인하며 비교 |
| `any`와 동적 키가 많은 레거시 코드 | 이득이 작거나 오히려 느릴 수 있음 |
| 계측·몽키 패치에 의존하는 서비스 | 현재는 `--no-aot` 유지 |

성능은 문서에 JIT 대비 구체적 배수가 없으므로 수치를 기대하고 옮기면 안 된다. 문서의 유일한 구체 수치는 대형 CLI 한 곳에서 `--aot-order`(시작 순서 프로파일로 실행 파일 배치를 정렬하는 최적화)를 적용해 콜드 스타트가 1.67초에서 0.69초로, 시작 메모리가 66MB 줄었다는 사례이며, 이것은 AOT 대 JIT 비교가 아니라 배치 최적화의 효과다. 확신이 없으면 `--no-aot`와 AOT 두 빌드를 같은 부하에서 재라는 문서의 조언이 가장 정확하다.

마무리하면, 이 컴파일러는 "타입이 있으니 빠르다"가 아니라 "타입으로 추측하고, 분석으로 증명하고, 틀릴 때를 위한 코드를 미리 만들어 둔다"에 가깝다. 도입 전에 `--explain` 보고서와 호환성 표를 먼저 보는 것이 비용이 가장 적은 평가 방법이다.

## 참고 및 출처

- [Bun Docs, Ahead-of-time compilation](https://bun.com/docs/compiler/aot)
- [Bun Docs, How bun compile uses your types](https://bun.com/docs/compiler/types)
- [Bun Docs, Find the lines that slow your program down](https://bun.com/docs/compiler/explain)
- [Bun Docs, Compatibility](https://bun.com/docs/compiler/compatibility)
- [How Bun's ahead-of-time compiler works](https://bun.com/bun-aot-how)
- [WebKit, Speculation in JavaScriptCore](https://webkit.org/blog/10308/speculation-in-javascriptcore/)
