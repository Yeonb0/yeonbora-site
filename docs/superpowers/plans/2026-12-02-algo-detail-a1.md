# 알고리즘 상세 화면 A1 (분류 + 연결) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** BOJ 풀이 글 334편에 알고리즘 slug 를 달고, 글이 있는 81개 항목을 목록에서 눌러 상세 화면 (시각화 칸 "준비 중" + 풀이 기록) 으로 들어가게 한다. 글 화면의 출처 표시는 없앤다.

**Architecture :**
- 분류는 글 frontmatter `algos` 에 둔다. 스키마는 `sections/algo/data.ts` 의 slug 로 검증한다.
- 빌드 때 posts 에서 slug → 풀이 목록을 계산하는 순수 함수 (`sections/algo/solved.ts`) 를 목록 (Garden 섬) 과 상세 페이지 (`pages/algo/algorithm/[cat]/[slug].astro`) 가 함께 쓴다.
- 상세 화면의 분할 · 필터 · 시각화 자리는 React 섬 하나 (`AlgoDetail.tsx`) 가 맡는다.

**Tech Stack :** Astro 7, React 19, TypeScript, vitest, tsx, yaml

**Spec :** `docs/superpowers/specs/2026-12-02-algo-detail-design.md` (시안 : 디자인 캔버스 "알고리즘 상세 화면 시안")

## Global Constraints

- 원문 보존 : 풀이 글은 frontmatter 에 `algos` 만 더한다. 본문 바이트는 그대로다.
- 다크 모드 토큰 (목록 화면과 같음) : 바탕 #191919, 칸 #1e1e1e, 테두리 #2e2e2e, 글자 #e6e6e5, 보조 글자 #9b9b93, 작은 글자 #8f8f87.
- 글이 없는 카드 : 글자 #6b6b65, 테두리 #2a2a2a, `aria-disabled="true"`, 링크가 아니다.
- 글 수 배지 : 카테고리 hover 색 16% 바탕 + 밝은 글자.
- 티어 색 : `data.ts` 의 `Tiers` 그대로.
- 이징 :
  - 색 : `cubic-bezier(.65, 0, .35, 1)` 0.5s
  - 크기 : `cubic-bezier(.34, 1.56, .64, 1)` 0.55s
  - 들어오기 : `cubic-bezier(.22, 1, .36, 1)`
- 스크롤바 : 6px, thumb #373737, 둥글기 3px, 트랙 투명, Firefox `scrollbar-width: thin; scrollbar-color: #373737 transparent`.
- 분할 너비 : 260 ~ 640px, 기본 380px, 화살표 키 24px, 두 번 누르면 380px. 기억 키 `algo-split` (localStorage, try / catch).
- 난이도 필터 : "전체" + 있는 티어만, 하나만 고름, 주소 해시 `#tier=Bronze` 처럼 티어 이름.
- `prefers-reduced-motion` 에서는 전환 · 애니메이션을 끈다.
- 코드 규칙 : 들여쓰기 2칸, 배열 · 자료구조 변수명은 대문자로 시작, 주석 끝에 마침표 없음.
- 모든 화면은 휴대폰 너비 (390px) 에서도 확인한다.

## Review Focus

1. **draft 글** : 숨김 글만 있는 알고리즘은 빌드에서 누를 수 없어야 하고, 상세 페이지도 생기지 않아야 한다. → Task 3 테스트 `draft 글은 세지 않는다`
2. **해시 값이 잘못된 경우** : `#tier=Ruby` 처럼 그 항목에 없는 티어나 엉뚱한 값이면 "전체" 로 보여야 한다. → Task 3 테스트 `parseTierHash`
3. **제목 형식이 다른 BOJ 글** : `[Silver / 1260]` 형식이 아닌 제목이어도 빌드가 멈추지 않고, 번호 없이 제목 그대로 보여야 한다. → Task 3 테스트 `parseBojTitle`
4. **frontmatter 기록을 두 번 돌린 경우** : `algos` 줄이 두 번 생기지 않고 같은 결과여야 한다. → Task 2 테스트 `두 번 넣어도 같다`
5. **localStorage 가 막힌 브라우저** : 분할 너비 저장이 실패해도 화면이 깨지지 않아야 한다. → Task 5 테스트 `저장소가 던져도 기본값`

