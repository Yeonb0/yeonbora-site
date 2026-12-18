---
title: '[소공] 6. 프로젝트 계획 : 추정 · WBS · 일정 · 위험'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 6
source: paper
date: 2026-10-28
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p02.jpg
---

## Project Planning

[[프로젝트 계획 (CMMI)|Project Planning]] : 프로젝트 활동을 정의하는 계획을 수립 · 유지 (to establish and maintain plans that define project activities)

- planning = estimating, commitments, schedule, risk 관리
  - 작업 산출물 · 작업 속성 추정, 필요한 자원 결정, 약속 (commitment) 협상, 일정 작성, 위험 식별 · 분석
- 계획은 프로젝트 활동을 수행 · 통제 (performing & controlling) 하는 basis
- 요구사항 · 약속 변경, 부정확한 추정, 시정 조치, 프로세스 변경에 따라 진행하며 고친다

| Goal | SP |
|---|---|
| 1. Establish Estimates | 1.1 Estimate Scope of Project |
| | 1.2 Establish Estimates of Work Product & Task Attributes |
| | 1.3 Define Project Lifecycle Phases |
| | 1.4 Determine Estimates of Effort and Cost |
| 2. Develop a Project Plan | 2.1 Establish Budget & Schedule |
| | 2.2 Identify Project Risks |
| | 2.3 Plan Data Management |
| | 2.4 Plan for Project Resources |
| | 2.5 Plan for Needed Knowledge & Skills |
| | 2.6 Plan SH Involvement |
| | 2.7 Establish the Project Plan |
| 3. Obtain Commitment to the Plan | 3.1 Review Plans that Affect the Project |
| | 3.2 Reconcile Work and Resource Levels |
| | 3.3 Obtain Plan Commitment |

- 흐름 : WBS (1.1) → Planning data (1.2 · 1.4) → Project Plans (1.3 · 2.1 ~ 2.7) ← Planning Data (2.3), 3.1 ~ 3.3 으로 commitment

## Goal 1 : 추정

### SP 1.1 범위 추정 : WBS

[[WBS]] (Work Breakdown Structure)

- product, work product, task oriented structure. 관리할 논리적 작업 단위 (work packages) 를 식별 · 조직
- effort, schedule, responsibility 를 할당하는 기준 틀. 계획 · 조직 · 통제의 바탕
- top-level WBS 로 초기 추정을 구조화하고, 프로젝트와 함께 진화
- SP 1.1 순서
  1. Develop WBS : 위험과 완화 작업, 산출물 · 지원 활동, 지식 습득, 형상 관리 · QA · 검증 계획 작업까지 보이게
  2. Define work packages : 프로젝트 작업 · 책임 · 일정을 추정할 만큼 상세하게
  3. 외부에서 획득할 Product · Product Component 식별
  4. 재사용할 work product 식별

PMBOK (Project Management Body of Knowledge) 의 Create WBS : 프로젝트 산출물 · 작업을 더 작고 관리하기 쉬운 구성 요소로 나누는 (subdividing) 프로세스

- WBS : 프로젝트 팀이 수행할 total scope of work 의 hierarchical decomposition
  - work package : WBS 의 가장 낮은 수준, cost · duration 을 추정 · 관리할 수 있는 단위
  - 여기서 work 는 활동 자체가 아니라 활동의 결과인 산출물
- Decomposition : scope · deliverable 을 쪼개 manageable 하게. 분해 수준은 필요한 통제 정도에 따름
- Expert Judgment : 분해에 필요한 정보 분석, 미리 정한 template 형태로 지침 제공
- WBS structure
  - Top-down : 조직별 지침, WBS template 사용 / Bottom-up : subcomponent 통합
  - 2nd level = 생명 주기 phase, 3rd level = product · project deliverable
  - 또는 2nd level = major deliverable

### SP 1.2 크기 추정

- Size : effort · cost · schedule 추정 모델의 주된 입력 (primary input)
- 추정 속성 예 : 코드 라인 수, function points, 요구사항 · 인터페이스 수와 복잡도, 데이터 양, 클래스 · DB 테이블 수, 재사용 코드 양, 팀 velocity, 고객과의 거리 등
- 크기 · 복잡도 결정 방법은 검증된 모델이나 과거 데이터에 기반

### SP 1.3 · 1.4

- 1.3 Lifecycle phases : 평가 · 의사결정을 위한 계획된 기간. dev model 선택 · 정제 (selection and refinement of dev models)
- 1.4 Effort · Cost : 모델 · 과거 데이터로 추정 (하나의 모델에만 의존하지 않음), 2. supporting infrastructure (개발 · 테스트 · 운영 환경) 까지 포함

### SW 사업 대가 산정 가이드

[[소프트웨어 개발비 산정]]

