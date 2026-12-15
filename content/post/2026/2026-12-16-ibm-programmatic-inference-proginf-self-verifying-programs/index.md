---
title: "[AI] Programmatic Inference: 요청을 자기 검증 프로그램으로 컴파일하기"
description: "IBM Research가 공개한 ProgInf를 정리한다. 요청마다 검증 코드가 든 Python 프로그램을 생성하고 실패한 호출만 재시도해 Granite 4.1 3B·8B의 지시 따르기 평균을 약 5점 올렸다는 결과와 한계를 다룬다."
date: 2026-12-16T05:00:00+09:00
lastmod: 2026-12-16
draft: false
image: "wordcloud.png"
categories:
  - AI
tags:
  - AI(인공지능)
  - LLM(Large Language Model)
  - Machine-Learning(머신러닝)
  - Fine-Tuning(파인튜닝)
  - LoRA(Low-Rank Adaptation)
  - Reinforcement-Learning(강화학습)
  - Hugging-Face
  - Open-Source(오픈소스)
  - Python
  - Benchmark
  - Evaluation(평가)
  - Testing(테스트)
  - Reliability(신뢰성)
  - Retry(재시도)
  - Validation(검증)
  - Prompt-Engineering(프롬프트엔지니어링)
  - Instruction-Following
  - Program-Synthesis
  - Self-Verification
  - Granite
  - IBM
  - Mellea
  - GRPO
  - Inference(추론)
  - Agentic-AI
  - Workflow(워크플로우)
  - Software-Engineering(소프트웨어공학)
  - Best-Practices
  - Sandbox
  - Constraint
  - Code-Generation(코드생성)
---

LLM에게 "이유 세 가지를 표로, 설명은 20단어 이내로"라고 시켰을 때 내용은 맞는데 단어 수만 넘겨 온 경험이 있을 겁니다. 이런 실패는 모델이 몰라서가 아니라 검사 가능한 요구사항 하나를 놓쳐서 생기고, 지금까지는 그것을 잡아 다시 시키는 일이 애플리케이션이나 에이전트 하네스의 몫이었습니다.

