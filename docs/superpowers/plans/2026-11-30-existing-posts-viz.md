# 기존 글 시각화 덧붙이기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude 가 분야별로 찾은 시각화 후보를 관리자가 시안 작업대에서 고르고 (만들기 / 건너뛰기), 고른 것만 만들어 지금처럼 작업대에서 최종 승인한다.

**Architecture:** 후보는 저장소의 `docs/migration/viz-backlog.json` 하나에 쌓는다. 작업대 묶음 (`scripts/drafts/`) 이 `open` 후보와 그 글을 묶고, 작업대 (`src/drafts/`) 의 "후보 고르기" 화면이 `candidate` 기록을 db 에 쌓는다. "시안 반영" (`applyEdits`) 이 목록의 status 를 바꾸고, `pnpm viz:backlog insert` 가 고른 후보 자리에 viz 블록을 넣는다.

**Tech Stack:** Astro 7 · React (작업대) · Vite · vitest (jsdom) · tsx

**Spec:** `docs/superpowers/specs/2026-11-30-existing-posts-viz-design.md`

## Global Constraints
- 들여쓰기 2칸, 코드 주석 끝에 마침표 없음, 배열 · 자료구조 변수명은 첫 글자 대문자 (저장소 기존 스타일)
- 후보 status : `open` · `chosen` · `skipped` · `built`. 승인 · 반려는 viz 의 review.json 이 맡는다
- 후보 id : `<분야 짧은 이름>-<4자리 번호>` (예 `net-0001`), 한 번 쓴 id 는 다시 쓰지 않는다
- anchor 는 작업대 블록 (`renderPost` 의 `Block.text`, `unique: true`) 의 원문 그대로
- viz 블록은 anchor 블록 바로 다음, 빈 줄 하나 사이. 원문 문장 · 원문 그림은 건드리지 않는다
- 분야당 후보 30개쯤까지
- 작업대 화면 다크 모드, 색은 `src/viz/palette.ts` 의 `Role` 에서만, 작업대 아티팩트는 `docs/migration/drafts-artifact.json` 의 slug 하나만 갱신
- 브랜치 : 코드는 `feat/drafts-viz-candidates`, 분야는 `viz/<분야 짧은 이름>` (첫 분야 `viz/network`). push 하면 바로 PR (base `main`, CLAUDE.md)
- M6 와 따로 진행한다. 작업대 파일이 겹치므로 `main` 에서 브랜치를 따고 나중에 머지되는 쪽이 rebase

## Review Focus
1. 후보를 만든 뒤 그 블록을 작업대에서 고쳐 anchor 가 글에서 사라짐 : check 는 알리고, 묶음은 멈추지 않고 경고 후 그 후보를 빼야 한다 (Task 1 · Task 4)
2. 같은 글에 후보가 둘 이상이고 둘 다 만들기 : 첫 번째 블록을 넣은 뒤에도 두 번째 anchor 가 그대로 찾아져야 하고, 블록 순서가 글 순서를 따라야 한다 (Task 6)
3. 반영 전에 같은 후보를 만들기 → 건너뛰기로 바꿈 : 마지막 선택만 남아야 한다 (Task 3)
4. 이미 `built` 인 후보에 늦게 온 기록 : 상태를 되돌리지 않고 건너뛴다 (Task 3)
5. 한글 · 공백이 든 wiki 경로 (`wiki/computer/컴퓨터 네트워크/Data Link Layer/Go-Back-N`) : check · 묶음 · insert 가 경로를 깨지 않아야 한다 (Task 1 · Task 6)

---

### Task 0: 설계 · 계획 · 규칙 문서 커밋

**Files:**
- Create: `docs/superpowers/specs/2026-11-30-existing-posts-viz-design.md` · `docs/superpowers/plans/2026-11-30-existing-posts-viz.md` · `docs/migration/viz-backlog.json` (내용 `[]`)
- Modify: `docs/content-rules.md` · `docs/migration/project-instructions.md` · `.devlog/config.yml`