- 구현 단계 (소프트웨어 개발) : 분석 → 설계 → 구현 → 시험 (ISO/IEC 12207 의 개발 공정을 4 단계로)
- 개발비 산정 : 기능 점수 (Function Point) 방식이 원칙 (정통법 · 간이법). 적용이 어려우면 투입 공수 방식
- [[기능 점수 모형|기능 점수 (FP)]] : 사용자 관점에서 측정한 SW 기능의 양 (ISO/IEC 14143 FSM)
  - 사용자가 요구하고 인도되는 기능을 정량적으로 측정 → 개발 · 유지보수 · 운영 비용 산정

    | 구분 | 기능 |
    |---|---|
    | 데이터 | 내부 논리 파일 (ILF), 외부 연계 파일 (EIF) |
    | 트랜잭션 | 외부 입력 (EI), 외부 출력 (EO), 외부 조회 (EQ) |

  - 공급자 관점 X, 수요자 관점 O. 조직 · 기술 · 방법론과 무관하게 일관성 있게 측정, 개발 전에 측정 가능, 전 수명 주기에 걸쳐 측정 가능
  - 예외 (투입 공수) : 홈페이지 디자인 · 콘텐츠, R&D, 내부 처리가 매우 복잡한 SW, 튜닝 · 테스트, 예산 5천만 원 미만
- 소프트웨어 개발 원가 = 개발 규모 × 단가 × 보정 계수 = 기능 점수 × 기능 점수 단가 × 보정 계수
  - 보정 계수 : 사용자가 요구하는 복잡도에 따라
    - FP 규모 : 규모가 생산성에 미치는 영향
    - 연계 복잡성 수준 : 대상 애플리케이션의 연계 기관 수
    - 성능 요구 수준 : 응답 시간 · 처리율
    - 운영 환경 호환성 : 호환성 요구 여부, 플랫폼이 다른 정도
    - 보안성 수준 : 시큐어 코딩, 웹 취약점 · 암호화 점검, 개인정보 보호

## Goal 2 : 계획 수립

Project Plan : 프로젝트 실행을 관리 · 통제하는 공식 승인 문서. 프로젝트 요구사항과 추정에 기반

### SP 2.1 예산 · 일정

1. 주요 milestone 식별
2. 일정 가정 식별
3. 제약 식별
4. 작업 의존 관계 식별 : CPM, PERT 등
5. 예산 · 일정 수립 (management reserve 포함)
6. 시정 조치 기준 수립 : 어디부터가 계획에서 크게 벗어난 것인가

[[마일스톤|Milestone]]

- pre-planned events or points, thorough review of status 가 이루어지는 시점 (event-based 또는 calendar-based)
- 처음과 끝, 중요 업무, 외부 연계 업무 · 산출물, 주요 업적, 단계별 전환 시기, 중간 단계 점검 시점

[[PERT]] (Program Evaluation and Review Technique) : 전체 프로젝트를 끝내는 데 필요한 minimum time 식별

$$
\text{Expected time} = \frac{o + 4m + p}{6}
$$

- o : optimistic estimate, m : most likely estimate, p : pessimistic (worst-case) estimate

[[CPM]] (Critical Path Method) : critical path = 일정 활동의 longest path. 이 경로의 문제는 프로젝트 전체를 지연시킴

[[Gantt Chart]] : 작업을 기간 막대로 나타낸 일정표

### SP 2.2 위험

1. Identify risk : 작업 · 계획에 나쁜 영향을 줄 potential issues, hazards, threats, vulnerabilities (Risk Taxonomy, Checklist, 구조화 인터뷰, 브레인스토밍)
2. Document risk : 영향 · 발생 확률 · 우선순위
3. 관련 SH 와 completeness · correctness 를 review 하고 합의
4. 필요하면 수정

- [[위험 식별|Risk Taxonomy]] (SEI, 1996)
  %% fixed : 원래 Risk Taxatomy %%

### SP 2.3 ~ 2.7

- 2.3 Data management : 프로젝트를 지원하는 모든 문서 (보고서 · 매뉴얼 · 명세 · 회의록 등). Data / Data req should be established, 필요할 때만 수집
  1. privacy and the security
  2. mechanism to archive data and to access archived data
  3. ~ 4. 식별 · 수집 · 배포할 데이터와 접근 요구
  5. require version control or other levels of configuration control
- 2.4 Resources : top-level WBS 를 work package 로 확장, work package 마다 고유 ID 와 WBS dictionary. 프로세스 · 의사소통 · 인력 · 시설 · 장비 요구 결정
- 2.5 Knowledge & Skills : 필요 지식 식별 → 보유 지식 평가 → 사내 · 외부 교육, 채용 등 방법 선택 → 계획에 반영
- 2.6 SH Involvement : senior manager, project manager, practitioner, customer, end-user
- 2.7 Project Plan 수립 : 생명 주기, 작업 · 예산 · 일정, milestone, 데이터 관리, 위험, 자원 · 기술, SH, 인프라를 논리적으로 묶음

## Goal 3 : 약속

- 3.1 프로젝트에 영향을 주는 계획 review : 형상 관리 계획, 배포 계획, 유지보수 계획, QA 계획, 확인 (Test) 계획
- 3.2 Reconcile : 추정과 가용 자원의 차이를 맞춤 (요구 조정 · 연기, 자원 협상, 생산성 향상, 외주, 인력 구성 조정)
- 3.3 Obtain Commitment : 계획을 수행 · 지원할 SH 의 약속을 받음
