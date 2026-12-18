---
title: '[소공] 5. 소프트웨어 생명 주기 모델'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 5
source: paper
date: 2026-10-14
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p02.jpg
---

## SW Life Cycle

- [[소프트웨어 생명 주기|Software Life Cycle]] : SW 제품의 development → operation → maintenance → disposal 동안 수행하는 활동의 순서
  - 사용자 니즈로 시작해 제품을 더 쓰지 않을 때 끝남 [ISO/IEC/IEEE 24765e:2015]
- cf. SDLC (Software Development Life Cycle) : SW 개발 프로세스의 추상화
- 모델 : Code-and-fix, Waterfall, Prototyping, Incremental, Evolutionary, USDP, V model, Agile

## Code-and-Fix

[[Code-and-Fix 모델]] : plan · design · specification 없음, 동작하는 프로그램이 유일한 산출물

- 첫 버전 구현 → 고객이 만족할 때까지 수정 → operation → retirement
- 장점 : 코드로 진척이 빨리 보임, 작은 "proof of concept" 에 쓸 만함
- 단점 : visibility · control 없음, 유지보수 비쌈, large 프로젝트에는 불가

## Waterfall

[[폭포수 모형|Waterfall model]] (Royce, 1970) : step-wise approach, large SW 프로젝트를 위해 제안. Design first, documentation

- Req analysis & specification → Architectural design → Detailed design → Coding → Unit testing → Integration testing → Sys & Acceptance testing
- 장점
  - 이해하기 simple · 쉬움
  - 단계마다 specific deliverables
  - upper management 가 이해하기 좋음
  - 요구사항이 잘 이해되고 risk 가 낮은 작은 프로젝트에 맞음
- 단점
  - 고객이 모든 요구를 처음에 명시하기 어려움, 중간에 고객과 소통 없음
  - 동작하는 시스템이 늦게 나옴, SW 요구사항도 늦게 테스트됨

## Prototyping

[[프로토타입 모형|Prototyping model]] : 고객은 비기술적이고 무엇을 원하는지 모른다는 문제에서 출발

- Req capture → design → Build prototype → Customer 평가 → (반복) → Engineer final product
- Throw-away prototype (cf. Evolutionary prototype)
- 장점 : 잘못된 사용자 요구의 risk ↓, 진척이 보여 관리 ↑, 이른 product marketing
- 단점
  - 불안정 · 대충 구현한 prototype 이 최종 결과가 되기 쉬움
  - 고객 협업 (customer collaboration) 많이 필요
  - 프로젝트가 얼마나 걸릴지 알기 어려움
  - 요구 분석 · 설계 · 고객 평가 없이 code-and-fix 로 돌아가기 쉬움

## Incremental

[[점진적 모델|Incremental model]] : increments 라 부르는 series of releases. 동작하는 시스템이 늦게 나오는 문제를 풂

- 각 increment 마다 operational product 를 delivery, 첫 increment 는 기본 요구의 core product
- 장점
  - 사용자 피드백을 일찍 받음, 고객 니즈를 더 잘 맞춤
  - deadline 까지 전체 구현할 인력이 없을 때 유용
  - increment 로 technical risk 관리
- 단점
  - 모든 increment 에 필요한 common facilities 를 찾기 어려움
  - 새 increment 를 개발하며 1st increment 등 출시분을 maintenance, 그 수정을 지금 개발과 merge 해야 함
  - complete system specification 이 계약에 들어가는 회사 procurement model 과 충돌 (특히 Fixed Cost Contract)

## Evolutionary

[[진화적 모델|Evolutionary model]] : 핵심 요구는 알지만 세부 · 확장은 아직 정해지지 않았을 때. iteration 마다 점점 더 완전한 버전

1. Evolutionary Prototype model : Ver.1 → Ver.2 → … → Ver.N
2. [[나선형 모형|Spiral model]] (Barry Boehm, 1988) : Risk-driven process model
   - Plan → Risk (Prototype 으로 risk ↓) → Dev · Verify → Review 를 반복
   - 장점 : 요구가 불명확한 SW dev 의 반복 성질을 잘 반영, waterfall + prototype 장점 결합
   - 단점 : risk analysis 전문성 필요, model 이해 어려움, 복잡해 professional management 필요 (관리 overhead ↑)

