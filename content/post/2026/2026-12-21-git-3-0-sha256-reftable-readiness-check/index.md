---
title: "[Git] Git 3.0 기본값 변경: SHA-256·reftable 전환 전 실측 점검"
description: "Git 3.0은 새 저장소 기본값을 SHA-256과 reftable로 바꾸고 Rust를 필수로 만들 계획이다. Git 2.56.1로 상호 운용 실패, ref 성능, 마이그레이션을 직접 확인하고 GitHub·libgit2 지원 현황까지 전환 판단 기준을 정리한다."
date: 2026-12-21T05:00:00+09:00
lastmod: 2026-12-21
draft: false
image: "wordcloud.png"
categories:
  - Git
  - DevOps
tags:
  - Git
  - GitHub
  - Version-Control(버전관리)
  - Cryptography(암호학)
  - Security(보안)
  - Hashing(해싱)
  - Rust
  - Migration(마이그레이션)
  - File-System(파일시스템)
  - Data-Structures(자료구조)
  - Performance(성능)
  - Benchmark(벤치마크)
  - Optimization(최적화)
  - Windows(윈도우)
  - Linux(리눅스)
  - macOS
  - DevOps
  - CI-CD(Continuous Integration/Continuous Deployment)
  - Automation(자동화)
  - Open-Source(오픈소스)
  - Troubleshooting(트러블슈팅)
  - Shell(셸)
  - Terminal
  - Best-Practices
  - Documentation(문서화)
  - Guide(가이드)
  - How-To
  - Comparison(비교)
  - Technology(기술)
---

Git의 다음 메이저 버전인 3.0은 `git init`이 만드는 저장소의 모습을 바꾼다. 객체 이름을 만드는 해시는 SHA-1에서 <strong>SHA-256</strong>으로, 브랜치와 태그를 저장하는 형식은 파일 여러 개에서 <strong>reftable</strong>이라는 바이너리 형식으로 바뀔 예정이다. 두 형식 모두 지금 설치된 Git에서 옵션으로 켤 수 있으므로, 3.0을 기다리지 않고도 내 도구 체인이 무엇에서 깨지는지 확인할 수 있다.

