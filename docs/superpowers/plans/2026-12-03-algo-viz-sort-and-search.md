# 알고리즘 시각화 A3-C (Sort & Search) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** C 카테고리 (Sort & Search) 의 binary-search · parametric-search · bubble-sort · merge-sort · counting-sort 상세 화면 왼쪽 칸에 BFS 와 같은 톤의 단계형 애니메이션을 붙인다. sorting-and-search-intro 는 그리지 않는다 (관리자 결정 : intro 계열 항목은 모두 제외).

**Architecture :**
- 시각화마다 `src/viz/algo-<slug>/` 에 순수 단계 계산 (`<name>.ts` : `frames` · `caption`) 과 화면 (`index.tsx`) 을 나눈다. BFS 의 `bfs.ts` + `index.tsx` 와 같은 모양이다.
- 다섯 개가 함께 쓰는 것은 Task 1 에서 공용 파일로 뺀다.
  - `josa.ts` : 숫자 뒤 조사
  - `algoTheme.ts` : 알고리즘 방 색 · 이징 · 단계 시간
  - `AlgoPanel.tsx` : 그림 · 보조 줄 · 설명 · 조작 막대 틀
- BFS 도 이 공용 파일을 쓰도록 바꾼다. 화면은 바뀌지 않고, 기존 BFS 테스트가 그대로 통과해야 한다.
- 상세 페이지는 `vizIdFor` 가 `algo-<slug>` 폴더를 찾아 자동으로 붙이므로 페이지 코드는 고치지 않는다.

**Tech Stack :** Astro 7, React 19, TypeScript, vitest

**Spec :** `docs/superpowers/specs/2026-12-02-algo-detail-design.md` (Phase A3 행) + A2 계획 `docs/superpowers/plans/2026-12-03-algo-viz-a2.md` 의 Global Constraints (승인된 BFS 톤) + 관리자가 승인한 묶음 표 (아래 Task 2 ~ 6 의 "무엇을 움직일지")

## Global Constraints

- 톤은 승인된 BFS 와 같다. 승인 없이 바꾸지 않는다. 색 코드는 `algoTheme.ts` 에만 둔다. 알고리즘 방은 palette.ts 대신 Notion 다크 색을 쓴다 (A2 결정).
  - 판 #1e1e1e · 설명 줄 #1b1b1b · 테두리 #2e2e2e · 구분선 #2a2a2a · 글자 #e6e6e5 · 흐린 글자 #9b9b93 · 더 흐린 글자 #8f8f87 · 진한 글자 #191919
  - 칸 상태 (정점 색과 같다)
    - 대기 : 바탕 #232323 · 테두리 #3a3a3a · 글자 #8f8f87
    - 범위 · 후보 (BFS 의 "큐 안") : 바탕 rgba(current, 0.2) · 테두리 current · 글자 #f5c7ad
    - 지금 보는 칸 : 바탕 current · 테두리 #f08a52 · 글자 #191919
    - 확정 (BFS 의 "처리 끝") : 바탕 #2c3550 · 테두리 done · 글자 #e6e6e5
    - 범위 밖으로 버린 칸 : 대기 색 + opacity 0.35
  - current 기본 #d45e20, done 기본 #5e7ce2. 둘 다 config.json color 로 조절한다.
- 움직임 (BFS 와 같은 값)
  - 색 : `cubic-bezier(.65, 0, .35, 1)` 0.5s
  - 크기 (대기 0.88 · 범위 1 · 지금 1.14) : `cubic-bezier(.34, 1.56, .64, 1)` 0.55s
  - 지금 칸 파동 : 1.1s 반복, 1 → 1.7 배로 커지며 사라짐
  - 자리 이동 (포인터 · 막대 · 칸) : `transform` 을 `cubic-bezier(.65, 0, .35, 1)` 0.55s
  - 글자 · 숫자 나타남 : 위 6px 에서 내려오며 `cubic-bezier(.22, 1, .36, 1)` 0.5s
- 재생 : `useSteps(Frames.length, { stepMs: 1100, holdMs: 1800, speed, loop, reduced })` + `StepControls` (accent = done 색)
- 틀 (BFS 에서 데스크톱 아래가 잘린 적이 있음)
  - 루트는 flex column `height: 100%`, svg 는 `flex: 1 1 auto; min-height: 160px; width: 100%; height: auto`
  - viewBox 너비 680 으로 맞춘다
- 설명 문장
  - `aria-live` 는 재생 중 `off`, 멈추면 `polite`
  - 숫자 뒤 조사는 읽는 소리 (영 일 이 삼 사 오 육 칠 팔 구, 0 으로 끝나면 받침 ㅇ) 로 고른다
  - 콜론은 앞뒤에 공백을 둔다 (`합칩니다 : 2, 5`)
  - 문장은 각 Task 에 적힌 것 그대로 쓴다. 요청하지 않은 설명을 더하지 않는다.
