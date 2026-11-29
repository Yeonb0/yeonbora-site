# M6 손글씨 정리본 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 손글씨 정리 (GoodNotes · Concepts · 종이) 를 Claude 가 md 로 다시 쓰고, 관리자가 시안 작업대에서 원본과 나란히 보며 고쳐 승인한 글만 공개한다.

**Architecture:** posts frontmatter 에 `review` · `reviewNote` · `scans` 를 더하고, 기존 작업대 묶음 (`scripts/drafts/`) 이 `review: pending` 글과 원본 그림을 함께 묶는다. 작업대 (`src/drafts/`) 에 "글 검토" 화면을 더하고, 기록은 기존 `body` 와 새 `post-review` 종류로 db 에 쌓는다. "시안 반영" (`applyEdits`) 이 승인된 글의 `draft` 줄을 지운다.

**Tech Stack:** Astro 7 content collections · zod · React (작업대) · Vite · vitest (jsdom) · poppler `pdftoppm`

**Spec:** `docs/superpowers/specs/2026-11-29-m6-handwritten-notes-design.md`

## Global Constraints
- 들여쓰기 2칸, 코드 주석 끝에 마침표 없음, 배열 · 자료구조 변수명은 첫 글자 대문자 (저장소 기존 코드 스타일 그대로)
- 출처 값 : `goodnotes` · `concepts` 추가 (`paper` 는 기존)
- frontmatter 키 : `review` (`pending` · `approved` · `rejected`) · `reviewNote` (문자열) · `scans` (문자열 배열, `_assets/` 상대 경로 또는 `raw:` + 저장소 `raw/` 상대 경로)
- `review` 가 `pending` · `rejected` 이면 `draft: true` 여야 한다
- 슬라이드 위 필기 원본은 `raw/<출처>/` 에만 둔다. `_assets/` 로 커밋하지 않는다
- 작업대 화면 다크 모드, 색은 `src/viz/palette.ts` 의 `Role` 에서만
- 작업대 아티팩트는 `docs/migration/drafts-artifact.json` 의 slug 하나만 갱신한다
- 브랜치 : M6-0 은 `feat/drafts-post-review`, 이후 `migrate/goodnotes` · `migrate/concepts` · `migrate/paper`

## Review Focus
1. `review: pending` 인데 `draft` 가 빠진 글 : 승인 전 공개되면 안 된다 → 스키마가 빌드를 멈춘다 (Task 1)
2. 같은 글의 본문 수정이 건너뛰어졌는데 승인 기록이 반영됨 : 고친 내용 없이 공개되면 안 된다 → 승인도 건너뛴다 (Task 3)
3. 승인 반영이 frontmatter 의 다른 줄 순서 · 값을 바꿈 : `draft` · `review` · `reviewNote` 줄만 바뀌어야 한다 (Task 3)
4. 다른 세션에서 `raw:` 원본이 없는 채 묶음 : 멈추지 않고 경고, 작업대는 "원본 없음" (Task 4 · Task 6)
5. 한글 · 공백이 든 원본 파일 이름 : 묶음 해시 이름과 작업대 표시가 깨지지 않아야 한다 (Task 4)

---

### Task 0: 설계 · 계획 · 규칙 문서 커밋

**Files:**
- Create: `docs/superpowers/specs/2026-11-29-m6-handwritten-notes-design.md` · `docs/superpowers/plans/2026-11-29-m6-handwritten-notes.md`
- Modify: `docs/content-rules.md` · `docs/migration/project-instructions.md` · `.devlog/config.yml`