IBM Research가 2026-12-14 Hugging Face 블로그로 공개한 [Programmatic Inference(ProgInf)](https://huggingface.co/blog/ibm-research/programmatic-inference)는 이 재시도 루프를 모델 쪽 추론 서비스 안으로 가져옵니다. 이 글은 구조, 학습 방식, 보고된 수치, 그리고 도입 전에 따져 볼 한계를 정리합니다. 모든 수치는 IBM 저자들의 자체 평가이며 독립 재현은 확인하지 못했습니다. 어댑터와 실행 툴킷은 원문에서 "곧 공개"라고만 되어 있어 현재 직접 돌려 볼 수 있는 것은 데모뿐입니다.

---

## 한 번에 답하지 않고 프로그램을 쓴다

ProgInf에는 두 역할이 있습니다. **Program Generator**는 요청을 읽고 그 요청 전용 Python 프로그램을 씁니다. **Executor**는 그 프로그램 안에서 일어나는 모델 호출에 답합니다. Generator는 Granite 4.1(3B, 8B) 위에 얹은 LoRA 어댑터이고, Executor는 어댑터 없는 Granite 기본 모델 그대로입니다. 서비스는 vLLM이 호스팅하는 기본 모델 하나로 두 역할을 처리하되 프로그램을 생성하는 요청에만 어댑터를 켭니다.

프로그램은 오픈소스 Python 라이브러리 [Mellea](https://github.com/generative-computing/mellea)로 작성됩니다. 요구사항은 `Requirement` 객체로 표현되는데, Python 검증 함수를 붙일 수도 있고 설명만 적어 모델이 판정하게 할 수도 있습니다. 이 객체들이 `m.instruct()` 호출에 붙고, 검사에 실패하면 실패 피드백과 함께 그 호출만 재시도합니다. 예산(원문 예시는 3회) 안에 모든 검사를 통과하면 멈추고, 못 하면 가장 나은 시도를 돌려줍니다. 생성된 코드는 자원이 제한된 샌드박스에서 실행되고, 사용자는 답과 함께 프로그램과 실행 트레이스(무엇을 검사했고 어느 호출이 재시도됐으며 어떤 검사가 끝내 미충족인지)를 받습니다.

```mermaid
flowchart TD
    req["사용자 요청"] --> gen["Program Generator</br>(LoRA 어댑터)"]
    gen --> prog["요청 전용 Python 프로그램</br>요구사항 + 검사 + 수리 전략"]
    prog --> exec["Executor</br>(어댑터 없는 기본 모델)"]
    exec --> check{"검사 통과?"}
    check -- "실패, 예산 남음" --> exec
    check -- "통과 또는 예산 소진" --> out["답 + 프로그램 + 트레이스"]
```

원문의 예시는 달이 낮에도 보이는 이유를 묻는 FollowBench 요청입니다. 열 이름·행 수·단어 수는 Python 검증기가 확인하고, "설명이 실제로 이유를 설명하는가"처럼 코드로 표현하기 어려운 요구는 모델 판정으로 검사합니다. 핵심 발상은 검사 가능한 것은 코드로 바꿔 결정적으로 확인하고, 그렇지 않은 것만 모델에게 맡기는 분업입니다.

## Generator가 내리는 다섯 가지 결정

Generator는 요청마다 다음을 정합니다.

1. 어떤 연산을 Python 계산·제어 흐름으로 두고 어떤 것을 모델 호출로 넘길지
2. 요청에서 어떤 요구사항을 뽑아 검사로 만들지
3. 각 검사를 Python 검증기로 할지 모델 판정으로 할지
4. 한 번의 호출에 검사를 붙일지, 여러 단계로 분해해 이어 붙일지
5. 실패 피드백을 쓰는 어떤 수리 전략을 붙일지

이 다섯 가지가 곧 "프로그램을 쓴다"의 실체입니다. 요구사항을 빠뜨리거나 잘못 읽으면 그 검사는 프로그램에 존재하지 않으므로, 트레이스가 깨끗해도 요구사항 누락은 드러나지 않습니다. 원문도 이 점을 한계로 인정합니다.

## 학습: SFT로 문법을, GRPO로 판단을

Generator는 기본 모델을 고정한 채 두 단계로 학습합니다. 먼저 SFT로 프로그램 작성법을 가르치는데, 3B에는 약 34,000쌍, 8B에는 약 24,000쌍의 지시문-프로그램 쌍을 씁니다. 쌍은 GPT-OSS-120B가 만들었고 실행에 성공하며 품질 검사를 통과한 것만 남겼습니다. 이어서 GRPO(Group Relative Policy Optimization)로, 같은 지시문에서 여러 프로그램을 실행해 쌍 비교 보상으로 강화합니다. 통과한 쪽이 실패한 쪽을 이기고, 동률이면 다른 신호를 악화시키지 않으면서 하나 이상 개선한 쪽이 이깁니다. 벤치마크는 학습에 쓰지 않았다고 합니다.

학습이 필수라는 증거도 있습니다. 학습하지 않은 기본 모델에게 프로그램을 쓰게 하면 3B에서 74%, 8B에서 68%의 프로그램이 아예 실행에 실패했고 직접 답변보다 점수가 훨씬 낮았습니다. 저자들은 같은 지시문으로 답변만 SFT하거나 자기 비평·수정을 시키는 방식으로는 ProgInf의 지시 따르기 이득을 재현하지 못했다고도 보고합니다.

## 결과: 평균 약 5점, 이득은 검사 가능한 곳에 몰린다

| 지표 | 3B 직접 | 3B ProgInf | 8B 직접 | 8B ProgInf |
|------|--------|-----------|--------|-----------|
| 지시 따르기 7개 평균 | 37.4 | 42.1 (+4.7) | 41.0 | 46.3 (+5.3) |
| 전체 10개 평균 | 42.8 | 47.2 (+4.4) | 48.4 | 53.4 (+5.0) |
| IFBench | 31.7 | 41.4 (+9.7) | 29.7 | 39.7 (+10.0) |
| ManyIFEval | 47.0 | 54.9 (+7.9) | 55.6 | 63.0 (+7.4) |
| WildIFEval | 37.5 | 37.8 (+0.3) | 40.9 | 46.4 (+5.5) |

지시 따르기 평균에서는 3B+ProgInf(42.1)가 직접 답변 8B(41.0)를 넘지만, 10개 전체 평균에서는 3B+ProgInf(47.2)가 직접 답변 8B(48.4)에 1.2점 못 미칩니다. "작은 모델이 큰 모델을 따라잡는다"는 표현은 지시 따르기 한정입니다.

이득의 분포가 더 중요합니다. 개수·길이 제약, 형식, 키워드, 여러 제약의 동시 충족처럼 프로그램이 직접 검사할 수 있는 요구사항이 쌓인 요청에서 크고, ManyIFEval 8B 기준으로 지시가 5–6개일 때 +11.5, 7–8개일 때 +10.8이었지만 9–10개에서는 +2.2로 줄었습니다. 표 질의응답인 TreB는 정확 일치 기준으로 3B +5.1, 8B +18.9지만 평균에 쓰이는 LLM 판정 점수로는 3B -0.3, 8B -2.4로 오히려 소폭 하락해, 지표에 따라 결론이 갈립니다.

## 수리 방식 비교: 로컬 수리가 토큰 대비 효율적

생성된 프로그램을 고정하고 실행기 온도를 0으로 둔 비교(원문 Table 3)에서 수리 방식별 지시 따르기 7개 이득(3B/8B)과 추가 생성 토큰은 다음과 같습니다. 토큰 열이 3B/8B 순서인지는 원문 표에 라벨이 없어 제 추정입니다.

| 수리 방식 | IF 이득 | 추가 생성 토큰 |
|----------|--------|---------------|
| 로컬 수리(채택) | +2.3 / +1.7 | 약 188 / 175 |
| 거부 샘플링 | +2.1 / +2.2 | 약 319 / 322 |
| Best-of-N | +2.7 / +2.1 | 약 495 / 631 |
| 프로그램 전체 재실행 | +0.9 / +0.6 | 약 121 / 114 |
| 프로그램 재생성 | +0.8 / +0.5 | 약 460 / 380 |

로컬 수리는 Best-of-N과 비슷한 이득을 2.5–3.6배 적은 추가 토큰으로 얻습니다. 실패한 호출만 다시 하므로 이미 통과한 다른 호출의 결과를 버리지 않기 때문입니다. 반면 프로그램 전체를 재실행하거나 다시 생성하는 방식은 이득이 1점 안팎에 그칩니다. 한편 수리 없이 프로그램만 실행해도 직접 답변보다 +2.0(3B), +1.9(8B) 오르므로, 이득의 상당 부분은 검증 루프가 아니라 "요구사항을 명시적 구조로 분해하는 것" 자체에서 나옵니다.

## 직접 만들어 보는 최소 모형

ProgInf의 핵심 패턴인 "검사 가능한 요구사항 + 실패한 호출만 재시도"는 모델 없이도 구조를 확인할 수 있습니다. 아래는 Mellea API가 아니라 개념을 보이기 위해 제가 만든 독립 실행 모형이며, `fake_model`이 모델 호출을 대신합니다.

```python
from typing import Callable

def fake_model(prompt: str, attempt: int) -> str:
    # 첫 시도는 15단어, 재시도에서는 피드백을 반영해 짧게 답하는 모델을 흉내 낸다
    words = 15 if attempt == 0 else 8
    return " ".join(["word"] * words)

# 요구사항 = (설명, 검증 함수). 검증 함수는 (통과 여부, 피드백)을 돌려준다
Requirement = tuple[str, Callable[[str], tuple[bool, str]]]

def max_words(limit: int) -> Requirement:
    def check(text: str) -> tuple[bool, str]:
        n = len(text.split())
        return n <= limit, f"{n}단어입니다. {limit}단어 이내로 줄이세요."
    return (f"{limit}단어 이내", check)

def instruct(prompt: str, reqs: list[Requirement], budget: int = 3) -> str:
    best, best_fail = "", 10**9
    feedback = ""
    for attempt in range(budget):
        out = fake_model(prompt + feedback, attempt)
        fails = [msg for _, fn in reqs for ok, msg in [fn(out)] if not ok]
        if not fails:
            return out
        if len(fails) < best_fail:
            best, best_fail = out, len(fails)
        feedback = "\n" + " ".join(fails)
    return best  # 예산 소진: 가장 나은 시도를 반환

print(instruct("달이 낮에도 보이는 이유를 설명", [max_words(10)]))
```

이 모형이 보여 주는 것은 검증이 결정적 코드이므로 "20단어 이내" 같은 제약은 모델의 자기 판단 없이 확정된다는 점, 그리고 실패한 호출 하나만 피드백과 함께 다시 돈다는 점입니다. 실제 ProgInf에서는 이 `instruct` 호출 여러 개가 Generator가 쓴 프로그램 안에서 이어집니다.

## 도입 판단: 언제 맞고 언제 아닌가

이 접근은 요구사항의 상당수가 코드로 검증 가능한 작업에 맞습니다. 출력 형식 준수, 개수·길이 제한, 필수 키워드, 합계 일치 같은 제약이 많은 요청이라면 같은 크기의 모델에서 이득을 기대할 수 있습니다. 반대로 정답이 열려 있고 품질을 모델 판정에 의존해야 하는 작업은 이득이 작거나 TreB처럼 지표에 따라 떨어질 수 있습니다. 모델 판정 검사는 판정자의 신뢰성이라는 새로운 의존성을 만들기도 합니다.

실무에서 확인할 점은 네 가지입니다. 첫째, 요구사항 추출이 틀리면 검사가 사라지므로 트레이스를 "무엇을 검사하지 않았는가" 관점으로도 읽어야 합니다. 둘째, 예산이 소진되면 검사에 실패한 답이 그대로 나올 수 있으므로 호출 측에서 미충족 검사를 확인해야 합니다. 셋째, 같은 요청이라도 실행마다 생성되는 프로그램이 달라질 수 있습니다. 넷째, 생성된 코드를 실행하므로 샌드박스와 자원 제한이 설계의 일부입니다. 규칙 파일은 조언일 뿐 게이트가 통제한다는 에이전트 설계 논의와 같은 방향의 아이디어를 추론 서비스 안쪽에서 구현한 사례로 볼 수도 있지만, 이는 제 해석이며 원문의 주장은 아닙니다.

## 마무리

- ProgInf는 요청마다 Python 프로그램을 생성해 요구사항을 검사로 바꾸고, 실패한 호출만 피드백과 함께 재시도한다.
- Granite 4.1 3B·8B에서 지시 따르기 7개 평균이 약 +5점 올랐다는 것이 저자 보고이며, 이득은 검사 가능한 제약이 많은 요청에 집중된다.
- 로컬 수리는 Best-of-N과 비슷한 이득을 훨씬 적은 추가 토큰으로 얻지만, 요구사항 누락·판정 신뢰성·자체 평가라는 한계가 남는다.
- 어댑터와 툴킷은 아직 미공개이므로 지금은 [데모](https://huggingface.co/spaces/ibm-granite/programmatic-inference)와 논문으로 방향을 가늠하는 단계다.

## 참고 및 출처

- IBM Research, "Programmatic Inference: Compiling Requests into Self-Verifying Programs", Hugging Face Blog, 2026-12-14: <https://huggingface.co/blog/ibm-research/programmatic-inference>
- ProgInf 프리프린트: <https://arxiv.org/pdf/2612.08326>
- Mellea 저장소: <https://github.com/generative-computing/mellea>
- Mellea 문서: <https://docs.mellea.ai/>
- GRPO 원 논문(DeepSeekMath): <https://arxiv.org/abs/2402.03300>
