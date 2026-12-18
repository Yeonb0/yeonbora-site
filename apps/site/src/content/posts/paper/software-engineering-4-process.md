---
title: '[소공] 4. 소프트웨어 프로세스와 CMMI'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 4
source: paper
date: 2026-09-30
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p01.jpg
  - raw:paper/se-cheatsheet/p02.jpg
---

## 프로세스

- 프로세스 : 특정 목적을 달성하기 위한 일련의 작업 [IEEE], 결과를 얻기 위해 취하는 일련의 행위. "what you do"
- [[소프트웨어 프로세스|SW Process]] : SW 와 관련 산출물 (설계서 · 테스트 케이스 등) 을 개발 · 유지보수하는 활동 · 방법 · 실천 [SEI]
- 제품 품질 ← 프로세스 품질
  - "SW 제품의 품질은 그것을 개발 · 유지보수하는 프로세스의 품질로 정해진다" (Watts Humphrey)
  - HW 제조 공정 관리에서 온 생각 : 프로세스를 개선해 SW 품질을 개선

## CMMI

[[CMMI]] (Capability Maturity Model Integration)

- 고객 · end user 니즈를 충족하는 품질 있는 제품 · 서비스 개발 활동에 초점을 둔 베스트 프랙티스 집합
- SEI (Software Engineering Institute, 카네기멜론대) 개발
  - 1987 성숙도 설문 (Watts Humphrey) → 1991 CMM v1.0 → 2000 CMMI v1.0 → 2010 v1.3 (agile) → 2018 v2.0 (agile · DevOps · governance) → 2023 v3.0 (Data · Safety · Security · People) → 2026 CMMI AIM (AI Maturity)
- 조직이 가진 SW 프로세스 능력의 성숙도를 단계적으로 제시
- 신뢰 · 일관성 있는 평가의 기본 구조, 조직 개선을 위한 모델. 한 번이 아닌 지속적 개선 활동

| Level | Focus | 수업에서 다루는 Process Area |
|---|---|---|
| 5 Optimizing | Continuous Process Improvement | |
| 4 Quantitatively Managed | Quantitative Management | |
| 3 Defined | Process Standardization | Requirements Development |
| 2 Managed | Basic Project Management | Configuration Management, Measurement and Analysis, Project Monitoring and Control, Project Planning, Process and Product QA, Requirements Management |
| 1 Initial | | |

## 프로세스 표준

- [[SWEBOK]] 4.0a : Agile / DevOps 가 모든 영역에 통합, AI · ML 포함
- [[ISO & IEC TS 33061|ISO/IEC TS 33061:2021]] (구 15504-5) : SW 생명 주기 프로세스 평가 모델
  - Technical Management Processes (MAN) 8 개 : 1. Project Planning (프로젝트 계획) · 2. Project assessment & control (프로젝트 평가 · 통제) · 3. Decision management (의사결정 관리) · 4. Risk management (위험 관리) · 5. Configuration management (형상 관리) · 6. Information management (정보 관리) · 7. Measurement (측정) · 8. Quality Assurance (품질 보증)
  - Technical Processes (TEC) 14 개 : 1. Business or mission analysis (비즈니스 · 임무 분석) · 2. SH needs and req def (이해관계자 필요 · 요구사항 정의) · 3. Sys / SW req def (시스템 요구사항 정의) · 4. Architecture def · 5. Design def · 6. System analysis · 7. Implementation (구현) · 8. Integration (통합) · 9. Verification (검증) · 10. Transition (전환) · 11. Validation (확인) · 12. Operation (운영) · 13. Maintenance (유지보수) · 14. Disposal (폐기)
- ISO/IEC 5338:2023 AI System Life Cycle Processes : TEC 에 지식 획득 · 인공지능 데이터 공학, 지속적인 확인이 더해짐

## 국내 SP 인증 모델

[[SP 인증 모델]] (Software Process) : SW 품질 역량 수준 심사에 쓰는 기준. 5 개 영역, 16 개 평가 항목

| 영역 | 프로세스 | 등급 |
|---|---|---|
| 개발 | 고객 요구사항 관리, 분석, 설계, 구현, 테스트 | 1 |
| 프로젝트 관리 | 프로젝트 계획, 프로젝트 통제, 협력업체 관리 | 2 |
| 지원 | 품질 보증, 형상 관리, 측정 · 분석 | 2 |
| 조직 관리 | 조직 프로세스 관리, 구성원 교육 | 3 |
| 프로세스 개선 | 조직 성과 관리, 문제 해결, 프로세스 개선 관리 | 3 |

- 개발 영역 : 프로젝트 계획에 따라 요구사항 추출 → 분석 · 설계 · 구현 · 테스트
- 프로젝트 관리 영역 : 목표 · 범위 정의 → 계획 수립 → 수행 검토 · 통제
- 지원 영역 : 생명 주기 동안 개발 · 관리 활동을 통제 · 지원

## 분석 vs 설계

- 요구사항 분석 : 시스템이 무엇 (What) 을 해야 하는가
  - 프로세스 분석, 데이터 분석
  - 기능 요구사항, 비기능 요구사항 (효율 · 보안 등), 인터페이스 요구사항 (UI 포함)
- 시스템 설계 : 요구사항을 만족하는 시스템을 어떻게 (How) 구현할까
  - [[아키텍처 설계]] (구조 설계) : 응용 아키텍처, 기반 아키텍처
    - 전체 시스템의 구성 요소와 관계 식별
    - 비기능 요구사항 반영
    - 대안 도출 · 검토, 의사결정 내역 문서화
  - [[상세 설계]] (컴포넌트 설계) : 개별 구성 요소의 내부 구조, 내부 로직 · 인터페이스 정의
  - 데이터 설계, 인터페이스 설계, UI/UX 설계

## SW Testing

- 결함을 발견할 의도로 program 이나 system 을 실행 [The Art of Software Testing, 1979]
- 테스트 대상의 특성을 발견 · 평가하기 위한 활동 [ISO/IEC/IEEE 29119-1:2022]
- 방법
  - [[정적 테스트|Static]] : Review (사람이 검토), Static Analysis (도구)
  - [[동적 테스트|Dynamic]] : Dynamic Analysis, Dynamic Testing
- 수행 관점 : [[검증과 확인]]
  - Verification : solution is built right. 명시된 요구사항 (specified req) 이 충족됐는가
  - Validation : right solution is built. 의도된 사용 (intended use) 이 충족됐는가

### 테스트 단계

| | [[단위 테스트]] | [[통합 테스트]] | [[시스템 테스트]] | [[인수 테스트]] |
|---|---|---|---|---|
| 시점 | 모듈 · 컴포넌트 개발 | 점진적 통합 단계 (0 ~ 100%) | 모든 모듈 통합, 시스템 완성 후 | 시스템 테스트 후, 고객 인수 앞두고 |
| 누가 · 관점 | 개발 당사자 | 개발 조직, 개발자 관점 | 개발 조직, 사용자 관점 | 사용자 (운영자 · 규제 기관 포함), 사용자 · 고객 관점 |
| 환경 | | 개발 · 통합 환경 | 실제 운영과 같거나 유사 | 실제 운영 또는 유사 |
| 초점 | | 기능 단위 완성도, 인터페이스 · 모듈 간 결합이 정상 동작 | 시스템 전체가 요구대로 동작, 기능 + 비기능 (성능 · 보안 · 사용성) | 요구사항 충족, 실사용 적합성, 법 · 규제 준수. 인수 여부 최종 결정 |
