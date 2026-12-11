# Layered Wiki 발표 덱 움직임 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 발표 탭 19장에 장 전환 · 차례 등장 · 핵심 6장 단계 공개를 넣는다.

**Architecture:** 단계 계산은 `stage.ts` 의 순수 함수 (`nextPosition`, `isStaticView`, `formatCount`) 로 빼서 vitest 로 시험하고, `mountStage` 는 그 결과로 `data-shown` 만 붙인다. 움직임은 전부 `stage.css` 의 `@keyframes` 와 `--i` 지연이며, 마크업은 `slides/*.astro` 에 `data-enter` · `data-step` · `style="--i: n"` 을 붙인다.

**Tech Stack:** Astro, TypeScript, CSS, vitest

**Spec:** `docs/superpowers/specs/2026-12-11-layered-wiki-deck-motion-design.md`

## Global Constraints

- 요소 등장 0.6초, 아래에서 16px, 형제 간격 0.12초, 장 하나의 자동 등장은 약 2초 안
- 장 전환 : 들어오는 장 0.5초, 위로 12px. 나가는 장은 바로 사라짐
- 가속 곡선 하나 : `cubic-bezier(0.2, 0.7, 0.2, 1)`
- 튕김 · 회전 · 확대 축소 · 깜빡임 없음. 무한 반복은 1장 하향 점선 흐름 (4초 주기) 하나
- 단계 장 : 2 (3) · 4 (3) · 7 (3) · 11 (4) · 14 (3) · 15 (4). 괄호는 최대 단계
- 14장 숫자 세기 · 강조색 변화 없음
- 단계는 해시에 넣지 않는다, 하단 막대 `발표 n / 19` 그대로
- 움직임 줄이기 · `@media print` · `?static` (루트 `data-static`) : 모든 요소 보임, 움직임 없음, `→` 는 바로 다음 장
- 코드 : 들여쓰기 2칸, 배열 · 자료구조 변수 대문자 시작, 주석 끝 마침표 없음
- 커밋 · PR : 브랜치 `feat/layered-wiki-deck-motion`, push 후 PR (base main)

## Review Focus

- `→` 를 누르고 있어 키가 반복될 때 : 단계를 건너뛰어도 마지막 장 뒤로 넘어가거나 빈 장이 보이지 않아야 한다 (Task 1, 마지막 장 경계 테스트)
- 해시로 단계 장에 바로 들어올 때 (`#slides-14`, 새로고침) : 내용이 비어 있으면 안 된다, 다 보인 상태 (Task 1)
- 발표 → 시연 → 발표로 탭을 오갈 때 : 단계가 그대로, 등장 움직임이 다시 재생되지 않아도 내용은 보인다 (Task 1, `data-shown` 은 탭 전환에서 건드리지 않음)
- 스크립트가 늦거나 실패할 때 : 12장 숫자는 마크업 원문이 보이고, 단계 요소는 `data-step` 이 있어도 `mountStage` 전에는 보이도록 숨김 규칙을 `.lw[data-motion]` 아래에만 건다 (Task 1)
- 인쇄 · PDF : 단계와 무관하게 전부 보임 (Task 1 `isStaticView`, Task 4 shoot.py)

---

### Task 1: 단계 공개 뼈대 + 14장

**Files:**
- Modify: `apps/site/src/sections/layered-wiki/stage.ts` (순수 함수 3개, `mountStage` 의 showSlide · onKey · 시작)
- Modify: `apps/site/src/sections/layered-wiki/stage.css` (단계 숨김 · 등장 규칙)
- Modify: `apps/site/src/sections/layered-wiki/slides/14-results.astro`
- Test: `apps/site/src/sections/layered-wiki/__tests__/stage.test.ts`

**Interfaces:**
- Produces:
  - `export type DeckPos = { slide: number; step: number }`
  - `export const nextPosition = (Pos: DeckPos, MaxSteps: number[], Dir: 1 | -1, Static: boolean): DeckPos`
  - `export const isStaticView = (Search: string, ReducedMotion: boolean): boolean` (쿼리에 `static` 이 있거나 움직임 줄이기면 true)
  - `export const formatCount = (Final: string, T: number): string` (Task 3 이 쓴다)
  - 루트 속성 : `data-motion` (움직임 켜짐, 숨김 규칙의 조건), `data-static`
  - 요소 속성 : `data-step="k"`, `data-shown`, `data-enter`, `style="--i: n"`