---

### Task 1 : `algos` 스키마

**Files :**
- Modify : `apps/site/src/sections/algo/data.ts` (끝에 export 추가)
- Modify : `apps/site/src/lib/content/schemas.ts:30-55`
- Modify : `docs/content-rules.md` (frontmatter 예시의 `tier:` 다음 줄)
- Test : `apps/site/src/lib/content/__tests__/schemas.test.ts`

**Interfaces :**
- Produces :
  - `export const AlgoSlugs: [string, ...string[]]` (data.ts, `Algorithms` 의 slug 290개)
  - `PostSchema` 의 `algos: string[]` (기본 `[]`)

- [ ] **Step 1 : 실패하는 테스트**

```ts
it('algos 는 Algoristro slug 만 받는다', () => {
  const Base = { title: 't', field: 'computer', context: 'self', source: 'jekyll', date: '2026-01-18' }
  expect(PostSchema.parse({ ...Base, algos: ['breadth-first-search'] }).algos).toEqual(['breadth-first-search'])
  expect(PostSchema.parse(Base).algos).toEqual([])
  expect(PostSchema.safeParse({ ...Base, algos: ['bfs'] }).success).toBe(false)
})
```

- [ ] **Step 2 : 실패 확인** — `pnpm --filter site test schemas` → FAIL

- [ ] **Step 3 : 구현**
  - data.ts 에 `AlgoSlugs` 를 export 한다.
  - schemas.ts 의 `tier` 다음에 `algos: z.array(z.enum(AlgoSlugs)).default([])` 를 넣고, 주석을 단다 (`// 알고리즘 방 상세 화면에 묶이는 알고리즘 (sections/algo/data.ts 의 slug)`).
  - content-rules 예시에는 `algos: [breadth-first-search]   # BOJ 글 : 이 풀이가 쓰는 알고리즘 (알고리즘 방 상세 화면)` 을 넣는다.

- [ ] **Step 4 : 통과 확인** — `pnpm --filter site test schemas` → PASS

- [ ] **Step 5 : 커밋** — `feat(algo) : 글 frontmatter 에 algos 스키마`

### Task 2 : 풀이 글 334편에 `algos` 기록

**Files :**
- Create : `apps/site/scripts/algo/boj-algos.json` (이미 만들어 둠 : 글 id → slug 배열, 334개)
- Create : `apps/site/scripts/algo/tag.ts`, `apps/site/scripts/algo/cli.ts`
- Modify : `apps/site/package.json` (scripts 에 `"algo:tag": "tsx scripts/algo/cli.ts"`)
- Test : `apps/site/scripts/algo/__tests__/tag.test.ts`

**Interfaces :**
- Consumes : Task 1 의 `AlgoSlugs`
- Produces :
  - `insertAlgos(text: string, Algos: string[]): string` (tag.ts)
  - `bodyOf(text: string): string` (tag.ts, 둘째 `---` 뒤 전부)

- [ ] **Step 1 : 실패하는 테스트**

```ts
const Src = '---\ntitle: "[Silver / 1260] DFS와 BFS"\ntags:\n  - BOJ\ntier: Silver\n---\n\n본문 ---\n'
it('tier 다음 줄에 algos 를 넣는다', () => {
  expect(insertAlgos(Src, ['depth-first-search', 'breadth-first-search'])).toBe(
    '---\ntitle: "[Silver / 1260] DFS와 BFS"\ntags:\n  - BOJ\ntier: Silver\nalgos:\n  - depth-first-search\n  - breadth-first-search\n---\n\n본문 ---\n')
})
it('두 번 넣어도 같다', () => {
  const Once = insertAlgos(Src, ['stack'])
  expect(insertAlgos(Once, ['stack'])).toBe(Once)
  expect(insertAlgos(Once, ['queue'])).toContain('algos:\n  - queue\n---')
})
it('본문은 바뀌지 않는다', () => {
  expect(bodyOf(insertAlgos(Src, ['stack']))).toBe(bodyOf(Src))
})
```