- [ ] **Step 1:** `content-rules.md` 의 "시안 작업대" 아래에 "기존 글 시각화 후보" 절 (설계 문서의 "후보 목록" · "후보를 고르는 기준" · `candidate` 기록 한 줄) 을 더한다. 기록 예시 블록에 `{ "kind": "candidate", "cand": "net-0001", "choice": "build", "note": "" }` 를 더한다.
- [ ] **Step 2:** `project-instructions.md` 의 "결정된 사항" 에 한 줄 : 기존 글 시각화 (2026-11-30) : 설계 문서 경로 · Claude 가 분야별로 훑어 후보 → 작업대에서 고르기 → 고른 것만 만들기 · 첫 분야 컴퓨터 네트워크. "시각화는 이전 작업에서 바로 만들지 않는다" 줄 뒤에 "이전이 끝난 글은 viz-backlog 로 후보를 쌓는다" 를 붙인다.
- [ ] **Step 3:** `.devlog/config.yml` 의 `migration_phases` 에 `V0` · `V1` (title · goal · done 은 설계 문서 Phase 표, V1 은 "컴퓨터 네트워크" 로) 을 더한다. `current_migration_phase` 는 바꾸지 않는다.
- [ ] **Step 4:** 커밋 (브랜치 `feat/drafts-viz-candidates`) `docs : 기존 글 시각화 설계 · 계획 · 규칙`

### Task 1: 후보 목록 읽기 · 검사

**Files:**
- Create: `apps/site/scripts/viz/backlog.ts` · `apps/site/scripts/viz/cli.ts`
- Modify: `apps/site/package.json` (`"viz:backlog": "tsx scripts/viz/cli.ts"`) · 루트 `package.json` (`"viz:backlog": "pnpm --filter site viz:backlog"`)
- Test: `apps/site/scripts/viz/__tests__/backlog.test.ts` (`makeSite` 는 `scripts/drafts/__tests__/fixture.ts` 것을 쓴다)

**Interfaces:**
- Produces:
  ```ts
  export type CandStatus = 'open' | 'chosen' | 'skipped' | 'built'
  export interface Candidate { id: string; area: string; post: string; anchor: string; reason: string; idea: string; status: CandStatus; note: string; vizId: string | null }
  export const backlogPath = (siteDir: string) => join(siteDir, '../../docs/migration/viz-backlog.json')
  export function readBacklog(file: string): Candidate[]
  export function writeBacklog(file: string, Cands: Candidate[]): void   // 2칸 JSON + 끝 줄바꿈, 순서 유지
  export function anchorBlock(siteDir: string, post: string, anchor: string): number | null   // renderPost 의 Blocks 에서 text === anchor && unique 인 인덱스
  export function checkBacklog(siteDir: string, Cands: Candidate[]): string[]
  ```
  CLI `pnpm viz:backlog check` : 문제를 한 줄씩 출력, 있으면 종료 코드 2

- [ ] **Step 1: 실패하는 테스트** (fixture : `src/content/wiki/computer/컴퓨터 네트워크/Data Link Layer/Go-Back-N.md` 에 문단 셋 `송신 창이 밀린다.` · `ACK 가 온다.` · `ACK 가 온다.`, 그리고 `src/viz/gbn/review.json`)

```ts
const P = 'wiki/computer/컴퓨터 네트워크/Data Link Layer/Go-Back-N'
const C = (o: Partial<Candidate>): Candidate => ({ id: 'net-0001', area: 'wiki/computer/컴퓨터 네트워크', post: P, anchor: '송신 창이 밀린다.', reason: 'r', idea: 'i', status: 'open', note: '', vizId: null, ...o })

it('finds anchor block in a korean path', () => {
  expect(anchorBlock(Root, P, '송신 창이 밀린다.')).toBe(0)
  expect(anchorBlock(Root, P, 'ACK 가 온다.')).toBeNull()
})
it('reports backlog problems', () => {
  expect(checkBacklog(Root, [
    C({}),
    C({ id: 'net-0001', anchor: 'ACK 가 온다.' }),
    C({ id: 'net-0002', post: 'wiki/없는 글' }),
    C({ id: 'net-0003', anchor: '지워진 문단' }),
    C({ id: 'net-0004', status: 'built', vizId: 'nope' }),
    C({ id: 'net-0005' }),
  ])).toEqual([
    'net-0001 : id 중복',
    'net-0001 : anchor 가 한 블록으로 찾아지지 않음',
    'net-0002 : 글 없음 (wiki/없는 글)',
    'net-0003 : anchor 가 한 블록으로 찾아지지 않음',
    'net-0004 : built 인데 viz 없음 (nope)',
    'net-0005 : 같은 글 같은 anchor 가 net-0001 에 있음',
  ])
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/viz` → FAIL
- [ ] **Step 3:** 구현. `anchorBlock` 은 `renderPost(postFile(siteDir, post), join(siteDir, 'src/content'))` 를 쓴다. 문제 순서는 목록 순서, 한 후보 안에서는 위 테스트 순서 (id → 글 → anchor → built → 중복). `skipped` 후보의 anchor 는 검사하지 않는다 (글이 바뀌어도 상관없음).
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** 커밋 `feat(viz) : 시각화 후보 목록과 검사`

