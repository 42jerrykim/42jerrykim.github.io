---
title: "[Security] Firecracker vs gVisor - 에이전트 샌드박스 격리 선택"
description: "AI 에이전트가 만든 코드를 가두는 Firecracker와 gVisor를 공식 문서로 비교한다. 커널 경계와 KVM 요구 조건, 성능 수치의 측정 조건, 두 도구가 막지 않는 공격, 상황별 선택 기준과 도입 전 점검 항목을 정리한다."
date: 2026-12-28T00:00:00+09:00
lastmod: 2026-12-28
draft: false
categories:
  - Security
  - Linux
tags:
  - Security(보안)
  - Linux(리눅스)
  - Virtualization(가상화)
  - Container(컨테이너)
  - Docker(도커)
  - Kubernetes
  - AI(인공지능)
  - OS(운영체제)
  - Operating-System(운영체제)
  - Process(프로세스)
  - Memory(메모리)
  - File-System(파일시스템)
  - Networking(네트워킹)
  - Cloud(클라우드)
  - DevOps
  - System-Design(시스템설계)
  - Software-Architecture(소프트웨어아키텍처)
  - Performance(성능)
  - Comparison(비교)
  - Open-Source(오픈소스)
  - Go
  - Rust
  - AWS(Amazon Web Services)
  - Deep-Dive
  - Best-Practices
  - Technology(기술)
  - Reference(참고)
  - Firecracker
  - gVisor
  - Sandbox
image: "wordcloud.png"
---