- [ ] **Step 2 : 실패 확인** — `pnpm --filter site test tag` → FAIL

- [ ] **Step 3 : 구현**
  - tag.ts : 기존 `algos:` 블록 (그 줄과 이어지는 `  - ` 줄) 을 지우고, `tier:` 줄 바로 다음에 넣는다. `tier:` 가 없으면 닫는 `---` 바로 앞에 넣는다.
  - cli.ts : `boj-algos.json` 의 글마다 `src/content/posts/jekyll/<id>.md` 를 읽어 `insertAlgos` 한다. 진행 순서는 다음과 같다.
    1. slug 가 `AlgoSlugs` 에 없으면 종료 코드 1.
    2. `bodyOf` 가 달라지면 종료 코드 2.
    3. `--dry-run` 이면 쓰지 않는다.
    4. 끝에 `글 334편 · 알고리즘 81개 · 본문 다름 0` 을 출력한다.

- [ ] **Step 4 : 통과 확인** — `pnpm --filter site test tag` → PASS

- [ ] **Step 5 : 실제 기록**
  - `pnpm --filter site algo:tag --dry-run` → `글 334편 · 알고리즘 81개 · 본문 다름 0`
  - `pnpm --filter site algo:tag` → 같은 출력
  - `git diff --stat` → jekyll BOJ 파일 334개만 바뀜

- [ ] **Step 6 : 확인** — `pnpm --filter site check` → 오류 0

- [ ] **Step 7 : 커밋** — `feat(algo) : BOJ 풀이 334편에 algos 기록 (알고리즘 81개)`

### Task 3 : 풀이 목록 계산 (`solved.ts`)

**Files :**
- Create : `apps/site/src/sections/algo/solved.ts`
- Test : `apps/site/src/sections/algo/__tests__/solved.test.ts`

**Interfaces :**
- Consumes : `Algorithms`, `Tiers` (data.ts)
- Produces :
  - `type TierName = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Ruby'`
  - `interface Solved { id: string; num: number | null; name: string; tier: TierName; date: string /* YYYY.MM.DD */ }`
  - `interface PostLite { id: string; title: string; tier?: TierName; date: Date; algos: string[]; draft: boolean }`
  - `parseBojTitle(title: string): { num: number | null; name: string }`
  - `solvedByAlgo(Posts: PostLite[]): Record<string, Solved[]>` : draft 는 뺀다. 티어 → 번호 순 (번호 없으면 뒤로) 으로 정렬한다
  - `interface Preview { count: number; top: Solved[]; more: number }` + `previewOf(List: Solved[]): Preview` (위 3개)
  - `parseTierHash(hash: string, Present: TierName[]): TierName | 'all'`

- [ ] **Step 1 : 실패하는 테스트**

