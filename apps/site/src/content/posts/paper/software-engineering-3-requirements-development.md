---
title: '[소공] 3. 요구사항 개발과 유스케이스 모델링'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 3
source: paper
date: 2026-09-16
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p01.jpg
  - raw:paper/se-cheatsheet/p02.jpg
---

## 요구사항

- [[요구 사항|요구사항]] : 원하는 행위의 표현. 니즈 + 그에 대한 조건 · 제약 사항 [ISO/IEC/IEEE 29148:2018]
  - 시스템이 사용자에게 무엇 (What) 을 제공해야 하는지 정의. 설계는 어떻게 (How)
- Lessons about requirements
  - 요구사항은 단순히 수집하는 것이 아니다
  - 텔레파시와 투시력으로는 도출되지 않는다
  - Usage 기반 접근이 Feature 기반보다 고객 니즈를 더 잘 만족시킨다

## 요구사항 개발 (RD)

[[요구사항 개발 (CMMI)|Requirements Development]] : customer · product · product component 요구사항 (CR · PR · PCR) 을 elicit, analyze, establish

- Customer needs, expectations, constraints → prioritized CR
- Functional 요구사항 · QA (Quality Attribute) 요구사항 → PR · PCR
- 흐름 [ISO/IEC 25000 series]
  - SH needs & expectations (Stated · Implied · Unaware)
  - → SH 요구사항 정의 프로세스 → SH Req : 모든 관련 SH 로부터 도출
  - → 요구사항 분석 프로세스 → Sys Req : 정형화된 시스템 요구사항과 제약

| Goal | SP |
|---|---|
| 1. Develop CR | 1.1 생명 주기 모든 단계의 SH needs · 기대 · 제약 · 인터페이스 도출 (Elicit Needs) |
| | 1.2 SH Needs → 우선순위가 매겨진 CR |
| 2. Develop PR | 2.1 CR 에 기반한 PR · PCR 수립 · 유지 |
| | 2.2 컴포넌트마다 요구사항 할당 (Allocate PCR) |
| | 2.3 인터페이스 요구사항 (IR) 식별 |
| 3. Analyze · Validate Req | 3.1 운영 개념 · 시나리오 수립 |
| | 3.2 필요한 기능 · QA 정의 |
| | 3.3 요구사항이 필요 · 충분한지 분석 |
| | 3.4 SH 니즈와 제약의 균형 분석 |
| | 3.5 최종 사용자 환경에서 의도대로 동작할지 검증 (Validate) |

- 흐름 : SH Needs (1.1) → CR (1.2) → PR · PCR · IR (2.1 ~ 2.3) → 3.1 ~ 3.5 분석 · 검증
- 분석 산출물 예 : 사용자 요구사항 정의서, 유스케이스 명세서, 요구사항 추적표

### Product lifecycle

[[제품 생명 주기|Product lifecycle]] : 제품 · 서비스를 구상한 때부터 더 이상 쓸 수 없을 때까지의 단계

1. Concept and vision
2. Feasibility
3. Design / development
4. Production
5. Phase out

### 이해관계자 (Stakeholder)

[[이해관계자]] : 결과에 영향을 받거나 책임이 있는 그룹 · 개인

- Customers : 제품을 인수하거나 대금 지불을 결정
- End users : 제품을 실제로 사용
- Suppliers, Maintainers, Operators, Developers, Regulatory bodies 등

### Stated, Implied, Unaware

[[카노 모델|Kano Analysis]] : 가로축 성능 (충족도), 세로축 만족

- Spoken · Measurable : 성능에 비례해 만족 (일차원)
- Unspoken · taken for granted : 충족돼도 만족은 그대로, 안 되면 불만 (기본)
- Unspoken · unexpected : 충족되면 크게 만족 (매력)

## 니즈 도출 기법

- 문서 · 표준 · 명세서에서 추출 (Source 에서 뽑기)
- Reverse engineering (레거시 제품)
- 설문 · Interview · 시나리오
- 기존 제품 · 환경 · 업무 흐름 Observation
- Walkthrough, 최종 사용자 작업 분석
- Market surveys
- Brainstorming
- 이해관계자와 품질 속성 도출 워크숍
- Use case · User story
- Prototype · model
- 작은 incremental vertical slice 제공, 중간 리뷰, 고객 만족도 조사, Beta testing

[[브레인스토밍]] · 브레인라이팅

- Brainstorming : 수량에 집중, 판단 · 비판하지 않기, 특이한 아이디어 놓치지 않기, 조합 · 개선
- 6-3-5 Brainwriting : 6명이 5분마다 3개씩 적고 옆 사람에게 넘겨 앞 사람 아이디어를 발전

## 시스템 컨텍스트 다이어그램

[[시스템 컨텍스트 다이어그램|System Context Diagram]] : 시스템의 환경, 곧 시스템 경계를 보여 준다

- 원 : 개발할 시스템 (System under development)
- 화살표 : Data flow, 반드시 단방향 (양방향이면 화살표 둘)
- 네모 : External Entity (사람 · 역할 · 외부 시스템 · 디바이스)

## 요구사항 유형

