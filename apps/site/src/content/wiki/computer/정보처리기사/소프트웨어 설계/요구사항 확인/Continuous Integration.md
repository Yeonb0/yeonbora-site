---
title: Continuous Integration
aliases: []
tags: []
field: computer
topic: se
course:
  - engineer-cert
source: obsidian
sourcePath: 정보처리기사/소프트웨어 설계/요구사항 확인/Continuous Integration.md
created: 2026-07-30
---
- [[모듈]] 단위 [[개발]] -> 작업 마무리 될 때 통합

### 소프트웨어공학 수업
- 지속적 통합 : 최대 매일 1회 또는 코드 변경마다 코드 통합 · 테스트
- 깨진 빌드 담당자 알림, 테스트 결과 공지
- 주기적 자동 빌드 -> 정적 분석, 코드 리뷰, 동적 자동화 테스트와 연계
- XP practice : task 끝날 때마다 하루에도 여러 번 integrate · build
- 단계적 빌드 : 개발자 빌드 (Private) -> 커밋 빌드 (Team) -> 통합 빌드 (Team Secondary) -> 릴리스 빌드
- [[SBOM]] 생성을 CI/CD Pipeline 에 통합