AI 에이전트에게 코드를 작성하고 실행하는 권한을 주면, 곧바로 "어디서 실행할 것인가"가 문제가 된다. 일반 컨테이너는 호스트 커널을 그대로 공유하므로, 검토하지 않은 코드를 돌리기에는 경계가 얇다고 보는 경우가 많다. 그 다음 선택지로 자주 거론되는 것이 하드웨어 가상화 기반의 microVM인 [Firecracker](https://github.com/firecracker-microvm/firecracker)와, 사용자 공간에서 커널을 다시 구현한 [gVisor](https://gvisor.dev/docs/architecture_guide/intro/)다.

이 글은 두 프로젝트의 공식 문서만 근거로 격리 구조, 실행 조건, 공개된 성능 수치의 해석 범위, 막지 않는 위협을 비교한다. 대상 독자는 에이전트 실행 환경이나 멀티테넌트 코드 실행 서비스를 설계하는 개발자와 운영자다. 직접 벤치마크를 돌리거나 명령을 실행해 검증한 글은 아니며, 수치는 모두 각 프로젝트가 문서에 적은 값이다.

## 차이는 게스트 코드가 만나는 커널이 어디에 있는가다

일반 컨테이너의 시스템 콜은 호스트 리눅스 커널이 직접 처리한다. seccomp, namespace, AppArmor로 공격 표면을 줄여도 처리 주체는 같은 커널이다. gVisor 문서는 이 상태를 "워크로드가 호스트 침해에서 [시스템 콜 하나 거리](https://gvisor.dev/docs/architecture_guide/intro/)에 있다"고 설명한다. 두 도구는 이 지점에 커널을 하나 더 끼워 넣는다는 점은 같고, 그 커널의 정체가 다르다.

```mermaid
flowchart LR
  subgraph fcPath["Firecracker"]
    fcApp["에이전트 코드"] --> guestKernel["게스트 Linux 커널"]
    guestKernel --> kvmLayer["KVM 가상화 경계"]
    kvmLayer --> vmm["Firecracker VMM</br>jailer와 seccomp"]
  end
  subgraph gvPath["gVisor"]
    gvApp["에이전트 코드"] --> sentry["Sentry</br>사용자 공간 커널"]
    sentry --> filtered["제한된 호스트 시스템 콜"]
    sentry --> gofer["Gofer</br>파일 접근 중개"]
  end
  vmm --> hostKernel["호스트 Linux 커널"]
  filtered --> hostKernel
  gofer --> hostKernel
```

### Firecracker: 게스트 커널과 KVM

Firecracker는 Linux KVM으로 microVM을 만들고 관리하는 VMM(Virtual Machine Monitor)이다. 게스트 안에는 진짜 리눅스 커널이 뜨고, 에이전트 코드의 시스템 콜은 그 게스트 커널이 처리한다. 범용 VMM과 다른 점은 불필요한 장치와 게스트 기능을 뺀 최소 설계이고, 노출하는 장치는 주로 VirtIO 네트워크·블록·vsock과 직렬 콘솔, 재부팅 신호용 키보드 컨트롤러 정도다.

[설계 문서](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md)는 vCPU 스레드를 시작하는 순간부터 악성 코드를 실행 중이라고 가정한다. 그래서 KVM 경계 하나에 의존하지 않고, VMM 프로세스 자체를 seccomp 필터, cgroup, namespace, 권한 하향으로 다시 가둔다. seccomp 필터는 Firecracker가 자동으로 설치하지만 나머지는 함께 배포되는 [jailer](https://github.com/firecracker-microvm/firecracker/blob/main/docs/jailer.md)가 담당하며, 설계 문서는 프로덕션에서는 jailer를 통해서만 시작해야 한다고 적는다.

### gVisor: 사용자 공간에서 다시 구현한 커널

gVisor는 하이퍼바이저도 시스템 콜 필터도 아닌 애플리케이션 커널이다. Go로 새로 작성한 **Sentry**가 샌드박스 프로세스의 시스템 콜과 페이지 폴트를 가로채 직접 처리한다. 예를 들어 `getpid(2)`는 Sentry가 관리하는 PID 테이블에서 답하며 호스트 시스템 콜이 발생하지 않는다. [보안 모델 문서](https://gvisor.dev/docs/architecture_guide/security/)는 시스템 콜을 호스트로 그대로 넘기지 않는다는 점을 첫 번째 원칙으로 둔다. Sentry가 호스트에 요청할 때도 허용된 최소한의 시스템 콜만 쓰고, 파일 접근은 별도 프로세스인 **Gofer**를 거친다(설정에 따라 directfs로 일부를 직접 처리한다).

탈출하려면 Sentry와 호스트 커널을 모두 공략해야 하는데, 둘은 코드를 공유하지 않는다. 대신 대가가 있다. 리눅스 기능을 다시 구현하는 방식이라 Sentry에 없는 기능은 쓸 수 없고, 시스템 콜 하나당 비용이 높아진다. 문서도 호환성 감소와 시스템 콜 오버헤드를 명시한다.

## 실행 조건: KVM이 필요한가

인프라를 고를 때 가장 먼저 걸리는 제약은 KVM이다. Firecracker는 기본적으로 `/dev/kvm`이 있어야 한다. 그래서 일반 클라우드 VM에서 돌리려면 중첩 가상화 지원이 필요하고, 그렇지 않으면 베어메탈을 써야 한다. 현재 README에는 KVM 대신 AWS Nitro System으로 격리하는 [Nitro Sandbox](https://github.com/firecracker-microvm/firecracker/blob/main/README.md) 방식도 올라와 있지만, 이는 EC2에 한정된 경로다.

gVisor는 시스템 콜을 가로채는 방식을 **플랫폼**이라고 부르며 [플랫폼 가이드](https://gvisor.dev/docs/architecture_guide/platforms/)에서 고를 수 있다.

| 플랫폼 | 방식 | 가상화 필요 | 문서의 권장 |
|---|---|---|---|
| Systrap (기본) | seccomp의 `SECCOMP_RET_TRAP` | 아니요 | VM 안이나 가상화 미지원 장비 |
| KVM | 주소 공간 분리와 페이지 폴트 가로채기 | 예 | 베어메탈에서 성능이 가장 좋음 |
| ptrace | `PTRACE_SYSEMU` | 아니요 | 지원 중단, 제거 예정 |

중첩 가상화 위에서 KVM 플랫폼을 쓰는 것은 가능하지만 Systrap이 더 빠른 경우가 많다. 즉 "가상화를 쓸 수 없는 환경"이라면 gVisor의 기본값이 그대로 답이 된다. 내 장비에 KVM이 있는지는 다음처럼 확인한다.

```bash
ls -l /dev/kvm
```

이 파일이 없으면 Firecracker의 일반 방식과 gVisor의 KVM 플랫폼은 쓸 수 없다. 있더라도 현재 사용자가 접근 권한(보통 `kvm` 그룹)을 가져야 한다.

gVisor는 OCI 런타임 `runsc`로 배포되므로 Docker에서는 런타임만 바꾸면 된다. 아래는 [Docker 빠른 시작](https://gvisor.dev/docs/user_guide/quick_start/docker/)의 절차로, `runsc` 설치가 끝난 뒤 실행한다.

```bash
sudo runsc install
sudo systemctl restart docker
docker run --runtime=runsc --rm -it ubuntu dmesg
```

마지막 명령의 출력이 `Starting gVisor...`로 시작하면 해당 컨테이너가 Sentry 위에서 돌고 있는 것이다. 런타임 설정이 빠져 일반 `runc`로 실행되는 실수를 잡는 데 유용하다. Firecracker는 런타임 교체만으로 끝나지 않는다. 게스트 커널 이미지와 루트 파일시스템, 호스트의 TAP 네트워크를 직접 준비해야 하며, 컨테이너 워크플로에 붙이려면 Kata Containers 같은 상위 도구를 거친다.

## 공개된 성능 수치는 어디까지 믿을 수 있나

두 도구를 비교하는 글에는 부팅 시간과 오버헤드 숫자가 자주 인용된다. 출처를 열어 보면 조건이 붙어 있다.

### Firecracker 명세의 수치

[SPECIFICATION.md](https://github.com/firecracker-microvm/firecracker/blob/main/SPECIFICATION.md)는 M5D.metal(하이퍼스레딩 비활성)과 M6G.metal 기준으로 다음을 보장 항목으로 적는다.

| 항목 | 값 | 조건 |
|---|---|---|
| InstanceStart부터 게스트 `/sbin/init`까지 | 125ms 이하 | 직렬 콘솔 비활성, 최소 커널과 rootfs |
| VMM 스레드 메모리 오버헤드 | 5MiB 이하 | 1 vCPU, 128MiB. 게스트 메모리 제외 |
| 연산 위주 게스트 CPU 성능 | 베어메탈의 95% 초과 | 통합 테스트 대기 중 |
| 네트워크 처리량 | 14.5–25Gbps | 에뮬레이션 전용 코어, 통합 테스트 대기 중 |

문서는 이 명세를 PR마다 통합 테스트로 강제한다고 밝히지만, CPU 성능과 네트워크·스토리지 처리량 항목에는 `integration test pending` 표시가 붙어 있다. 자동으로 검증되는 값과 목표치에 가까운 값이 한 표에 섞여 있으므로 구분해서 읽어야 한다. 또한 125ms는 게스트 안에서 언어 런타임과 에이전트 도구가 준비되는 시간이 아니다. 5MiB도 게스트에 할당한 메모리를 빼고 센 값이라, 샌드박스 하나의 실제 메모리 비용은 게스트 크기가 좌우한다.

### gVisor 성능 가이드의 그래프

gVisor의 [성능 가이드](https://gvisor.dev/docs/architecture_guide/performance/)는 구조적 비용과 구현 비용을 나눠 설명한다. 순수 CPU 연산과 메모리 접근에는 추가 비용이 없고, 시스템 콜이 많거나 작은 파일을 자주 여는 워크로드에서 손해가 크다는 내용이다. Redis의 작은 명령처럼 사용자 공간에서 하는 일이 적을수록 불리하다.

주의할 점은 측정 조건이다. 이 페이지는 별도 표기가 없는 한 모든 테스트를 `ptrace` 플랫폼에서 했다고 밝힌다. 그런데 플랫폼 가이드에 따르면 `ptrace`는 2023년 중반에 기본값에서 물러났고 더는 지원하지 않는다. 성능 가이드도 이 구성이 구조적 비용이 가장 높으며 이상적인 상황을 대표하지 않는다고 적는다. 따라서 그 그래프의 배수를 현재의 Systrap 성능으로 인용하면 틀린다. 경향(연산은 싸고 시스템 콜은 비싸다)만 가져오고, 수치는 자신의 워크로드로 다시 재야 한다.

에이전트 샌드박스의 작업은 `git`, 패키지 설치, 빌드, 테스트처럼 작은 파일과 프로세스 생성이 많다. 위 경향대로라면 gVisor에 불리한 쪽에 속할 가능성이 있다. 이는 문서에서 추론한 것이므로 실제 저장소 하나를 골라 `runc`, `runsc`, microVM에서 같은 빌드를 돌려 비교하는 것이 가장 확실하다.

## 두 도구가 막지 않는 것

격리 도구를 도입한 뒤 가장 흔한 착각은 샌드박스가 있으니 안전하다는 것이다. 두 프로젝트의 문서는 각자 경계를 분명히 긋는다.

gVisor 문서가 막지 않는다고 적은 항목은 containerd 같은 상위 계층의 공격으로 샌드박스 없이 컨테이너가 시작되는 경우, Spectre류 하드웨어 부채널, 그리고 샌드박스 안 워크로드 자체에 대한 공격이다. 보안 모델 문서는 "샌드박스는 안전한 아키텍처를 대신하지 못한다"고 정리한다. 자원 고갈 방어는 호스트의 cgroup에, 네트워크 정책은 컨테이너 수준 설정에 의존한다.

Firecracker도 마찬가지다. 설계 문서는 게스트의 네트워크 트래픽을 걸러 주지 않으므로 모든 egress를 신뢰할 수 없는 것으로 보고 호스트에서 필터링하라고 적는다. 스냅샷 파일은 신뢰 입력으로 취급하며 조작된 파일을 방어하지 않는다. 부채널은 VMM이 해결할 수 없는 영역이라, [프로덕션 호스트 설정 문서](https://github.com/firecracker-microvm/firecracker/blob/main/docs/prod-host-setup.md)는 테넌트 분리가 필요하면 SMT를 끄고, Kernel Samepage Merging을 비활성화하고, 호스트·게스트 커널과 마이크로코드를 패치하라고 권한다. 이 권장 사항을 적용해야 보안 보장이 유지된다는 것이 문서의 전제다.

에이전트 환경에서 특히 중요한 것은 egress와 비밀값이다. 프롬프트 주입에 속은 에이전트는 커널을 뚫지 않아도, 샌드박스에 주어진 API 토큰을 허용된 네트워크로 내보낼 수 있다. 어느 격리 방식을 고르든 다음 항목은 따로 설계해야 한다.

- 샌드박스에서 나가는 네트워크를 기본 차단하고 필요한 목적지만 허용한다.
- 장기 자격 증명을 샌드박스에 넣지 않고, 작업 범위로 제한한 단기 토큰을 쓴다.
- 작업이 끝나면 샌드박스를 버리고, 다른 테넌트의 상태를 재사용하지 않는다.
- CPU, 메모리, 디스크, 실행 시간의 상한을 호스트에서 건다.

## 무엇을 고를 것인가

아래는 문서의 조건을 바탕으로 한 필자의 판단 기준이다. 공식 권장 사항이 아니다.

| 상황 | 출발점 | 이유 |
|---|---|---|
| KVM을 쓸 수 없는 클라우드 VM | gVisor (Systrap) | 가상화 없이 동작 |
| 기존 Docker·Kubernetes에 빠르게 격리 추가 | gVisor | 런타임 교체로 시작 |
| 리눅스 커널 기능을 폭넓게 쓰는 코드 | Firecracker | 게스트가 진짜 리눅스 커널 |
| 신뢰할 수 없는 테넌트가 대량으로 섞임 | Firecracker | 하드웨어 가상화 경계와 테넌트별 커널 |
| 운영 인력이 적음 | gVisor 또는 관리형 서비스 | 커널 이미지·네트워크 관리 부담이 작음 |

"VM이 항상 더 안전하다"는 결론은 조심해야 한다. gVisor 보안 모델 문서는 VM의 안전성도 호스트 커널과 사용자 공간 지원 코드가 무엇을 노출하느냐에 달려 있으며, 가상화 하드웨어를 쓴다는 사실만으로 더 안전하다고 볼 수 없다고 주장한다. 물론 이는 gVisor 측의 설명이다. 실제 위험은 어느 쪽이든 설정에서 많이 갈린다. jailer 없이 root로 띄운 Firecracker나, 호스트 네트워크를 그대로 열어 준 gVisor는 문서가 전제한 방어선을 스스로 걷어낸 것이다.

## 도입 전 점검 항목

- [ ] 실행 환경에 `/dev/kvm`이 있는가, 중첩 가상화를 운영에 쓸 것인가
- [ ] 대표 워크로드(빌드·테스트·패키지 설치)를 두 방식에서 직접 측정했는가
- [ ] 에이전트가 쓰는 도구 중 Sentry가 지원하지 않는 기능이 없는지 확인했는가
- [ ] Firecracker라면 jailer, 고유 uid·gid, 네트워크 namespace를 적용했는가
- [ ] 멀티테넌트라면 SMT, KSM, 커널·마이크로코드 패치 정책을 정했는가
- [ ] egress 차단과 단기 자격 증명을 격리 도구와 별개로 설계했는가

## 참고 및 출처

- [Firecracker 저장소와 README](https://github.com/firecracker-microvm/firecracker)
- [Firecracker Specification](https://github.com/firecracker-microvm/firecracker/blob/main/SPECIFICATION.md)
- [Firecracker Design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md)
- [Firecracker Production Host Setup](https://github.com/firecracker-microvm/firecracker/blob/main/docs/prod-host-setup.md)
- [Firecracker Jailer](https://github.com/firecracker-microvm/firecracker/blob/main/docs/jailer.md)
- [gVisor 보안 소개](https://gvisor.dev/docs/architecture_guide/intro/)
- [gVisor Security Model](https://gvisor.dev/docs/architecture_guide/security/)
- [gVisor Platform Guide](https://gvisor.dev/docs/architecture_guide/platforms/)
- [gVisor Performance Guide](https://gvisor.dev/docs/architecture_guide/performance/)
- [gVisor Docker Quick Start](https://gvisor.dev/docs/user_guide/quick_start/docker/)
- [Firecracker: Lightweight Virtualization for Serverless Applications (NSDI '20)](https://www.usenix.org/conference/nsdi20/presentation/agache)