- [ ] **Step 1:** `content-rules.md` 의 출처 목록에 `goodnotes · concepts` 를 더하고, posts frontmatter 예시 아래에 `review` · `reviewNote` · `scans` 설명을, "원칙" 다음에 "손글씨 정리" 절 (설계 문서의 "다시 쓰기 규칙" 그대로) 을 더한다. "원문은 그대로 옮긴다" 원칙에 "손글씨 출처는 손글씨 정리 절을 따른다" 한 줄을 붙인다.
- [ ] **Step 2:** `project-instructions.md` 의 Phase 표에서 M6 한 줄을 M6-0 · M6a · M6b · M6c 네 줄로 바꾸고 (설계 문서 표 그대로), "결정된 사항" 에 `손글씨 정리본 (M6) 결정 (2026-11-29)` 묶음을 더한다 (작업대 확장 선택 · 출처 값 · raw 보관 · 다시 쓰기 규칙). 출처별 가져오기 표의 "종이" 줄을 GoodNotes · Concepts · 종이 세 줄로 나눈다.
- [ ] **Step 3:** `.devlog/config.yml` 의 `current_migration_phase` 를 `M6-0` 으로, `migration_phases` 의 M6 를 네 항목 (id `M6-0` · `M6a` · `M6b` · `M6c`, title · goal · done 은 설계 문서 표 그대로) 으로 바꾼다.
- [ ] **Step 4:** 커밋 (브랜치 `feat/drafts-post-review`)

```bash
git add docs .devlog/config.yml
git commit -m "docs : M6 손글씨 정리본 설계 · 계획 · 규칙"
```

### Task 1: 스키마

**Files:**
- Modify: `apps/site/src/lib/content/schemas.ts`
- Test: `apps/site/src/lib/content/__tests__/schemas.test.ts`

**Interfaces:**
- Produces: `Sources` 에 `'goodnotes'` · `'concepts'`, `PostSchema` 에 `review?: 'pending' | 'approved' | 'rejected'` · `reviewNote?: string` · `scans: string[]` (기본 `[]`), `export const ReviewStates = ['pending', 'approved', 'rejected'] as const`

- [ ] **Step 1: 실패하는 테스트**

```ts
it('handwritten post fields', () => {
  const P = PostSchema.parse({ ...Base, source: 'goodnotes', draft: true, review: 'pending', scans: ['goodnotes/a/p01.png', 'raw:goodnotes/a/p02.png'] })
  expect(P.scans).toHaveLength(2)
  expect(PostSchema.parse({ ...Base, source: 'concepts' }).scans).toEqual([])
})
it('pending or rejected review needs draft', () => {
  expect(PostSchema.safeParse({ ...Base, review: 'pending' }).success).toBe(false)
  expect(PostSchema.safeParse({ ...Base, review: 'rejected', draft: true }).success).toBe(true)
  expect(PostSchema.safeParse({ ...Base, review: 'approved' }).success).toBe(true)
})
```
(`Base` 는 테스트 파일에 이미 있는 최소 posts 객체를 쓴다. 없으면 title · field · context `self` · source `paper` · date 로 만든다)

- [ ] **Step 2:** `pnpm --filter site exec vitest run src/lib/content/__tests__/schemas.test.ts` → FAIL
- [ ] **Step 3:** 구현. 기존 `superRefine` 에 `review` 가 `pending` · `rejected` 인데 `draft !== true` 면 path `['draft']`, 메시지 `review 가 pending · rejected 면 draft: true 가 필요하다` 를 더한다.
- [ ] **Step 4:** 같은 명령 → PASS, `pnpm test` 전체 PASS
- [ ] **Step 5:** 커밋 `feat(content) : 손글씨 출처와 검토 키`

### Task 2: 기록 종류 `post-review`

**Files:**
- Modify: `apps/site/src/drafts/edits.ts`
- Test: `apps/site/src/drafts/__tests__/edits.test.ts`

**Interfaces:**
- Produces:
  - `Edit` 유니언에 `{ kind: 'post-review'; post: string; status: 'approved' | 'rejected'; note: string }` (공통 필드 `vizId` 는 `''`)
  - `postReviewEdit(post: string, status: 'approved' | 'rejected', note: string): PostReviewEdit`
  - `latestPostReview(Edits: Edit[], post: string): PostReviewEdit | undefined`
  - 글 검토의 본문 수정은 기존 `bodyEdit('', post, find, replace)`

- [ ] **Step 1: 실패하는 테스트**

