---
title: "[Git] 정적 파일 서버만으로 git clone 열기 - dumb HTTP 프로토콜"
description: "Git 전용 서버 없이 정적 파일만으로 git clone을 받는 dumb HTTP 방식을 Git 2.56으로 직접 재현한다. update-server-info를 빼면 생기는 옛 커밋 배포, repack 후 전체 팩 재다운로드, bare 저장소 config 노출까지 실측으로 정리한다."
date: 2026-12-29T00:00:00+09:00
lastmod: 2026-12-29
draft: false
categories:
  - Git
  - DevOps
tags:
  - Git
  - GitHub
  - HTTP(HyperText Transfer Protocol)
  - Web(웹)
  - Self-Hosted(셀프호스팅)
  - Networking(네트워킹)
  - Security(보안)
  - DevOps
  - Deployment(배포)
  - Linux(리눅스)
  - Windows(윈도우)
  - Bash
  - Shell(셸)
  - Python
  - Open-Source(오픈소스)
  - Version-Control(버전관리)
  - Automation(자동화)
  - CI-CD(Continuous Integration/Continuous Deployment)
  - Performance(성능)
  - File-System(파일시스템)
  - Technology(기술)
  - Reference(참고)
  - Tutorial(튜토리얼)
  - Guide(가이드)
  - Troubleshooting(트러블슈팅)
  - Best-Practices
image: "wordcloud.png"
---