- [ ] **Step 1: 실패하는 테스트**

```ts
describe('단계 공개', () => {
  const Max = [0, 3, 0]
  it('단계가 남으면 한 단계씩', () => {
    expect(nextPosition({ slide: 1, step: 0 }, Max, 1, false)).toEqual({ slide: 1, step: 1 })
    expect(nextPosition({ slide: 1, step: 3 }, Max, 1, false)).toEqual({ slide: 2, step: 0 })
  })
  it('뒤로 가면 단계를 거두고, 앞 장은 다 보인 상태로', () => {
    expect(nextPosition({ slide: 1, step: 2 }, Max, -1, false)).toEqual({ slide: 1, step: 1 })
    expect(nextPosition({ slide: 2, step: 0 }, Max, -1, false)).toEqual({ slide: 1, step: 3 })
  })
  it('처음 · 마지막 장 경계에서 멈춘다', () => {
    expect(nextPosition({ slide: 0, step: 0 }, Max, -1, false)).toEqual({ slide: 0, step: 0 })
    expect(nextPosition({ slide: 2, step: 0 }, Max, 1, false)).toEqual({ slide: 2, step: 0 })
  })
  it('정지 보기에서는 단계 없이 장만 넘긴다', () => {
    expect(nextPosition({ slide: 1, step: 3 }, Max, 1, true)).toEqual({ slide: 2, step: 0 })
    expect(nextPosition({ slide: 0, step: 0 }, Max, 1, true)).toEqual({ slide: 1, step: 3 })
  })
  it('정지 보기 판단', () => {
    expect(isStaticView('?static', false)).toBe(true)
    expect(isStaticView('', true)).toBe(true)
    expect(isStaticView('', false)).toBe(false)
  })
})
```

(정지 보기에서 들어간 장은 늘 최대 단계 = 다 보임)

- [ ] **Step 2: 실패 확인** — `cd apps/site && pnpm test -- stage` → `nextPosition is not a function` 류로 FAIL
- [ ] **Step 3: 순수 함수 구현** — `stage.ts` 에 위 시그니처
- [ ] **Step 4: `mountStage` 연결**
  - 시작 때 `Static = isStaticView(location.search, matchMedia('(prefers-reduced-motion: reduce)').matches)`, 루트에 `data-static` 또는 `data-motion`
  - `MaxSteps` = 장마다 `[data-step]` 의 최댓값
  - `let Step`, `showSlide(i, step)` 가 `[data-step]` 에 `Step >= k` 면 `data-shown`
  - onKey 의 →/PageDown/스페이스 · ←/PageUp 은 `nextPosition` 결과로 showSlide
  - 해시 시작 (`Start.tab === 'slides'`) 은 그 장의 최대 단계로
- [ ] **Step 5: CSS** — `.lw[data-motion] .lw-slide [data-step]:not([data-shown])` 숨김 (`opacity: 0; visibility: hidden; transform: translateY(16px)`), 보일 때 0.6초 전환. `@media print` · `.lw[data-static]` 에서 전부 보이고 전환 없음
- [ ] **Step 6: 14장 마크업** — 표를 `tbody` 셋으로 나눠 `data-step="1"` (커버리지 · 분해 실패), `"2"` (층 정확도 2행 + 정답 ≠ 출처), `"3"` (누출 행) , 각주 `data-step="3"`
- [ ] **Step 7: 확인** — `pnpm test` PASS, `pnpm check` 0 errors, 로컬 dev 에서 14장 → 세 번에 다 보이고 ← 로 거둬짐, `#slides-14` 새로고침 시 다 보임
- [ ] **Step 8: 커밋** — `viz : 발표 덱 단계 공개 (14장)`

### Task 2: 공통 등장 · 장 전환 (19장)

**Files:**
- Modify: `stage.css`, `slides/01` ~ `19-*.astro`

**Interfaces:**
- Consumes: 루트 `data-motion` · `data-static` (Task 1)
- Produces: `[data-enter]` + `--i` 규칙

