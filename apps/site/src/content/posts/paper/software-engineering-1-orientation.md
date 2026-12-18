---
title: '[소공] 1. 소프트웨어 공학이란'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 1
source: paper
date: 2026-09-02
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p01.jpg
---

## 왜 소프트웨어 공학인가

- Software is the business itself : 소프트웨어가 비즈니스를 돕는 것이 아니라 비즈니스 자체
- 성공한 SW 프로젝트는 16% 뿐 (Chaos Report 2022, Pure 기준)
  - 성공의 세 정의 : On time · on budget · on target (Classic) → + 고객 만족 (Pure) → + 조직 가치 (Modern)
  - 대규모 프로젝트 성공률은 6% (Chaos Report 2015), 자주 쓰이는 기능은 20%
- SW 복잡도는 4배, 개발 생산성은 1.5배 증가 (McKinsey 2021)
- 1968년, Software Crisis 를 풀기 위한 접근으로 Software Engineering 이 제안됨

## SW 의 본질적 어려움

[[소프트웨어의 본질적 어려움]]

- Complexity : 내부 구조 자체가 복잡, 이해하기 어려움
- Conformity : 사람 · 다른 시스템 · 환경 · 법규 같은 외부 조건에 맞추어야 함
- Changeability : HW 에 비해 변경이 쉬움 (강점이면서 어려움)
- Invisibility : 가시성이 떨어짐, 진행 상황 · 품질을 직관적으로 파악하기 어려움
- \+ Team-oriented, Intellect-intensive work
  - 여러 사람이 함께 협력 (일하는 절차 · 신뢰 · 의사소통)
  - 창의적 사고와 문제 해결 역량 필요

## 오늘날 SW 의 특징

- 역할 : 비즈니스 지원이 아닌 비즈니스 자체
- 고객 · 사용자의 변화 (세대 변화, Machine customer)
- 이해관계자 (SH) ↑, 개발 복잡도 ↑, 컴퓨팅 환경 복잡도 ↑
- 오픈 아키텍처, SW 플랫폼화 → 생태계 구축
- 유연한 SW, 외부 서비스와의 간편한 통합
- 글로벌화
- 더 빨리, 더 자주 (안정성은 높게)
- \+ AI, Agentic Software (비결정론적)

## 정의

- [[소프트웨어]] : 컴퓨터 프로그램 + 운영 관련 절차 · 문서 · 데이터 [IEEE 610.12-1990]
  - 실행 가능 (executable) + 실행 불가능 (non-executable) 모두 포함 : 글꼴, 그래픽, 오디오 · 비디오, 템플릿, 사전, 문서 등
- [[소프트웨어 공학|SW Engineering]]
  - computer science · 수학의 원리를 적용해 SW 문제에 cost-effective 한 해법을 얻는 공학 [SEI, CMU]
  - SW 의 개발 · 운영 · 유지보수에 systematic, disciplined, quantifiable approach 를 적용하는 것 [IEEE]

## SW 엔지니어링의 활동 : SWEBOK 4.0a

[[SWEBOK]] (Software Engineering Body of Knowledge) 4.0a, IEEE Computer Society 2025

| | | |
|---|---|---|
| 1. SW Requirements | 7. SW Maintenance | 13. SW Security |
| 2. SW Architecture | 8. SW Configuration Management | 14. SWE Professional Practice |
| 3. SW Design | 9. SW Engineering Management | 15. SWE Economics |
| 4. SW Construction | 10. SW Engineering Process | 16. Computing Foundation |
| 5. SW Testing | 11. SW Engineering Models and Methods | 17. Mathematical Foundation |
| 6. SW Engineering Operations | 12. SW Quality | 18. Engineering Foundation |

- 4.0 (2024) : Architecture · Operation · Security 장 추가
- 3.0 (2014) : Agile methods, Software Product line 포함

## SW 생명 주기 (SLC)

[[소프트웨어 생명 주기|SLC (Software Life Cycle)]]

- Concept → Development → Production → Utilization → Support → Retirement
  - Production 부터 Support 까지가 Operation / Maintenance
- DevOps 고리 : Plan → Code → Build → Test (Dev) → Release → Deploy → Operate → Monitor (Ops) → 다시 Plan

## AI 시대의 SW 개발

- AI Copilot 코드 품질 (GitClear 2025, 2020 vs 2024)
  - 복사 · 붙여 넣은 코드 40% 증가, 옮긴 코드 (리팩토링) 61% 감소, 중복 코드 10배 증가
  - AI 도입 25% 증가마다 배포 안정성 7% 감소
- AI-Augmented, AI-native, Agentic SW Development
  - Spec-Driven Development (SDD)
  - Context Engineering
  - Harness Engineering : multi-agent orchestration, guardrails, audit trail, feedback loop, evaluation
  - \+ SW Engineering Fundamentals