```ts
it('post review : last one wins per post', () => {
  const A = { ...postReviewEdit('posts/goodnotes/a', 'rejected', '다시'), at: '1' }
  const B = { ...postReviewEdit('posts/goodnotes/a', 'approved', ''), at: '2' }
  const C = { ...postReviewEdit('posts/goodnotes/b', 'rejected', 'x'), at: '3' }
  expect(latestPostReview([B, A, C], 'posts/goodnotes/a')?.status).toBe('approved')
  expect(A.vizId).toBe('')
  expect(latestReview([A, B, C], '')).toBeUndefined()
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run src/drafts/__tests__/edits.test.ts` → FAIL
- [ ] **Step 3:** 구현. `latestReview` 는 `kind === 'review'` 만 보므로 그대로 둔다.
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** 커밋 `feat(drafts) : 글 검토 기록 종류`

### Task 3: "시안 반영" 에 글 승인 · 반려

**Files:**
- Modify: `apps/site/scripts/drafts/apply.ts` · `apps/site/scripts/drafts/apply-cli.ts`
- Test: `apps/site/scripts/drafts/__tests__/apply.test.ts`

**Interfaces:**
- Consumes: Task 2 의 `post-review` 종류
- Produces: `export function setReviewFront(text: string, status: 'approved' | 'rejected', note: string): string` (apply.ts)

- [ ] **Step 1: 실패하는 테스트**

```ts
const Hw = '---\ntitle: a\nsource: goodnotes\ndate: 2025-03-02\ndraft: true\nreview: pending\nscans:\n  - goodnotes/a/p01.png\n---\n\n첫 문단\n'

it('approve removes draft and keeps other lines', () => {
  expect(setReviewFront(Hw, 'approved', '')).toBe(Hw.replace('draft: true\n', '').replace('review: pending', 'review: approved'))
})
it('reject keeps draft and writes note', () => {
  const T = setReviewFront(Hw, 'rejected', "표 다시 : '열' 순서")
  expect(T).toContain('draft: true\nreview: rejected\nreviewNote: "표 다시 : \'열\' 순서"\n')
})
it('approve is skipped when an earlier body edit on the post was skipped', () => {
  const R = applyEdits({ Configs: {}, Reviews: {}, Posts: { 'posts/h': Hw } }, [
    { ...bodyEdit('', 'posts/h', '없는 문단', 'x'), at: '1', id: 'b' },
    { ...postReviewEdit('posts/h', 'approved', ''), at: '2', id: 'r' },
  ], '2026-11-29')
  expect(R.Applied).toEqual([])
  expect(R.Skipped.map((s) => s.id)).toEqual(['b', 'r'])
  expect(R.Repo.Posts['posts/h']).toBe(Hw)
})
it('body edit then approve both apply', () => {
  const R = applyEdits({ Configs: {}, Reviews: {}, Posts: { 'posts/h': Hw } }, [
    { ...bodyEdit('', 'posts/h', '첫 문단', '고친 문단'), at: '1', id: 'b' },
    { ...postReviewEdit('posts/h', 'approved', ''), at: '2', id: 'r' },
  ], '2026-11-29')
  expect(R.Applied).toEqual(['b', 'r'])
  expect(R.Repo.Posts['posts/h']).not.toContain('draft: true')
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/drafts/__tests__/apply.test.ts` → FAIL
- [ ] **Step 3:** 구현.
  - `setReviewFront` : frontmatter 안에서 줄 단위로만 바꾼다. `review:` 줄을 바꾸고, 승인이면 `draft: true` 줄과 `reviewNote:` 줄을 지운다. 반려면 `reviewNote:` 줄을 `review:` 바로 다음에 (있으면 바꿔서) `JSON.stringify(note)` 로 쓴다. `review:` 줄이 없으면 Error.
  - `applyEdits` : `post-review` 는 글마다 마지막 것만 적용하고 앞의 것은 함께 반영 (body 와 같은 방식). 그 글에 이번 실행에서 건너뛴 `body` 가 있으면 건너뛰고 이유 `같은 글의 본문 수정이 반영되지 않음`.
  - `apply-cli.ts` : `post-review` 기록의 글도 `Repo.Posts` 에 읽어 들인다. `vizId === ''` 는 시각화 읽기에서 뺀다.
