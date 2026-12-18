---
title: '[소공] 8. 애자일 개발 : XP · Scrum · Kanban'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 8
source: paper
date: 2026-11-18
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p03.jpg
---

## Agile Development

[[애자일 모형|Agile Development]] : 반복적 개발, 잦은 점검 · 조정, 점진적 전달에 기반한 접근. 요구사항과 솔루션이 cross-functional team 의 협업과 지속적 SH 피드백으로 점진적으로 진화 [ISO/IEC 33202:2024]

- Iterative development
- Incremental deliveries
- Req and solution evolve
- Cross functional teams
- Continuous SH feedback

[[애자일 선언|Manifesto]] (Kent Beck, Martin Fowler 등, 2001) : 오른쪽도 가치 있지만 왼쪽을 더 가치 있게

- Individuals and interactions over processes and tools
- Working software over comprehensive documentation
- Customer collaboration over contract negotiation
- Responding to change over following a plan
- 12 principles : 가치 있는 SW 를 일찍 · 지속적으로 전달, 늦은 요구 변경도 환영, 몇 주 ~ 몇 달 주기로 자주 전달, 비즈니스와 개발자가 매일 협업, 동기 부여된 개인을 신뢰, 얼굴을 맞댄 대화, 동작하는 SW 가 진척의 척도, 지속 가능한 속도, 기술적 탁월함 · 좋은 설계, 단순함 (하지 않을 일을 최대화), self-organizing team, 정기적 회고와 조정

## Methodologies

- eXtreme Programming (XP) : lightweight
  - engineering practices 집중
  - 짧은 dev cycle (timeboxing) 로 자주 release
  - continuous integration
- Scrum
  - agile project management 집중
  - cross-functional team
  - self-organizing team
- Lean SW Dev : waste elimination 집중
- [[칸반|Kanban]] : JIT (Just In Time)
- [[DevOps]]

## Agile · DevOps 시대의 PM

[[애자일 프로젝트 관리]]

- [[타임박스|Timebox management]]
- Rolling wave planning
- Pull system, not Push system : 팀 리더가 밀어 넣지 않고 팀원이 backlog 에서 당겨 감
- Flow management
  - Value stream : Lead time, Deployment frequency
  - Flow distribution (4 Flow Items) : Features (new business value), Defects (quality), Risks (security, governance, compliance), Debts (impediments removal)
- Project to Product : 프로젝트 focus → 프로덕트 focus (예산 · 인력 · 일정 관리 모두 변화)

## XP

[[XP]] : late 1990s, Kent Beck. 요구가 모호하거나 빠르게 바뀌는 중소 규모 팀을 위한 lightweight methodology

| SW Dev 문제 | XP 의 대응 |
|---|---|
| Schedule slip | release cycle 짧게 (1 ~ 4주), 우선순위 높은 기능 먼저 |
| Project canceled | customer 가 기능 우선순위 선택 |
| Sys goes sour (replace 필요) | continuous integration, auto test |
| High Defect Rate | 개발자 · customer 의 test |
| Business 오해 | customer 가 team 의 integral part |
| Business change | cycle 이 짧아 변경 적음, new / changed 기능 환영 |
| False feature rich | 우선순위 높은 task 집중 |
| Staff turnover | dev 가 자기 일의 estimating · completing 에 책임 |

XP Practices : 새 practice 는 없다. 좋은 practice 를 extreme level 로, 모두를 1 umbrella 아래 두고 서로 최대한 지원하게

- 코드 리뷰가 좋으면 항상 리뷰 (pair programming), 설계가 좋으면 매일의 일로 (refactoring)

