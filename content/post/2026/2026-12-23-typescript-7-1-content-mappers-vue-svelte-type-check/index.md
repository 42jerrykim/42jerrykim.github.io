---
title: "[TypeScript] 7.1 Content Mapper: .vue·.svelte를 tsc로 타입 검사하기"
description: "TypeScript 7.1의 content mapper가 .vue·.svelte·CSS Modules를 가상 TS 코드로 바꿔 검사하는 구조를 정리한다. 설정, span mapping, --runExternalCode 보안 게이트, 도입 판단 기준까지."
date: 2026-12-23T05:00:00+09:00
lastmod: 2026-12-23
draft: false
categories:
  - TypeScript
  - Frontend
tags:
  - TypeScript
  - JavaScript
  - Node.js
  - Vue
  - React
  - VSCode
  - IDE(Integrated Development Environment)
  - Compiler(컴파일러)
  - Type-Safety
  - Static-Typing(정적타입)
  - Type-System(타입시스템)
  - Frontend(프론트엔드)
  - Web(웹)
  - API(Application Programming Interface)
  - Protocol(프로토콜)
  - Process(프로세스)
  - Security(보안)
  - CI-CD
  - Migration(마이그레이션)
  - Configuration(설정)
  - Guide(가이드)
  - Best-Practices
  - Troubleshooting(트러블슈팅)
  - Software-Engineering(소프트웨어공학)
  - Open-Source(오픈소스)
  - Productivity(생산성)
  - Code-Quality(코드품질)
  - Workflow(워크플로우)
  - Comparison(비교)
  - Architecture(아키텍처)
image: "wordcloud.png"
---

Vue나 Svelte 프로젝트의 타입 검사는 대개 두 갈래였다. `.ts` 파일은 `tsc`가 보고, 템플릿이 섞인 `.vue`·`.svelte` 파일은 프레임워크 전용 검사기가 본다. 2026년 12월 17일 발표된 [TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)은 이 틈을 메우는 플러그인 지점인 **content mapper**를 넣었다. 특정 확장자의 파일을 TypeScript가 읽을 수 있는 가상 코드로 바꾸고, 검사 결과를 원본 위치로 되돌려 주는 장치다.

이 글은 content mapper가 어떤 문제를 푸는지, 설정과 내부 프로토콜이 어떻게 생겼는지, 그리고 지금 도입해도 되는지 판단할 때 볼 것을 정리한다. 내용은 발표 글과 공식 문서를 2026-12-23에 읽은 것이며, 직접 설치해 실행하거나 측정한 것은 아니다.

## 왜 TypeScript 안으로 들어왔나