- [ ] **Step 4:** → PASS, `pnpm test` 전체 PASS
- [ ] **Step 5:** 커밋 `feat(drafts) : 시안 반영에 글 승인 · 반려`

### Task 4: 검토할 글 모으기

**Files:**
- Modify: `apps/site/scripts/drafts/collect.ts`
- Test: `apps/site/scripts/drafts/__tests__/collect.test.ts` (fixture 에 손글씨 글 추가)

**Interfaces:**
- Produces:
  ```ts
  export interface DraftScan { ref: string; file: string | null }   // file : 절대 경로, 없으면 null
  export interface DraftReview { post: string; title: string; scans: DraftScan[] }
  export function collectReviews(siteDir: string, rawDir: string): { Reviews: DraftReview[]; Warnings: string[] }
  ```
  `ref` 가 `raw:` 로 시작하면 `join(rawDir, 나머지)`, 아니면 `join(siteDir, 'src/content/_assets', ref)`.

- [ ] **Step 1: 실패하는 테스트** (fixture `Base` 에 `src/content/posts/goodnotes/os 3장.md` (`review: pending`, `draft: true`, scans `goodnotes/os/p 01.png` · `raw:goodnotes/os/p02.png`) 와 `src/content/_assets/goodnotes/os/p 01.png` 를 더하고, 승인된 글 하나 (`review: approved`) 도 더한다)