이 글은 [Git 공식 BreakingChanges 문서](https://git-scm.com/docs/BreakingChanges)가 정리한 변경 계획을 요약하고, Git 2.56.1(Windows)에서 직접 실행한 결과를 덧붙인다. 대상 독자는 CI 스크립트, 서버 훅, Git 라이브러리를 쓰는 도구를 관리하는 개발자다. 2026년 12월 21일 기준으로 <strong>Git 3.0의 출시 예정일은 공식 문서에 없다</strong>.

---

## 무엇이 바뀌는가

BreakingChanges 문서에서 실무에 영향이 큰 항목을 추리면 다음과 같다. 앞의 두 가지는 "새로 만드는 저장소"에만 적용되고, 기존 저장소가 저절로 변환되지는 않는다.

| 항목 | 현재(2.x) | 3.0 계획 | 영향을 받는 대상 |
|------|-----------|----------|------------------|
| 새 저장소의 객체 해시 | SHA-1 | SHA-256 | 커밋 ID를 다루는 모든 도구, 원격 호스팅 |
| 새 저장소의 ref 저장 형식 | `files` | `reftable` | `.git/refs/`를 직접 읽는 스크립트, 대체 구현 |
| 기본 브랜치 이름 | `master` | `main` | 브랜치 이름을 가정한 자동화 |
| Rust | 선택(2.55부터 기본 활성화) | 빌드 필수 | 직접 빌드하는 환경, 배포판 |
| `safe.bareRepository` | `all` | `explicit` | 디렉터리 탐색으로 bare 저장소를 여는 작업 |

SHA-256으로 바꾸는 이유는 SHA-1의 충돌 공격이 이론을 넘어섰기 때문이다. 문서는 2017년의 SHAttered와 2020년의 Shambles 같은 실증 공격을 근거로 들면서, 알려진 공격에 대한 방어책은 있지만 SHA-1이 완전히 깨졌다고 봐야 할 시점은 시간문제라고 적었다. 다만 SHA-1 객체 형식을 폐지할 계획은 현재 없다.

Rust는 단계적으로 들어온다. 2.52에서 Meson 빌드가 자동 감지를 시작했고, 2.55에서 두 빌드 시스템 모두 기본 활성화했으며, 3.0에서는 끄는 옵션이 제거된다. 다만 문서는 배포판에 미치는 영향이 크면 필수화를 이후 마이너 버전으로 미룰 수 있다고 단서를 달았다. 3.0 직전 버전은 장기 지원(LTS)으로 지정되어 중요 버그 수정은 최소 4개 릴리스 주기, 보안 수정은 6개 릴리스 주기 동안 받는다.

## SHA-256: 켜기는 쉽고 섞기는 안 된다

SHA-256 저장소는 `--object-format` 옵션으로 지금 만들 수 있다. 아래는 빈 디렉터리에서 SHA-256과 reftable을 함께 켜고 설정이 어떻게 기록되는지 확인하는 명령이다.

```bash
git init -b main --object-format=sha256 --ref-format=reftable new
cd new
git commit --allow-empty -m one
git rev-parse --show-object-format   # sha256
git rev-parse --show-ref-format      # reftable
cat .git/config
```

`.git/config`에는 `repositoryformatversion = 1`과 함께 `[extensions]` 아래 `objectformat = sha256`, `refstorage = reftable`이 기록된다. 이 확장 항목 때문에 형식을 모르는 구현은 저장소를 잘못 해석하는 대신 오류를 내고 멈춘다.

문제는 두 해시의 저장소를 섞을 때 생긴다. 같은 머신에 SHA-1 bare 저장소를 만들고 SHA-256 저장소에서 push와 fetch를 시도한 결과는 둘 다 실패였다.

```text
$ git push ../remote-sha1.git main
fatal: the receiving end does not support this repository's hash algorithm
fatal: the remote end hung up unexpectedly

$ git fetch ../old main        # old는 SHA-1 저장소
fatal: mismatched algorithms: client sha256; server sha1
```

[git-init 문서](https://git-scm.com/docs/git-init)도 현재 SHA-256 저장소와 SHA-1 저장소 사이에는 상호 운용이 없다고 명시한다. [전환 설계 문서](https://git-scm.com/docs/hash-function-transition)는 SHA-256 저장소가 SHA-1 서버와 통신하는 것을 목표로 두고 객체 이름 변환표를 설계했고, 이를 위한 `extensions.compatObjectFormat` 설정도 존재한다. 그러나 [git-config 문서](https://git-scm.com/docs/git-config)는 이 기능이 아직 불완전하며 최종 사용자가 켜도록 만든 것이 아니라고 적었다. 따라서 지금은 저장소와 원격의 해시가 같아야 한다고 전제해야 한다.

## reftable: 파일 경로를 버리면 달라지는 것

`files` 형식은 브랜치 하나를 `.git/refs/` 아래 파일 하나로 저장하고, 많아지면 `packed-refs` 파일 하나로 묶는다. 그래서 ref 이름이 파일시스템의 규칙을 그대로 따른다. [reftable](https://git-scm.com/docs/reftable)은 ref를 정렬된 블록에 담고 이름 앞부분을 압축하는 바이너리 형식이라 이 제약에서 벗어난다.

### 대소문자만 다른 브랜치

Windows 기본 파일시스템에서 `feature`를 만든 뒤 `Feature`를 만들어 보면 차이가 바로 드러난다.

```text
# files 형식
$ git branch feature
$ git branch Feature
fatal: a branch named 'Feature' already exists

# reftable 형식: 두 브랜치가 모두 생성된다
$ git for-each-ref --format='%(refname)'
refs/heads/Feature
refs/heads/feature
refs/heads/main
```

편리해 보이지만 팀 전체가 reftable을 쓰지 않는다면 함정이 된다. reftable 저장소에서 만든 두 브랜치를 `files` 형식의 Windows나 macOS 클론이 가져오면 같은 충돌이 다시 생길 수 있기 때문이다. 이 시나리오는 직접 실행하지 않은 추론이지만, 저장 형식은 저장소마다 따로 정해지므로 브랜치 이름 규칙은 당분간 유지하는 편이 안전하다.

### 대량 ref 생성과 삭제 실측

같은 저장소에서 `git update-ref --stdin`으로 브랜치 10,000개를 한 번에 만들고, `git pack-refs --all` 뒤에 하나를 삭제하는 시간을 형식별로 세 번씩 쟀다.

```bash
for fmt in files reftable; do
  git init -q -b main --ref-format=$fmt b-$fmt && cd b-$fmt
  git commit -q --allow-empty -m one
  head=$(git rev-parse HEAD)
  seq 1 10000 | sed "s|.*|create refs/heads/bench/b& $head|" > ../create.txt
  time git update-ref --stdin < ../create.txt
  git pack-refs --all
  time git update-ref -d refs/heads/bench/b5000
  cd ..
done
```

| 측정 항목 (3회) | `files` | `reftable` |
|------------------|---------|------------|
| ref 10,000개 생성 | 13,177–13,754 ms | 161–165 ms |
| ref 1개 삭제 | 93–94 ms | 84–86 ms |
| 정리 후 저장 크기 | 638,997 바이트(`packed-refs`) | 약 309 KB(`.ref` 파일 합계) |

환경은 Windows 11, Git 2.56.1.windows.1 한 대이므로 절대값을 다른 시스템에 옮기면 안 된다. 생성 시간의 큰 차이는 `files` 형식이 ref마다 파일을 하나씩 만들기 때문이며, 파일 생성 비용이 낮은 Linux 파일시스템에서는 격차가 다를 수 있다. 삭제는 거의 차이가 없었다. 문서가 설명하는 이점은 `packed-refs`가 수십 MB일 때 전체를 다시 쓰지 않고 삭제 표식(tombstone)만 남긴다는 것인데, 이번 실험의 약 640KB 파일은 그 차이를 드러낼 크기가 아니었고 측정값에는 프로세스 시작 시간도 섞여 있다. 저장 크기는 reftable 쪽이 reflog까지 담고도 절반 수준이었다.

### `.git`을 직접 읽는 도구는 깨진다

reftable 저장소의 `.git/HEAD`를 열면 현재 브랜치 대신 `ref: refs/heads/.invalid`가 들어 있고, `.git/refs/heads`는 디렉터리가 아니라 "this repository uses the reftable format"이라는 문장이 든 파일이다. 셸 프롬프트, 배포 스크립트, 빌드 정보 주입 코드가 이 경로를 직접 읽는다면 조용히 틀린 값을 얻거나 실패한다. 다음처럼 Git 명령을 거치도록 바꾸면 두 형식에서 모두 동작한다.

```bash
# 피해야 할 방식
cat .git/HEAD
cat .git/refs/heads/main

# 저장 형식과 무관한 방식
git symbolic-ref --short HEAD
git rev-parse --verify refs/heads/main
git for-each-ref --format='%(refname) %(objectname)' refs/heads
```

## 기존 저장소 옮기기

ref 형식은 기존 저장소에서도 바꿀 수 있지만 해시 형식은 그렇지 않다. SHA-1 저장소에서 `git refs migrate --ref-format=reftable`을 실행하면 브랜치와 커밋 ID가 그대로 유지된 채 `refstorage = reftable`만 설정에 추가됐다. [git-refs 문서](https://git-scm.com/docs/git-refs)는 실행 전에 확인할 제한을 다음과 같이 적었다.

- <strong>worktree가 있는 저장소는 옮길 수 없다.</strong> 코딩 에이전트나 병렬 작업용으로 worktree를 쓰는 저장소가 여기에 해당한다. [git worktree 격리 커밋](/post/2026-08-13-git-worktree-isolated-commit/)처럼 worktree에 의존하는 흐름이라면 먼저 정리해야 한다.
- <strong>마이그레이션 중의 동시 쓰기를 막아 주지 않는다.</strong> 결과가 어긋날 수 있으므로 쓰기를 직접 차단해야 하고, 예약 유지보수에 등록된 저장소는 먼저 해제하는 것이 권장된다.
- `--dry-run`으로 별도 디렉터리에 결과를 먼저 만들어 확인할 수 있고, reflog는 기본적으로 함께 옮겨진다.

해시를 바꾸려면 히스토리를 새 저장소로 다시 써야 하며 모든 커밋 ID가 달라진다. 이슈, 릴리스 노트, 배포 기록이 커밋 ID를 참조한다면 그 비용을 먼저 계산해야 한다. 기존 저장소를 서둘러 바꿀 이유는 문서에도 없다.

## 생태계는 어디까지 준비됐는가

BreakingChanges 문서는 기본값 변경의 전제 조건으로 라이브러리, 애플리케이션, 호스팅 서비스의 지원을 들었다. 이 조건은 최근 몇 주 사이에 크게 움직였다.

- <strong>GitHub</strong>: 2026년 12월 3일 [SHA-256 저장소 공개 프리뷰](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/)를 시작했다. 저장소를 만들 때 해시를 고르며 이후에는 바꿀 수 없고, 기존 저장소는 SHA-1로 남는다. 클라이언트는 Git 2.30 이상이 필요하다.
- <strong>libgit2</strong>: 12월 19일 나온 [2.0.0](https://github.com/libgit2/libgit2/releases/tag/v2.0.0)이 SHA-256과 reftable을 정식 지원한다. ABI가 깨지는 변경이므로 libgit2를 감싸는 바인딩과 그 위의 도구는 2.0 대응 버전이 나와야 혜택을 받는다. 새 저장소의 기본값은 여전히 SHA-1과 `files`다.
- <strong>그 밖의 도구</strong>: 커뮤니티 조사인 [Are We SHA-256 Yet?](https://github.com/qnighy/are-we-sha256-yet)은 JGit, VS Code Git 연동, Cargo, uv 등을 SHA-256 미지원으로 분류한다(조사 시점 이후 바뀔 수 있다). Gitoxide는 [구현 현황 문서](https://github.com/GitoxideLabs/gitoxide/blob/main/crate-status.md)에서 Git 3.0 호환(SHA-256, reftable)을 아직 미완료 항목으로 둔다.

[LWN의 Git 3.0 전망 글](https://lwn.net/Articles/1094575/)은 GitLab과 Forgejo는 이미 SHA-256을 지원하지만 GitHub가 빠져 있다는 점을 가장 큰 걸림돌로 꼽았다. 그 걸림돌은 프리뷰로 일부 해소됐지만, 프리뷰라는 지위와 도구들의 공백은 남아 있다.

## 지금 할 일과 선택 기준

아래 흐름은 새 저장소를 만들 때 SHA-256을 미리 선택할지 판단하는 순서다. 핵심은 원격 호스팅과 도구가 모두 지원하는지, 그리고 SHA-1 저장소와 객체를 주고받아야 하는지다.

```mermaid
flowchart TD
    start["새 저장소 생성"] --> exchange{"SHA-1 저장소와</br>객체를 주고받는가"}
    exchange -->|"예"| keep["SHA-1 유지"]
    exchange -->|"아니오"| host{"호스팅과 모든 도구가</br>SHA-256을 지원하는가"}
    host -->|"아니오 또는 모름"| trial["시험 저장소로</br>먼저 검증"]
    host -->|"예"| adopt["SHA-256 선택"]
    trial --> keep
```

3.0 전에 해 둘 점검은 다음 정도면 충분하다.

- [ ] 스크립트에서 `.git/HEAD`, `.git/refs/`, `packed-refs`를 직접 읽는 곳을 찾아 Git 명령으로 바꾼다.
- [ ] 커밋 ID를 40자로 가정한 정규식, DB 컬럼 길이, 웹훅 처리 코드를 찾는다. SHA-256의 ID는 64자다.
- [ ] CI에 `--object-format=sha256 --ref-format=reftable`로 만든 시험 저장소를 하나 두고 도구를 돌려 본다.
- [ ] 원격 호스팅을 바꾸지 못하는 상황에 대비해 `init.defaultObjectFormat=sha1`, `init.defaultRefFormat=files`로 기본값을 고정할 수 있음을 알아 둔다.
- [ ] Git을 직접 빌드한다면 Rust 도구 체인을 확보할 수 있는지 확인한다. 참고로 필자의 Git for Windows 2.56.1은 `git version --build-options`에 `rust: disabled`로 표시됐다.

reftable은 저장소 안에서만 영향이 있고 되돌릴 수 있는 변환이라, ref가 많거나 대소문자 충돌을 겪는 저장소라면 worktree 조건만 확인하고 먼저 시도할 만하다. SHA-256은 원격, 라이브러리, ID를 저장한 외부 시스템까지 함께 맞아야 하고 되돌리기 어려우므로, 새로 시작하는 독립 프로젝트에서 시험하는 것부터가 현실적이다.

## 참고 및 출처

- [Git: BreakingChanges](https://git-scm.com/docs/BreakingChanges)
- [Git: git-init](https://git-scm.com/docs/git-init), [git-refs](https://git-scm.com/docs/git-refs), [git-config](https://git-scm.com/docs/git-config)
- [Git: hash-function-transition](https://git-scm.com/docs/hash-function-transition), [reftable](https://git-scm.com/docs/reftable)
- [GitHub Changelog: SHA-256 Git repositories are now in public preview](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/)
- [libgit2 v2.0.0 릴리스 노트](https://github.com/libgit2/libgit2/releases/tag/v2.0.0)
- [qnighy/are-we-sha256-yet](https://github.com/qnighy/are-we-sha256-yet)
- [LWN: Looking forward to Git 2.56 — and 3.0](https://lwn.net/Articles/1094575/)
