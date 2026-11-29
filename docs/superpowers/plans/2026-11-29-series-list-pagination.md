# 시리즈 목록 페이지 나누기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 기술 블로그 글 위쪽 시리즈 목록을 5편씩 나누고, 진행 막대로 지금 보는 쪽과 지금 글의 위치를 보여 준다.

**Architecture:** 쪽 계산은 순수 함수 (`series-pager.ts`) 로 빼서 vitest 로 검증한다. `PostArticle.astro` 는 목록 전체와 막대를 서버에서 그리고 (막대는 `hidden`), 인라인 `<script>` 가 막대를 켜고 쪽에 맞지 않는 `<li>` 에 `hidden` 을 건다. JS 가 없으면 지금처럼 전체 목록만 보인다.

**Tech Stack:** Astro 컴포넌트 + 인라인 `<script>` (React 섬 아님), CSS, vitest

**Spec:** `docs/superpowers/specs/2026-11-29-series-list-pagination-design.md`

## Global Constraints

- 한 쪽에 5편 (`PAGE_SIZE = 5`)
- 5편 이하 시리즈는 막대를 그리지 않는다
- 처음에는 지금 글이 있는 쪽이 열린다
- 머리말 오른쪽 문구 : `{전체}편 중 {n}번째` , `{n}번째` 만 노랑
- 노랑 : `#f0c674` (`desktop.css` 의 `--yellow`) · 연보라 : `#aa93c2` · 고른 쪽 배경 : `var(--bp-h3)`
- 목록 높이는 5줄로 고정 (JS 가 켜졌을 때만)
- 쪽 버튼은 `<button type="button">` + `aria-current="true"` (고른 쪽), 누르는 영역 높이 44px 이상
- 이전 / 다음 화살표는 첫 쪽 · 마지막 쪽에서 `aria-disabled="true"` + 흐리게
- 쪽 넘김 효과 0.18s, `prefers-reduced-motion: reduce` 이면 없음
- 코드 들여쓰기 2칸, 주석 끝 마침표 없음, 기존 파일의 주석 문체 (`// 무엇 : 왜`) 를 따른다
- `.bp-pager` (글 아래 이전 / 다음) 는 건드리지 않는다

## Review Focus

- 5의 배수가 아닌 시리즈 (7편) : 마지막 쪽 칸은 실제 글 수 (2칸) 만, 범위는 `6 ~ 7` → Task 1 테스트
- 경계 길이 (5편 · 6편) : 5편은 막대 없음, 6편은 2쪽 → Task 1 테스트
- 지금 글이 목록에 없는 경우 (모든 항목에 href) : 1쪽이 열리고 노란 칸 · 머리말 문구 없음, 오류 없음 → Task 1 테스트 (`pageOf(-1)` = 0)
- 긴 시리즈 (40편 = 8쪽) 를 360px 폭에서 볼 때 막대가 넘치지 않는다 : 칸은 `min-width: 0`, 560px 이하에서 범위 글자를 숨긴다 → Task 2 화면 확인
- 키보드 : Tab 으로 화살표 · 쪽 칸에 가고 Enter / Space 로 넘어간다, `:focus-visible` 테두리가 보인다 → Task 2 화면 확인

---

### Task 1 : 쪽 계산 함수

**Files:**
- Create: `apps/site/src/sections/posts/series-pager.ts`
- Test: `apps/site/src/sections/posts/__tests__/series-pager.test.ts`

**Interfaces:**
- Produces:
  - `PAGE_SIZE = 5`
  - `pageCount(total: number, size = PAGE_SIZE): number`
  - `pageOf(index: number, size = PAGE_SIZE): number` — 0부터 센 글 위치 → 0부터 센 쪽, `index < 0` 이면 0
  - `pageRange(page: number, total: number, size = PAGE_SIZE): { from: number; to: number }` — 1부터 센 글 번호, 양끝 포함
  - `needsPager(total: number, size = PAGE_SIZE): boolean` — `total > size`

- [ ] **Step 1 : 실패하는 테스트 작성**

```ts
import { describe, expect, it } from 'vitest'
import { needsPager, pageCount, pageOf, pageRange } from '../series-pager'

describe('series-pager', () => {
  it('쪽 수', () => {
    expect(pageCount(20)).toBe(4)
    expect(pageCount(7)).toBe(2)
    expect(pageCount(5)).toBe(1)
  })
  it('글이 있는 쪽', () => {
    expect(pageOf(0)).toBe(0)
    expect(pageOf(4)).toBe(0)
    expect(pageOf(5)).toBe(1)
    expect(pageOf(12)).toBe(2)
    expect(pageOf(-1)).toBe(0)
  })
  it('쪽 범위 : 마지막 쪽은 실제 글 수까지', () => {
    expect(pageRange(2, 20)).toEqual({ from: 11, to: 15 })
    expect(pageRange(1, 7)).toEqual({ from: 6, to: 7 })
  })
  it('5편 이하는 막대 없음', () => {
    expect(needsPager(5)).toBe(false)
    expect(needsPager(6)).toBe(true)
  })
})
```