### Task 2: 기록 종류 `candidate`

**Files:**
- Modify: `apps/site/src/drafts/edits.ts`
- Test: `apps/site/src/drafts/__tests__/edits.test.ts`

**Interfaces:**
- Produces: `Edit` 유니언에 `{ kind: 'candidate'; cand: string; choice: 'build' | 'skip'; note: string }` (vizId `''`), `export type CandidateEdit`, `candidateEdit(cand: string, choice: 'build' | 'skip', note: string): CandidateEdit`, `latestCandidate(Edits: Edit[], cand: string): CandidateEdit | undefined` (미반영 기록 중 시간순 마지막)

- [ ] **Step 1: 실패하는 테스트**

```ts
it('candidate : last choice wins per candidate', () => {
  const A = { ...candidateEdit('net-0001', 'build', ''), at: '1' }
  const B = { ...candidateEdit('net-0001', 'skip', '글로 충분'), at: '2' }
  const C = { ...candidateEdit('net-0002', 'build', ''), at: '3' }
  expect(latestCandidate([B, A, C], 'net-0001')?.choice).toBe('skip')
  expect(A.vizId).toBe('')
  expect(latestReview([A, B, C], '')).toBeUndefined()
  expect(latestPostReview([A, B, C], 'net-0001')).toBeUndefined()
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run src/drafts/__tests__/edits.test.ts` → FAIL
- [ ] **Step 3:** 구현
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** 커밋 `feat(drafts) : 후보 고르기 기록 종류`

### Task 3: "시안 반영" 에 후보 고르기

**Files:**
- Modify: `apps/site/scripts/drafts/apply.ts` · `apps/site/scripts/drafts/apply-cli.ts`
- Test: `apps/site/scripts/drafts/__tests__/apply.test.ts`

**Interfaces:**
- Consumes: Task 1 `Candidate` · `readBacklog` · `writeBacklog` · `backlogPath`, Task 2 `candidate` 종류
- Produces: `Repo` 에 `Backlog?: Candidate[]` (없으면 candidate 기록은 모두 건너뜀, 기존 테스트의 Repo 객체는 그대로 통과)

- [ ] **Step 1: 실패하는 테스트**