| Practice | 내용 |
|---|---|
| The Planning Game | 비즈니스 우선순위 + 기술 estimate 로 다음 release scope 를 빨리 결정, 현실에 맞게 계획 갱신 |
| Small releases | 빠르게 simple sys 를 production 으로, 새 버전은 아주 짧은 cycle 로 release |
| Metaphor | 모든 dev 를 시스템이 어떻게 work 하는지에 대한 simple shared story 로 guide |
| Simple design | sys design 은 최대한 simple, extra complexity 는 발견 즉시 제거 |
| Testing | programmer 가 unit test 를 계속 작성 (dev 계속하려면 통과), customer 가 기능 완료를 보이는 test 작성 |
| Refactoring | 동작은 그대로 restructure : 중복 제거, communication ↑, simplify, flexibility |
| Pair programming | 모든 production code 를 2 programmers at 1 machine 으로 |
| Collective ownership | 누구나 언제든 어떤 코드든 변경 |
| Continuous integration | task 가 끝날 때마다 하루에도 여러 번 integrate · build |
| 40 hours week | 주 40시간, 2주 연속 야근 X |
| On-site customer | real, live user 가 팀에 상주해 질문에 답함 |
| Coding standards | 모든 code 를 communication 을 강조하는 규칙대로 |

## Scrum

[[스크럼|Scrum]] : Rugby approach. 특정 practice 보다 iterative dev 를 managing 하는 데 초점

- Relay race (순차) vs Rugby (팀이 한 단위로 공을 주고받으며 전진) : Takeuchi & Nonaka, 1986
- Pregame : Planning, Sys Architecture / High level design
- Game : Development Sprints (concurrent engineering)
- Postgame : Closure (release 준비)

### Workflow

- Sprint Planning meeting : sprint 시작 때, product backlog review, sprint backlog estimate
- Daily Scrum meeting : 어제 뭐 했나? 오늘 뭐 하나? 장애물은?
  - 목표 : 프로젝트 · 스프린트 목표 공유, 진행 상태 매일 갱신, 위험 · 이슈 식별 · 해결
  - 잘못된 징후 : 누구에게 보고하는 느낌, 감독받는 느낌, 실수를 숨김, 특정인만 말함, 출근 체크용
- Sprint Review meeting : sprint review, SH 에게 demo
- Sprint Retrospective : sprint process review (무엇이 잘 됐나)
- [[스프린트|Sprint]] cycle : 2 ~ 4주 고정. product backlog 에서 이번 sprint 에 개발할 기능 선택 → 팀이 스스로 조직해 개발 (외부와의 소통은 Scrum master 를 거침) → 끝에 review · 발표 → 다음 sprint

### Roles

- Product Owner : product features · 요구를 식별하고 우선순위, product backlog 를 계속 review. customer 나 product manager
- Scrum Master : Scrum process 준수 · 가이드, 회사 나머지와의 interface, dev team 을 외부 방해 (outside interference) 로부터 보호. project manager 가 아님
- Dev Team : self-organizing developer group, SW 와 필수 project 문서 개발 책임

### Artefacts

- [[제품 백로그|Product Backlog]] : Scrum team 이 해야 할 'To do' items 의 ordered list
- Sprint Backlog : dev team 이 sprint 동안 처리할 work list

| | Product Backlog | Sprint Backlog |
|---|---|---|
| Detail level | ↓ | ↑ |
| Item | User Story | Task |
| Est Units | Story Points | Hours |
| Doc Owner | Product Owner | Team |
| Revised | Weekly | Daily |
| Duration | Project | Sprint |
| Workbook | Product Backlog | Iteration Backlog |

### Progress Tracking

- Task board : To do / In progress / Done
- [[번다운 차트|Sprint Burn-down chart]] : 매일, 남은 effort 에 초점
- Release Burn-down chart : X 축 sprint, Y 축 남은 work, sprint 끝마다 갱신

## Kanban · DevOps

- Kanban : JIT 기반 agile PM. timeboxing iteration 계획 대신 WIP (Work-In-Progress) 양을 관리
- DevOps : Development + Operations, Continuous Delivery

## Agile Readiness Criteria

[[애자일 준비도 기준|Agile Readiness Criteria]] (ISO/IEC TR 24587:2021)

1. Organizational : 조직 차원의 변화 관리 성공 경험?
2. Customer : 계약 형태가 변경에 유연? Incremental 개발 지원?
3. Project / Product team : 팀이 프로젝트가 아닌 제품 중심?
4. Management : 조직이 실수를 긍정적 학습 기회로?
5. People / team : 팀이 같은 공간? 스스로 관리?
6. Tools and Practices : 협업, 결함 관리, 자동화 단위 테스트, 지속적 통합 · 테스트, 자동화 시스템 테스트, 애자일 프로젝트 관리 도구