- [ ] **Step 2 : 실패 확인**

Run: `pnpm --filter site exec vitest run src/sections/posts/__tests__/series-pager.test.ts`
Expected: FAIL (모듈 없음)

- [ ] **Step 3 : `series-pager.ts` 에 위 다섯 가지 구현**

- [ ] **Step 4 : 통과 확인** (같은 명령, PASS)

- [ ] **Step 5 : 커밋**

```bash
git add apps/site/src/sections/posts/series-pager.ts apps/site/src/sections/posts/__tests__/series-pager.test.ts
git commit -m "feat(posts) : 시리즈 쪽 계산 함수"
```

### Task 2 : 시리즈 목록에 진행 막대 달기

**Files:**
- Modify: `apps/site/src/sections/posts/PostArticle.astro:38-52` (시리즈 `<nav>`)
- Modify: `apps/site/src/sections/posts/post-article.css:66-92` (시리즈 스타일)

**Interfaces:**
- Consumes: Task 1 의 `PAGE_SIZE` · `pageCount` · `pageOf` · `pageRange` · `needsPager`

마크업 (서버에서 그림) :
- `<nav class="bp-series" data-series-pager data-current={지금 글 index, 없으면 -1}>`
- 제목 줄 `.bp-series-title` 끝에 `<span class="bp-series-count">{total}편 중 <em>{n}번째</em></span>` (지금 글이 있을 때만)
- 각 `<li>` 에 `data-page={pageOf(i)}`. 번호는 지금처럼 `<ol>` 의 marker 를 쓰되, 지금 글 `<li>` 는 노랑 + `::before` 세로선 (3px × 1.05em, 왼쪽)
- `needsPager(total)` 일 때만 `<div class="bp-series-bar" hidden>` : 이전 버튼 · 쪽마다 `<button class="bp-seg" data-go={p}>` (안에 `<span class="bp-ticks">` + 그 쪽 글 수만큼 `<i>` , 지금 글 칸은 `<i class="is-here">` , 아래 `<span class="bp-seg-range">{from} ~ {to}</span>`) · 다음 버튼

스크립트 (`<script>` , `series-pager` 를 import) :
- `[data-series-pager]` 마다 : 막대가 있으면 `hidden` 을 풀고 nav 에 `data-paged` 를 단다, `show(pageOf(current))`
- `show(p)` : `li[data-page]` 중 `p` 가 아닌 것에 `hidden` , `.bp-seg` 의 `aria-current` 와 `.is-on` , 화살표 `aria-disabled` 갱신, `<ol>` 에 `.is-swap` 을 다시 붙여 효과 재생
- `aria-disabled="true"` 인 화살표 클릭은 무시

CSS (값은 Global Constraints 를 따른다) :
- `.bp-series[data-paged] ol` 높이 = 5줄 (`li` 높이 × 5) 고정
- 칸 : 기본 `#3d3b55` , 고른 쪽 `#aa93c2` , 지금 글 `#f0c674` , 높이 4px , 간격 3px
- `.bp-seg` : `flex: 1; min-width: 0; min-height: 44px` , 고른 쪽 배경 `var(--bp-h3)` , 둥근 모서리 6px
- 막대 위에 `0.5px` 구분선 (`var(--bp-h3)`)
- `@media (max-width: 560px)` : `.bp-seg-range` 숨김
- `.bp-series ol.is-swap` 효과 0.18s , reduced-motion 이면 없음

- [ ] **Step 1 : 마크업 · 스크립트 · CSS 작성**

- [ ] **Step 2 : 검사 · 테스트 · 빌드**

Run: `pnpm check && pnpm test && pnpm build`
Expected: 오류 0 , 테스트 전부 PASS , 빌드 성공

- [ ] **Step 3 : 빌드 결과 확인**

Run: `grep -l 'data-series-pager' apps/site/dist/posts/*/index.html | head -3`
Expected: 운영체제 시리즈 글이 나온다. 그 HTML 에서 `bp-series-bar` 에 `hidden` 이 있고 `<li>` 가 20개다 (JS 없이 전체 목록)

- [ ] **Step 4 : 화면 확인 (데스크톱 1280px · 휴대폰 360px)**

`pnpm preview` 후 Playwright 로 운영체제 시리즈 3번 글 · 13번 글을 찍는다. 확인 : 처음 열린 쪽이 맞다, 3쪽을 누르면 3쪽 칸이 연보라 + 배경, 지금 글 칸만 노랑, 마지막 쪽에서 "다음" 이 흐림, 360px 에서 막대가 안 넘친다, Tab / Enter 로 넘어간다

- [ ] **Step 5 : 커밋**

```bash
git add apps/site/src/sections/posts/PostArticle.astro apps/site/src/sections/posts/post-article.css
git commit -m "feat(posts) : 시리즈 목록을 5편씩 나누고 진행 막대 추가"
```
