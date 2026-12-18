---
title: '[소공] 10. 형상 관리 · 품질 보증 · 측정 분석 · 공급망'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 10
source: paper
date: 2026-12-02
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p04.jpg
---

## Configuration Management

[[형상 관리|Configuration Management]] : configuration identification, configuration control, configuration status accounting, configuration audits 로 work product 의 integrity 를 수립 · 유지

- 특정 시점의 baseline 을 이루는 work products 의 형상 식별
- configuration items 의 변경 통제
- 형상 관리 시스템으로 work product 를 build (또는 build 명세 제공)
- baseline 의 integrity 유지
- 개발자 · end user · 고객에게 정확한 상태와 현재 형상 데이터 제공

| Goal | SP |
|---|---|
| 1. Establish Baselines | 1.1 Identify Config Items : 변경 영향 분석 |
| | 1.2 Establish Config Man Sys |
| | 1.3 Create or Release Baselines |
| 2. Track and Control Changes | 2.1 Track Change Requests |
| | 2.2 Control Config Items : 변경의 의도하지 않은 효과 검토 |
| 3. Establish Integrity | 3.1 Establish Config Man Records |
| | 3.2 Perform Config Audits |

- 흐름 : Change Request DB (1.2 · 2.1) → Config Man Sys (1.1 · 2.2) → Reports & Records (1.3 · 3.1) → Audit Results (3.2)
- 2.1 : 새 · 바뀐 요구뿐 아니라 실패 · 결함도. 영향 분석, SH 검토 · 합의, 종료까지 상태 추적
- 2.2 : 각 CI 형상 추적, 새 형상 승인, baseline 갱신
- 3.1 : revision history, change log, change request 기록, CI 상태 (not ready, test, build, production, deprecated, decommissioned)

필요성 : 시스템 테스트 통과 후 · 릴리스 후 개발자가 임의로 코드를 바꾼다면? 구현 끝났는데 DBA 가 스키마를 바꾼다면? 오픈 API 스펙을 공지 없이 바꾼다면?

### Baseline

[[베이스라인|Baseline]] : formally reviewed and agreed on, 이후 개발의 basis. change control procedures 로만 변경 가능 [CMMI, IEEE]

### Configuration Items

[[형상 항목|Identification of Config Items]] : 고객에게 가는 products + 내부 산출물 · 획득한 것 · 도구

- Requirements, Design Specification, Data model · DB 스키마, Interface description
- Source Code, Test Specification, Test tools and Test scripts
- Tool configurations, Compiler (빌드 · 패키징 도구와 환경), Build script (배포 파이프라인, 예 Jenkins)
- plans, user stories, iteration backlogs, product backlogs
- libraries, binaries, files

### Audit

[[형상 감사|Audit]] (SP 3.2)

- Functional Config Audit : completeness, 명시된 요구사항이 모두 achieved
- Physical Config Audit : 제품이 제대로 assembled 되는지 assess
- Config Management Audit : 형상 관리 record & item 이 complete, 정확, consistent

## Change Control Process

[[변경 통제 절차|Change Control Process]] (Pressman)

1. Need for change is informed
2. Change request from user
3. Developer evaluates
4. Change report is generated
5. Change control authority decides
   - 거절 : Change request is denied → User is informed
   - 승인 : Request is queued for action, ECO (Engineering Change Order) generated
6. Assign individuals to config objects
7. "Check out" config objects (items)
8. Make the change
9. Review (audit) the change
10. "Check in" the config items that have been changed
11. Establish a baseline for testing
12. Perform QA and testing activities
13. "Promote" changes for inclusion in next release (revision)
14. Rebuild appropriate version of software
15. Review (audit) the change to all config items
16. Include changes in new version
17. Distribute the new version

- 국내 예 : 단계별 업무 완료 → 베이스라인 설정 → (고객 · 개발자) 변경 요청 → 변경 심사 (영향 평가) → 변경 실시 → 변경 확인 / 공지

```viz se-change-control
caption: 변경 통제 절차 17단계
```

## Version Control System

[[버전 관리 시스템|Version control system]] : 소프트웨어 프로세스에서 만들어지는 configuration objects 의 여러 버전을 관리