```ts
it('collects pending handwritten posts with scans', () => {
  const Root = makeSite(Base)
  const R = collectReviews(Root, join(Root, 'raw'))
  expect(R.Reviews.map((r) => r.post)).toEqual(['posts/goodnotes/os 3장'])
  expect(R.Reviews[0].scans[0].file).toMatch(/p 01\.png$/)
  expect(R.Reviews[0].scans[1].file).toBeNull()
  expect(R.Warnings).toEqual(['posts/goodnotes/os 3장 : raw:goodnotes/os/p02.png 없음'])
})
it('throws when an _assets scan is missing', () => {
  const Root = makeSite({ ...Base, 'src/content/_assets/goodnotes/os/p 01.png': undefined } as never)
  expect(() => collectReviews(Root, join(Root, 'raw'))).toThrow('goodnotes/os/p 01.png')
})
```
(`makeSite` 가 `undefined` 값을 건너뛰도록 한 줄 고치거나, 그 항목을 뺀 객체를 따로 만든다)

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/drafts/__tests__/collect.test.ts` → FAIL
- [ ] **Step 3:** 구현. `src/content/posts/**/*.md` 를 읽어 frontmatter `review === 'pending'` 만, 경로 정렬 순. frontmatter 파싱은 render-post 의 `FrontRe` + `yaml.parse` 와 같게 (FrontRe 를 export 해서 재사용).
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** 커밋 `feat(drafts) : 검토할 손글씨 글 모으기`

### Task 5: 묶음과 manifest

**Files:**
- Modify: `apps/site/scripts/drafts/bundle.ts` · `apps/site/src/drafts/manifest.ts` · `apps/site/scripts/drafts/render-post.ts` (hashName export)

**Interfaces:**
- Consumes: Task 4 `collectReviews`
- Produces: `DraftsManifest.Reviews: { post: string; title: string; scans: { ref: string; name: string | null }[] }[]` (`name` : 묶음 안 `img/<이름>-<hash>.<ext>`, 원본 없으면 null). 검토 글 본문은 기존 `Posts[post]` 에 함께 들어간다.

- [ ] **Step 1:** `bundle.ts` 에서 `collectReviews(SiteDir, join(SiteDir, '../../raw'))` 를 부르고, 검토 글 경로를 `postPaths` 와 합쳐 렌더한다. 원본 그림은 `hashName` 으로 복사, `Warnings` 는 `console.warn`. 기존 출력 줄에 `· 검토 글 N편` 을 더한다.
- [ ] **Step 2:** `readManifest` 기본값에 `"Reviews":[]`.
- [ ] **Step 3:** 확인 : Task 4 fixture 와 같은 글 하나를 `src/content/posts/goodnotes/` 에 임시로 두고 `pnpm drafts:bundle` → `.drafts-dist/index.html` 의 manifest 에 Reviews 1편, `img/` 에 원본 그림, 경고 1줄. 임시 글은 지운다.
- [ ] **Step 4:** `pnpm test` PASS 후 커밋 `feat(drafts) : 손글씨 글과 원본 그림 묶기`

### Task 6: 작업대 "글 검토" 화면

**Files:**
- Create: `apps/site/src/drafts/ScanPane.tsx` · `apps/site/src/drafts/ReviewPostView.tsx`
- Modify: `apps/site/src/drafts/App.tsx` · `apps/site/src/drafts/drafts.css`
- Test: `apps/site/src/drafts/__tests__/ScanPane.test.tsx`

**Interfaces:**
- Consumes: Task 2 `postReviewEdit` · `latestPostReview` · `bodyEdit('', …)`, Task 5 `manifest.Reviews`, 기존 `PostView` · `ReviewBar`
- Produces:
  - `ScanPane({ scans }: { scans: { ref: string; name: string | null }[] })` : 쪽 번호와 그림, `name` 이 null 이면 `원본 없음 (<ref>)` 글자, 그림을 누르면 확대 (새 창 아님, 화면 안 오버레이)
  - `ReviewPostView` : 넓은 화면 (`min-width: 900px`) 은 `ScanPane | PostView` 두 칸, 좁은 화면은 `원본 / 글` 전환 버튼 두 개

- [ ] **Step 1: 실패하는 테스트** (Controls.test.tsx 의 `mount` 방식)

```tsx
it('shows missing scan text', () => {
  const D = mount(<ScanPane scans={[{ ref: 'goodnotes/a/p01.png', name: 'img/p01-aaaa.png' }, { ref: 'raw:goodnotes/a/p02.png', name: null }]} />)
  expect(D.querySelectorAll('img')).toHaveLength(1)
  expect(D.textContent).toContain('원본 없음 (raw:goodnotes/a/p02.png)')
})
```

- [ ] **Step 2:** `pnpm --filter site exec vitest run src/drafts/__tests__/ScanPane.test.tsx` → FAIL
- [ ] **Step 3:** 구현.
  - 머리의 선택 목록 : 시각화 다음에 `<optgroup label="글 검토">` 로 `manifest.Reviews` (값 `post:<경로>`). 글 검토를 고르면 탭 대신 `ReviewPostView` + `ReviewBar` (`current` 는 `latestPostReview`).
  - 블록 수정 저장은 `bodyEdit('', post, Orig, text)`, 승인 / 반려는 `postReviewEdit`.
  - `describe` 에 `post-review` 문구 (`<글 제목> · 승인 | 반려 · 메모`).
  - 시각화가 0개이고 검토 글만 있어도 빈 화면 (`검토할 시안 없음`) 이 아니게.
  - 색은 `drafts.css` 의 기존 변수만.
- [ ] **Step 4:** → PASS, `pnpm test` PASS
- [ ] **Step 5:** 커밋 `feat(drafts) : 글 검토 화면 (원본과 나란히)`

### Task 7: 손글씨 확인 도구

**Files:**
- Create: `apps/site/scripts/migrate/handwritten/check.ts` · `apps/site/scripts/migrate/handwritten/cli.ts`
- Modify: `apps/site/package.json` · 루트 `package.json` (`migrate:handwritten`)
- Test: `apps/site/scripts/migrate/handwritten/__tests__/check.test.ts`

**Interfaces:**
- Produces:
  - `checkHandwritten(siteDir: string): { posts: number; scans: number; Problems: string[] }` : 출처가 `goodnotes` · `concepts` · `paper` 인 posts 만 본다
  - CLI `pnpm migrate:handwritten pages <pdf> <출력 폴더>` (`pdftoppm -r 150 -png` 로 `p01.png` … 두 자리 번호) · `pnpm migrate:handwritten check` (문제 있으면 종료 코드 2)

- [ ] **Step 1: 실패하는 테스트**

```ts
it('reports missing scans, unclear in approved posts, raw images under _assets body links', () => {
  const Root = makeSite({
    'src/content/posts/paper/a.md': front({ source: 'paper', review: 'approved', scans: ['paper/a/p01.png'] }) + '\n본문\n%% unclear : 둘째 줄 %%\n',
    'src/content/posts/goodnotes/b.md': front({ source: 'goodnotes', draft: true, review: 'pending', scans: ['goodnotes/b/p01.png'] }) + '\n![](../../_assets/goodnotes/b/slide.png)\n',
    'src/content/_assets/goodnotes/b/p01.png': 'png',
    'src/content/_assets/goodnotes/b/slide.png': 'png',
  })
  const R = checkHandwritten(Root)
  expect(R.Problems).toEqual([
    'posts/goodnotes/b : 본문 그림 goodnotes/b/slide.png 이 scans 에 없음',
    'posts/paper/a : 원본 없음 paper/a/p01.png',
    'posts/paper/a : 승인된 글에 unclear 1곳',
  ])
})
```
(`front` 는 테스트 안의 작은 도우미 : title · field `computer` · context `self` · date 를 채운 frontmatter 문자열. 본문 그림이 scans 에 없으면 슬라이드 원본이 `_assets` 로 들어온 것일 수 있어 알린다)

- [ ] **Step 2:** `pnpm --filter site exec vitest run scripts/migrate/handwritten` → FAIL
- [ ] **Step 3:** 구현. 승인된 글 = `review === 'approved'` 또는 (review 없음 && draft 아님).
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** 커밋 `feat(migrate) : 손글씨 쪽 나누기 · 확인 도구`

### Task 8: 샘플 1편으로 끝까지 (M6-0 완료 기준)

관리자가 빈 종이 GoodNotes 필기 PDF 하나를 올린 뒤 진행한다.

- [ ] **Step 1:** `pnpm migrate:handwritten pages <pdf> apps/site/src/content/_assets/goodnotes/<묶음>/` → 쪽 그림
- [ ] **Step 2:** 쪽 그림을 읽어 `posts/goodnotes/<slug>.md` 를 쓴다 (content-rules 손글씨 정리 절, `draft: true` · `review: pending` · `scans`). 작성일 · course 는 관리자에게 묻는다. unclear 는 모아 묻는다.
- [ ] **Step 3:** `pnpm migrate:handwritten check` → 문제 0, `pnpm build` 에서 이 글이 빠지는지 (`dist/posts/<slug>` 없음) 확인
- [ ] **Step 4:** `pnpm drafts:bundle` → 작업대 아티팩트에 바뀐 파일만 올린다 (content-rules "묶기 · 올리기")
- [ ] **Step 5:** 관리자가 휴대폰에서 원본 / 글 전환 · 블록 수정 · 승인
- [ ] **Step 6:** "시안 반영" (content-rules 절차) → 글에서 draft 가 빠지고 고친 내용이 들어간 커밋 `drafts : 시안 반영 N건`
- [ ] **Step 7:** PR (`feat/drafts-post-review`) 을 열고 알린다. Phase M6-0 완료를 알리고 `/devlog:publish phase-M6-0` 을 제안한다

### M6a · M6b · M6c (이전 작업, migrate-posts 스킬)
코드 작업이 아니라 묶음 반복이므로 이 계획에서는 순서만 정한다. 각 묶음 :
1. 원본 받기 (GoodNotes PDF → `pages`, Concepts PNG · 종이 스캔은 그대로) : 빈 종이 · Concepts · 종이는 `_assets/<출처>/<묶음>/`, 슬라이드 위 필기는 `raw/goodnotes/<묶음>/`
2. 글 쓰기 → `check` → 묶기 · 올리기 → 관리자 검토 → 시안 반영
3. 커밋 `migrate(<출처>) : <묶음> N편`, PR 본문에 리포트 (글 수 · 그림 수 · unclear 질문과 답 · 시각화 후보)
4. 첫 묶음은 2편 (M6a 는 빈 종이 1 + 슬라이드 위 1)