```ts
it('parseBojTitle', () => {
  expect(parseBojTitle('[Silver / 1260] DFS와 BFS')).toEqual({ num: 1260, name: 'DFS와 BFS' })
  expect(parseBojTitle('BOJ 풀이 모음')).toEqual({ num: null, name: 'BOJ 풀이 모음' })
})
it('알고리즘별로 티어 → 번호 순', () => {
  const R = solvedByAlgo([P('a', '[Gold / 9019] DSLR', 'Gold', ['breadth-first-search']), P('b', '[Silver / 2178] 미로 탐색', 'Silver', ['breadth-first-search']), P('c', '[Silver / 1260] DFS와 BFS', 'Silver', ['breadth-first-search', 'depth-first-search'])])
  expect(R['breadth-first-search'].map((s) => s.num)).toEqual([1260, 2178, 9019])
  expect(R['depth-first-search']).toHaveLength(1)
})
it('draft 글은 세지 않는다', () => {
  expect(solvedByAlgo([{ ...P('a', '[Silver / 1] x', 'Silver', ['stack']), draft: true }])).toEqual({})
})
it('previewOf : 3개 + 나머지 수', () => {
  expect(previewOf(Array(28).fill(S)).more).toBe(25)
})
it('parseTierHash', () => {
  expect(parseTierHash('#tier=Silver', ['Bronze', 'Silver'])).toBe('Silver')
  expect(parseTierHash('#tier=Ruby', ['Bronze', 'Silver'])).toBe('all')
  expect(parseTierHash('', ['Bronze'])).toBe('all')
})
```

(`P(id, title, tier, algos)` 는 `draft: false`, `date: new Date('2026-01-18')` 인 `PostLite` 를 만드는 테스트 도우미다. `S` 는 아무 `Solved`)

- [ ] **Step 2 : 실패 확인** — `pnpm --filter site test solved` → FAIL
- [ ] **Step 3 : 구현** — 위 시그니처대로 짠다. date 는 `formatDate` (lib/content/format-date.ts) 와 같은 표기를 쓴다.
- [ ] **Step 4 : 통과 확인** — PASS
- [ ] **Step 5 : 커밋** — `feat(algo) : 알고리즘별 풀이 목록 계산`

### Task 4 : 목록 카드 (글 수 배지 · 호버 미리보기 · 링크)

**Files :**
- Modify : `apps/site/src/pages/algo/index.astro`
- Modify : `apps/site/src/sections/algo/Garden.tsx` (Props, ListScreen)
- Create : `apps/site/src/sections/algo/CardPreview.tsx`
- Modify : `apps/site/src/sections/algo/garden.css` (카드 · 칩 · 배지 · 미리보기 · 흐린 카드)
- Test : `apps/site/src/sections/algo/__tests__/card-preview.test.tsx`

**Interfaces :**
- Consumes : `solvedByAlgo`, `previewOf`, `Preview`, `Solved` (Task 3), `algoHref` (data.ts)
- Produces :
  - Garden `Props` 에 `previews: Record<string, Preview>` 를 더한다
  - `CardPreview({ at: { slug: string; rect: { left: number; bottom: number } } | null; previews: Record<string, Preview> })`

- [ ] **Step 1 : 실패하는 테스트** (react-dom/server `renderToStaticMarkup`)

```tsx
it('문제 3개와 나머지 수를 보인다', () => {
  const Html = renderToStaticMarkup(<CardPreview at={{ slug: 'bfs', rect: { left: 10, bottom: 20 } }} previews={{ bfs: { count: 28, top: [S1, S2, S3], more: 25 } }} />)
  expect(Html).toContain('1260')
  expect(Html).toContain('외 25문제')
})
it('at 이 없으면 아무것도 그리지 않는다', () => {
  expect(renderToStaticMarkup(<CardPreview at={null} previews={{}} />)).toBe('')
})
```

- [ ] **Step 2 : 실패 확인** — FAIL

- [ ] **Step 3 : 구현**
  - index.astro : `getPosts((p) => p.data.topic === 'boj')` 를 `PostLite` 로 바꿔 `solvedByAlgo` → `previewOf` 를 거쳐 `previews` 로 넘긴다.
  - ListScreen (BOJ 티어 보드와 Class 칩 두 보기 모두) :
    - `previews[slug]` 가 있으면 `<a className="card on" href={algoHref(row)} data-algo={slug}>` + 배지 (`.count-badge`, 카테고리 hover 색 16% 바탕) 를 쓴다.
    - 없으면 지금의 `<span aria-disabled>` 에 `.off` 클래스를 단다.
  - 미리보기는 `.cards` 의 overflow 에 잘리지 않게 `position: fixed` 로 그린다.
  - hover 상태는 memo 된 ListScreen 바깥 (Garden) 에 둔다. 보드 컨테이너의 `onPointerOver` · `onFocus` 에서 `closest('[data-algo]')` 의 rect 를 읽어 `CardPreview` 에 넘긴다. 이렇게 해야 카드 수백 장을 다시 그리지 않는다.
  - 터치 기기 (`(hover: none)`) 에서는 미리보기를 띄우지 않는다.
  - 상단 오른쪽에 `풀이 글이 있는 알고리즘 N개` 를 표시한다.
  - 스타일은 시안 그대로다. 호버 시 테두리는 카테고리 색이고, 미리보기는 #252525 바탕에 #3a3a3a 테두리, 너비 250px, 등장 0.16s 다.

