---
title: 소프트웨어 생명 주기 V-모델
aliases: []
tags: []
field: computer
topic: se
course:
  - engineer-cert
source: obsidian
sourcePath: 정보처리기사/소프트웨어 개발/애플리케이션 테스트 관리/소프트웨어 생명 주기 V-모델.md
created: 2026-07-30
---
![[image.png]]

- [[단위 테스트|단위 테스트(Unit Test)]]
- [[통합 테스트|통합 테스트(Integration Test)]]
- [[시스템 테스트|시스템 테스트(System Test)]]
- [[인수 테스트|인수 테스트(Acceptance Test)]]

### 소프트웨어공학 수업
- waterfall 의 변형. 개발 활동과 QA 활동의 관계 (요구사항이 늦게 테스트되는 문제)

| 개발 | 테스트 |
|---|---|
| Req Modeling | Acceptance Testing |
| Architectural Design | System Testing |
| Component Design | Integration Testing |
| Code gen | Unit Testing |

- V&V model : [[검증과 확인]] 활동 (Analysis, Demonstration, Review, Testing)
	- Business Req ↔ User Acceptance T, Functional Spec ↔ Performance T · Sys Testing, Design (high) ↔ Integration T, Design (low) ↔ Unit Testing