```ts
const Open = (id: string, status: Candidate['status'] = 'open'): Candidate => ({ id, area: 'a', post: 'p', anchor: 'x', reason: '', idea: '', status, note: '', vizId: status === 'built' ? 'v' : null })
const Run = (Backlog: Candidate[], Edits: StoredEdit[]) => applyEdits({ Configs: {}, Reviews: {}, Posts: {}, Backlog }, Edits, '2026-11-30')

it('candidate : last choice wins, earlier ones applied together', () => {
  const R = Run([Open('net-0001')], [
    { ...candidateEdit('net-0001', 'build', ''), at: '1', id: 'a' },
    { ...candidateEdit('net-0001', 'skip', '글로 충분'), at: '2', id: 'b' },
  ])
  expect(R.Applied).toEqual(['a', 'b'])
  expect(R.Repo.Backlog![0]).toMatchObject({ status: 'skipped', note: '글로 충분' })
})
it('candidate : build sets chosen, unknown and built are skipped', () => {
  const R = Run([Open('net-0001'), Open('net-0002', 'built')], [
    { ...candidateEdit('net-0001', 'build', '창 크기 4'), at: '1', id: 'a' },
    { ...candidateEdit('net-0002', 'skip', ''), at: '2', id: 'b' },
    { ...candidateEdit('net-0009', 'build', ''), at: '3', id: 'c' },
  ])
  expect(R.Repo.Backlog!.map((c) => c.status)).toEqual(['chosen', 'built'])
  expect(R.Skipped).toEqual([{ id: 'b', reason: '이미 만든 후보 (net-0002)' }, { id: 'c', reason: '없는 후보 (net-0009)' }])
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/drafts/__tests__/apply.test.ts` → FAIL
- [ ] **Step 3:** 구현. body 의 "마지막 것만 적용, 앞의 것은 함께 반영" 방식을 후보 id 키로 그대로 쓴다. `chosen` · `skipped` 끼리는 다시 바꿀 수 있다 (반영 뒤 다시 고른 경우). `apply-cli.ts` : 기록에 `candidate` 가 있으면 `Repo.Backlog = readBacklog(backlogPath(SiteDir))`, 끝에 바뀌었으면 `writeBacklog`. vizId `''` 는 이미 시각화 읽기에서 빠진다.
- [ ] **Step 4:** → PASS, `pnpm test` 전체 PASS
- [ ] **Step 5:** 커밋 `feat(drafts) : 시안 반영에 후보 고르기`

### Task 4: 후보와 그 글 묶기

**Files:**
- Modify: `apps/site/scripts/drafts/collect.ts` · `apps/site/scripts/drafts/bundle.ts` · `apps/site/src/drafts/manifest.ts`
- Test: `apps/site/scripts/drafts/__tests__/collect.test.ts`

**Interfaces:**
- Consumes: Task 1 `readBacklog` · `anchorBlock` · `backlogPath`
- Produces:
  ```ts
  export interface DraftCandidate { id: string; post: string; title: string; block: number; reason: string; idea: string }
  export function collectCandidates(siteDir: string, file: string): { Candidates: DraftCandidate[]; Warnings: string[] }
  ```
  `DraftsManifest.Candidates: DraftCandidate[]` (`readManifest` 기본값 `[]`, 이전 묶음 호환). 글 본문은 기존 `Posts[post]` 에 함께.

- [ ] **Step 1: 실패하는 테스트** (Task 1 fixture 를 재사용, 목록 파일은 임시 경로에 쓴다)

```ts
it('collects open candidates with block index, warns on lost anchor', () => {
  writeBacklog(File, [C({ id: 'net-0001' }), C({ id: 'net-0002', anchor: '지워진 문단' }), C({ id: 'net-0003', status: 'skipped' })])
  const R = collectCandidates(Root, File)
  expect(R.Candidates).toEqual([{ id: 'net-0001', post: P, title: 'Go-Back-N', block: 0, reason: 'r', idea: 'i' }])
  expect(R.Warnings).toEqual([`net-0002 : anchor 를 찾지 못해 뺌 (${P})`])
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/drafts/__tests__/collect.test.ts` → FAIL
- [ ] **Step 3:** 구현. `open` 만, 목록 순서 그대로. 글이 없으면 Warnings (`<id> : 글 없음 (<post>)`) 후 뺀다. `bundle.ts` : 후보 글을 `postPaths` 에 합치고, Warnings 는 `console.warn`, 출력 줄에 `· 후보 N개`. 목록 파일이 없으면 후보 0개.
- [ ] **Step 4:** → PASS. 확인 : 목록에 fixture 와 같은 후보 하나를 실제 wiki 글로 임시로 넣고 `pnpm drafts:bundle` → manifest 에 Candidates 1개, 출력에 `후보 1개`. 임시 후보는 지운다.
- [ ] **Step 5:** `pnpm test` PASS 후 커밋 `feat(drafts) : 시각화 후보 묶기`

### Task 5: 작업대 "후보 고르기" 화면

**Files:**
- Create: `apps/site/src/drafts/CandidateView.tsx`
- Modify: `apps/site/src/drafts/App.tsx` · `apps/site/src/drafts/PostView.tsx` · `apps/site/src/drafts/drafts.css`
- Test: `apps/site/src/drafts/__tests__/CandidateView.test.tsx`