- [ ] **Step 4 : 통과 확인** — `pnpm --filter site test` → PASS

- [ ] **Step 5 : 화면 확인** — `pnpm --filter site dev` → `/algo/#cat=H` 로 들어간다.
  - 카드 20개에 배지가 있다 (BFS 28).
  - 호버하면 미리보기가 뜬다.
  - 흐린 카드는 눌리지 않는다.
  - 390px 너비에서도 확인한다.

- [ ] **Step 6 : 커밋** — `feat(algo) : 목록 카드에 풀이 글 수 · 미리보기 · 상세 링크`

### Task 5 : 상세 페이지 (`/algo/algorithm/<cat>/<slug>/`)

**Files :**
- Create : `apps/site/src/pages/algo/algorithm/[cat]/[slug].astro`
- Create : `apps/site/src/sections/algo/detail/AlgoDetail.tsx`, `detail/split.ts`, `detail/detail.css`
- Test : `apps/site/src/sections/algo/__tests__/split.test.ts`, `__tests__/algo-detail.test.tsx`

**Interfaces :**
- Consumes : `solvedByAlgo`, `parseTierHash`, `Solved`, `TierName` (Task 3), `Algorithms`, `findCategory`, `Tiers`, `ClassColors` (data.ts)
- Produces :
  - `clampSplit(w: number): number` (260 ~ 640, 반올림)
  - `readSplit(store?: Pick<Storage, 'getItem'>): number` (실패 · 이상값이면 380)
  - `writeSplit(w: number, store?: Pick<Storage, 'setItem'>): void` (던져도 조용히)
  - `AlgoDetail({ rows: Solved[]; vizId?: string })`

- [ ] **Step 1 : 실패하는 테스트**

```ts
it('clampSplit', () => { expect(clampSplit(100)).toBe(260); expect(clampSplit(900)).toBe(640); expect(clampSplit(401.6)).toBe(402) })
it('저장소가 던져도 기본값', () => {
  const Bad = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
  expect(readSplit(Bad)).toBe(380)
  expect(() => writeSplit(500, Bad)).not.toThrow()
})
it('저장된 이상값은 380', () => { expect(readSplit({ getItem: () => 'abc' })).toBe(380) })
```

```tsx
it('필터 칩은 전체 + 있는 티어만', () => {
  const Html = renderToStaticMarkup(<AlgoDetail rows={[Bronze1, Silver1, Silver2]} />)
  expect(Html).toContain('전체')
  expect(Html).toContain('Silver')
  expect(Html).not.toContain('Gold')
  expect(Html).toContain('시각화 준비 중')
})
```

- [ ] **Step 2 : 실패 확인** — FAIL