`.vue` 같은 단일 파일 컴포넌트(SFC)는 템플릿, 스타일, 스크립트가 한 파일에 섞여 있어 TypeScript가 직접 읽지 못한다. 그 공백을 [Volar](https://volarjs.dev/) 계열 도구가 메워 왔다. Volar는 원본 파일에서 가상의 TypeScript 코드를 만들고 언어 서비스를 감싸 오류·자동 완성·탐색을 제공한다.

발표 글이 짚은 한계는 TypeScript 쪽에 있었다. Volar가 깔끔하게 끼어들 API가 부족했고, 커맨드라인 검사는 편집기와 다른 경로를 써야 해서 Volar를 그대로 쓸 수 없었다. content mapper는 Volar의 핵심 모델, 즉 "가상 코드와 위치 매핑"을 TypeScript의 정식 기능으로 옮긴 것이다. 매퍼는 변환만 책임지고, 타입 검사와 진단은 TypeScript가 맡는다.

```mermaid
flowchart LR
    originalFile["원본 파일 (.vue)"] --> mapperProc["content mapper 프로세스"]
    mapperProc --> virtualCode["가상 TS 코드와 span 매핑"]
    virtualCode --> checker["TypeScript 검사"]
    checker --> diagnostics["원본 위치의 오류"]
    mapperProc --> diagnostics
```

마지막 화살표는 매퍼가 직접 보고하는 파싱 오류를 뜻한다.

## 설정: tsconfig의 contentMappers

사용하는 쪽에서 할 일은 `tsconfig.json`에 매퍼 패키지를 등록하는 것이다. [공식 문서](https://www.typescriptlang.org/docs/handbook/content-mappers/introduction.html)의 형태는 다음과 같다.

```json
{
  "compilerOptions": {},
  "include": ["src"],
  "contentMappers": [
    {
      "package": "@vue/content-mapper",
      "extensions": [".vue"],
      "options": { "target": 3.5 }
    }
  ]
}
```

`options`는 매퍼에 그대로 전달된다. `extensions`는 매퍼가 기본 확장자를 선언했다면 생략할 수 있고, `css-modules-content-mapper`처럼 `.module.css`로 좁히고 싶을 때 쓴다. 공통 설정 파일에 두고 `extends`로 물려받을 수도 있다.

커맨드라인에서는 플래그가 하나 더 필요하다. 이 플래그가 없으면 TypeScript는 content mapper를 무시한다.

```sh
npm install -D typescript
npx tsc --runExternalCode
```

처음 옮길 때 걸리기 쉬운 지점이 두 가지 있다.

- `include`를 `["src/**/*.ts"]`처럼 확장자까지 적으면 `.vue` 파일은 프로그램에 자동으로 들어오지 않는다.
- content-mapped 파일을 상대 경로로 import할 때는 `./UserList.vue`처럼 확장자를 적어야 한다.

발표 시점에 이름이 올라온 매퍼는 아래와 같다. 발표 글은 일부가 아직 pre-release라고만 밝히고 어느 것인지는 특정하지 않았으므로, 설치 전에 각 패키지의 배포 상태를 확인해야 한다.

| 대상 | 패키지 |
|------|--------|
| Vue | `@vue/content-mapper` |
| Svelte | `@sveltejs/ts-content-mapper` |
| Astro | `@astrojs/ts-content-mapper` |
| MDX | `@mdx-js/content-mapper` |
| Ember | `ember-content-mapper` |
| CSS Modules | `css-modules-content-mapper` |

## 매퍼는 어떻게 동작하나

[구현 문서](https://www.typescriptlang.org/docs/handbook/content-mappers/implementation.html)에 따르면 content mapper는 TypeScript가 띄우는 **별도 프로세스**이고, STDIO 위에서 **JSON-RPC 2.0**으로 대화한다. 요청은 항상 TypeScript가 보내며 매퍼는 먼저 말을 걸지 않는다.

```mermaid
sequenceDiagram
    participant tsHost as TypeScript
    participant mapper as ContentMapper
    tsHost->>mapper: initialize
    mapper-->>tsHost: 위치 인코딩과 진단 이름
    tsHost->>mapper: openProject
    mapper-->>tsHost: 옵션 진단과 감시 파일
    loop 파일마다
        tsHost->>mapper: transform
        mapper-->>tsHost: 가상 코드와 매핑
    end
    tsHost->>mapper: closeProject
```

패키지는 `package.json`의 `typescript.contentMapper`에 실행 방법을 선언한다.

```json
{
  "typescript": {
    "contentMapper": {
      "exec": ["node", "dist/server.js"],
      "compilerOptions": ["module", "jsx", "jsxImportSource"],
      "extensions": [".vue"],
      "dynamicConfig": true
    }
  }
}
```

`compilerOptions`는 "이 옵션이 바뀌면 변환 결과도 달라진다"는 선언이고, `dynamicConfig`는 `options` 밖의 설정 파일까지 읽는 매퍼가 켜야 하는 값이다. 켠 매퍼는 설정의 지문(`configIdentity`)과 감시할 파일 목록을 돌려줄 수 있어, watch 모드에서 설정이 바뀌면 프로젝트를 닫았다가 다시 연다.

### span mapping: 오류 위치를 되돌리는 방법

`transform`의 결과에서 핵심은 가상 코드의 구간과 원본 구간을 짝짓는 튜플이다. 형태는 `[virtualStart, virtualLength, originalStart, originalLength, kind, features?]`이고 `kind`는 세 가지다.

| kind | 의미 |
|------|------|
| `Verbatim` (0) | 글자와 길이가 원본과 같다 |
| `Atom` (1) | 내용이 다를 수 있는 한 덩어리 |
| `Alias` (2) | 같은 대상을 가리키며 진단에는 원본 글자를 보여 준다 |

`features` 비트마스크로 hover, completion, definition 같은 편집기 기능을 구간별로 켜고 끈다. 진단은 이 비트의 영향을 받지 않는다. 여기서 중요한 제약이 하나 나온다. rename, code action, completion, formatting이 만드는 **텍스트 수정은 길이가 보존되는 `Verbatim` 구간을 통해서만** 원본에 반영될 수 있다. 편집기에서 "이름 바꾸기가 템플릿까지 안 따라온다"면 매퍼가 그 부분을 어떤 kind로 매핑했는지부터 볼 일이다. 매핑에 빈틈이 있는 영역은 순수 생성 코드로 취급되어 원본 위치를 갖지 못한다.

### 실패와 캐시

매퍼가 죽거나 프로토콜을 어기면 TypeScript는 진단을 남기고 해당 파일을 **빈 파일로 취급**한다. 한 프로젝트에서 다섯 번 실패하면 그 매퍼는 더 쓰지 않는다. CI에서는 "import한 것이 없다"류의 오류가 쏟아지면 맨 위의 매퍼 진단을 먼저 찾아야 한다. `TS_CONTENT_MAPPER_DEBUG` 환경 변수를 설정하면 JSON-RPC 통신 로그와 매퍼의 stderr를 볼 수 있다.

증분 빌드는 매퍼 패키지의 이름·버전, `options`, 선언된 컴파일러 옵션 등으로 변환의 동일성을 판단해 `.tsbuildinfo`에 기록한다. 따라서 로컬에서 직접 만든 정적 설정 매퍼의 코드만 고치고 버전을 그대로 두면 캐시가 갱신되지 않는다. 버전을 올리거나 `--force`, `--clean`을 써야 한다.

## emit과 확장자 재작성

content-mapped 파일은 JavaScript로 emit되지 않는다. 실제 컴파일은 기존 번들러나 프레임워크 컴파일러가 계속 맡는다. 다만 `--declaration`을 켜면 `App.d.vue.ts` 형태의 선언 파일이 나온다.

Ember처럼 원본이 다른 확장자로 빌드되는 경우에는 manifest에 `outputExtensions`를 선언한다(예: `".gts": ".js"`). 이때는 `--rewriteRelativeImportExtensions`가 필수다. 여기서 문제가 하나 생긴다. 이 옵션은 `import(dir + "/foo.ts")`처럼 경로가 리터럴이 아닌 동적 import를 위해 런타임 헬퍼를 끼워 넣는데, 매퍼의 출력 확장자 설정과 겹치면 헬퍼가 안정적으로 경로를 바꿀 수 없어 7.1은 새 오류를 낸다. 대신 `--disableDynamicImportExtensionRewriting`으로 헬퍼를 끄면 정적 import 재작성은 유지되지만, 동적 import 경로가 런타임에 해석되는지는 개발자가 책임져야 한다.

선언 파일의 source map은 출처가 엇갈린다. 현재 구현 문서는 지원한다고 적었지만, 8월에 병합된 [구현 PR](https://github.com/microsoft/typescript-go/pull/4712) 본문은 아직 지원하지 않는다고 적었다. PR 이후에 바뀌었을 가능성이 있으나 확인하지 못했으므로, 필요하면 직접 확인하는 것이 안전하다.

## 보안: tsconfig가 실행 파일을 지정한다

content mapper는 TypeScript가 실행하는 임의의 프로그램이다. 지금까지 `tsc --noEmit`은 코드를 읽기만 하는 명령으로 여겨졌지만, `--runExternalCode`를 붙이는 순간 저장소의 `tsconfig.json`이 지목한 패키지가 내 권한으로 실행된다. 플래그가 따로 있고, 편집기에서 워크스페이스 신뢰를 요구하는 이유다.

실무에서는 다음처럼 다루는 편이 안전하다. 아래는 문서의 요구 사항이 아니라 필자의 판단이다.

- 외부 기여자의 PR을 검사하는 CI에서는 `--runExternalCode`를 쓰는 job에 비밀 값과 쓰기 토큰을 주지 않는다. PR이 `tsconfig.json`이나 lockfile을 바꿀 수 있기 때문이다.
- `contentMappers`에 추가되는 패키지는 새 의존성 도입과 같은 수준으로 리뷰한다.
- 처음 여는 저장소는 편집기에서 신뢰하기 전에 `tsconfig.json`을 확인한다. 편집기에서는 `js/ts.contentMappers.enabled`로 끌 수 있다.

## 지금 도입할까

| 상황 | 권장 |
|------|------|
| 쓰는 프레임워크의 매퍼가 정식 배포 | CI에서 기존 검사기와 나란히 돌려 결과 비교 후 교체 |
| 매퍼가 pre-release | 기존 검사기 유지, 별도 브랜치에서 시험 |
| 진단 코드별 필터링에 의존 | 보류. 진단 코드로 걸러 내는 기능이 없다 |
| 신뢰할 수 없는 코드를 자주 검사 | 격리 환경을 먼저 갖춘 뒤 도입 |

[구현 PR](https://github.com/microsoft/typescript-go/pull/4712)은 Volar와 달라지는 점으로 진단 코드 필터링이 없다는 것과, 기능 참여 여부를 매퍼가 동적으로 정할 수 없다는 것을 적었다. 기존 도구에서 이 두 가지에 기대고 있었다면 결과가 달라질 수 있다.

도입하기로 했다면 점검 순서는 이렇다.

- `include`가 대상 확장자를 포함하는가
- 상대 import에 확장자가 붙어 있는가
- CI 명령에 `--runExternalCode`가 있고, 그 job의 권한이 최소인가
- 일부러 넣은 템플릿 타입 오류가 올바른 줄에서 실패하는가
- 기존 검사기가 잡던 오류를 새 구성도 잡는가

네 번째 항목이 특히 중요하다. 플래그를 빠뜨리면 매퍼가 무시되므로, 통과했다는 결과만으로는 템플릿이 검사됐다고 볼 수 없다.

## 참고 자료

- [Announcing TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/) – Microsoft, 2026-12-17
- [Content Mappers: Introduction](https://www.typescriptlang.org/docs/handbook/content-mappers/introduction.html) – TypeScript Handbook
- [Content Mappers: Implementation](https://www.typescriptlang.org/docs/handbook/content-mappers/implementation.html) – TypeScript Handbook
- [Content mappers PR (typescript-go #4712)](https://github.com/microsoft/typescript-go/pull/4712) – 구현 PR
- [Volar.js](https://volarjs.dev/) – 기존 모델의 참고