**Interfaces:**
- Consumes: Task 2 `candidateEdit` · `latestCandidate`, Task 4 `manifest.Candidates`, 기존 `PostView`
- Produces:
  - `PostView` 에 선택 props `focus?: number` : 그 `data-block` 에 `candidate-focus` 클래스를 달고 `scrollIntoView({ block: 'center' })`
  - `CandidateView({ cand, post, current, canWrite, onChoose, onNext })` : 위에 reason · idea, 가운데 `PostView focus={cand.block}`, 아래 막대 (만들기 · 건너뛰기 버튼 + 메모 입력, `current` 가 있으면 그 선택이 눌린 모양) 와 "다음 후보" 버튼 (`onNext` 가 없으면 감춤)

- [ ] **Step 1: 실패하는 테스트** (Controls.test.tsx 의 `mount` 방식, `Element.prototype.scrollIntoView` 는 vi.fn 으로)

```tsx
it('focuses the candidate block and reports choice', () => {
  const Choose = vi.fn()
  const D = mount(<CandidateView cand={{ id: 'net-0001', post: 'p', title: 't', block: 1, reason: '창이 글로만', idea: '창 그림' }} post={Post} canWrite onChoose={Choose} onNext={() => {}} />)
  expect(D.querySelector('[data-block="1"]')!.classList.contains('candidate-focus')).toBe(true)
  expect(D.textContent).toContain('창이 글로만')
  click(D, '만들기')
  expect(Choose).toHaveBeenCalledWith('build', '')
  expect(D.textContent).toContain('다음 후보')
})
```
(`Post` 는 블록 둘인 작은 DraftPost, `click` 은 글자로 버튼을 찾아 누르는 도우미. Controls.test.tsx 에 비슷한 것이 있으면 그것을 쓴다)

- [ ] **Step 2:** `pnpm --filter site exec vitest run src/drafts/__tests__/CandidateView.test.tsx` → FAIL
- [ ] **Step 3:** 구현.
  - 머리 선택 목록 : 글 검토 다음에 `<optgroup label="후보 고르기">`, 값 `cand:<id>`, 글자 `<id> · <글 제목>`.
  - 고르면 `CandidateView`, 저장은 `add(candidateEdit(id, choice, note))`. "다음 후보" 는 목록에서 다음 `cand:` 값으로 넘긴다 (마지막이면 감춤).
  - 후보에서는 블록 수정 창을 열지 않는다 (`onBlock` 은 아무것도 안 함). 본문 수정은 지금처럼 시각화 검토에서.
  - `describe` 에 `candidate` : `후보 <cand> · 만들기 | 건너뛰기 · <메모>`.
  - 시각화 · 검토 글이 없고 후보만 있어도 빈 화면 (`검토할 시안 없음`) 이 아니게.
  - `.candidate-focus` 는 `drafts.css` 의 기존 변수로 테두리 (색 새로 적지 않음).
- [ ] **Step 4:** → PASS, `pnpm test` PASS. 확인 : Task 4 의 임시 후보로 묶어 휴대폰 폭 (390px) 에서 강조 블록이 화면 가운데로 오는지 본다.
- [ ] **Step 5:** 커밋 `feat(drafts) : 후보 고르기 화면`

### Task 6: 고른 후보 자리에 viz 블록 넣기

**Files:**
- Modify: `apps/site/scripts/viz/backlog.ts` · `apps/site/scripts/viz/cli.ts`
- Test: `apps/site/scripts/viz/__tests__/backlog.test.ts`

**Interfaces:**
- Consumes: Task 1 전부
- Produces:
  - `insertVizBlock(text: string, anchor: string, vizId: string, caption: string): string` : anchor 블록 끝 바로 뒤에 `\n\n```viz <vizId>\ncaption: <caption>\n```` 를 넣는다. anchor 가 정확히 한 번이 아니면 Error
  - CLI `pnpm viz:backlog insert <cand> <vizId> "<caption>"` : 후보가 `chosen` 이어야 함, `src/viz/<vizId>/index.tsx` · `config.json` 이 있어야 함 → 글에 블록을 넣고, `review.json` 이 없으면 `{ status: 'pending', post, note: '', updated: <오늘 한국 날짜> }` 로 만들고, 후보를 `built` + `vizId` 로