- [ ] **Step 3 : 구현**
  - `[slug].astro` :
    - `getStaticPaths` 는 `solvedByAlgo` 결과에 글이 있는 slug 만 `{ cat: findCategory(letter).slug, slug }` 로 낸다 (81개).
    - `sections/algo/Layout.astro` 를 쓴다.
    - 위치 링크는 `/algo/#cat=<letter>` 이고, 카테고리 이름 앞에 왼쪽 꺾쇠 svg 를 둔다.
    - 제목 줄은 카테고리 배지 (56px), h1, 티어 칩 (`Tiers` 색 16%), Class 칩 (`ClassColors`, class 0 이면 생략) 순서다.
    - 그 아래에 `<AlgoDetail client:load rows={...} />` 를 둔다.
  - AlgoDetail :
    - 시각화 칸 | 분할선 (`role="separator"`, 키보드 · 포인터 · 두 번 누르기) | 풀이 기록 순서로 놓는다.
    - 풀이 기록은 다음 순서로 쌓는다.
      1. 제목 "풀이 기록 N문제"
      2. 필터 칩 (`aria-pressed`, `#tier=` 읽기 · 쓰기는 `history.replaceState`)
      3. 티어 묶음
      4. 행 (`/posts/<id>` 링크, 번호 · 제목 · 날짜)
    - 시각화 칸은 `vizId` 가 없으면 "시각화 준비 중" (점선 테두리 + 아이콘) 이다.
    - 768px 아래에서는 세로로 쌓고 분할선을 숨긴다.
    - 칩 높이는 데스크톱 28px, 휴대폰 36px 이다.
    - detail.css 에 Global Constraints 의 스크롤바 · 이징 · reduced-motion 규칙을 둔다.

- [ ] **Step 4 : 통과 확인** — `pnpm --filter site test` → PASS

- [ ] **Step 5 : 화면 확인** — `pnpm --filter site dev` 로 다음 주소를 연다.
  - `/algo/algorithm/trees-and-graphs/breadth-first-search/` :
    - 28문제가 보인다.
    - 필터를 고르면 주소가 `#tier=Gold` 로 바뀌고, 새로고침해도 유지된다.
    - 분할선을 끌면 너비가 바뀌고, 새로고침해도 유지된다.
    - 데스크톱과 390px 너비 모두 확인한다.
  - `/algo/algorithm/intro-and-stl/stack/` : 12문제가 보인다.

- [ ] **Step 6 : 커밋** — `feat(algo) : 알고리즘 상세 화면 (풀이 기록 · 난이도 필터 · 너비 조절)`

### Task 6 : 글 화면 출처 표시 제거

**Files :**
- Modify : `apps/site/src/sections/posts/PostArticle.astro:18,27,109-113` (`source` · `originalUrl` prop 과 `.bp-source` 문단, 그 CSS)
- Modify : `apps/site/src/pages/posts/[slug].astro:23,56-57` (Meta 의 출처 항목, prop 전달)

- [ ] **Step 1 : 구현** — 위 줄을 지운다. frontmatter `source` · `originalUrl` 과 스키마는 그대로 둔다.
- [ ] **Step 2 : 확인**
  - `pnpm --filter site build` → 성공
  - `grep -rl "출처 :" apps/site/dist/posts | wc -l` → 0
  - `grep -rl "yeonb0.github.io" apps/site/dist/posts | wc -l` → 0 (본문에 원래 있던 링크는 빼고 센다. 0 이 아니면 그 파일이 본문 링크인지 확인한다)
- [ ] **Step 3 : 커밋** — `posts : 글 화면에서 출처 표시를 없앤다`

### Task 7 : 마무리 확인

- [ ] **Step 1** : `pnpm --filter site test && pnpm --filter site build` → 모두 통과. `dist/algo/algorithm/*/*/index.html` 이 81개다.
- [ ] **Step 2** : 설계 문서의 A1 완료 기준을 하나씩 짚는다. 휴대폰 확인은 관리자에게 부탁한다.
- [ ] **Step 3** : `.devlog/config.yml` 에 Phase A1 · A2 · A3 를 더한다 (id `A1` …, 목표 · 완료 기준은 설계 문서 그대로).
- [ ] **Step 4** : 브랜치 `feat/algo-detail` 에 push 하고 PR 을 만든다.
  - PR 설명 : 바꾼 것, 확인 결과 (test · check · build), 남은 일 (A2 첫 시각화)
