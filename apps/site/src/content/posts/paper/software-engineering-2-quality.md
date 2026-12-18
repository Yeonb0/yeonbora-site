---
title: '[소공] 2. 소프트웨어 품질과 품질 모델'
field: computer
context: course
course: 소프트웨어공학
topic: se
series: 소프트웨어공학
step: 2
source: paper
date: 2026-09-09
tags: [software-engineering]
draft: true
review: pending
scans:
  - raw:paper/se-cheatsheet/p01.jpg
---

## 정의

- [[소프트웨어|SW]] : 컴퓨터 프로그램 + 사용 · 운영을 위한 문서 + 데이터 (구조) [IEEE 828:2012]
  - executable + non-executable (글꼴, 그래픽, 오디오 · 비디오 파일, DB 레코드 등)
- SW Product : 컴퓨터 프로그램, 실행 절차, 관련 문서 · 데이터 [ISO/IEC 12207:2008]
- 품질의 두 관점
  - Juran : Quality is fitness for use, 사용 용도에 대한 적합성
  - Crosby : Quality is conformance to requirements, 요구사항에 대한 부합성 (무결점 Zero Defects 강조)
- [[소프트웨어 품질|Quality]] : 제품 · 서비스 · 시스템 · 컴포넌트 · 프로세스가 고객 및 사용자의 필요 · 기대 사항 · 요구사항을 충족할 수 있는 능력 [ISO/IEC/IEEE 24765:2017]
- Product Quality (System · SW Quality) : 시스템 또는 컴포넌트가 명시된 조건에서 사용될 때 명시적 / 암묵적 품질 니즈를 충족해 가치를 제공할 수 있는 정도 [ISO/IEC 25002:2024]
  - 요구사항만 충족하면 고품질로 보지 않는다. 기대 충족 + 초과 달성해야 고품질

## 표준

- [[표준 (Standard)|Standard]] : 합의로 만들고 공인 기관이 승인한 문서. 공통 · 반복 사용을 위해 활동이나 그 결과에 대한 rules, guidelines, characteristics 를 제공한다 [ISO/IEC]
- 이점
  - efficiency ↑, cost ↓
  - product safety ↑, product-liability risk ↓
  - easier market access, global market access (기술의 공용어)
  - customer trust ↑ (품질 · 최소 기준 준수)
  - complicated contract negotiations ↓

## 품질 모델 표준

- [[ISO & IEC 9126|ISO/IEC 9126]] (1991, 2001) : SW Engineering - Product Quality
- ↓ ISO/IEC 25010:2011 : System and SW Quality Requirements and Evaluation (SQuaRE)
- ↓ 지금
  - ISO/IEC 25010:2023 : Product Quality Model
  - ISO/IEC 25019:2023 : Quality-in-use Model
  - ISO/IEC 25011:2017 : Service Quality Model
  - ISO/IEC 25012:2008 : Data Quality Model

## 제품 품질 : ISO/IEC 25010:2023

[[ISO & IEC 25010|ISO/IEC 25010]] : 주특성 9개, 부특성 40개. (변경) 은 2011 판에서 이름 · 정의가 바뀐 것, (신규) 는 새로 생긴 것.

- Functional Suitability : 사용자의 명시적 · 암묵적 요구 충족
  - Functional completeness : 명시된 작업 · 사용자 목적을 모두 포괄하는 기능 제공
  - Functional correctness : 정확한 결과 제공 (precision 포함)
  - Functional appropriateness : 작업 달성에 충분하고 필수적인 단계만 제공
- Performance Efficiency : 명시된 조건에서 시간 · 처리량 기준 만족, 자원을 효율적으로 사용
  - Time behavior : 응답 시간 · 처리량
  - Resource utilization : 지정된 자원량 (CPU, 메모리, 저장소, 네트워크, 에너지, 종이 등) 이하로 사용
  - Capacity : 최대 한계 (저장 항목 수, 동시 사용자 수, 대역폭, 거래 처리량, DB 크기) 충족
- Compatibility : 다른 제품과 정보 교환 · 같은 환경과 자원 공유
  - Co-existence : 자원 · 환경을 공유해도 다른 제품에 해 없이 기능 수행
  - Interoperability : 다른 제품과 정보를 교환하고 서로 활용 (데이터 변환 포함)
- Interaction Capability (변경) : 사용자가 UI 로 시스템과 상호작용하며 의도한 작업 완료
  - Appropriateness recognizability : 사용자가 제품이 자기 요구에 맞는지 인식 (데모, 튜토리얼, 홈페이지 안내)
  - Learnability : 정해진 시간 안에 기능을 학습
  - Operability : 쉽게 조작 · 제어 (Undo, 파일로 대량 입력, 마우스 · 터치펜 · 음성 등 다양한 interface)
  - User error protection : 조작 오류 방지
  - User engagement (변경) : 흥미롭고 동기를 주는 방식으로 지속적 상호작용 유도
  - Inclusivity (신규) : 연령 · 능력 · 문화 · 언어 · 성별 · 경제 상황 등 다양한 배경의 사람이 사용
  - User assistance (변경) : 가장 넓은 범위의 특성 · 능력을 가진 사람이 목표 달성 (언어 · 시력 · 청력, 재난 · 저전력 · 비행기 모드 같은 상황 변화까지 고려)
  - Self-descriptiveness (신규) : 과도한 상호작용 · 외부 도움 없이 기능 · 사용법을 바로 알 수 있게 정보 제공