- [[기능 요구 사항|Functional requirements]]
- [[비기능 요구 사항|Quality attribute requirements]] (Non-functional) : [[ISO & IEC 25010]] 품질 모델 사용
  - 사용자 유형을 나눠 품질 특성별로 도출 : Primary user (주 목표를 위해 상호작용), Secondary user (콘텐츠 제공자 · 관리자 · 유지보수자 등), Indirect user (결과만 받음)
  - Use case · 기능 요구사항마다 품질 요구사항 도출 (예 : 디지털 키 원격 잠금 ≤ 5초, 2FA 필요)
- Constraints : legal, technical, development, design, operational
- External Interfaces : User · Organization · Role, Other system · Device

[[시스템 요구 사항|System Requirements]] 분류

- System Req
  - SW Req
    - SW PR
      - Inherent Property Req
        - Functional Req
        - SW Quality Req : Quality in use Req, External QR, Internal QR
      - Assigned Property Req : 가격 · 납기 · 공급자 같은 관리 요구사항
    - SW development Req : 개발 프로세스 · 개발 조직 요구사항
  - Other System Req : HW, 데이터, 기계 부품, 사람의 업무 프로세스

## 요구사항 검토 · 우선순위

[[요구 사항 검증|Requirements Review]]

- Complete : 빠진 것 없음
- Correct : 틀린 것 없음
- Consistent : 충돌 없음
- Unambiguous
- Feasible
- Verifiable

[[MoSCoW]] Prioritization

- Must have : 없으면 제품이 동작하지 않거나 릴리스가 쓸모없어짐
- Should have
- Could have : 없어도 제품은 동작
- Will not have (this time) : scope creep 방지

## 유스케이스 모델링

### Use Case vs User Story

- [[유스케이스|Use Case]]
  - actor 와 system 이 goal 을 이루기 위해 나누는 conversation
  - system 이 수행하는 a sequence of actions, 특정 actor 에게 observable result of value 를 냄
  - actor 가 goal 을 이루도록 돕는 성공 · 실패 scenario 의 모음
- [[사용자 스토리|User Story]] : persona 관점에서 사용자 요구를 짧게 설명
  - As a (Role) I can (Action) So that (Goal 달성)
  - 예 : 사용자로서 내 계좌 · 카드 정보를 한 화면에서 조회할 수 있다, 전체 자산 현황을 쉽게 파악하기 위해

### Actor

[[액터|Actor]] : 시스템과 interface 하는 모든 것

- 각 actor 는 특정 role 을 정의
- 시스템의 일부가 아님, 항상 external
- 예 : Person / Organization (Role), Computer System, HW device
- Primary Actor : 시스템 서비스로 goal 을 만족, 상호작용을 시작함
- Supporting Actor : 개발 대상 시스템에 서비스를 제공
- 찾는 질문 : 누가 쓰나, 어떤 시스템이 쓰나, 누가 정보를 받나, 정해진 시간에 자동으로 일어나는 일이 있나

### 작성 과정

1. System Boundary 선택 : 무엇이 안 (만들 것) 이고 무엇이 밖 (interface 할 것) 인가
2. Primary Actor 식별
3. Primary Actor 의 user goal 식별 (Actor-Goal List)
4. user goal 을 만족하는 UC 식별 : goal 하나에 UC 하나, 이름도 goal 과 비슷하게
5. 각 UC 의 scenario 와 supporting section 작성

- [[유스케이스 다이어그램|Use case Diagram]] 은 Actor-Goal List 와 함께 그린다
- Use case 는 그림이 아니라 글 (text document) 이다

### Use Case Description

[[유스케이스 명세서|UC Description]]

1. UC Name : Actor-Goal 마다 하나
2. Primary Actor
3. SH and Interests : SH 의 관심을 만족하는 행동만 담는다
4. Precondition : 시나리오 시작 전에 항상 참인 것
5. Postcondition : 성공적으로 끝났을 때 참이어야 하는 것
6. Main Success Scenario (Basic Flow) : Happy path, 보통 분기 없음
   - Actor action ↔ System responsibility 로 나눈 conversational format (Two-Column)
7. Extensions (Alternative Flow) : 성공 · 실패 분기, 조건 + 처리. 끝나면 기본 흐름으로 합류
   - 찾는 법 : 이 시점에 다른 행동이 가능한가, 잘못될 수 있는가, 아무 때나 일어날 수 있는가 (취소 · 잘못된 데이터 · 시스템 다운 등)
8. Special Req : non-functional, quality, design 제약

### UC Review · Advanced UCM

- UC Review
  - EBP (Elementary Business Process) Test : 한 사람이 한 장소 · 한 번에 비즈니스 이벤트에 대응해 하는 작업
  - Size Test : UC 는 단일 단계가 아니라 보통 여러 단계
- Advanced UCM : 중복을 줄이는 구성 방법. 요구사항은 정리가 아니라 글로 명세한다
  - include : 여러 UC 에 공통인 부분 행동을 subfunction UC 로 분리
  - extend : base UC 를 고치지 않고 조건부로 기능 · 변형 추가 (extension point)
