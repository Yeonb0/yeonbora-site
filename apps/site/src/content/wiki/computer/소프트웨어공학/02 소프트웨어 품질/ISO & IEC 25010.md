---
title: ISO & IEC 25010
aliases: [ISO/IEC 25010, 제품 품질 모델, Product Quality Model]
tags: []
field: computer
topic: se
source: paper
created: 2026-09-09
---

- 제품 품질 모델. [[ISO & IEC 9126]] 을 이은 표준 (2011 SQuaRE -> 2023 개정)
- 2023 : 주특성 9 개, 부특성 40 개. (변경) 2011 에서 이름 · 정의 바뀜, (신규) 새로 생김

| 주특성 | 뜻 | 부특성 |
|---|---|---|
| Functional Suitability | 명시적 · 암묵적 요구 충족 | completeness, correctness, appropriateness |
| Performance Efficiency | 시간 · 처리량 만족, 자원 효율 | Time behavior, Resource utilization, Capacity |
| Compatibility | 정보 교환 · 환경 공유 | Co-existence, Interoperability |
| Interaction Capability (변경) | UI 로 상호작용해 작업 완료 | Appropriateness recognizability, Learnability, Operability, User error protection, User engagement (변경), Inclusivity (신규), User assistance (변경), Self-descriptiveness (신규) |
| Reliability | 중단 · 실패 없이 수행 | Faultlessness (변경), Availability, Fault tolerance, Recoverability |
| Security | 보호 · 방어 | Confidentiality, Integrity, Non-repudiation, Accountability, Authenticity, Resistance (신규) |
| Maintainability | 효과적 · 효율적 수정 | Modularity, Reusability, Analysability, Modifiability, Testability |
| Flexibility (변경) | 요구 · 맥락 · 환경 변화에 적응 | Adaptability (변경), Scalability (신규), Installability, Replaceability |
| Safety (신규) | 인명 · 건강 · 재산 · 환경 위협 회피 | Operational constraint, Risk identification, Fail safe, Hazard warning, Safe integration |

- [[비기능 요구 사항]] 도출에 사용