- Reliability : 명시된 기간 동안 중단 · 실패 없이 기능 수행
  - Faultlessness (변경) : 정상 운영에서 결함 없이 수행
  - Availability : 필요할 때 작동 · 접근 가능 (결함 없음 + 결함 허용 + 복구의 결합, 이중화 · 자동 장애 전환)
  - Fault tolerance : HW · SW 결함이 있어도 의도대로 작동 (네트워크가 나쁘면 화질을 낮추고 재생은 유지)
  - Recoverability : 중단 · 실패 시 데이터를 복구하고 원하는 상태를 재구성
- Security : 정보 · 데이터를 보호하고 악의적 공격 방어
  - Confidentiality : 인가된 사용자만 접근
  - Integrity : 무단 수정 · 삭제로부터 보호
  - Non-repudiation : 사건 · 행위가 일어났음을 증명, 부인 불가
  - Accountability : 행위를 그 엔티티로 고유하게 추적 (관리자 로그인 기록, 작업 로그)
  - Authenticity : 주체 · 자원의 신원이 주장된 대로임을 증명
  - Resistance (신규) : 공격 중에도 운영 지속 (랜섬웨어 공격 중에도 중요 서비스 유지)
- Maintainability : 유지보수자가 효과적 · 효율적으로 수정
  - Modularity : 한 구성 요소의 변경이 다른 요소에 주는 영향 제한
  - Reusability : 여러 시스템에서 자산으로 활용
  - Analysability : 변경 영향 · 실패 원인 · 수정할 곳을 진단 (로그, 자동 진단)
  - Modifiability : 품질 저하 · 결함 없이 변경
  - Testability : 요구사항 충족 여부를 판단할 객관적 테스트를 설계 · 수행
- Flexibility (변경) : 요구사항 · 사용 맥락 · 환경 변화에 적응
  - Adaptability (변경) : 다른 HW · SW · 운영 환경에 맞게 전환 (개인화, 수중 · 우주, 배터리 부족, 오프라인)
  - Scalability (신규) : 증가 · 감소하는 작업 부하에 적응 (사용자 수에 따라 서버 자동 확장)
  - Installability : 설치 / 제거 (설치 Wizard, Over-the-Air)
  - Replaceability : 같은 목적 · 환경에서 다른 제품으로 교체 (lock-in 위험 ↓, 표준 파일 형식)
- Safety (신규) : 인명 · 건강 · 재산 · 환경이 위협받는 상태를 회피
  - Operational constraint : 위험 상황에서도 안전한 범위 안으로 동작 제약 (난기류에도 항공기 추락 방지)
  - Risk identification : 수용 불가한 위험을 부르는 사건 · 작업 식별
  - Fail safe : 고장 시 안전 모드로 진입 (신호등 고장 시 모든 방향 빨간불 깜빡임)
  - Hazard warning : 대응 시간을 확보하도록 위험 전에 경고 (보행자 신호 잔여 시간 표시)
  - Safe integration : 구성 요소 통합 중 · 후에도 안전성 유지

## 사용 품질 : ISO/IEC 25019:2023

[[ISO & IEC 25019|Quality-in-use]] : 명시된 사용 맥락에서 시스템 · 제품이 이해관계자의 니즈를 충족하거나 넘어서는 정도. 주특성 3개, 부특성 10개.

- Context of use : 사용자 + 목표 · 작업 + 자원 + 환경 (기술 · 물리 · 사회 · 문화 · 조직 환경)
- Beneficialness : 사용으로부터 오는 유익
  - Usability : 특정 사용자가 목표를 효과적 · 효율적 · 만족스럽게 달성
  - Accessibility : 가장 넓은 범위의 요구 · 특성 · 능력을 가진 사람들이 사용
  - Suitability : 동작 · 결과가 품질 요구사항을 만족
- Freedom from risk : 위험 완화
  - Freedom from economic risk : 재정 상태 · 운영 효율 · 자산 · 평판
  - Freedom from environmental and societal risk
  - Freedom from health risk
  - Freedom from human life risk
- Acceptability : 수용 · 설치할 때 호의적 반응
  - Experience : 사용자가 지식 · 기술을 축적하는 정도 (기상 데이터 분석으로 예보 능력 향상)
  - Trustworthiness : 기대가 검증 가능한 방식으로 충족된다는 신뢰 (상품 정보 · 평가 · 반품 정책)
  - Compliance : 법률 · 규칙이 요구하는 요구사항을 만족한다는 신뢰