- `prefers-reduced-motion` : 전환 · 파동 · 날아가는 칩 애니메이션을 끄고, 마지막 단계에서 멈춘 채 시작한다 (`useSteps` 기본 동작)
- config.json 공통 키 (BFS 와 같은 값)
  - `speed` (range 0.5 ~ 2 / 0.1 / 1, "속도")
  - `current` (color #d45e20)
  - `done` (color #5e7ce2)
  - `loop` (toggle true, "반복")
  - 그 밖의 키는 각 Task 에 적는다
- review.json : `{ "status": "pending", "algo": "<slug>", "note": "", "updated": "2026-12-03" }`
- 코드 규칙 : 들여쓰기 2칸, 배열 · 자료구조 변수명은 대문자로 시작, 주석 끝에 마침표 없음, 새 svg 는 inline style 에 height 를 둔다 (svg-size 테스트)
- 커밋 트레일러 :
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01YAe5Dqaufv8m6RPPFjevL1
  ```
- 명령은 `apps/site` 에서 실행한다. 브랜치는 `feat/algo-viz-sort-search`.

## Review Focus

1. **찾는 값이 배열에 없을 때** (이분 탐색 target 40) : 범위가 빈 뒤 "없습니다" 로 끝나야 하고, 포인터가 칸 밖으로 튀거나 mid 가 -1 칸을 칠하면 안 된다. → Task 2 테스트
2. **찾는 값이 맨 앞 · 맨 끝일 때** (2 · 91) : 비교 횟수와 마지막 범위가 맞아야 한다. → Task 2 테스트
3. **조사** : 0 · 1 · 3 · 6 · 7 · 8 뒤 (을 · 은 · 이 · 과 · 으로) 와 2 · 4 · 5 · 9 뒤 (를 · 는 · 가 · 와 · 로) 가 맞아야 한다. 23 · 40 · 81 같은 두 자리 수도 포함한다. 1 · 7 · 8 (받침 ㄹ) 뒤는 `으로` 가 아니라 `로` 다. → Task 1 · 각 Task 테스트
4. **작업대에서 target 을 바꿨을 때** : 단계 수가 같아도 처음부터 다시 재생해야 한다. 이전 target 의 단계 번호가 남으면 안 된다. → Task 2 (`key={target}`) 테스트
5. **휴대폰 390px · 칸 높이가 낮을 때** : viewBox 비율대로 줄고, 칸 숫자가 겹치지 않고, 조작 막대가 잘리지 않아야 한다. → Task 7 화면 확인

---

### Task 1 : 공용 조사 · 테마 · 틀 (BFS 를 옮겨 씀)

**Files :**
- Create : `apps/site/src/viz/josa.ts`, `apps/site/src/viz/algoTheme.ts`, `apps/site/src/viz/AlgoPanel.tsx`
- Modify : `apps/site/src/viz/algo-breadth-first-search/bfs.ts` (조사 함수를 josa.ts 에서 가져와 다시 내보냄), `apps/site/src/viz/algo-breadth-first-search/index.tsx` (색 · 틀을 공용으로)
- Modify : `apps/site/src/viz/__tests__/svg-size.test.ts` (`Files` 에 `AlgoPanel.tsx` 추가)
- Test : `apps/site/src/viz/__tests__/josa.test.ts`, `apps/site/src/viz/__tests__/algo-panel.test.tsx`

**Interfaces :**
- Produces :
  - `josa.ts` : `eul(n)` 을/를 · `ro(n)` 으로/로 · `eun(n)` 은/는 · `ga(n)` 이/가 · `wa(n)` 과/와 (모두 `(n: number) => string`, bfs.ts 의 받침 표를 옮긴다)
  - `algoTheme.ts` :
    - 색 상수 `Panel Bar Border Divider Fg Muted Faint Ink QueueText CurStroke DoneFill EdgeIdle Idle ChipIdle` (값은 지금 BFS index.tsx 와 같음)
    - `Accent = { current: '#d45e20', done: '#5e7ce2' }`
    - `StepMs = 1100` · `HoldMs = 1800`
    - `Ease = { color: 'cubic-bezier(.65,0,.35,1)', pop: 'cubic-bezier(.34,1.56,.64,1)', rise: 'cubic-bezier(.22,1,.36,1)' }`
    - `color(v: unknown, fallback: string): string` · `rgba(hex: string, a: number): string`
    - `type CellKind = 'idle' | 'range' | 'current' | 'done' | 'out'`
    - `cellLook(kind: CellKind, current: string, done: string): { fill: string; stroke: string; text: string; opacity: number; scale: number }`
      - 값은 Global Constraints 의 칸 상태를 따른다
      - scale : idle 0.88 · out 0.88 · range 1 · current 1.14 · done 1
  - `AlgoPanel.tsx` :
    ```ts
    export function AlgoPanel(p: {
      label: string                 // svg aria-label
      w: number; h: number          // viewBox
      css: string                   // 시각화 고유 <style>
      caption: string
      steps: { k: number; last: number; playing: boolean; dispatch: Dispatch<StepAction> }
      accent: string                // StepControls accent
      row?: ReactNode               // svg 아래 보조 줄 (BFS 의 큐 줄), 있으면 위 구분선과 함께
      children: ReactNode           // svg 안쪽
    }): JSX.Element
    ```
    지금 BFS 루트 · svg · 설명 줄 마크업을 그대로 옮긴다.

- [ ] **Step 1 : 실패하는 테스트**

```ts
// josa.test.ts
it('을 / 를', () => { expect([0, 1, 2, 3, 6, 7, 8, 9, 23, 40, 72].map(eul).join('')).toBe('을을를을을을을를을을를') })
it('으로 / 로 (ㄹ 받침은 로)', () => { expect([0, 1, 2, 3, 6, 7, 8].map(ro).join(' ')).toBe('으로 로 로 으로 으로 로 로') })
it('은 / 는', () => { expect([23, 45, 72, 81, 40].map(eun).join('')).toBe('은는는은은') })
it('이 / 가', () => { expect([5, 6, 4, 3].map(ga).join('')).toBe('가이가이') })
it('과 / 와', () => { expect([5, 2, 7, 6].map(wa).join('')).toBe('와와과과') })
```

```tsx
// algo-panel.test.tsx (renderToStaticMarkup)
it('틀 : viewBox · 재생 중 aria-live off · 보조 줄 · 단계 표시', () => {
  const Html = renderToStaticMarkup(<AlgoPanel label="x" w={680} h={300} css="" caption="설명" steps={{ k: 0, last: 4, playing: true, dispatch: () => {} }} accent="#5e7ce2" row={<span>줄</span>}><g /></AlgoPanel>)
  expect(Html).toContain('viewBox="0 0 680 300"')
  expect(Html).toContain('aria-live="off"')
  expect(Html).toContain('>줄<')
  expect(Html).toContain('1 / 5')
  expect(Html).toMatch(/min-height:160px/)
})
it('cellLook : 범위 칸은 current 의 0.2 바탕', () => {
  expect(cellLook('range', '#123456', '#5e7ce2')).toMatchObject({ fill: 'rgba(18, 52, 86, 0.2)', stroke: '#123456', scale: 1 })
  expect(cellLook('out', '#d45e20', '#5e7ce2').opacity).toBe(0.35)
})
```

- [ ] **Step 2 : 실패 확인** — `pnpm test josa algo-panel` → FAIL (모듈 없음)
- [ ] **Step 3 : 구현** — 세 파일을 만들고 BFS 두 파일이 공용을 쓰게 바꾼다. bfs.ts 는 `export { eul, ro } from '../josa'` 로 기존 이름을 유지한다. svg-size 테스트 `Files` 에 `join(VizDir, 'AlgoPanel.tsx')` 를 더한다.
- [ ] **Step 4 : 통과 확인** — `pnpm test` → 모두 PASS (BFS 의 기존 `bfs.test.ts` · `view.test.tsx` 를 고치지 않고 통과), `pnpm check` → 오류 0
- [ ] **Step 5 : 커밋** — `viz : 알고리즘 시각화 공용 조사 · 테마 · 틀 (BFS 를 옮겨 씀)`

### Task 2 : 이분 탐색 (`algo-binary-search`)

무엇을 움직일지 : 정렬된 칸 위에서 lo · hi · mid 표시가 미끄러진다. 답이 없는 쪽 절반은 흐려지며 범위가 반씩 줄어든다.

**Files :**
- Create : `apps/site/src/viz/algo-binary-search/` 아래 `search.ts` · `index.tsx` · `config.json` · `review.json`
- Test : `apps/site/src/viz/algo-binary-search/__tests__/search.test.ts` · `view.test.tsx`

**Interfaces :**
- Consumes : Task 1 전부
- Produces :
  - `const Sorted = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 91]` (index.tsx)
  - `interface Frame { lo: number; hi: number; mid: number; cmp: 'less' | 'greater' | 'equal' | null; end: boolean }`
    - 시작 단계는 `mid -1 · cmp null`
    - 비교 단계는 그 비교 직전의 lo · hi 와 mid · 결과
    - 못 찾으면 마지막에 `{ lo, hi (lo > hi), mid: -1, cmp: null, end: true }`
    - 찾으면 `equal` 단계가 `end: true`
  - `frames(Arr: number[], target: number): Frame[]` (mid = ⌊(lo + hi) / 2⌋)
  - `caption(F: Frame, k: number, Arr: number[], target: number): string`
  - config 추가 키 :
    - `target` (select, options `["72", "23", "40", "2", "91"]`, value `"72"`, "찾는 값")
    - `labels` (text `{ "lo": "lo", "hi": "hi", "mid": "mid" }`, "라벨 문구")
- 화면 :
  - viewBox 680×260. 칸 12개 (한 칸 48, 간격 4), 칸 아래 번호, 칸 위에 lo · hi · mid 표시 (`translateX` 로 이동, mid 는 current 색).
  - 칸 상태 :
    - 범위 안은 `range`
    - mid 는 `current` + 파동
    - 범위 밖은 `out`
    - 찾은 칸은 `done`
    - 못 찾고 끝나면 모두 `out`
  - `index.tsx` 는 안쪽 컴포넌트를 `key={target}` 으로 감싸 target 이 바뀌면 처음부터 다시 재생한다.

- [ ] **Step 1 : 실패하는 테스트**

```ts
const A = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 91]
it('72 : 시작 + 비교 4번, 마지막이 찾음', () => {
  const F = frames(A, 72)
  expect(F.map((f) => f.mid)).toEqual([-1, 5, 8, 10, 9])
  expect(F.map((f) => f.cmp)).toEqual([null, 'less', 'less', 'greater', 'equal'])
  expect(F.at(-1)).toMatchObject({ lo: 9, hi: 9, end: true })
})
it('40 : 없으면 빈 범위로 끝', () => {
  const F = frames(A, 40)
  expect(F.map((f) => f.mid)).toEqual([-1, 5, 8, 6, 7, -1])
  expect(F.at(-1)).toMatchObject({ lo: 7, hi: 6, cmp: null, end: true })
})
it('맨 앞 · 맨 끝', () => {
  expect(frames(A, 2).map((f) => f.mid)).toEqual([-1, 5, 2, 0])
  expect(frames(A, 91).map((f) => f.mid)).toEqual([-1, 5, 8, 10, 11])
})
it('문장', () => {
  const F = frames(A, 72)
  expect(caption(F[0], 0, A, 72)).toBe('정렬된 배열에서 72를 찾습니다. 범위는 0 ~ 11번 칸입니다.')
  expect(caption(F[1], 1, A, 72)).toBe('가운데 5번 칸 23은 72보다 작으니 오른쪽 6 ~ 11번 칸만 남깁니다.')
  expect(caption(F[3], 3, A, 72)).toBe('가운데 10번 칸 81은 72보다 크니 왼쪽 9번 칸만 남깁니다.')
  expect(caption(F[4], 4, A, 72)).toBe('가운데 9번 칸에서 72를 찾았습니다. 4번 비교했습니다.')
  const G = frames(A, 40)
  expect(caption(G[4], 4, A, 40)).toBe('가운데 7번 칸 45는 40보다 크니 남은 칸이 없습니다.')
  expect(caption(G[5], 5, A, 40)).toBe('범위가 비었습니다. 40은 배열에 없습니다.')
})
```

```tsx
// view.test.tsx
it('시작 단계 : 칸 12개 · 단계 1 / 5 · 라벨', () => {
  const Html = renderToStaticMarkup(<BinarySearch values={{ ...Values, labels: { lo: 'L', hi: 'H', mid: 'M' } }} />)
  expect(Html.match(/class="bs-cell"/g)).toHaveLength(12)
  expect(Html).toContain('1 / 5')
  expect(Html).toContain('>L<')
})
it('target 40 이면 단계 1 / 6', () => {
  expect(renderToStaticMarkup(<BinarySearch values={{ ...Values, target: '40' }} />)).toContain('1 / 6')
})
```

- [ ] **Step 2 : 실패 확인** — `pnpm test algo-binary-search` → FAIL
- [ ] **Step 3 : 구현** — `search.ts` 는 순수 함수, `index.tsx` 는 `AlgoPanel` 안에 칸 · 포인터 svg 를 그린다. 범위 텍스트는 lo == hi 이면 `9번 칸`, 아니면 `6 ~ 11번 칸`.
- [ ] **Step 4 : 통과 확인** — `pnpm test` → PASS, `pnpm check` → 오류 0
- [ ] **Step 5 : 커밋** — `viz : 이분 탐색 시각화 (algo-binary-search)`

### Task 3 : 매개 변수 탐색 (`algo-parametric-search`)

무엇을 움직일지 :
- 문제 : 통나무 9 · 7 · 4 를 같은 길이로 잘라 6조각 이상 얻는 가장 긴 길이를 찾는다.
- 위쪽 통나무 막대에는 mid 길이마다 자르는 금이 생긴다.
- 아래 1 ~ 9 수직선은 판정 결과로 칠한다 (가능 = done, 불가능 = out). 참 / 거짓 경계로 수렴한다.

**Files :**
- Create : `apps/site/src/viz/algo-parametric-search/` 아래 `param.ts` · `index.tsx` · `config.json` · `review.json`
- Test : `__tests__/param.test.ts` · `view.test.tsx`

**Interfaces :**
- Consumes : Task 1
- Produces :
  - 상수 (index.tsx) : `Logs = [9, 7, 4]` · `Need = 6` · `Max = 9`
  - `interface Frame { lo: number; hi: number; mid: number; pieces: number; ok: boolean | null; Known: (1 | 0 | -1)[]; best: number; end: boolean }`
    - Known 은 길이 1 ~ Max 의 판정 (1 가능 · -1 불가능 · 0 아직)
    - 판정이 참이면 mid 이하를 모두 1, 거짓이면 mid 이상을 모두 -1
    - 비교 단계의 lo · hi 는 판정 뒤에 남는 범위다
  - `frames(Logs: number[], need: number, max: number): Frame[]`
  - `caption(F: Frame, k: number, Logs: number[], need: number): string`
  - config 추가 키 : `labels` (text `{ "logs": "통나무", "line": "길이 후보" }`, "라벨 문구")
- 화면 :
  - viewBox 680×300
  - 위 : 통나무 3개 (한 단위 52px 가로 막대) + 금 (`scaleY` 0 → 1, rise 이징). 조각은 범위 색, 남는 자투리는 out.
  - 아래 : 1 ~ 9 칸
    - Known 1 은 done, -1 은 out
    - 남은 범위는 range, mid 는 current + 파동
    - 끝나면 best 칸에 파동 없이 done 테두리 3px

- [ ] **Step 1 : 실패하는 테스트**

```ts
const F = frames([9, 7, 4], 6, 9)
it('시작 + 판정 4번 + 끝 = 6단계', () => { expect(F).toHaveLength(6) })
it('mid · 조각 · 판정', () => {
  expect(F.slice(1, 5).map((f) => [f.mid, f.pieces, f.ok])).toEqual([[5, 2, false], [2, 9, true], [3, 6, true], [4, 4, false]])
  expect(F.at(-1)).toMatchObject({ best: 3, end: true, mid: -1 })
})
it('단조성으로 칠한다', () => {
  expect(F[1].Known).toEqual([0, 0, 0, 0, -1, -1, -1, -1, -1])
  expect(F[2].Known).toEqual([1, 1, 0, 0, -1, -1, -1, -1, -1])
  expect(F.at(-1)!.Known).toEqual([1, 1, 1, -1, -1, -1, -1, -1, -1])
})
it('문장', () => {
  const L = [9, 7, 4]
  expect(caption(F[0], 0, L, 6)).toBe('통나무 9, 7, 4를 같은 길이로 잘라 6조각 이상 얻는 가장 긴 길이를 찾습니다. 범위는 1 ~ 9입니다.')
  expect(caption(F[1], 1, L, 6)).toBe('길이 5로 자르면 2조각입니다. 6조각보다 적으니 5 이상은 모두 안 됩니다. 1 ~ 4로 좁힙니다.')
  expect(caption(F[2], 2, L, 6)).toBe('길이 2로 자르면 9조각입니다. 6조각 이상이니 2 이하는 모두 됩니다. 3 ~ 4로 좁힙니다.')
  expect(caption(F[3], 3, L, 6)).toBe('길이 3으로 자르면 6조각입니다. 6조각 이상이니 3 이하는 모두 됩니다. 4로 좁힙니다.')
  expect(caption(F[4], 4, L, 6)).toBe('길이 4로 자르면 4조각입니다. 6조각보다 적으니 4 이상은 모두 안 됩니다. 남은 후보가 없습니다.')
  expect(caption(F[5], 5, L, 6)).toBe('범위가 비었습니다. 6조각 이상 얻는 가장 긴 길이는 3입니다.')
})
```

view 테스트 : 수직선 칸 9개 (`class="ps-cell"`), 통나무 3개 (`class="ps-log"`), `1 / 6`, 라벨 문구가 보인다.

- [ ] **Step 2 : 실패 확인** — FAIL
- [ ] **Step 3 : 구현** — 판정은 `Σ ⌊log / mid⌋ ≥ need`
- [ ] **Step 4 : 통과 확인** — `pnpm test` · `pnpm check`
- [ ] **Step 5 : 커밋** — `viz : 매개 변수 탐색 시각화 (algo-parametric-search)`

### Task 4 : 버블 정렬 (`algo-bubble-sort`)

무엇을 움직일지 : 이웃한 두 막대를 비교하고, 순서가 틀리면 자리를 바꿔 미끄러진다. 한 바퀴의 끝에 간 막대는 파랑으로 확정된다.

**Files :** `apps/site/src/viz/algo-bubble-sort/` 아래 `bubble.ts` · `index.tsx` · `config.json` · `review.json` · `__tests__/bubble.test.ts` · `view.test.tsx`

**Interfaces :**
- Consumes : Task 1
- Produces :
  - 상수 `Start = [5, 2, 6, 1, 4, 3]`
  - `interface Frame { Order: number[]; j: number; before: [number, number] | null; swapped: boolean; sortedFrom: number; end: boolean }`
    - Order 는 이 단계의 비교 · 교환 뒤 배열
    - before 는 비교한 두 값 (교환 전 순서)
    - sortedFrom 이상 자리는 확정이다
    - 한 바퀴 동안 교환이 없으면 그 바퀴 다음에 끝 단계를 두고, 끝 단계는 sortedFrom 0
  - `frames(Arr: number[]): Frame[]` · `caption(F: Frame, k: number): string`
  - config 는 공통 키만
- 화면 :
  - viewBox 680×300, 막대 6개 (너비 64, 자리 간격 84, 높이 = 값 × 34)
  - 막대는 값으로 key 를 잡고 `translateX` 로 자리를 옮긴다
  - 비교 중인 두 막대는 current, 확정은 done, 나머지는 idle (scale 은 쓰지 않고 색만)
  - 막대 아래에 값을 적는다

- [ ] **Step 1 : 실패하는 테스트**

```ts
const F = frames([5, 2, 6, 1, 4, 3])
it('시작 + 비교 14번 + 끝 = 16단계 (넷째 바퀴에 교환이 없어 멈춤)', () => { expect(F).toHaveLength(16) })
it('바퀴마다 확정', () => {
  expect(F[5]).toMatchObject({ Order: [2, 5, 1, 4, 3, 6], sortedFrom: 5 })
  expect(F[9]).toMatchObject({ Order: [2, 1, 4, 3, 5, 6], sortedFrom: 4 })
  expect(F.at(-1)).toMatchObject({ Order: [1, 2, 3, 4, 5, 6], sortedFrom: 0, end: true })
})
it('문장', () => {
  expect(caption(F[0], 0)).toBe('5, 2, 6, 1, 4, 3을 정렬합니다. 이웃한 두 칸을 비교해 큰 값을 뒤로 보냅니다.')
  expect(caption(F[1], 1)).toBe('5와 2를 비교합니다. 5가 더 크니 자리를 바꿉니다.')
  expect(caption(F[2], 2)).toBe('5와 6을 비교합니다. 순서가 맞아 그대로 둡니다.')
  expect(caption(F[5], 5)).toBe('6과 3을 비교합니다. 6이 더 크니 자리를 바꿉니다. 6이 제자리에 놓였습니다.')
  expect(caption(F.at(-1)!, 15)).toBe('한 바퀴 동안 바꾼 것이 없어 정렬이 끝났습니다.')
})
```

view 테스트 : `class="bb-bar"` 6개, `1 / 16`.

- [ ] **Step 2 ~ 4** — FAIL 확인 → 구현 → `pnpm test` · `pnpm check` PASS
- [ ] **Step 5 : 커밋** — `viz : 버블 정렬 시각화 (algo-bubble-sort)`

### Task 5 : 병합 정렬 (`algo-merge-sort`)

무엇을 움직일지 : 배열이 반씩 쪼개져 아래 줄로 내려가고, 두 덩어리의 앞 칸끼리 비교하며 합쳐져 위 줄로 올라온다.

**Files :** `apps/site/src/viz/algo-merge-sort/` 아래 `merge.ts` · `index.tsx` · `config.json` · `review.json` · `__tests__/merge.test.ts` · `view.test.tsx`

**Interfaces :**
- Consumes : Task 1
- Produces :
  - 상수 `Start = [5, 2, 7, 1, 6, 3, 8, 4]` (길이는 2의 거듭제곱)
  - `interface Frame { phase: 'start' | 'split' | 'merge' | 'end'; Place: [number, number][]; active: number[]; Left: number[]; Right: number[]; size: number; Merged: boolean[] }`
    - Place[id] = [줄, 줄 안 자리]. id 는 Start 의 원래 번호이고, 줄 r 의 덩어리 크기는 8 >> r 이다.
    - active 는 이번 단계에 움직인 id
    - Merged[id] 는 한 번이라도 합쳐졌는지
  - 단계 순서 :
    - 시작
    - 나누기 3번 (size 4 → 2 → 1, 그 줄의 모든 칸이 한 줄 아래로 내려감)
    - 합치기 7번 (줄 3 → 2 의 네 쌍, 2 → 1 의 두 쌍, 1 → 0 의 한 쌍, 왼쪽부터)
    - 끝
    - 모두 12단계다. 재귀 순서 대신 줄 단위로 합친다 (위로 올라오는 모습이 한 줄씩 보이게).
  - `frames(Arr: number[]): Frame[]` · `caption(F: Frame, k: number): string`
  - config 는 공통 키만
- 화면 :
  - viewBox 680×360, 줄 y = 52 · 132 · 212 · 292, 칸 52, 덩어리 사이 간격 14, 줄마다 가운데 정렬
  - 칸은 id 로 key 를 잡고 `translate(x, y)` 로 옮긴다. 합치는 단계에서는 합친 뒤 순위마다 `transition-delay` 70ms 씩 늦춘다.
  - 색 : active 는 current, Merged 는 done, 나머지는 idle. 끝 단계는 모두 done.

- [ ] **Step 1 : 실패하는 테스트**

```ts
const F = frames([5, 2, 7, 1, 6, 3, 8, 4])
it('12단계', () => { expect(F.map((f) => f.phase)).toEqual(['start', 'split', 'split', 'split', ...Array(7).fill('merge'), 'end']) })
it('나누기 뒤에는 모두 줄 3', () => { expect(F[3].Place.every(([r]) => r === 3)).toBe(true) })
it('첫 합치기 : 5 · 2 가 줄 2 의 0 · 1 자리로, 2 가 앞', () => {
  expect(F[4]).toMatchObject({ Left: [5], Right: [2], active: [0, 1] })
  expect(F[4].Place[1]).toEqual([2, 0])
  expect(F[4].Place[0]).toEqual([2, 1])
})
it('끝 : 줄 0 에 정렬된 순서', () => {
  const End = F.at(-1)!
  const Row = [...End.Place.keys()].sort((a, b) => End.Place[a][1] - End.Place[b][1]).map((id) => [5, 2, 7, 1, 6, 3, 8, 4][id])
  expect(Row).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  expect(End.Place.every(([r]) => r === 0)).toBe(true)
})
it('문장', () => {
  expect(caption(F[0], 0)).toBe('8칸 배열을 정렬합니다. 먼저 한 칸이 될 때까지 반으로 나눕니다.')
  expect(caption(F[1], 1)).toBe('4칸씩 나눕니다.')
  expect(caption(F[3], 3)).toBe('한 칸씩 나눕니다. 한 칸짜리는 이미 정렬되어 있습니다.')
  expect(caption(F[4], 4)).toBe('왼쪽 5와 오른쪽 2를 앞에서부터 비교하며 합칩니다 : 2, 5')
  expect(caption(F[8], 8)).toBe('왼쪽 2, 5와 오른쪽 1, 7을 앞에서부터 비교하며 합칩니다 : 1, 2, 5, 7')
  expect(caption(F.at(-1)!, 11)).toBe('정렬이 끝났습니다 : 1, 2, 3, 4, 5, 6, 7, 8')
})
```

view 테스트 : `class="ms-cell"` 8개, `1 / 12`.

- [ ] **Step 2 ~ 4** — FAIL 확인 → 구현 → PASS
- [ ] **Step 5 : 커밋** — `viz : 병합 정렬 시각화 (algo-merge-sort)`

### Task 6 : 계수 정렬 (`algo-counting-sort`)

무엇을 움직일지 : 원소가 값별 C 칸으로 날아가 쌓이고, 누적합으로 바꾼 뒤 뒤에서부터 출력 배열의 제자리로 날아간다.

**Files :** `apps/site/src/viz/algo-counting-sort/` 아래 `counting.ts` · `index.tsx` · `config.json` · `review.json` · `__tests__/counting.test.ts` · `view.test.tsx`

**Interfaces :**
- Consumes : Task 1
- Produces :
  - 상수 `Start = [2, 5, 3, 0, 2, 3, 0, 3]` · `MaxValue = 5`
  - `interface Frame { phase: 'start' | 'count' | 'prefix' | 'place' | 'end'; i: number; Count: number[]; Out: (number | null)[]; to: number }`
    - i 는 이번 단계에 본 입력 칸 (없으면 -1)
    - to 는 place 단계의 출력 자리 (없으면 -1)
    - Count 는 이 단계 뒤의 값
  - 단계 순서 :
    - 시작
    - 세기 8번 (i = 0 → 7)
    - 누적합 1번
    - 놓기 8번 (i = 7 → 0, `to = C[v] - 1` 뒤 C[v] 를 1 줄임)
    - 끝
    - 모두 19단계다.
  - `frames(Arr: number[], max: number): Frame[]` · `caption(F: Frame, k: number, Arr: number[]): string`
  - config 추가 키 : `labels` (text `{ "input": "A", "count": "C", "output": "B" }`, "라벨 문구")
- 화면 :
  - viewBox 680×340, 줄 세 개 : A (y 60, 8칸) · C (y 170, 6칸, 칸 아래에 값 0 ~ 5) · B (y 280, 8칸)
  - count · place 단계는 칩 하나가 출발 칸에서 도착 칸으로 날아간다
    - 칩은 단계 번호로 key 를 잡는다
    - CSS 변수 `--fx --fy --tx --ty` 와 keyframes 로 0.6s, color 이징
    - 도착하면 C 칸 숫자가 pop 이징으로 한 번 커졌다 돌아온다
  - 색 :
    - 지금 본 A 칸은 current
    - 이미 센 (또는 놓은) A 칸은 out
    - 채워진 B 칸은 done
    - 누적합 단계의 C 칸은 range
  - reduced-motion 이면 칩을 그리지 않는다

- [ ] **Step 1 : 실패하는 테스트**

```ts
const A = [2, 5, 3, 0, 2, 3, 0, 3]
const F = frames(A, 5)
it('19단계', () => { expect(F).toHaveLength(19) })
it('세기 · 누적합', () => {
  expect(F[8].Count).toEqual([2, 0, 2, 3, 0, 1])
  expect(F[9]).toMatchObject({ phase: 'prefix', Count: [2, 2, 4, 7, 7, 8] })
})
it('뒤에서부터 놓기', () => {
  expect(F.slice(10, 18).map((f) => [f.i, f.to])).toEqual([[7, 6], [6, 1], [5, 5], [4, 3], [3, 0], [2, 4], [1, 7], [0, 2]])
  expect(F.at(-1)!.Out).toEqual([0, 0, 2, 2, 3, 3, 3, 5])
})
it('문장', () => {
  expect(caption(F[0], 0, A)).toBe('값이 0 ~ 5인 배열을 정렬합니다. 먼저 값마다 몇 번 나오는지 C에 셉니다.')
  expect(caption(F[1], 1, A)).toBe('0번 칸 값 2를 세어 C[2]를 1로 늘립니다.')
  expect(caption(F[8], 8, A)).toBe('7번 칸 값 3을 세어 C[3]을 3으로 늘립니다.')
  expect(caption(F[9], 9, A)).toBe('C를 누적합으로 바꿉니다. 이제 뒤에서부터 C[v] - 1 자리에 놓습니다.')
  expect(caption(F[10], 10, A)).toBe('7번 칸 값 3을 출력 6번 자리에 놓고 C[3]을 6으로 줄입니다.')
  expect(caption(F[11], 11, A)).toBe('6번 칸 값 0을 출력 1번 자리에 놓고 C[0]을 1로 줄입니다.')
  expect(caption(F.at(-1)!, 18, A)).toBe('정렬이 끝났습니다. 같은 값은 원래 순서대로 놓였습니다.')
})
```

view 테스트 : A · B 칸 각 8개 (`class="cs-in"` · `class="cs-out"`), C 칸 6개 (`class="cs-count"`), `1 / 19`, 시작 단계에는 칩이 없다 (`cs-chip` 없음).

- [ ] **Step 2 ~ 4** — FAIL 확인 → 구현 → PASS
- [ ] **Step 5 : 커밋** — `viz : 계수 정렬 시각화 (algo-counting-sort)`

### Task 7 : 마무리 (controller)

- [ ] `pnpm test && pnpm check && pnpm build`
- [ ] 브라우저 확인 (`npx astro preview --port 4321`, 1440×900 · 390×844) :
  - 다섯 상세 화면 (`/algo/algorithm/sorting-and-search/<slug>/`) 에서 재생된다.
  - 칸 아래가 잘리지 않는다. 긴 이름 (Parametric Search) 의 목록 카드 배지가 겹치지 않는다.
  - sorting-and-search-intro 는 "시각화 준비 중" 그대로다.
- [ ] 브랜치 전체 최종 검토 (가장 좋은 모델) → 수정 묶음 1회 → 재검토
- [ ] `pnpm drafts:bundle` → 작업대에 바뀐 파일만 올린다.
  - PR #104 가 아직 열려 있으면 로컬 병합해 함께 묶는다.
  - 작업대에서 다섯 개가 알고리즘 이름과 함께 뜨는지 확인한다.
- [ ] push + PR (`viz : 알고리즘 시각화 A3-C Sort & Search 5개`). 남은 일 : 관리자 작업대 승인 · 다음 묶음.
