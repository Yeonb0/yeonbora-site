---
title: '[소공] 9. 요구사항 관리와 양방향 추적성'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 9
source: paper
date: 2026-11-25
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p03.jpg
---

## Requirements Management

[[요구사항 관리 (CMMI)|Requirements Management]] : 프로젝트의 product · product component 요구사항을 관리하고, 요구사항과 프로젝트 계획 · work products 사이의 alignment 를 보장

- RM : technical · nontechnical 요구사항을 모두 관리 (조직이 부과한 요구 포함)
  - technical requirements : 획득 · 개발할 product · service 의 속성
- [[요구사항 개발 (CMMI)|RD]] 를 수행하면 거기서 만든 PR · PCR 도 RM 이 관리
- 요구사항을 관리하고, 프로젝트 계획 · 산출물과의 불일치를 식별

| Goal | SP |
|---|---|
| 1. Manage Requirements | 1.1 Understand Requirements |
| | 1.2 Obtain Commitment to Requirements |
| | 1.3 Manage Requirements Changes |
| | 1.4 Maintain Bidirectional Traceability of Requirements |
| | 1.5 Ensure Alignment Between Project Work and Requirements |

- 흐름 : 1.1 · 1.2 → Req → 1.3 · 1.5, Req ↔ Traceability Matrix (1.4)

## SP 1.1 Understand Requirements

- 요구사항 제공자와 의미를 함께 이해
- requirements creep 을 피하려고, 요구를 받을 공식 채널 (official source) 기준을 정함
- 평가 · 인수 기준 (Acceptance Criteria) 이 없으면 검증 부족, 비싼 재작업, 고객 거절
  - Clearly · Properly stated
  - Complete
  - Uniquely identified
  - Consistent with one another (아키텍처 · 품질 속성 우선순위와도)
  - Verifiable (testable) & Traceable
  - Tied to business value
  - Customer priority 가 식별됨

## SP 1.2 Obtain Commitment

- 프로젝트 참여자 (project participants) 로부터 요구사항에 대한 commitment
- 요구 변경 · 새 요구 시 참여자에게 주는 영향을 평가하고, 기존 commitment 변경을 먼저 협상

## SP 1.3 Manage Requirements Changes

요구는 니즈 변화, 작업 진행, 기술 성숙 · 쇠퇴, 표준 변경으로 바뀐다

1. Document all reqs & req changes
2. Maintain req change history (변경 근거 포함)
3. Evaluate impact of req changes (SH 관점, 아키텍처에 영향을 주면 많은 SH 에 영향)
4. Make req & change data available

## SP 1.4 Bidirectional Traceability

[[양방향 추적성|Bidirectional traceability]] : 요구사항과 work products 사이

- Forward : 요구사항 → 설계 → 구현 → 테스트
- Backward : 테스트 → 구현 → 설계 → 요구사항 → 출처
- 요구 변경이 프로젝트 활동 · 산출물에 주는 영향을 평가할 때 특히 필요 (needed when assessing the impact)
- cf.
  - Vertical : 고객 니즈 – 시스템 요구사항 – 설계 – 구현 – 테스트 사이
  - Horizontal : 요구사항 간, 모듈 간
- 요구사항 추적표 예 : 요구사항 ID ↔ Use Case ID ↔ 화면 ID ↔ 설계서 ID ↔ 단위 · 통합 · 시스템 테스트 케이스 ID

```viz se-traceability
caption: 양방향 추적성
```

## SP 1.5 Ensure Alignment

요구사항과 프로젝트 계획 · 산출물의 불일치 (inconsistencies) 를 찾고 corrective actions 를 시작 (initiates)

1. Review : 계획 · 활동 · 산출물이 요구사항 · 그 변경과 일치하는지
2. Identify source of inconsistency
3. Identify changes : 요구사항 baseline 변경에 따라 계획 · 산출물에 필요한 변경
4. Initiate 필요한 corrective actions
