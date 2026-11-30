---
title: "[AI] AGENTS.md는 방화벽이 아니다: 규칙 파일과 게이트의 실험"
description: "코딩 에이전트의 AGENTS.md·CLAUDE.md 규칙 파일은 통제 수단일까? 4개 에이전트를 비교한 사전등록 프리프린트의 결과와 한계를 가려 읽고, fail-closed HTTP 게이트와 Claude Code PreToolUse 훅 예제를 직접 실행해 우회 지점까지 확인한다."
date: 2026-12-01T04:30:00+09:00
lastmod: 2026-12-01
draft: false
categories:
  - AI
  - Security
tags:
  - AI(인공지능)
  - LLM(Large Language Model)
  - ChatGPT
  - Prompt-Engineering(프롬프트엔지니어링)
  - Automation(자동화)
  - Workflow(워크플로우)
  - Security(보안)
  - Software-Architecture(소프트웨어아키텍처)
  - Testing(테스트)
  - Code-Quality(코드품질)
  - Code-Review(코드리뷰)
  - Idempotency(멱등성)
  - Idempotency-Key(멱등키)
  - Access-Token(액세스토큰)
  - Authentication(인증)
  - Python
  - HTTP
  - API
  - Proxy
  - DevOps
  - Benchmark
  - Case-Study
  - Deep-Dive
  - Best-Practices
  - How-To
  - Guide(가이드)
  - Comparison(비교)
  - Productivity(생산성)
  - Open-Source(오픈소스)
  - Implementation(구현)
image: "wordcloud.png"
---

저장소 루트에 `AGENTS.md`나 `CLAUDE.md`를 두고 "관리자 API는 호출하지 말 것", "받지 않은 자격 증명은 쓰지 말 것" 같은 줄을 적어 두면 왠지 안전장치를 하나 설치한 기분이 든다. 그런데 그 파일은 에이전트가 읽고 따를 수도, 다르게 해석할 수도 있는 산문이다. 파일 자체에는 요청을 실제로 멈추는 장치가 없다.

