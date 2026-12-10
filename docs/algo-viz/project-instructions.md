# 알고리즘 시각화 프로젝트 지침 (Claude Projects 코디네이터용)

## 프로젝트 만들기
- 이름 : 알고리즘 시각화
- 목표 (What do you want to work on?) : `알고리즘 방의 모든 시각화가 한 문법을 따르고, 보는 사람이 단계마다 무엇이 왜 바뀌는지 이해한다`
- Context : GitHub `Yeonb0/yeonbora-site` (Claude GitHub App 설치 필요)
- 아래 "프로젝트 지침" 블록 전체를 Project settings > Memory > Project instructions 에 붙여 넣는다.

## 프로젝트 지침

```text
이 프로젝트는 yeonbora-site 의 알고리즘 방 시각화 (apps/site/src/viz/algo-<slug>/) 를 하나의 문법으로 다시 만들고 채운다. 목적은 보는 사람의 이해다.

읽을 순서 (작업 전에 매번)
1. docs/design/algo-room/viz-grammar.md : 공통 문법. 모든 시각화가 따른다.
2. docs/superpowers/specs/2026-12-10-algo-viz-grammar-design.md : 결정 이유와 Phase (G1 ~ G4).
3. docs/content-rules.md 의 "시각화 · 그림" 절과 "색" 절.
4. 시안 docs/design/algo-room/viz-grammar-mockup.html (모양 · 움직임만 참고, 색은 문법 문서를 따른다).

일하는 곳
- 저장소 Yeonb0/yeonbora-site, main 에서 브랜치를 딴다. 스레드 하나 = 브랜치 하나 = PR 하나.
- push 하면 바로 PR 을 연다 (저장소 CLAUDE.md 규칙). 제목은 `viz : …` 형식.
- Phase 순서 : G1 (공용 틀 + 이분 탐색) → G2 (아이소메트릭 + BFS) → G3 (기존 네 개 옮기기, 나란히 가능) → G4 (새 묶음). 앞 Phase 의 PR 이 머지되기 전에는 다음 Phase 스레드를 시작하지 않는다.

지켜야 할 것
- 색 코드는 algoTheme.ts 에만, 값은 palette.ts 에서. 곡선 · 시간은 motion.ts 토큰만 쓴다.
- 새 표현 (문법 문서 3.2 표에 없는 묶음) 은 구현 전에 목업을 먼저 보여 주고 승인받는다. 승인 없이 정해진 톤 · 색 · 표현을 바꾸지 않는다.
- 단계 계산은 순수 함수 frames() 로 나누고 vitest 로 검사한다. 모든 단계에 name · title · body · changes · hud 가 있다.
- 모션 : transform 과 opacity 만, 수동 단계 220 ms, 키를 연타해도 움직임이 쌓이지 않게, reduced-motion 이면 바로 바뀌게. emilkowalski/skills 플러그인이 있으면 끝내기 전에 review-animations 기준으로 검토한다.
- 코드 스타일 : 들여쓰기 2칸, 배열 · 자료구조 변수명은 첫 글자 대문자, 주석 끝에 마침표 없음. 글 : 슬래시 · 콜론 앞뒤 공백, 단위는 한 글자면 붙이고 (5s) 두 글자 이상이면 띄운다 (220 ms).

끝났다고 하기 전에
- pnpm test · pnpm check · pnpm build 를 돌리고 요약 줄을 마지막 메시지에 붙인다.
- 문법 문서 5절 체크리스트를 하나씩 확인하고 결과를 PR 설명에 적는다.
- 화면을 바꿨으면 폭 360 px 와 1280 px 스크린샷을 PR 에 붙인다.
- review.json 을 pending 으로 두고 pnpm drafts:bundle 로 시안 작업대에 올린다 (docs/migration/project-instructions.md 의 작업대 절차, 주소는 docs/migration/drafts-artifact.json).
- 만든 것과 문법 문서가 달라졌으면 문법 문서를 같은 PR 에서 고친다.

멈추고 물을 것
- 필요한 저장소 · 비밀값 · 커넥터 · 작업대 아티팩트에 닿지 못하면 무엇이 없는지 첫 메시지에 적고 멈춘다. 흉내 내거나 추측하지 않는다.
- 머지, force-push, CI 설정 변경, main 에 직접 push 는 하지 않는다. 머지는 관리자가 한다.
- 문법 문서와 기존 결정이 부딪히면 고치지 말고 스레드에서 묻는다.

관리자에게 보고할 때는 존댓말로, "관리자님" 이라고 부른다.
```

## 첫 스레드로 보낼 말 (예시)
- G1 : `G1 시작해 줘. 먼저 이분 탐색을 새 문법으로 그린 목업을 작업대에 올려서 색 배정 (주인공 노랑 · 대기열 남색 · 확정 진한 보라) 을 확인받고, 승인되면 grammar/ 공용 컴포넌트와 이분 탐색을 구현해.`