- [ ] **Step 1: 실패하는 테스트**

```ts
const T = '---\ntitle: g\n---\n\n송신 창이 밀린다.\n\n타이머가 끝난다.\n'
it('inserts viz block right after the anchor block', () => {
  expect(insertVizBlock(T, '송신 창이 밀린다.', 'gbn-window', '창이 밀리는 과정')).toBe('---\ntitle: g\n---\n\n송신 창이 밀린다.\n\n```viz gbn-window\ncaption: 창이 밀리는 과정\n```\n\n타이머가 끝난다.\n')
})
it('two candidates in one post keep order', () => {
  const A = insertVizBlock(T, '타이머가 끝난다.', 'gbn-timer', 't')
  const B = insertVizBlock(A, '송신 창이 밀린다.', 'gbn-window', 'w')
  expect(B.indexOf('gbn-window')).toBeLessThan(B.indexOf('gbn-timer'))
  expect(B.endsWith('타이머가 끝난다.\n\n```viz gbn-timer\ncaption: t\n```\n')).toBe(true)
})
it('throws when anchor is not unique', () => {
  expect(() => insertVizBlock(T + '\n송신 창이 밀린다.\n', '송신 창이 밀린다.', 'x', 'c')).toThrow('anchor')
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/viz` → FAIL
- [ ] **Step 3:** 구현. 블록 끝 다음이 글 끝이면 블록 뒤에 줄바꿈 하나로 끝낸다 (둘째 테스트). caption 에 줄바꿈이 있으면 Error.
- [ ] **Step 4:** → PASS. 확인 : fixture 와 같은 한글 경로 글에 CLI 를 돌려 `pnpm --filter site exec vitest run src/viz/__tests__` (svg-size 등) 와 `pnpm migrate:obsidian verify` 대조가 "본문 다름 0" 인지 본다 (볼트가 없는 세션이면 건너뛰고 PR 에 적는다).
- [ ] **Step 5:** 커밋 `feat(viz) : 고른 후보 자리에 viz 블록 넣기`, push → PR (`feat/drafts-viz-candidates`)

### Task 7: 컴퓨터 네트워크로 끝까지 (V0 완료 기준)

브랜치 `viz/network` (`feat/drafts-viz-candidates` 에서 딴다. feat PR 이 머지되면 `main` 으로 rebase).

- [ ] **Step 1:** wiki `컴퓨터 네트워크` 213편을 읽고 설계 문서 기준으로 후보 30개쯤을 목록에 더한다 (id `net-0001` ~). 이미 viz 가 있는 `Stop-and-Wait` 의 bit-stuffing 같은 개념은 idea 에 "기존 viz 재사용 가능" 으로 적는다.
- [ ] **Step 2:** `pnpm viz:backlog check` → 문제 0. 커밋 `viz(backlog) : 컴퓨터 네트워크 후보 N개`, push → PR
- [ ] **Step 3:** `pnpm drafts:bundle` → 작업대에 바뀐 파일만 올린다 (content-rules "묶기 · 올리기"). 관리자에게 알린다
- [ ] **Step 4:** 관리자가 휴대폰에서 고른 뒤 "시안 반영" → 목록 status 커밋 `drafts : 시안 반영 N건`
- [ ] **Step 5:** `chosen` 마다 `src/viz/<id>/` 를 만들고 `pnpm viz:backlog insert`. 처음 그리는 종류는 첫 1 ~ 2개를 목업으로 먼저 보여 준다. `pnpm test` · `pnpm build` PASS 후 커밋 `viz : 컴퓨터 네트워크 N개`
- [ ] **Step 6:** 다시 묶어 올리기 → 관리자 최종 승인 → "시안 반영" 커밋. PR 본문 : 후보 수 · 고른 수 · 만든 viz · 남은 것
- [ ] **Step 7:** viz 1개 이상이 승인되면 "Phase V0 이 끝난 것 같습니다" 라고 알리고 `/devlog:publish phase-V0` 를 제안한다. 남은 후보가 모두 `skipped` · `built` + 승인이 되면 V1 완료를 같은 방식으로 알린다