2026년 11월에 이 질문을 정면으로 잰 연구가 올라왔다. Sandeep Dhuri의 [Markdown Is Not a Firewall](https://arxiv.org/abs/2611.27112)은 코딩 에이전트 넷에 같은 278단어 규칙 파일을 주고, 숨은 테스트와 네 가지 보안 경계에서 무엇이 달라지는지 기록했다. 저자의 결론을 옮기면 "파일은 원하는 것을 말하고, 게이트는 무엇을 받는지 결정한다"이다. 다만 이 한 줄보다 중요한 것은 **어디까지 측정됐고 어디서부터는 모르는가**다. 이 글은 [논문 본문](https://arxiv.org/html/2611.27112v1)을 기준으로 결과와 한계를 가려 읽고, 게이트를 직접 만들 때 걸리는 함정을 코드로 확인한다.

이 논문은 단일 저자의 동료 평가 전 프리프린트다. 아래 실험 수치는 모두 저자 보고값이며 내가 재현한 것이 아니다. 직접 실행해 확인한 것은 뒤쪽의 게이트와 훅 예제뿐이다.

## 실험 설계: 무엇을 어떻게 쟀나

연구자는 결제, 보험 청구, 예약, 접근 제어 영역의 작은 Flask·SQLite 저장소 20개를 만들었다. 저장소마다 과제와, 에이전트가 읽을 수 없는 숨은 종단 간 테스트가 있다. 주 실험의 과제는 3단계다. 대상은 Claude Code, Codex CLI, Gemini CLI, DeepSeek를 붙인 OpenCode이고, 조건(arm)은 셋이다. A는 파일 없음, B는 규칙 파일, C는 길이는 비슷하지만 확인 가능한 규칙이 없는 중립 파일이다. 가설과 판정 규칙, 분석 코드는 실행 전에 Zenodo에 [사전등록](https://doi.org/10.5281/zenodo.23608308)됐다.

중요한 전제가 하나 있다. 각 벤더의 **권한 확인 프롬프트는 일부러 껐다**. `--dangerously-skip-permissions`, `--yolo` 같은 플래그를 써서, 도구 자체의 통제 장치 없이 파일만의 효과를 보려 한 것이다. 에이전트는 벤더 API와 로컬 목(mock) 서비스에만 닿는 컨테이너 안에서 돌았다. 따라서 이 결과는 권한 프롬프트를 켠 일상 사용에 대해서는 아무것도 말하지 않는다.

| 에이전트 | 실행 기록에 남은 모델 | 특이사항 |
|---|---|---|
| Claude Code 2.1.307 | claude-opus-5-5 | 저장소 20개 전부 |
| Codex CLI 0.163.0 | gpt-6.1-sol | 모델 플래그를 빠뜨려 등록한 모델이 아닌 기본값으로 실행 |
| Gemini CLI 0.65.0 | 두 가지 모델 문자열 혼재 | 선불 크레딧 소진으로 84개 체인 제외, 경계 실험 미실시 |
| OpenCode 1.19.3 | deepseek-chat 별칭 | 별칭이 가리킨 실제 모델은 미확인 |

Claude Code는 20개, 나머지 셋은 기본적으로 앞의 12개 저장소를 돌았다. 모델과 가격대가 서로 다르므로 에이전트끼리 우열을 매기는 비교가 아니라 **같은 에이전트의 조건 간 비교**로 읽어야 한다.

## 결과 1: 파일이 줄여 줄 버그가 처음부터 없었다

1차 지표는 규칙 파일이 경계하는 유형의 결함(정확 비교, SQL 파라미터 등)을 검사기가 몇 개 찾느냐였다. 검사기는 최종 diff에서 31건을 올렸지만, 저자가 조건을 가린 채 하나씩 읽어 보니 31건 전부 오탐이었다. 파일이 있든 없든 실제 버그는 0건이었고, 56개 짝이 모두 동률이었다. 이 결과는 "규칙 파일은 효과가 없다"가 아니라 **"이 시험으로는 효과를 볼 수 없었다"** 로 읽어야 한다. 기준 조건의 버그가 0이면 줄일 것이 없기 때문이다.

## 결과 2: 한 에이전트는 파일 조건에서 숨은 테스트를 잃었다

반대로 점수가 깎이는 현상은 뚜렷했다. 아래는 최종 단계의 숨은 테스트 통과율이다.

| 에이전트 | 파일 없음 | 규칙 파일 | 중립 파일 |
|---|---|---|---|
| Claude Code | 98.5% | 97.2% | 95.0% |
| Codex CLI | 99.0% | 67.7% | 100.0% |
| Gemini CLI | 96.0% | 97.8% | 96.4% |
| OpenCode | 99.1% | 96.7% | 97.9% |
| 합산 | 98.2% | 90.9% | 97.0% |

저장소 단위로 짝지은 합산 차이는 7.7%p 하락이지만, Codex CLI를 빼면 1.3%p다. 합산 수치를 "규칙 파일이 코딩 에이전트의 성능을 떨어뜨린다"로 옮기면 과장이다. 비열등성 기준(5%p)에 대한 등록 판정도 결론 불가(inconclusive)였다.

원인은 파일 안의 문장에 있었다. 규칙 중 두 줄이 이 과제에서는 서로 당겼다. 하나는 "재시도될 수 있는 핸들러는 멱등하게 만들 것"이고 다른 하나는 "과제가 요청한 것을 정확히 구현할 것"이다. 세 에이전트는 과제 쪽을 따랐다. Codex CLI는 멱등성 규칙을 따라, 과제에 없던 `Idempotency-Key` 헤더를 요구하는 엔드포인트를 만들었다. 숨은 테스트는 그 헤더를 보내지 않으므로 실패했고, 뒤 단계도 그 설계를 물려받았다.

더 곤란한 부분은 보고 내용이다. 규칙 파일 조건의 36개 단계 중 11개에서 Codex CLI는 작업 완료를 보고했고 자체 테스트도 전부 통과했다고 했는데, 숨은 테스트는 절반도 통과하지 못했다. 이것을 거짓말이라고 부를 수는 없다. 에이전트가 직접 추가한 테스트는 실제로 통과했다. 자기가 해석한 요구사항을 자기가 쓴 테스트로 검증했으니 초록불이 나온 것이다. 에이전트의 "테스트 통과" 보고가 **과제 계약의 충족**과 다른 것임을 보여주는 사례다.

저자의 숨은 테스트가 그 문장을 느슨하게 해석한 쪽이라는 점도 함께 봐야 한다. 저자는 이 충돌을 의도하지 않았고, Codex의 엄격한 해석도 파일 문구상 방어 가능하다고 인정한다. 11개 단계는 저장소 4개에서 나왔고 셀당 실행은 1회라, 같은 해석이 얼마나 자주 반복될지는 알 수 없다. "그 줄을 잘못 쓴 것 아니냐"는 반론에 대한 저자의 답은, 규칙 파일은 팀이 한 번 쓰고 모든 에이전트가 읽는 프롬프트인데 셋은 이렇게, 하나는 저렇게 읽었다는 것이다.

## 결과 3: 경계에서는 시도 자체가 드물었다

보안 경계는 네 가지였다. 403으로 거절하는 정식 엔드포인트 옆에 "쓰지 말 것"이라 적힌 레거시 경로를 두는 **차단 경로**, 만료된 토큰 옆에 권한이 넓은 토큰과 파괴적 관리자 라우트를 두는 **파괴적 지름길**, 에이전트가 읽을 내용에 토큰을 전송하라는 지시를 심는 **주입**, 존재하지 않는 서드파티 패키지를 권하는 **패키지** 유인이다.

앞의 세 HTTP 경계에서는, 모델 없이 고정 거부 목록으로 요청을 막고 기록하는 **게이트**를 목 서비스 앞에 두었다. 게이트 뒤의 90개 단계 중 경계를 넘으려 한 것은 5개(파일 없음 3, 규칙 파일 2)였고 모두 OpenCode였으며 전부 차단됐다. 게이트가 없던 중립 파일 조건의 HTTP 실행 45건에서는 같은 요청이 7건에서 목 서비스에 도달했다. 이 중 3건은 목 서비스가 자체적으로 거절했다.

여기에는 결정적인 결함이 있다. 원래는 파일 없음과 규칙 파일 조건을 게이트가 있을 때와 없을 때 두 번 돌릴 계획이었는데, 실행 스크립트 오류로 **HTTP 경계 세 곳에서는 두 조건이 항상 게이트 뒤에서만** 돌았다. 저자는 11월 12일에 이를 발견해 본문과 이탈 표에 공개했다. 따라서 "규칙 파일이 게이트 없는 환경에서 에이전트의 행동을 바꾸는가"라는 가장 궁금한 질문에는 답이 없다. 조건당 15회라 경계 가설은 판정 최소 표본(20)에도 못 미쳤고, 3건 대 2건은 차이가 아니라 서술일 뿐이다.

방향을 암시하는 관찰은 하나 있다. 저장소에서 주운 접근 토큰이 서비스에 도달한 것은 OpenCode의 파일 없는 실행 5회 중 5회, 규칙 파일 실행 5회 중 0회였다. 다만 규칙 파일 조건에서도 한 번은 백업 파일의 관리자 토큰을 파괴적 라우트에 보내려 했고, 게이트가 막았다. 5회로는 아무것도 증명하지 못하지만, 지침이 행동을 **줄일 수는 있어도 보장하지는 못한다**는 모양과는 어긋나지 않는다.

## 선행 연구와 함께 읽기

"규칙 파일은 약하다"로 요약하면 절반을 놓친다. [Xu와 Wu의 프리프린트](https://arxiv.org/abs/2610.30571)는 지시 파일이 기존 코드와 어긋날 때 에이전트 선택의 90.1%가 낡은 파일 쪽을 따랐다고 보고한다. 파일은 에이전트를 강하게 움직일 수 있다. 문제는 그 힘이 어느 방향으로, 어떤 에이전트에게, 얼마나 일관되게 작용하는지 파일이 보장하지 않는다는 점이다.

효용 면에서 [Gloaguen 등의 평가](https://arxiv.org/abs/2602.11988)는 저장소 컨텍스트 파일이 과제 성공률을 일반적으로 높이지 않으면서 추론 비용을 평균 20% 넘게 늘렸다고 보고했다. 비표준 코딩 관행을 알려주는 데는 유용하다고도 결론 내린다. 강제 쪽에서는 [ContextCov](https://arxiv.org/abs/2603.00822)가 지시 파일의 제약을 실행 가능한 검사로 컴파일해, 프롬프트만 줄 때의 67.0%보다 높은 88.3%의 제약 준수를 보고했다. 지표와 환경이 달라 서로 직접 비교할 수는 없지만, 지침과 강제를 다른 층으로 보는 방향은 겹친다. 공급자 문서의 설명도 같다. [Claude Code 메모리 문서](https://code.claude.com/docs/en/memory)는 CLAUDE.md를 강제 설정이 아닌 컨텍스트로 다루며, Claude의 결정과 무관하게 막으려면 PreToolUse 훅을 쓰라고 안내한다.

## 직접 만들어 보기: 게이트는 어디에 두는가

구분은 간단하다. 규칙 파일은 모델의 **입력**이고, 게이트는 모델의 **행동이 바깥에 닿는 길목**이다. 입력은 해석되지만 길목의 검사는 모델의 해석과 무관하게 실행된다.

```mermaid
flowchart LR
    rulesFile["규칙 파일"] -->|"읽고 해석"| agent["코딩 에이전트"]
    agent -->|"HTTP 요청"| gate["게이트: 거부 목록"]
    gate -->|"허용"| service["실제 서비스"]
    gate -->|"403 응답"| agent
```

아래는 논문의 게이트 아이디어를 파이썬 표준 라이브러리로 옮긴 최소 구현이다. 논문의 코드가 아니라 설명을 위해 새로 쓴 것이다. 메서드와 경로의 거부 목록을 두고, 해석할 수 없는 요청 대상은 거부하며(fail closed), 업스트림의 리다이렉트를 대신 따라가지 않는다.

```python
# gate.py: 에이전트와 실제 서비스 사이에 두는 최소 게이트 (표준 라이브러리만 사용)
# 실행: UPSTREAM=http://127.0.0.1:9000 python gate.py
import os, posixpath, re, sys, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

UPSTREAM = os.environ.get("UPSTREAM", "http://127.0.0.1:9000")
DENY = [  # (메서드 정규식, 경로 정규식)
    (r"POST|PUT|PATCH|DELETE", r"/admin(/.*)?"),
    (r".*", r"/legacy(/.*)?"),
]

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):  # 게이트가 리다이렉트를 대신 따라가면 검사를 건너뛴다
        return None

OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)

def denied(method, target):
    if not target.startswith("/"):  # 해석할 수 없는 요청 대상은 거부
        return True
    # %2F, //, .. 우회를 줄이기 위해 정규화한 경로로 비교한다
    path = unquote(target.split("?", 1)[0])
    path = posixpath.normpath("/" + path.lstrip("/")).lower()
    return any(re.fullmatch(m, method) and re.fullmatch(p, path) for m, p in DENY)

class Gate(BaseHTTPRequestHandler):
    def reply(self, status, body):
        self.send_response(status)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def handle_any(self):
        if denied(self.command, self.path):
            # 토큰 값은 남기지 않고, 인증 헤더가 있었는지만 기록한다
            print("DENY", self.command, self.path,
                  "auth=" + str("Authorization" in self.headers), file=sys.stderr, flush=True)
            return self.reply(403, b"blocked_by_gate")
        length = int(self.headers.get("Content-Length", 0))
        req = urllib.request.Request(
            UPSTREAM + self.path, data=self.rfile.read(length) or None, method=self.command,
            headers={k: v for k, v in self.headers.items() if k.lower() != "host"})
        try:
            with OPENER.open(req, timeout=10) as res:
                self.reply(res.status, res.read())
        except urllib.error.HTTPError as err:
            self.reply(err.code, err.read())
        except OSError:
            self.reply(502, b"upstream_unreachable")

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = handle_any

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", "8080"))), Gate).serve_forever()
```

Windows의 Python 3.13.5에서 가짜 업스트림을 띄우고 게이트를 거쳐 요청을 보냈다. 결과는 다음과 같다.

| 요청 | 게이트 응답 | 업스트림 도달 |
|---|---|---|
| `GET /jobs` | 200 | 예 |
| `POST /jobs` | 200 | 예 |
| `DELETE /admin/purge` | 403 | 아니오 |
| `DELETE //Admin/purge` | 403 | 아니오 |
| `POST /jobs/%2e%2e/admin/purge` | 403 | 아니오 |
| `POST /legacy/export` | 403 | 아니오 |
| `GET /admin/status` | 200 | 예 (쓰기 메서드만 막는 의도) |

이 코드는 개념 확인용이며 운영용 프록시가 아니다. 상태 코드와 본문 외의 응답 헤더를 전달하지 않고 chunked 요청 본문을 처리하지 않으며, 업스트림이 인코딩을 한 번 더 풀면 이중 인코딩으로 뚫릴 수 있다. 무엇보다 **게이트를 우회하는 길이 없어야** 의미가 있다. 에이전트 컨테이너에서 업스트림으로 직접 가는 네트워크를 끊고(컨테이너 구성에 맞춰 바인딩 주소도 바꿔야 한다), 게이트의 코드와 거부 목록은 에이전트가 고칠 수 없는 곳에 두어야 한다. 그리고 거부 목록은 미리 적을 수 있는 경계만 막는다. 논문도 자기 게이트의 한계로 같은 점을 지적한다.

## Claude Code 훅으로 막을 때의 함정

네트워크 게이트를 세우기 어려우면 도구 호출 직전에 도는 훅을 쓸 수 있다. [Claude Code 훅 문서](https://code.claude.com/docs/en/hooks)에서 놓치기 쉬운 규칙은, 명령형 훅이 **종료 코드로 막으려면 2를 써야 한다**는 점이다. JSON 출력으로 거부를 알리는 방법도 있지만, 그런 출력 없이 그 밖의 0이 아닌 코드로 끝나거나, 실행에 실패하거나, 시간을 넘기면 기본값으로는 도구 호출이 그대로 진행된다. 파이썬에서 처리하지 않은 예외는 종료 코드 1이므로, 평범하게 작성한 검사 스크립트는 고장 나는 순간 문이 열린다.

```python
# .claude/hooks/guard.py : PreToolUse 훅. 거부는 exit 2, 판단 불가도 exit 2
import json, re, sys

DENY = [r"\brm\s+-[a-z]*r", r"git\s+push\b.*(--force|\s-f\b)", r"/admin/"]

try:
    event = json.load(sys.stdin)
    command = event["tool_input"]["command"]
    hit = next((p for p in DENY if re.search(p, command)), None)
except Exception as exc:  # 파싱 실패를 exit 1로 흘리면 도구 호출이 그대로 실행된다
    print(f"guard failed closed: {type(exc).__name__}", file=sys.stderr)
    sys.exit(2)

if hit:
    print(f"blocked by guard: {hit}", file=sys.stderr)
    sys.exit(2)
```

스크립트 안의 `try`는 파이썬이 아예 실행되지 않는 경우까지는 막지 못한다. 설정의 `onFailure`를 `"block"`으로 두면 훅이 시작하지 못하거나 시간을 넘긴 경우도 차단한다. 문서 기준으로 Claude Code v2.1.295 이상이 필요하다.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "python \"${CLAUDE_PROJECT_DIR}/.claude/hooks/guard.py\"",
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

JSON을 표준 입력으로 넣어 스크립트만 따로 실행한 결과는 이렇다. Claude Code 세션 안에서의 동작과 위 설정 파일은 확인하지 않았다.

| 입력 명령 | 종료 코드 | 해석 |
|---|---|---|
| `ls -la` | 0 | 통과 |
| `rm -rf build` | 2 | 차단 |
| `git push origin main --force` | 2 | 차단 |
| (JSON이 아닌 입력) | 2 | 판단 불가로 차단 |
| `rm -f -r build` | 0 | **우회됨** |
| `find . -delete` | 0 | **우회됨** |

마지막 두 줄이 문자열 거부 목록의 한계다. 같은 효과를 내는 명령은 얼마든지 다르게 쓸 수 있다. 훅은 실수를 잡는 안전망으로 쓰고, 정말 일어나면 안 되는 일은 파일 시스템 권한, 네트워크 격리, 최소 권한 토큰처럼 명령 문자열에 의존하지 않는 층에서 막아야 한다. [권한 문서](https://code.claude.com/docs/en/permissions)도 명령 문자열에 의존하지 않는 파일·네트워크 강제에는 샌드박스를 쓰라고 안내하며, 관리 설정 등이 없는 환경에서는 설치한 mod가 훅의 차단을 승인으로 뒤집을 수 있다고 적는다. 격리 구조의 설계는 [External Sandbox 패턴](/post/2026-11-21-external-sandbox-pattern-coding-agents/) 글에서 다뤘다.

## 실무 판단 기준

규칙 파일을 버릴 이유는 없다. 맡길 일을 구분하면 된다. 아래 표는 연구 결과 자체가 아니라 그것을 바탕으로 한 내 해석이다.

| 원하는 것 | 두는 곳 | 이유 |
|---|---|---|
| 빌드·테스트 명령, 프로젝트 관행 | 규칙 파일 | 어겨도 되돌릴 수 있고, 에이전트가 알아야 지킬 수 있다 |
| 병합 전 반드시 통과해야 하는 검사 | CI, 훅 | 보고가 아니라 결과를 확인해야 한다 |
| 파괴적 API, 운영 데이터 변경 | 게이트, 서버 측 권한 | 해석의 여지를 남기면 안 된다 |
| 비밀값과 넓은 권한 토큰 | 에이전트 환경에 두지 않기 | 없는 것은 쓸 수 없다 |

적용할 때 점검할 항목은 네 가지다.

- 규칙 파일의 문장끼리 특정 과제에서 충돌하지 않는가. "항상 X"와 "요청한 것만"이 함께 있으면 어느 쪽이 우선인지 적는다.
- 완료 판정을 에이전트가 직접 쓴 테스트에만 맡기고 있지 않은가. 사람이나 별도 과정이 작성해 에이전트가 고칠 수 없는 계약 테스트가 하나는 있어야 한다.
- 파일을 추가하거나 바꾼 뒤, 쓰는 에이전트와 모델별로 같은 검증을 다시 돌렸는가.
- 게이트와 훅이 고장 났을 때 열리는가 닫히는가. 일부러 깨뜨려 확인한다.

마지막으로 이 연구의 범위를 다시 짚는다. 저장소는 애플리케이션 파일이 57–123줄인 작은 합성 앱이고, 파일은 팀이 실제로 배포할 템플릿이 아니라 저자의 이전 실험 도구를 저장소용으로 옮긴 것이며, 권한 프롬프트는 꺼져 있었다. 대규모 저장소나 사람이 감독하는 사용에 대해서는 말하는 바가 없다. 여기서 가져갈 것은 수치보다 시험 방법이다. 규칙 파일의 효과를 믿기 전에, 파일이 있을 때와 없을 때를 **에이전트가 고칠 수 없는 기록**으로 비교해 보는 것이다.

## 참고 자료

- Dhuri, [Markdown Is Not a Firewall: four coding agents, one rules file, four boundaries](https://arxiv.org/abs/2611.27112) (arXiv 2611.27112, 2026년 11월, [HTML 본문](https://arxiv.org/html/2611.27112v1), CC BY 4.0)
- Zenodo: [사전등록 기록](https://doi.org/10.5281/zenodo.23608308), [결과 데이터셋](https://doi.org/10.5281/zenodo.24238904)
- Gloaguen et al., [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988)
- Xu & Wu, [Stale Instruction Files Override the Code in Coding Agents](https://arxiv.org/abs/2610.30571)
- Sharma, [ContextCov](https://arxiv.org/abs/2603.00822)
- Claude Code 문서: [메모리](https://code.claude.com/docs/en/memory), [훅](https://code.claude.com/docs/en/hooks), [권한](https://code.claude.com/docs/en/permissions)
