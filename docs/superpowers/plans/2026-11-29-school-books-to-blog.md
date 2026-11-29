# 학교 방 책 → 기술 블로그 연결 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 학교 방의 책 (과목) 을 누르면 그 수업 글이 모인 기술 블로그 폴더 · 시리즈가 열린다.

**Architecture:** 빌드 때 posts 의 `course` 로 과목 → 블로그 주소 표를 만들어 `SchoolRoom` 에 넘긴다. 책은 4px 이상 움직여야 끌기가 시작되고, 그 전에 놓으면 클릭이다. 클릭하면 책에 전환 이름을 붙이고 ClientRouter 로 이동한다.

**Tech Stack:** Astro 7 · React 19 · TypeScript · vitest

**Spec:** `docs/superpowers/specs/2026-11-29-school-books-to-blog-design.md`

## Global Constraints
- 코드 들여쓰기 2칸, 주석 끝에 마침표를 붙이지 않는다
- 배열 · 자료구조 변수명은 첫 글자 대문자 (저장소 관례)
- 블로그 주소는 `desk.ts` 의 `toHash` 로만 만든다
- 끌기 시작 거리 4px, 전환 0.6s cubic-bezier(0.4, 0, 0.2, 1)

## Review Focus
- 과목 글이 여러 폴더 · 시리즈에 흩어진 경우 : 가장 많은 폴더, 그 안에서 가장 많은 시리즈로 간다 (Task 1 테스트)
- 시리즈 없이 흩어진 수업 글 : 폴더만 연다 (Task 1 테스트)
- 블로그에 보이지 않는 글 (field 가 computer 가 아님) : 주소 계산에서 뺀다 (Task 1 테스트)
- 끌다가 원래 자리 근처에서 놓은 경우 : 이미 끌기가 시작됐으면 클릭으로 보지 않는다 (Task 2 수동 확인)
- 연결 없는 책 : 포커스 · 클릭 · 커서 모두 지금과 같다 (Task 2 수동 확인)

---

### Task 1: 과목 → 블로그 주소 표

**Files:**
- Create: `apps/site/src/sections/school/blog-links.ts`
- Create: `apps/site/src/sections/school/__tests__/blog-links.test.ts`
- Modify: `apps/site/src/content/posts/notion/*` ("운영체제 : 아주 쉬운 세 가지 이야기" 시리즈 20편에 `course: 운영체제`)

**Interfaces:**
- Produces: `courseBlogLinks(Posts: CoursePost[]): Record<string, string>`, `CoursePost = { course?: string; field: string; topic?: string; series?: string }`

- [ ] 테스트 : 같은 과목 글 3편 (network 2 · etc 1) → `/posts/#network/<시리즈>`; 시리즈 없는 글만 → `/posts/#<폴더>`; field 가 computer 가 아닌 글 무시; 실제 posts 에서 `data.ts` 과목 이름과 맞는 모든 주소가 `parseHash` 로 같은 폴더 · 시리즈로 열린다; 운영체제 → `/posts/#os/운영체제 : 아주 쉬운 세 가지 이야기`
- [ ] 실패 확인 : `pnpm vitest run src/sections/school`
- [ ] 구현 : course 별로 묶고 `folderOf(topic)` 최빈값, 그 폴더 안 series 최빈값 (동률은 이름 순)
- [ ] 통과 확인 후 commit

### Task 2: 책 클릭 · 키보드 · 전환

**Files:**
- Modify: `apps/site/src/pages/school/index.astro` (getPosts → `courseBlogLinks` → `<SchoolRoom links={...} />`)
- Modify: `apps/site/src/sections/school/SchoolRoom.tsx` (`links` prop → `Shelf`, 4px 끌기 문턱, `go(name, el)`)
- Modify: `apps/site/src/sections/school/school.css` (`.book.linked` 커서 · focus-visible)
- Modify: `apps/site/src/shared/Base.astro` (`::view-transition-group(school-book)` 0.6s)

**Interfaces:**
- Consumes: `courseBlogLinks` (Task 1)
- Produces: `SchoolRoom({ links }: { links?: Record<string, string> })`

- [ ] `grab` 은 시작 좌표만 적고, pointermove 가 4px 를 넘을 때 지금의 끌기 (setHeld · lock) 를 시작한다. 그 전에 pointerup 이면 연결된 책만 `go`
- [ ] `go` : lock(true), 책 요소에 `view-transition-name: school-book`, `astro:before-swap` 한 번 듣고 새 문서 `main.section-posts` 에 같은 이름, `navigate(href)`. 두 번 누름 방지
- [ ] 연결된 책 : `tabIndex 0`, `role="link"`, Enter 로 `go`
- [ ] `pnpm build` 통과, 브라우저에서 클릭 이동 · 끌기 · 연결 없는 책 · 모바일 탭 확인 후 commit

### Task 3: 블로그 책 아이콘 이름

**Files:**
- Modify: `apps/site/src/sections/posts/parts.tsx` (`BookLabels` 표를 `initials` 가 먼저 본다)
- Test: `apps/site/src/sections/posts/__tests__/desk.test.ts`

- [ ] 테스트 : `initials('운영체제 : 아주 쉬운 세 가지 이야기') === 'OS'`, `initials('알고리즘 설계와 분석') === '알설분'`
- [ ] 구현 · 통과 확인 후 commit