1. Project database (repository) : 모든 config objects 저장
2. Version management : 모든 버전 저장 (또는 차이로 구성)
3. Make facility : config objects 를 모아 specific version of SW 를 구성
4. Issue tracking (bug tracking) : config object 별 이슈 상태 기록 · 추적

## 개발 생명 주기에 따른 형상 통제

- Baseline 수립 시기? 변경 의사결정 주체? (요구사항 명세, 소스 코드, Public API)
- NPD (New Product Dev) Mechanism

| 단계 | 승인 · 리뷰 |
|---|---|
| Product Planning | PCA (Product Concept Approval) |
| Development Planning | DIA (Dev Investment Approval) |
| Development Materialization | IPA (Implementation Plan Approval) |
| Design Verification | DRR (Design Readiness Review), DVR (Design Verification Review) |
| Product Validation | PVR (Product Validation Review) |
| Product Readiness | PRA (Product Readiness Review) |
| Production | SRA (Ship Release Approval), PDA (Product Discontinuance Approval) |

- 체계 개발 : SRR → SFR → SSR → PDR → CDR → TRR ([[마일스톤]])

## 단계적 빌드 · CI

단계적 빌드

- 개발자 빌드 : Developer, Individual, Private Build
- 커밋 빌드 : Commit, Team Build
- 통합 빌드 : Integration, Team Secondary Build
- 릴리스 빌드 : Release build

[[Continuous Integration|Continuous Integration (CI)]] : 지속적 통합

- 최대 매일 1회 또는 코드 변경마다 코드 통합 · 테스트
- 깨진 빌드는 담당자에게 알림, 테스트 결과 공지
- 주기적 자동 빌드 → 정적 분석, 코드 리뷰, 동적 자동화 테스트와 연계해 확장

## SBOM · Supply Chain

[[SBOM]] (SW Bill Of Materials, 소프트웨어 자재 명세서)

- list of uniquely identified SW items (supply chain 출처, version, license · copyright data, security data)
- SW 를 구성하는 모든 오픈소스, 서드파티 lib, 모듈과 의존 관계를 기록한 명세서
- 조직이 SW 요소를 추적, 취약점 파악, 위험 완화하도록 도움
- SBOM 생성을 CI/CD Pipeline 에 통합
- AI-BOM : 모델, 데이터셋, 학습 과정까지 기록

[[소프트웨어 공급망|SW Supply Chain]] : SW artifacts 를 create, transform 하고 quality · policy conformance 를 assess 하는 collection of steps

[[SLSA]] (Supply-chain Levels for SW Artifacts, "salsa")

- 빌드할 때 "무엇을, 어디서, 어떻게" 만들었는지 기록한 서명된 증명서
- 공급망 전반에서 아티팩트 무결성 보호, 출처 증명. 받는 쪽에서 검증해 거부

## Process and Product Quality Assurance

[[프로세스 및 제품 품질 보증 (CMMI)|PPQA]]

| Goal | SP |
|---|---|
| 1. Objectively Evaluate Processes and Work Products | 1.1 Objectively Evaluate Processes |
| | 1.2 Objectively Evaluate Work Products & Services |
| 2. Provide Objective Insight | 2.1 Communicate & Resolve Noncompliance Issues |
| | 2.2 Establish Records |

- 흐름 : 1.1 · 1.2 → Reports & Records ← 2.2, 2.1 → SH

```viz se-ppqa-flow
caption: PPQA 흐름
```

## Measurement and Analysis

[[측정 및 분석 (CMMI)|MA]]

| Goal | SP |
|---|---|
| 1. Align Measurement and Analysis Activities | 1.1 Establish Measurement Objectives |
| | 1.2 Specify Measures |
| | 1.3 Specify Data Collection and Storage Procedures |
| | 1.4 Specify Analysis Procedures |
| 2. Provide Measurement Results | 2.1 Obtain Measurement Data |
| | 2.2 Analyze Measurement Data |
| | 2.3 Store Data and Results |
| | 2.4 Communicate Results |

- 흐름 : Info needs → 1.1 → Measurement Objectives (2.1) ↔ 1.2 · 1.3 → Measurement repository → 2.2 → Measurement Results (1.4 · 2.3) → 2.4 → Info needs

```viz se-ma-flow
caption: MA 흐름
```