개인 프로젝트 코드를 남에게 읽기 전용으로 보여 주기만 하면 된다면, 서버에 Gitea나 GitLab을 올려야 할 이유가 없을 수 있다. 정적 파일 서버에 저장소 파일을 올려 두는 것만으로 `git clone`이 되기 때문이다. Alex Chan은 2026년 12월 26일 글 [Publishing static Git repositories](https://alexwlchan.net/2026/static-git/)에서 공개 프로젝트를 GitHub에서 자기 서버의 정적 사이트로 옮긴 과정을 공개했고, 그 클론 기능이 Git의 <strong>dumb HTTP 프로토콜</strong> 위에서 돌아간다.

이 글은 그 원리를 로컬에서 직접 재현하고, 운영에 들어가기 전에 알아야 할 네 가지 함정을 실측으로 정리한다. 대상 독자는 1인 또는 소규모 프로젝트를 읽기 전용으로 배포하려는 개발자다. 실험 환경은 Windows 11의 Git Bash, Git 2.56.1, Python 3.13.5이며 서버는 Python 내장 `http.server`다. Caddy나 nginx 설정은 이 글에서 검증하지 않았다.

## dumb 프로토콜은 클라이언트가 저장소 파일을 직접 읽는 방식이다

Git의 HTTP 전송은 두 종류다. smart 방식은 서버에서 Git 프로그램이 돌면서 클라이언트에게 필요한 객체만 골라 팩을 만들어 보낸다. dumb 방식은 서버가 아무것도 계산하지 않고, 클라이언트가 저장소의 파일 배치를 안다는 전제로 GET 요청만 반복한다. [Pro Git의 전송 프로토콜 절](https://git-scm.com/book/en/v2/Git-Internals-Transfer-Protocols)은 dumb 방식이 서버 측에 Git 전용 코드를 요구하지 않는다고 설명한다.

문제는 정적 서버가 "어떤 브랜치가 있는가"를 즉석에서 대답할 수 없다는 점이다. 그래서 두 개의 색인 파일을 미리 만들어 둔다. 브랜치와 태그 목록인 `info/refs`, 팩 파일 목록인 `objects/info/packs`다. 이 파일들을 만드는 명령이 [`git update-server-info`](https://git-scm.com/docs/git-update-server-info)다.

```mermaid
sequenceDiagram
  participant client as "git 클라이언트"
  participant server as "정적 파일 서버"
  client->>server: "GET info/refs?service=git-upload-pack"
  server-->>client: "일반 파일 응답"
  Note over client: "smart 응답이 아니므로 dumb으로 전환"
  client->>server: "GET HEAD"
  client->>server: "GET objects/xx/... (루스 객체)"
  server-->>client: "200 또는 404"
  client->>server: "404면 GET objects/info/packs"
  client->>server: "GET 팩 인덱스와 팩 파일"
```

클라이언트는 처음부터 dumb으로 접속하지 않는다. 먼저 `?service=git-upload-pack`을 붙여 smart 방식을 시도하고, 서버가 smart 전용 Content-Type으로 답하지 않으면 dumb 방식으로 내려간다. 이 동작은 [HTTP 프로토콜 문서](https://git-scm.com/docs/http-protocol)에 규정돼 있다. 실험에서도 첫 요청 경로에 쿼리 문자열이 붙어 있었고, 정적 서버는 쿼리를 무시한 채 `info/refs` 파일을 `application/octet-stream`으로 돌려줬으며 클론은 정상 진행됐다.

## 재현: 명령 일곱 줄이면 클론이 된다

먼저 커밋이 있는 저장소를 만들고, 공개용 bare 저장소를 `www/` 아래에 복제한 뒤 색인을 갱신한다. Git Bash나 Linux 셸에서 빈 디렉터리에 들어가 실행한다.

```bash
git init -q -b main src && cd src
echo "hello" > README.md && git add . && git commit -qm c1 && cd ..
mkdir www && git clone -q --bare src www/demo.git
git -C www/demo.git update-server-info
python -m http.server 8765 --bind 127.0.0.1 --directory www
```

다른 터미널에서 같은 디렉터리로 이동해 클론한다.

```bash
git clone http://127.0.0.1:8765/demo.git copy
git -C copy log --oneline
```

서버 로그에는 `info/refs`, `HEAD`, 그리고 커밋·트리·블롭 객체를 하나씩 가져오는 GET 요청이 찍힌다. `update-server-info`를 생략하면 `info/refs` 파일 자체가 없어서 `fatal: repository ... not found`로 실패한다. 저장소가 없는 것이 아니라 색인이 없는 것이므로, 이 메시지를 보면 가장 먼저 `info/refs`가 있는지 확인하면 된다.

저장소를 `git gc`로 압축한 뒤 클론하면 요청 순서가 달라진다. 클라이언트는 루스 객체를 요청해 404를 받고, `objects/info/http-alternates`와 `objects/info/alternates`를 차례로 확인한 다음(둘 다 404), `objects/info/packs`를 읽고 `.idx`와 `.pack`을 내려받는다. 로그에 404가 섞여 있어도 정상이다.

## 함정 1: 색인을 갱신하지 않으면 옛 커밋이 조용히 배포된다

가장 위험한 동작은 오류가 나지 않는 경우다. 공개 저장소에 새 커밋을 push한 뒤 `update-server-info`를 실행하지 않고 클론했더니, 저장소에는 새 커밋 `c4`가 있는데 클론 결과의 최신 커밋은 `c3`이었다. 경고도 없었다. `info/refs`가 옛 해시를 가리키고 있고 클라이언트는 그 파일을 그대로 믿기 때문이다.

갱신을 자동화하는 방법은 세 가지다. 첫째, bare 저장소에 기본으로 들어 있는 샘플 훅의 이름을 바꾼다.

```bash
cp www/demo.git/hooks/post-update.sample www/demo.git/hooks/post-update
chmod +x www/demo.git/hooks/post-update
```

이 샘플의 본문은 `exec git update-server-info` 한 줄이며, [githooks 문서](https://git-scm.com/docs/githooks)도 HTTP로 공개하는 저장소라면 이 훅을 켜라고 권한다. 둘째, 서버 저장소에 [`receive.updateServerInfo`](https://git-scm.com/docs/git-config) 설정을 켠다.

```bash
git -C www/demo.git config receive.updateServerInfo true
```

실험에서 훅 없이 이 설정만으로 push 직후 `info/refs`가 새 해시로 바뀌었다. 셋째, 이미 `post-receive` 훅으로 테스트나 빌드를 돌리고 있다면 그 스크립트에 `git update-server-info`를 넣는다. Alex Chan은 `post-receive` 훅으로 프로젝트별 테스트를 실행해 GitHub Actions를 대신하고 있다.

`git gc`나 `git repack`은 따로 신경 쓰지 않아도 됐다. [`repack.updateServerInfo`](https://git-scm.com/docs/git-config)의 기본값이 `true`라서, 실험에서도 훅을 지운 상태로 `git gc`만 실행했는데 `info/refs`와 팩 목록이 갱신됐다. push는 갱신하지 않고 repack은 갱신한다는 차이 때문에, 가끔 `gc`가 돌 때만 배포가 따라잡는 것처럼 보일 수 있다.

## 함정 2: repack하면 작은 변경에도 전체 팩을 다시 받는다

dumb 방식에서 서버는 파일 단위로만 줄 수 있다. 새 커밋이 루스 객체로 남아 있으면 클라이언트는 그것만 가져오지만, 저장소 전체가 하나의 팩으로 묶이면 새 객체만 떼어 받을 방법이 없다. 5,000,000바이트짜리 무작위 바이너리 파일 하나를 담은 저장소를 만들고, 이미 클론한 사용자가 한 줄짜리 커밋을 가져오는 상황을 측정했다.

| 상황 | 가져온 데이터 | 측정 방법 |
|------|--------------|----------|
| dumb, 새 커밋이 루스 객체 | 340바이트 | 서버가 보낸 파일 크기 합 |
| dumb, `git repack -ad` 직후 | 5,003,989바이트 | 서버가 보낸 파일 크기 합 |
| smart와 같은 협상(로컬 전송) | 270바이트 팩 | 클라이언트에 새로 생긴 팩 크기 |

세 번째 행은 HTTP smart 서버가 아니라 로컬 경로 클론에서 `upload-pack`이 협상한 결과이며, 프로토콜 오버헤드는 포함하지 않는다. 비교의 핵심은 크기의 자릿수다. 압축되지 않는 파일을 썼기 때문에 결과가 극단적으로 보이지만, 방향은 같다. 저장소가 크고 업데이트를 자주 받는 사용자가 많다면 dumb 방식은 대역폭 비용이 커진다. Alex Chan도 자기 사이트 저장소는 수 기가바이트 크기 때문에 업로드가 현실적이지 않아 아직 공개하지 못했다고 적었다.

## 함정 3: shallow clone은 실패하고 partial clone은 무시된다

CI나 컨테이너 빌드에서 습관적으로 쓰는 옵션이 여기서는 통하지 않는다. `--depth 1`로 클론하면 다음 오류로 바로 끝난다.

```text
fatal: dumb http transport does not support shallow capabilities
```

`--filter=blob:none`은 더 헷갈린다. 클론은 성공하고 설정에는 `remote.origin.partialclonefilter blob:none`이 기록되지만, 실험 저장소의 객체 15개가 전부 내려왔고 경고도 출력되지 않았다. 객체를 고르는 일은 서버에서 Git이 돌아야 가능하기 때문이다. 다운로드를 줄이려고 이 옵션을 넣은 빌드 스크립트라면 효과가 없다는 것을 알아차리기 어렵다.

## 함정 4: bare 저장소를 통째로 올리면 config가 공개된다

`git clone --bare`로 만든 저장소의 `config`에는 원본 주소가 남는다. 저장소 디렉터리를 그대로 서빙하니 `curl http://127.0.0.1:8765/demo.git/config`가 내 로컬 임시 폴더의 전체 경로가 담긴 `[remote "origin"]`을 돌려줬다. 원본 URL에 접근 토큰이 들어 있었다면 토큰이 그대로 노출된다.

clone에 필요한 것은 `HEAD`, `info/refs`, `objects/`뿐이었다. 이 세 가지만 복사한 디렉터리를 서빙해도 클론과 `git fsck --full`이 문제없이 통과했고, `config` 요청은 404가 됐다. 여기에 더해 공개할 것은 새로 복제한 저장소에서 뽑는 편이 안전하다. 원본 저장소의 `objects/`에는 force push로 지운 커밋처럼 어떤 브랜치에도 속하지 않는 객체가 남아 있을 수 있기 때문이다. 아래 스크립트는 `--no-local` 복제로 참조에서 닿는 객체만 새로 받아 필요한 파일만 공개 디렉터리에 담는다.

```bash
#!/usr/bin/env bash
# 사용법: ./publish.sh <원본 저장소> <공개 디렉터리/이름.git>
set -eu
src=$1
out=$2
tmp=$(mktemp -d)
git clone -q --bare --no-local "$src" "$tmp/repo.git"
git -C "$tmp/repo.git" update-server-info
rm -rf "$out"
mkdir -p "$out/info"
cp "$tmp/repo.git/HEAD" "$out/"
cp "$tmp/repo.git/info/refs" "$out/info/"
cp -r "$tmp/repo.git/objects" "$out/"
rm -rf "$tmp"
```

`$out`은 통째로 지우고 다시 만들므로 공개 전용 경로만 지정해야 한다. 교체하는 짧은 순간에 들어온 요청은 실패할 수 있고, 매번 새 팩이 만들어지므로 함정 2의 비용을 그대로 치른다. 또한 Python `http.server`는 디렉터리 목록을 보여 주므로 로컬 실험용으로만 쓰고, 실제 서버에서는 디렉터리 목록을 꺼 둔다. 한 번이라도 공개된 비밀값은 파일을 지워도 안전해지지 않으므로 폐기하고 새로 발급해야 한다.

## 언제 쓰고 언제 피할 것인가

| 조건 | 판단 |
|------|------|
| 1인 프로젝트를 읽기 전용으로 공개, 저장소가 작음 | dumb 방식으로 충분 |
| 이미 정적 사이트를 운영 중이고 서버 프로그램을 늘리기 싫음 | 적합 |
| 저장소가 크거나 갱신을 자주 받는 사용자가 많음 | smart HTTP 서버 검토 |
| CI가 `--depth`로 받아야 함 | 부적합 |
| 비공개 저장소, 쓰기 권한, PR과 이슈 협업 | 포지(forge)나 SSH 사용 |

Pro Git은 dumb 프로토콜이 보호하거나 비공개로 만들기 어려워 오늘날 거의 쓰이지 않으며, 대부분의 Git 호스팅이 사용을 거부한다고 적는다. 이 평가는 호스팅 서비스를 운영하는 쪽의 기준이다. 코드를 읽게 해 주는 것이 전부인 개인 배포에서는 실행 중인 프로그램이 정적 파일 서버 하나라는 점이 장점이 되며, Alex Chan이 든 이유 중 하나도 공개 서비스를 늘리지 않겠다는 것이었다. 다만 그 글의 방식에서는 외부 기여를 이메일 패치로만 받고, 글쓴이는 push마다 코드를 실행하는 `post-receive` 방식이 외부 기여가 많은 프로젝트에서는 위험하다고 밝혔다.

## 배포 전 점검

- 공개 URL에서 `git clone`한 결과의 최신 커밋이 원본과 같은가
- push 뒤에 색인을 갱신하는 장치(`post-update` 훅, `receive.updateServerInfo`, 배포 스크립트 중 하나)가 있는가
- `.git/config`와 `hooks/`가 404를 돌려주는가
- 디렉터리 목록이 꺼져 있는가
- 받는 쪽 스크립트가 `--depth`나 `--filter`에 의존하지 않는가

## 참고 및 출처

- [Alex Chan, Publishing static Git repositories (2026-12-26)](https://alexwlchan.net/2026/static-git/)
- [Simon Willison, 링크 글 (2026-12-27)](https://simonwillison.net/2026/Dec/27/git-repos-static/)
- [Git 문서: git-update-server-info](https://git-scm.com/docs/git-update-server-info)
- [Git 문서: HTTP 전송 프로토콜](https://git-scm.com/docs/http-protocol)
- [Git 문서: githooks](https://git-scm.com/docs/githooks)
- [Git 문서: git-config](https://git-scm.com/docs/git-config)
- [Pro Git, Git Internals - Transfer Protocols](https://git-scm.com/book/en/v2/Git-Internals-Transfer-Protocols)