## USDP

[[USDP]] (Unified Software Development Process, Jacobson 1999)

- Use-case driven, architecture-centric, iterative & incremental
- UML 과 맞춤

## V model

[[소프트웨어 생명 주기 V-모델|V model]] : waterfall 의 변형. 개발 활동과 QA 활동의 관계를 보여 줌 (요구사항이 늦게 테스트되는 문제)

| 개발 | 테스트 |
|---|---|
| Req Modeling | Acceptance Testing |
| Architectural Design | System Testing |
| Component Design | Integration Testing |
| Code gen | Unit Testing |

- 가운데 아래 : Executable SW

### V&V model

[[검증과 확인|Verification & Validation]] 활동 : Analysis, Demonstration, Review, Testing

- Verification : Are we building the product right?
- Validation : Are we building the right product?

| 개발 | 짝 테스트 |
|---|---|
| Business Req | User Acceptance T (Maintenance) |
| Functional Specification | Performance T, Sys Testing |
| Design (high) | Integration T |
| Design (low) | Unit Testing |
| Coding | |

- 각 단계 산출물은 Review

## Agile

[[애자일 모형|Agile SW Dev]] : Iterative + Incremental + Evolutionary

- Short cycle : early, concrete, continuing feedback
- Incremental planning, 바뀌는 비즈니스 니즈에 flexible 하게 일정 조정
- Req → Design → Dev → Test → Deploy 를 짧게 반복
- [[타임박스|Timebox]] : 정해진 자원으로 정의된 산출물을 내야 하는 제한된 기간. deadline 은 바꾸지 않고, scope 는 변수, quality 는 절대 변수가 아님
- Methods
  - XP : engineering practices, 자동 테스트, evolutionary design
  - Scrum : agile project management, cross-functional · self-organizing team
  - Lean SW Dev : waste elimination
  - [[DevOps]] : Development + Operations, continuous delivery
- Manifesto (Kent Beck, Martin Fowler 등, 2001)
  - Individuals and interactions over processes and tools
  - Working software over comprehensive documentation
  - Customer collaboration over contract negotiation
  - Responding to change over following a plan

## Dev Process in Practice

- 개발 방식은 프로젝트 계획 단계에서 정하고, 프로젝트 · 제품 특성과 제약에 따라 tailoring
- Waterfall (plan driven) ↔ Hybrid (42%) ↔ Agile (71%)
  %% fixed : 원래 72% (슬라이드는 71%) %%
- Plan-driven : Scope 가 Fixed, Time · Cost 를 추정 / Agile : Time · Cost 가 Fixed, Scope 를 추정

[[계획 주도 개발|Plan-driven dev]] : 전통적 방식

- dev process plan 을 detail 하게 : 무엇을, 누가, 언제까지 + process measure 방법
- repeatability, predictability
- defined, standardized, 점진적으로 개선되는 프로세스
- up front, detailed : 철저한 문서, 미리 정한 아키텍처, 상세 계획 · 역할 · 책임
- 흐름 : Req engineering → Req specification → Design & implementation, Req change request 가 오면 앞 단계로

[[Staged Delivery]] (Steve McConnell)

- SW concept → Req analysis → Architectural Design → Stage 1 : detailed design, code, debug, test, delivery → Stage 2 → … → Stage n

Industrial Case : Waterfall + evolutionary development cycle

- Req Analysis with prototyping → Architectural Design → Evolutionary Dev Cycle (Cycle 1 ~ N : detailed design, code, test) → Integration & Sys Testing → Delivery

개발 방식 선택 시 고려 : 고객 니즈 · 참여 수준, 프로젝트 크기 (복잡도 · 팀 규모 · 기간), 요구사항 모호성, 조직 문화 (관료적 · 권한 위임), 개발자 전문성
