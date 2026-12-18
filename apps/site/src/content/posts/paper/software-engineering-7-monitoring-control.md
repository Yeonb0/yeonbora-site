---
title: '[소공] 7. 프로젝트 감시와 통제'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 7
source: paper
date: 2026-11-11
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p03.jpg
  - raw:paper/se-cheatsheet/p04.jpg
---

## PMBOK

[[PMBOK]] (Project Management Body of Knowledge)

- PMI 에서 배포한 프로젝트 관리 지식 체계 지침서, PMP (PM Professional) 자격 시험 운영
- 6th (2017) 의 10 개 관리 영역

| 영역 | 프로세스 |
|---|---|
| 통합 관리 | 다양한 요소를 통합 : 착수, 관리 계획, 실행 지시, 모니터링 · 통제, 통합 변경 통제, 종료 |
| 범위 관리 | 계획, 요구사항 수집, 범위 정의, WBS 작성, 범위 검증 · 통제 |
| 일정 관리 | 계획, 활동 · 순서 정의, 활동 자원 산정, 기간 산정, 일정 개발 · 통제 |
| 원가 관리 | 계획, 원가 산정, 예산 결정, 통제 |
| 품질 관리 | 계획, 품질 보증 수행, 품질 통제 |
| 자원 관리 | 인적 · 물적 자원 관리 계획, 팀 확보 · 개발 · 관리 |
| 의사소통 관리 | 계획, 관리, 통제 |
| 위험 관리 | 계획, 위험 식별 · 분석, 대응 계획 수립, 통제 |
| 조달 관리 | 계획 수립, 수행, 통제, 종료 |
| 이해관계자 관리 | 식별, 관리 계획, 실행 및 통제 |

- 7th (2021) : 프로세스 중심에서 가치 · 성과 중심으로 (12 원칙, 8 성과 영역)

## Control · Monitoring

- Control : actual ≠ expected 일 때 corrective action [ISO/IEC/IEEE]. actual vs planned 를 비교하고 편차 · 추세를 분석해 시정 조치 [PMBOK]
- Monitoring : system · process · activity 의 상태를 판단

## Project Monitoring and Control

[[프로젝트 감시 및 통제 (CMMI)|PMC]] : 프로젝트 진척을 이해해서 계획에서 크게 벗어나면 적절한 corrective action 을 하도록

- 문서화된 project plan 이 basis
- work product · task 속성, effort, cost, schedule 을 milestone · WBS 통제 수준에서 계획과 비교
- 진척의 visibility → 제때 시정 조치. 해결하지 않으면 목표를 못 이루는 편차가 significant

| Goal | SP |
|---|---|
| 1. Monitor the Project Against Plan | 1.1 Monitor Project Planning Parameters (size · effort · schedule · 자원 · 예산) |
| | 1.2 Monitor Commitments |
| | 1.3 Monitor Project Risks |
| | 1.4 Monitor Data Management |
| | 1.5 Monitor SH Involvement |
| | 1.6 Conduct Progress Reviews |
| | 1.7 Conduct Milestone Reviews |
| 2. Manage Corrective Action to Closure | 2.1 Analyze Issues |
| | 2.2 Take Corrective Actions |
| | 2.3 Manage Corrective Actions (완료 · 효과 확인) |

- 흐름 : 1.1 ~ 1.7 이 Project Plans 와 비교 → Issues and Corrective actions → 2.1 ~ 2.3

### Corrective Actions

[[시정 조치|Corrective Actions]] : 일정 지연 시 조치 활동

- Fast tracking : 순차로 계획한 활동을 병렬로 수행해 전체 기간 단축
- Crashing : 추가 자원 투입으로 특정 활동 기간 단축

### Risk vs Issue

[[리스크와 이슈|Risk vs Issue]]

| Risk | Issue |
|---|---|
| Proactive | Reactive |
| 불확실성. 일어나면 목표에 긍정 · 부정 영향 | 이미 발생한 상황 |
| 발생 가능성 / 영향도 분석 | 영향 분석, (근본) 원인 분석 |
| Risk 대응 방안 계획 : 수용 · 회피 · 완화 · 전가 | 시정 조치 방안 수립 / 이행 |
| 지속적 식별 · 모니터링 | |

- 이슈 관리 대장, 리스크 관리 대장 (ID, 제목, 범주, 등급, 발생 가능성, 영향, 접근 방안, 담당자 등) 으로 관리

[[리스크 대응 전략|리스크 접근 방안]]

| 접근 방안 | 설명 | 대처 |
|---|---|---|
| 회피 (Avoidance) | 리스크 영향 ↑ 이면 계획 변경으로 발생 가능성 자체를 없앰 | 자원 · 시간 추가 확보, 엄격한 하위 계약 체결 |
| 완화 (Mitigation) | 수용 가능한 수준까지 완화 | 발생 확률 ↓ (자원 · 시간 추가 투입) / 영향도 ↓ (하위 시스템 반복 설계) |
| 수용 (Acceptance) | 리스크가 발생하면 수용. 관리 X 는 아님 | 적극적 (Contingency Plan 수립) / 소극적 (현실화되면 대처) |
| 전가 (Transfer) | 제3자에게 책임 · 결과를 넘김 | 보증 / 보험, Outsourcing |

## 진척률

[[프로젝트 진척률]] : WBS 최하위 task (work package) 에 진척률을 입력해 상위로 집계 → 각 phase · 전체 진척률

$$
\text{진척률} = \frac{\sum_{i=1}^{\text{total task}} \%\,\text{complete}_i}{\text{task 수}}
$$

- 고려 사항 : 모든 task 가 식별됐나? task 별 비중 (effort · 기간) 이 다르지 않나? 90% syndrome
- 가중치 적용 : 상위 레벨에 가중치 (예 : 분석 / 설계 / 구현 / 전개), 필요하면 하위에도. 최하위부터 가중치로 sum-up 하려면 모든 task 가 식별돼야 함

$$
\text{가중 진척률} = \sum_i w_i \times \text{진척}_i
$$

- 진척률 기준 · 완료 기준 정의 : 담당자 판단의 임의 값은 객관성 · 신뢰성 문제
  - 0/100 rule : task 가 끝나야 100
  - 50/50 rule : 일단 시작하면 50
  - 세분화 예 : 코딩 · 단위 시험 완료 50, PL 검토 70, 테스트 팀 검증 100
- 개발 활동별로 진척률 기준 정의 (설계 단계 인터페이스 설계는 전체 인터페이스 건수 기준, 구현은 프로그램 목록별로 추적)

## Progress Review · Milestone Review

- Progress Review : 관련 SH 에게 계속 알리는 리뷰, 비공식일 수 있음
- Milestone Review : 프로젝트 계획 때 정하는 보통 formal 한 리뷰. thorough review of status 로 SH 요구가 얼마나 충족되는지 확인
- 둘을 한 리뷰로 할 수도 있음

[[마일스톤]] 예 (국방 연구소, 체계 개발)

| 단계 | 리뷰 |
|---|---|
| 체계 요구사항 분석 | SRR (System Requirement Review) |
| 체계 구조 설계 | SFR (System Functional Review) |
| SW 요구사항 분석 | SSR (Software Specification Review) |
| SW 구조 설계 | PDR (Preliminary Design Review) |
| SW 상세 설계 | CDR (Critical Design Review) |
| SW 구현 → SW 통합 및 시험 → 체계 통합 및 시험 | TRR (Test Readiness Review) |