- [ ] **Step 1: CSS** — `.lw[data-motion] .lw-slide[data-current]` 에 0.5초 장 등장 (`@keyframes lw-slide-in`, 위로 12px), `.lw[data-motion] .lw-slide[data-current] [data-enter]` 에 0.6초 `lw-rise` + `animation-delay: calc(var(--i, 0) * 0.12s)` + `animation-fill-mode: both`
- [ ] **Step 2: 마크업** — 각 장의 머리표 · 제목 · 덩어리에 `data-enter` 와 `--i` (스펙 5.3 자동 열 순서대로). 단계 장도 제목 · 머리표는 `data-enter`
- [ ] **Step 3: 확인** — dev 에서 19장 넘기며 차례 등장, 개발자 도구의 움직임 줄이기 에뮬레이션에서 정지 · 전부 보임, `pnpm check` 통과
- [ ] **Step 4: 커밋** — `viz : 발표 덱 장 전환 · 차례 등장`

### Task 3: 나머지 단계 장 · 그림 · 숫자

**Files:**
- Modify: `slides/02` · `04` · `07` · `11` · `15` (단계), `01` · `06` (그림), `12` (숫자), `stage.ts` (숫자 세기), `stage.css`
- Test: `__tests__/stage.test.ts`

**Interfaces:**
- Consumes: `formatCount` (Task 1), `data-step` 규칙 (Task 1)
- Produces: 12장 `[data-count]` 요소 (원문이 최종 값)

- [ ] **Step 1: 실패하는 테스트**

```ts
describe('숫자 세기', () => {
  it('끝에서는 원문 그대로', () => {
    expect(formatCount('1,541', 1)).toBe('1,541')
    expect(formatCount('15 / 92', 1)).toBe('15 / 92')
  })
  it('중간 값은 같은 모양', () => {
    expect(formatCount('1,541', 0)).toBe('0')
    expect(formatCount('107', 0.5)).toBe('54')
    expect(formatCount('15 / 92', 0.5)).toBe('8 / 46')
  })
})
```

- [ ] **Step 2: 실패 확인 → `formatCount` 구현 → PASS** (숫자마다 반올림, 천 단위 쉼표 유지)
- [ ] **Step 3: 단계 장 마크업** — 스펙 5.3 표의 단계 순서 그대로 (2 : 도달성 1 · 누출 2 · 맺음 3 / 4 : ①②③ 1 · 2 · 3, 각주 3 / 7 : 두 모드 1 · 2, 각주 3 / 11 : 지표 행 1 ~ 4, 각주 4 / 15 : 카드 1 ~ 4)
- [ ] **Step 4: 그림** — 1장 : 층 띠 아래부터 `--i`, 노트 원 떠오름, 상향 실선 `stroke-dashoffset` 그리기, 하향 점선은 마지막 등장 뒤 `stroke-dashoffset` 4초 무한 이동. 6장 : 상자 `--i` 0 ~ 5 왼쪽부터
- [ ] **Step 5: 12장 숫자** — `<dd data-count>` 에 원문, 장에 들어올 때 (Static 아님) `requestAnimationFrame` 1초로 `formatCount`, 끝에서 원문
- [ ] **Step 6: 확인** — `pnpm test` PASS, dev 에서 5.3 표 한 줄씩 대조
- [ ] **Step 7: 커밋** — `viz : 발표 덱 단계 장 · 그림 · 숫자 세기`

### Task 4: 마무리 · PDF · PR

**Files:**
- Modify: `/home/claude/render/shoot.py` (사이트 밖), 발표 대본 문서 (Claude Docs)

- [ ] **Step 1: 전체 확인** — `pnpm test` · `pnpm check` · `pnpm build` 모두 통과
- [ ] **Step 2: shoot.py** — 주소에 `?static` 을 붙여 PDF 다시 만들기, 19장 모두 내용이 차 있는지 장 이미지로 확인
- [ ] **Step 3: 화면 확인** — 빌드 결과를 띄워 2 · 4 · 7 · 11 · 14 · 15장 단계, 1 · 6 · 12장 그림을 캡처로 확인
- [ ] **Step 4: 대본 갱신** — 단계 장의 [가리키며] 를 "[`→` 로 다음 줄]" 로
- [ ] **Step 5: push · PR** — 제목 `viz : 발표 덱 장 전환 · 차례 등장 · 단계 공개`, 설명에 바꾼 것 · 확인 결과 · 남은 일
