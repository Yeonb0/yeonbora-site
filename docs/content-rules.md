# 콘텐츠 규칙

글 옮기기 프로젝트 지침과 migrate-posts 스킬이 함께 따르는 규칙이다. 규칙을 바꿀 때는 이 문서만 고친다.

## 원칙
- 원본은 하나 : `apps/site/src/content/` 가 모든 글의 원본이다. Obsidian은 이 폴더를 볼트로 연다.
- 파일은 `.md` 로 유지한다. `.mdx` 는 쓰지 않는다 (Obsidian에서 열리지 않으므로).
- 원문은 그대로 옮긴다. 문장을 다듬거나 요약하지 않는다. Claude가 더하는 것은 시각화 블록과 주석 (아래) 뿐이다.
  - 손글씨 출처 (goodnotes · concepts · paper) 는 아래 "손글씨 정리" 절을, 타이핑 필기 (docx) 는 "타이핑 필기 다시 쓰기" 절을 따른다.

## 손글씨 정리 (2026-11-29 결정)
손글씨 (GoodNotes 필기 · Concepts 캔버스 · 종이 정리본) 는 글자 그대로 옮길 수 없으므로 "원문 그대로" 원칙의 예외다. Claude 가 필기를 읽고 다시 쓰고, 관리자가 시안 작업대에서 원본과 나란히 보며 고쳐 승인한 글만 공개한다.
- 할 수 있는 것 : 제목 · 목록 · 표 · KaTeX 수식 · 코드 블록 · Obsidian 콜아웃 · `==형광펜==` 으로 구성을 바꾸기, 필기의 화살표 · 묶음을 문장이나 표로 풀기.
- 하지 않는 것 : 필기에 없는 내용 더하기.
- 오타 · 증명 오류 (2026-11-29 관리자 요청) : 분명히 틀린 것은 Claude 가 고치고, 바로 다음 줄에 `%% fixed : 원래 … %%` 로 원래 필기를 남긴다. 맞는지 애매한 것은 고치지 않고 `%% typo? : … %%` 로 표시한다. 작업대는 typo? · unclear · check · fixed 표시를 색 글자로 보여 주고, 사이트는 지운다.
- 도식 · 그림 : 먼저 원본 그림을 잘라 본문에 둔다. 잘라 낸 그림은 쪽 그림 옆 `crops/` 폴더에 두고 scans 에는 넣지 않는다 (`_assets/goodnotes/os-ch3/crops/fig1.png`). 다시 그릴 만한 것은 "시각화 후보" 로 PR 에 적고 관리자가 고른 것만 viz 로 만든다 (사이트에 Mermaid 렌더링은 없다).
- 슬라이드 위 필기 (2026-11-30 수정) : 슬라이드의 정의 · 정리 · 예제 풀이 흐름은 Claude 가 다시 써서 본문에 넣고 (슬라이드 문장을 그대로 옮기지 않는다), 관리자 필기는 따로 떼지 않고 해당 설명 안에 녹여 쓴다 (2026-12-01, 아래 "문체"). 슬라이드가 배경인 쪽은 `raw/<출처>/` 에만 두고 커밋하지 않는다 (저장소 공개, 출판사 슬라이드).
- 필기 없는 강의 자료 (2026-11-30) : 같은 과목의 필기 · 손글씨와 합쳐 글을 쓸 때, 필기가 없는 강의 슬라이드 · 유인물도 위 "슬라이드 위 필기" 와 같이 다시 써서 본문에 넣는다. 관리자 필기는 설명 안에 녹여 쓴다. 책 · 논문 · 원전 · 교재 스캔은 다시 쓰지 않는다.
- 문체 (2026-12-01 관리자 결정) : 관리자 본인 정리글 (`posts/jekyll/2026-01-23-trees.md` · `2026-03-15-heaps.md`) 처럼 간략하게 쓴다. 절 아래는 `용어 : 한 줄 정의` 와 들여쓴 글머리표 중심, 산문 문단 · 반복 설명 · 겹치는 예는 뺀다 (개념마다 대표 예 하나). 관리자 필기 (손글씨 메모 · 모눈 쪽) 는 `> [!tip] 필기` 처럼 따로 떼지 않고 그 내용이 속한 설명에 녹여 쓴다. 형광펜은 문장 안 `==…==` 로 둔다. 원본판 · 수정판 차이는 본문에 설명하지 않고 합친 결과만 쓴다.
- 나뉜 판 (2026-11-30) : 같은 강의의 파일이 여럿 (`(1)` 사본 · 수정판) 이면 중간에 자료가 바뀌며 필기가 나뉜 것이므로, 모두 읽어 한 글에 합친다.
- 읽기 어려운 글씨 : `%% unclear : … %%` 로 남기고 묶음마다 모아 묻는다. 승인할 글에 unclear 가 남아 있으면 안 된다.
- 글 단위 : 기본은 강의 1회 · 단원 하나 = 글 1편. 묶음을 정할 때 관리자에게 확인한다. 작성일을 모르면 묻는다 (오늘 날짜를 넣지 않는다).
- 원본 받기 : GoodNotes 는 PDF 로 내보내 `pnpm migrate:handwritten pages <pdf> <폴더>` 로 쪽별 PNG, Concepts 는 PNG (또는 PDF), 종이는 스캔 · 사진. 흐리면 추측하지 않고 먼저 묻는다.
- 커밋 전 `pnpm migrate:handwritten check` : scans 의 `_assets` 그림이 모두 있음 · 본문 그림이 모두 scans 또는 그 옆 crops/ 에 있음 (슬라이드 그림이 `_assets` 로 들어오지 않게) · 승인된 글에 unclear 없음.

## 타이핑 필기 다시 쓰기 (2026-12-04 관리자 결정)
수업 시간에 Word 로 받아 친 긴 산문 필기 (출처 `docx`) 는 원문 그대로 옮기지 않고 손글씨 정리와 같은 방식으로 다시 쓴다. 첫 묶음은 서양현대철학사 필기 2 파일 (2023년 2학기, 9/7 ~ 12/14).
- 문체 · 표시 (`fixed` · `typo?` · `check` · `unclear`) · 필기에 없는 내용을 더하지 않는 것은 위 "손글씨 정리" 와 같다. 사람 이름 · 책 제목의 분명한 오기는 고치고 `fixed` 로 남긴다.
- 글 단위 : 사상가 (또는 사조) 1명 = 글 1편. 작성일은 그 사상가를 처음 다룬 강의 날짜.
- 같은 강의가 두 파일에 겹치면 (빈칸 `~` 이 적은) 완전한 판을 쓴다.
- `review: pending` + `draft: true` 로 올려 시안 작업대에서 승인받는다. `scans` 는 없다 (원본 docx 는 커밋하지 않는다).
- 도서관 책 (`book`) 은 Books 에 이미 있는 책만 단다. 새 책은 디자인 쪽에 요청한다.

## 폴더
```
apps/site/src/content/
  wiki/<분야>/<출처 폴더 경로>/<제목>.md   위키 노트 (원자 단위 개념)
  posts/<출처>/<slug>.md       블로그 글
  courses/<code>.md            과목
  _assets/<출처>/...           이미지 · 스캔 원본 (Obsidian 첨부 폴더도 여기로 지정)
  .obsidian/                   Obsidian 설정 (Astro glob 에서 제외)
apps/site/src/viz/<id>/
  index.tsx                    시각화 컴포넌트
  config.json                  조절 가능한 값 (작업대가 읽고, 반영 때 Claude가 씀)
  review.json                  검토 상태 (저장소 쪽 기록)
```
- 분야 : computer · philosophy · religion · etc
- 출처 : jekyll · velog · tistory · notion · obsidian · paper · goodnotes · concepts · docx (타이핑 필기) · site (이 사이트에서 처음 쓴 글, devlog 등)
- wiki 는 원래 출처의 폴더 구조를 그대로 둔다 : `wiki/<분야>/<원래 출처의 폴더 경로>/<제목>.md` (obsidian 은 Main 상대 경로 그대로). 주소는 파일명 slug 이므로 폴더를 옮겨도 주소는 바뀌지 않는다 (2026-11-27 결정).
- 이름 충돌 : 같은 slug 가 둘 이상이면 파일명 뒤에 ` (<폴더>)` 를 붙이고, 원래 이름을 aliases 맨 앞에 넣는다. 폴더는 파일명과 이름이 다른 가장 가까운 상위 폴더이고 `_MOC` 는 `MOC` 로 쓴다. 새 이름도 slug 가 겹치면 멈추고 알린다.

## frontmatter

### wiki
```yaml
---
title: 가비지 컬렉션
aliases: [GC, Garbage Collection]
tags: [java, jvm]
field: computer
topic: 컴퓨터 방의 폴더 이름
course: [engineer-cert]     # 배운 곳 (코스), 코스 폴더의 노트만
source: obsidian            # 원래 있던 곳
sourcePath: 서버 구조와 기술/가비지 컬렉션.md   # Main 상대 경로 (이름이 바뀐 노트도 원래 경로)
created: 2026-07-29         # 원래 작성일
autolink: true              # Main 규칙 그대로 (autolink · autolink-in)
---
```

- `topic` 은 무엇을 배웠는지 (주제), `course` 는 어디서 배웠는지 (코스) 다. 멋쟁이사자처럼 · 정보처리기사 · 빅데이터분석기사처럼 여러 주제가 섞인 폴더는 노트마다 하위 경로로 topic 을 나누고 course 로 묶는다. 규칙은 `apps/site/scripts/migrate/obsidian/topics.ts` 의 `CourseFolders`, 코스 이름 · 배운 순서는 `apps/site/src/lib/content/wiki-courses.ts` 의 `Courses` 에 둔다 (2026-11-27 결정).
- Main 노트에 `source:` 키가 있으면 위 `source` 와 겹치므로 `sourceDoc` 으로 이름을 바꿔 옮긴다 (값은 그대로). Main 에만 있는 다른 키는 이름 그대로 뒤에 둔다.

### posts
```yaml
---
title: '[시프] 프록시 서버 구현'
field: computer
context: course             # self / course / study
course: CSE4100             # context 가 course 일 때
year: 3                     # 과목 없는 글일 때
topic: ''
source: jekyll
originalUrl: https://yeonb0.github.io/...
date: 2025-05-02            # 원래 작성일 (절대 오늘 날짜로 바꾸지 않음)
tags: [c, network]
series: ''                  # 있으면 유지 (devlog 포함)
step: 5                     # 시리즈 안 순서 (있을 때만)
tier: Gold                  # BOJ 글의 티어 : Bronze · Silver · Gold · Platinum
algos: [breadth-first-search]   # BOJ 글 : 이 풀이가 쓰는 알고리즘 (알고리즘 방 상세 화면)
description: ''             # 기술 블로그 목록 카드의 요약 (없으면 본문 앞부분)
book: cpr                   # 인문 블로그 도서관의 책 id (있을 때만)
draft: true                 # 숨김 (있을 때만) : 빌드에서 빠지고 pnpm dev 에서만 보인다
review: pending             # 손글씨 출처만 : pending · approved · rejected
reviewNote: ''              # 반려 메모 (다음 작업에서 먼저 읽는다)
scans:                      # 손글씨 원본 그림, 쪽 순서대로
  - goodnotes/os-ch3/p01.png      # _assets/ 아래 (커밋됨)
  - raw:goodnotes/os-ch3/p02.png  # 저장소 raw/ 아래 (커밋 안 함, 슬라이드 위 필기)
---
```
- `source` · `date` 가 비면 빌드가 실패하도록 스키마에서 필수로 둔다.
- `draft` : devlog 초안처럼 관리자 승인 전 글. posts 를 읽는 곳은 모두 `src/lib/content/posts.ts` 의 `getPosts` 를 써서 draft 를 뺀다. 공개는 draft 줄을 지우는 커밋으로 한다.
- `review` · `reviewNote` · `scans` : 손글씨 글의 검토 상태와 원본. `review` 가 pending · rejected 면 `draft: true` 가 있어야 한다 (없으면 빌드가 멈춘다). 승인은 "시안 반영" 이 draft 줄을 지우고 `review: approved` 로 바꾼다. 반려는 `review: rejected` + `reviewNote`, draft 는 그대로.
- devlog 글은 `devlog_project` · `devlog_phase` 를 둔다 (devlog 플러그인이 씀).
- 원래 플랫폼의 분류 · 시리즈 정보는 tags · series 로 옮기고 버리지 않는다.
- `book` : 인문 블로그 도서관 (`/humanities/`) 에서 그 책을 펼치면 글 목록에 나온다. id 는 `apps/site/src/sections/humanities/data.ts` 의 `Books` 에 있는 것만 쓴다 (없는 id 면 빌드가 멈춘다). 새 책은 `Books` 에 한 줄 + `tools/shelves.py` 로 책장 그림에 제목을 찍어 더한다.

## 링크
- `[[제목]]` · `[[제목|표시]]` · `[[제목#소제목]]` 는 remark 플러그인이 주소로 바꾼다. 찾는 순서 : wiki 제목 → wiki aliases → posts 제목 → posts 파일명 (Obsidian 은 파일명으로 링크하고, 대괄호가 든 제목은 `[[ ]]` 안에 쓸 수 없으므로). 대소문자는 가리지 않는다.
- 링크 키 : 앞뒤 공백을 지우고 소문자로 맞추며, 곡선 따옴표 (`‘ ’ ʼ`) 는 `'` 로 본다. 같은 키의 노트가 여럿이면 ① 대소문자까지 맞는 노트 ② 링크를 건 노트와 폴더가 가장 많이 겹치는 노트 ③ `sourcePath` 순서 중 첫 노트를 고른다 (②③ 으로 고른 링크는 이전 리포트의 `## 모호한 링크` 에 남는다).
- 경로형 링크 `[[폴더/노트]]` 는 제목이 아니라 `sourcePath` 로 찾는다 (전체 경로 또는 `/` 경계의 뒷부분이 하나만 맞을 때, `.md` 는 있어도 없어도 된다). 이름이 바뀐 노트 (`!important (CSS)`) 도 원래 경로로 찾는다.
- wiki 의 title 은 파일명과 같게 둔다 (Main 규칙 : 제목이 곧 링크 이름).
- 이미지 임베드 `![[그림.png]]` · `![[그림.png|300]]` 는 `_assets/` 아래에서 파일명으로 찾아 이미지로 바꾼다. 노트 임베드 `![[노트]]` 는 아직 원문 그대로 둔다.
- 주소 : wiki 는 `/wiki/<slug>`, posts 는 `/posts/<slug>`. slug 는 파일명 (한글 허용). 제목 중복은 금지 (Main 규칙 그대로).
- 같은 대상은 글 하나에 한 번만 링크한다. 조사는 링크 밖에 둔다 (`[[가비지 컬렉션]]은`).
- 역링크 : wiki 페이지 아래에 "이 개념을 다룬 글" (그 노트를 링크한 posts) 을 자동으로 붙인다. posts 페이지에는 "관련 개념" (본문에서 링크한 wiki) 을 붙인다.
- 찾지 못한 링크는 빌드를 멈추지 않고 경고한다. 대상 노트가 Main 에 처음부터 없던 링크는 backlog (나중에 쓸 노트) 로 따로 본다 : 목록은 `docs/migration/wiki-backlog.json`, 리포트는 `reports/wiki-backlog.md`, 사이트에서는 흐린 글자로 표시한다. 그 밖의 실제 깨진 링크는 `reports/broken-links.md` 에 기록한다. "깨진 링크 0" 은 backlog 를 뺀 수로 센다. 두 리포트는 `pnpm build` · `pnpm dev` 를 시작할 때 콘텐츠 폴더에서 다시 계산한다 (커밋하지 않음).

## 처리기
- Astro 7 기본 처리기 (Sätteri) 대신 `@astrojs/markdown-remark` 의 `unified()` 를 쓴다. 플러그인 순서 : 주석 제거 → viz → 다시 그린 그림 (figure) → HTML 실습 → 콜아웃 → 형광펜 → HTML 그림 → 수식 → 링크. Obsidian `==형광펜==` 은 `<mark>` 로 바뀐다.
- HTML 그림 : 원문의 `<img src="../../_assets/...">` (상대 경로, `<img>` 만 있는 HTML) 는 마크다운 그림 노드로 바꿔 Astro 가 처리하게 한다 (alt · style · width · height 유지). 원문 파일은 그대로 둔다.
- smartypants 는 끈다 (원문 보존 : 따옴표 · 줄임표 · 대시를 곡선 · 특수 문자로 바꾸지 않는다). posts 에도 같이 적용된다.

## HTML 실습 (html demo)
티스토리 "HTML 삽입" 처럼 글 안에서 실제로 동작하던 HTML 은 원문 그대로 코드 블록 하나에 둔다 (2026-11-28 결정).
````md
```html demo
<style>.bar{ width:100px; }</style>
<div class="bar">ease</div>
```
````
- Obsidian 에서는 코드 블록으로 보이고, 사이트에서는 remark 플러그인 (`src/lib/remark/html-demo.ts`) 이 `<iframe sandbox srcdoc>` 로 바꾼다. 원문의 CSS · 스크립트는 iframe 안에서만 동작하고 사이트로 새어 나가지 않는다.
- 블록 안 HTML 은 고치지 않는다. iframe 바탕은 원문 기준인 흰색, 높이는 iframe 이 알려 주는 문서 높이로 맞춘다.
- 시각화 (viz) 가 아니므로 review.json · config.json 을 두지 않는다.

## 시각화 · 그림
본문에는 코드 블록 하나만 넣는다. Obsidian에서는 코드 블록으로 보이고, 사이트에서는 컴포넌트로 바뀐다.
````md
```viz tlb-lookup
caption: TLB 에서 주소를 찾는 과정
```
````
- 블록 안 yaml 은 선택 (caption · 높이 정도). 값 조절은 config.json 에서 한다.
- 위치 : 원문 문단 사이에만 넣는다. 원문 문장을 쪼개거나 바꾸지 않는다.
- 직접 그리기 우선 : 외부 이미지 대신 SVG를 직접 그리거나 애니메이션으로 표현한다. 원문의 기존 그림은 지우지 않고, 시각화는 그 옆에 덧붙인다. 원문 그림을 같은 내용으로 다시 그려 바꿔 보이는 것은 아래 "그림 다시 그리기" 를 따른다.
- 다크 모드 (배경 #1a1a1a, 텍스트 #e0e0e0 계열). 단, 글이 놓인 방의 토큰이 있으면 그 토큰을 쓴다.
- 색은 프로젝트 팔레트 `apps/site/src/viz/palette.ts` 에서만 가져온다 (아래 "색"). 컴포넌트에 색 코드를 새로 적지 않는다.
- 사이트에서는 `client:visible` 로 화면에 보일 때만 불러온다.
- SVG 크기는 컴포넌트가 inline style 로 직접 정한다 (`style={{ width: '100%', height: 'auto' }}`, 아이콘은 `{ width: 20, height: 20 }`). 글 페이지의 아이콘 규칙 `.bora-post svg` (1em · 선만 그리기) 가 모든 svg 에 닿기 때문이다. fill · stroke 는 `article.css` 의 `.viz-mount svg` 가 되돌린다. `src/viz/__tests__/svg-size.test.ts` 가 검사한다 (2026-11-30).
- 모바일에서 조작 가능해야 하고, prefers-reduced-motion 이면 애니메이션을 짧게 줄이거나 정지 화면을 보여 준다.
- 단계 사이 전환 (2026-11-30 관리자 결정) : 단계형 시각화는 장면이 뚝 바뀌지 않고 부드럽게 이어진다. 움직이는 것 (window · 표시 · 칩 · 강조 띠) 은 위치가 미끄러지고, 색은 서서히 바뀌고, 새로 생기는 것은 나타나고, 그려지는 선은 앞으로 뻗어 나간다. 전환 시간은 한 단계 시간보다 짧게 (`src/viz/motion.ts` 의 `tweenMs`). 위치는 SVG 속성 (x · d) 대신 CSS `transform` 으로 옮긴다 (Safari 에서도 이어지게). reduced-motion 이면 전환 없이 바로 바꾼다.
- 설명글은 원문에 없는 내용을 새로 쓰지 않는다. 라벨 · 캡션 정도만 둔다.
  - 예외 (2026-12-13 관리자) : 단계형 viz 는 장면마다 한 줄 설명을 둔다 (`src/viz/SceneNote.tsx`, arq 는 scene `caption`, board · mac-time 은 `notes` 배열). 설명은 모든 장면을 번호 목록으로 늘 보이고, 지금 장면 줄만 진하게 한다 (지난 설명이 사라지지 않게, 2026-12-13 관리자). 그 글 본문 · 원본 그림에 있는 내용을 그 장면에 맞게 옮겨 쓰고, 본문에 없는 사실 · 수치는 더하지 않는다. 한 줄 (40자 안팎), 존댓말 없이 본문 말투.
- 송수신 흐름 (ARQ) 엔진 `src/viz/arq.tsx` (2026-12-10 관리자 : 흐름 그림은 애니메이션으로) : 위에 송신 · 수신 창 칸, 아래에 A · B 시간축. 장면마다 시계가 앞으로 가며 Frame · ACK 화살표가 비스듬히 뻗고 (보내는 도중), 지난 흐름은 흐리게 남는다. viz 폴더에는 원본 그림의 줄 · 라벨을 옮긴 `flow.ts` 와 한 줄짜리 index.tsx 만 둔다 (예 : `gbn-timeout`).
- 손계산 판 엔진 `src/viz/board.tsx` (2026-12-13) : 손으로 쓴 덧셈 · 나눗셈을 장면마다 한 줄씩 보인다. 글자 · 선마다 나타나는 장면 (`from`) 과 장면별 자리 · 색 (`marks`) 을 주고, 베껴 쓰는 숫자는 원래 자리에서 새 자리로 미끄러져 내려온다. 판 여러 개는 같은 장면으로 함께 넘어간다 (넓으면 나란히). viz 폴더에는 원본 손글씨를 옮긴 `board.ts` 와 한 줄짜리 index.tsx 만 둔다 (예 : `crc-division`).

### 색 (2026-11-27 결정)
글 옮기기 프로젝트 전체 (시각화 · 재생 버튼 · 시안 작업대) 가 쓰는 팔레트. 원본은 `apps/site/src/viz/palette.ts` 하나다.
- 주 색 : 무광 보라 21색 (`Purple`) + 연보라 25색 (`PurpleTint`)
- 포인트 : 노랑 5색 (`Yellow`, #FFFFCC ~ #FFCA1A) · 남색 5색 (`Navy`, #06162B ~ #F3FBFE)
- 쓰임새 (`Role`)
  - 바탕 #1A1A1A · 글자 #E0E0E0 · 흐린 글자 #8A8A8A · 선 #3A3A3A
  - primary #A688B7 : 선 · 채움 · 버튼 강조
  - point #FFD94D : 한 장면에서 가장 중요한 한 곳. 그 위 글자는 #1A1A1A
  - navyPoint #2F6E9B · navyText #A8D4EA : 두 번째 강조 (지금 읽는 자리 등)
- config.json 의 color 기본값도 팔레트에서 고른다. 작업대 색 고르기는 팔레트를 먼저 보여 준다.
- 바탕 위 글자는 대비 4.5 이상, 선 · 채움은 3 이상 (palette 테스트가 검사).

### config.json
작업대 조절판이 이 파일로 그려진다. 컴포넌트는 값을 하드코딩하지 않고 여기서 읽는다.
```json
{
  "speed": { "type": "range", "min": 0.2, "max": 3, "step": 0.1, "value": 1, "label": "속도" },
  "accent": { "type": "color", "value": "#7209B7", "label": "강조 색" },
  "size": { "type": "range", "min": 200, "max": 640, "step": 10, "value": 420, "label": "크기 (px)" },
  "labels": { "type": "text", "value": { "hit": "TLB 적중", "miss": "TLB 실패" }, "label": "라벨 문구" }
}
```
- type : range · color · toggle · select · text

### review.json
```json
{ "status": "pending", "post": "posts/jekyll/2025-05-02-proxy", "note": "", "updated": "2026-11-27" }
{ "status": "pending", "algo": "breadth-first-search", "note": "", "updated": "2026-12-03" }
```
- post 와 algo 중 하나만 둔다. algo 는 알고리즘 방 (`sections/algo/data.ts`) 의 slug 이고, 글 없이 작업대에 올라간다.
- status : pending (검토 대기) · approved · rejected
- 반려 메모 (note) 는 다음 작업에서 가장 먼저 읽고 반영한다.
- 작업대 (아티팩트) 에서 누른 승인 / 반려는 "시안 반영" 때 이 파일로 옮겨진다. 저장소에서는 이 파일이 최종 기록이다.

## 그림 다시 그리기 (2026-12-09 결정, M7)
글 속 그림 (도식 · 표 · 메모리 칸 · 터미널 화면 등) 을 HTML · CSS (필요하면 inline SVG) 로 다시 그려 다크 모드에서 선명하고, 폰에서 읽히고, 글자를 찾고 복사할 수 있게 한다. 지금은 posts 만 (wiki 는 나중).
````md
![](../../_assets/jekyll/2026-06-24-framing-error-control/img_1.png)
```figure net-frame-format
replaces: img_1.png
caption: 프레임 구조
```
````
- 원문 그림은 지우지 않는다 ("원문의 기존 그림은 지우지 않는다" 를 그대로 지킨다). `.md` 의 그림 줄은 그대로 두고 바로 다음 줄에 `figure` 블록을 넣는다. 원문 파일에서는 두 개가 함께 남고, Obsidian 에서도 그림과 코드 블록이 둘 다 보인다.
- 바꿔 끼우기는 사이트 화면에서만 일어난다. remark 플러그인 (`src/lib/remark/figure.ts`) 이 review.json 이 `approved` 인 그림만 앞 그림을 숨기고 다시 그린 그림을 보인다. `pending` · `rejected` 면 원문 그림만 보이고 블록은 사라진다. 그래서 반려되거나 틀이 깨져도 원문 그림으로 돌아갈 수 있다.
- 블록 자리 : `replaces` 의 파일 이름이 블록 바로 앞 줄 그림과 같아야 한다 (목록 안이면 같은 들여쓰기). `<img>` HTML 은 빈 줄까지 이어지므로 그 사이에만 빈 줄 하나를 둔다. 못 찾으면 빌드가 경고하고 원문 그림을 둔다.
- 폴더 : `apps/site/src/figures/<id>/` 에 `index.tsx` · `style.css` · `review.json` (조절할 값이 있을 때만 config.json). 만든 뒤 `src/figures/registry.ts` 에 적는다. id 는 `[a-z0-9-]`, 분야 짧은 이름을 앞에 (`net-frame-format`). 클래스 이름은 `fig-<id>-` 로 시작한다.
- 공용 조각 : 여러 그림이 같은 모양을 쓰면 `src/figures/` 바로 아래 파일로 둔다. `seq.tsx` (송신 · 수신 세로줄 사이 시퀀스 SVG : Lane · Msg · Strip · Timer …), `win.tsx` (일련 번호 칸 줄 · 창 띠 · 범위 화살표, CSS 는 `net-gbn-send-window/style.css` 를 그림마다 복사). 이 파일이 바뀌어도 그림 해시가 바뀐다.
- 그리는 방식 : 칸 · 표 · 메모리 · 스택 · 큐 · 트리 칸은 CSS, 곡선 · 화살표 연결선 · 함수 그래프는 inline SVG, 글자만 있는 화면 캡처 (터미널 · 실행 결과) 는 진짜 글자로 (코드 블록 또는 CSS 터미널 틀). 사진 · 실물 · 복잡한 그림 · 손그림 느낌이 중요한 것은 그대로 둔다 (`keep`).
- 원본에 있는 정보만 그린다. 라벨 · 숫자 · 화살표 · 칸 수를 더하거나 빼지 않는다. 그림 속 오타는 고치지 않고 PR 에 적는다. 새 설명글 없이 라벨 · 캡션만.
- 정적 : 클라이언트 JS 없이 빌드 때 HTML 이 된다. 움직임이 필요하면 figure 가 아니라 viz 로 만든다.
- 색 : palette.ts `Role` 만, `--fig-bg` · `--fig-fg` · `--fig-point` · `--fig-on-point` · `--fig-navy-text` 같은 CSS 변수로 받는다. style.css 에 색 코드를 새로 쓰지 않는다 (`src/figures/__tests__/figures.test.ts` 가 검사). 대비는 글자 4.5 · 선 · 채움 3 이상.
  - 원본이 색으로 구분을 나타내면 (예 : OSI 계층마다 다른 색) Role 밖이라도 palette.ts 견본 (Purple · PurpleTint · Yellow · Navy) 에서 골라 컴포넌트가 import 한다. 색 코드를 직접 쓰지 않고, 위 글자 대비 4.5 이상을 테스트로 확인한다 (2026-12-09 관리자 메모, net-osi-layers).
- 크기 : % · em · container query (`@container`, figure 가 컨테이너). 360px 폭에서 가로 스크롤 없이 읽혀야 한다 (넘치면 세로로 다시 배치). SVG 크기는 inline style 로 (`.bora-post svg` 규칙 때문).
- 접근성 : `<figure>` + `<figcaption>`, 그림 부분에 `role="img"` + aria-label (원문 alt, 없으면 caption).
- 검토 : 시각화처럼 review.json 으로 받는다. 작업대 "다시 그린 그림" 에서 원본 | 다시 그린 그림을 나란히 보고 승인 / 반려한다. 처음 틀 (2026-12-09 승인 : net-frame-format) 의 톤을 바꾸려면 먼저 승인받는다.
- 목록 : `docs/migration/figure-backlog.json` (`pnpm figures:inventory`, `--check`). 만들면 `status: built` · `figureId`, 반려되어 사진으로 남기면 `verdict: keep` · `status: skipped`.
- 개발 서버는 시작할 때 그림 해시를 계산한다. 그림 파일이나 review.json 을 고치면 `pnpm dev` 를 다시 켠다 (빌드는 해시가 바뀌면 글을 다시 그린다).

## 시안 작업대
Claude 아티팩트 "시안 작업대" 를 계정마다 하나씩 두고 계속 갱신해 쓴다. 주소는 `docs/migration/drafts-artifact.json` 의 `accounts` (2026-11-29 결정 : 다른 계정에서 만든 작업대는 열리지 않으므로 계정별로 하나씩). 목록 순서대로 열어 보고 처음 열리는 것만 갱신한다.

### 묶기 · 올리기
- `pnpm drafts:bundle` : review.json status 가 pending 인 시각화와 그 글, pending 인 다시 그린 그림과 그 원문 그림을 저장소 루트 `.drafts-dist/` 로 묶는다 (커밋하지 않음).
- index.html 말고는 모두 내용 해시 이름이다 (`assets/*-<hash>.js` · `data/post-<hash>.json` · `img/<이름>-<hash>.<ext>`). 글의 로컬 그림도 함께 묶는다.
- 올리기 : Artifact 도구로 작업대 주소 (`url`) 의 파일 목록 (`scope: files`) 과 `.drafts-dist/files.json` 을 비교해, index.html + 목록에 없는 경로만 `files` 로 올리고 아티팩트에만 있는 경로는 `null` 로 지운다 (root 는 `.drafts-dist`). capabilities 는 다시 넘기지 않는다 (저장된 선언 유지).
- 아티팩트 db 선언 : `{ db: { rules: [{ path: "edits", read: "admin", write: "admin" }] }, user: {} }`

### 기록 (db)
컬렉션 `edits`, 수정 한 건 = 문서 하나 (id 는 시각 + 난수). 모든 기록에 `at` (ISO 시각) · `vizId` · `applied` (`false` 또는 `{ commit, at }`) 가 있다.
```json
{ "kind": "config", "key": "speed", "value": 1.4 }
{ "kind": "body", "post": "posts/jekyll/2026-06-24-framing-error-control", "find": "블록 원문", "replace": "고친 원문" }
{ "kind": "review", "status": "rejected", "note": "메모" }
{ "kind": "review", "vizId": "", "figureId": "net-frame-format", "status": "approved", "note": "" }
{ "kind": "candidate", "cand": "net-0001", "choice": "build", "note": "" }
```
- config : 슬라이더는 놓았을 때 한 건. body : 블록 (문단 · 목록 · 표 하나) 단위로 원문 전체를 find 로 둔다.

### 반영 ("시안 반영해 줘")
1. `db_query` (collection `edits`, where `applied == false`, orderBy `at`) 결과를 `{ id, ...data }` 배열로 임시 파일에 쓴다.
2. 브랜치 `drafts/apply-<날짜>` 에서 `pnpm drafts:apply <파일>` → `pnpm test` → 커밋 (반영 · 건너뛴 건수).
3. Applied 의 각 문서에 `db_write` update `{ applied: { commit, at } }` (ifVersion 포함).
4. Skipped 는 이유와 함께 사용자에게 보고하고 표시하지 않는다 (작업대에 계속 남음).
- 같은 키를 여러 번 바꿨으면 시간순으로 마지막 값이 남는다. 범위 밖 값 · 없는 키 · 없는 시각화는 건너뛴다.
- body 는 find 가 글에 정확히 한 번 나올 때만 바꾼다. 같은 블록을 여러 번 고쳤으면 마지막 것만 적용한다.
- 반영이 끝나면 다시 묶어 올린다 (approved · rejected 는 목록에서 빠진다).

### 기존 글 시각화 후보 (2026-11-30 결정)
설계 `docs/superpowers/specs/2026-11-30-existing-posts-viz-design.md`. 이미 옮긴 글에 시각화를 덧붙일 때 쓴다.
- 후보 목록 : `docs/migration/viz-backlog.json` 하나. 항목 `{ id, area, post, anchor, reason, idea, priority, status, note, vizId }`.
  - id : `<분야 짧은 이름>-<4자리 번호>` (`net-0001`), 한 번 쓴 id 는 다시 쓰지 않는다.
  - anchor : 작업대 블록 (문단 · 목록 · 표 하나) 의 원문 그대로, 글에 한 번만 나와야 한다.
  - priority (중요도, 2026-11-30 관리자 결정, 같은 날 상 · 중 · 하 세 단계로 바꿈) : `high` (상) · `mid` (중) · `low` (하).
    - 상 : 글만으로는 과정 · 상태 변화를 따라가기 어려워 그림이 이해를 크게 바꾸는 곳. `chosen` 으로 넣고 고르기 없이 바로 만든다.
    - 중 : 그림이 있으면 이해가 분명히 빨라지지만 글만으로도 따라갈 수는 있는 곳. 상과 같이 `chosen` 으로 넣고 바로 만든다.
    - 하 : 있으면 좋지만 글 · 원문 그림으로도 따라갈 수 있는 곳. `open` 으로 넣고 작업대에서 한 번 고른 뒤 만든다.
  - status : `open` · `chosen` · `skipped` · `built`. 승인 · 반려는 viz 의 review.json 이 맡는다.
- 흐름 : Claude 가 분야 하나를 훑어 후보 추가 (상 · 중은 `chosen`, 하는 `open`) → 하 후보만 작업대 "후보 고르기" 에서 만들기 / 건너뛰기 (`candidate` 기록) → 시안 반영이 status 를 바꿈 → `chosen` 만 viz 로 만들어 anchor 블록 바로 다음에 넣음 (`built`) → 지금의 시각화 검토로 최종 승인.
- 후보를 고르는 기준 : 과정 · 순서, 구조, 상태 변화, 공간 · 기하 관계가 글로만 설명된 곳. 정의 · 용어 나열, 원문 그림이 충분한 곳, 짧은 암기 줄은 뺀다. 개수 상한은 없다 (하는 작업대에서 거른다).
- 반영 : 시안 반영은 후보마다 마지막 선택만 쓴다. `built` 이거나 목록에 없는 후보의 기록은 건너뛴다. `chosen` · `skipped` 는 다음 묶음에서 빠진다.
- 넣기 : viz 를 만든 뒤 `pnpm viz:backlog insert <후보> <vizId> "<caption>"` 로 anchor 블록 바로 다음에 viz 블록을 넣는다 (caption 은 yaml 문자열로 쓰인다). `chosen` 후보만 되고, `built` 로 바뀐다. vizId 는 `[a-z0-9-]` 만.
- 재사용 (2026-11-30 관리자 결정) : 같은 개념이 wiki 와 posts 양쪽에 있으면 viz 는 한 번만 만들고 두 글에 같은 id 로 넣는다. 다른 글에서 만든 viz 를 붙일 자리는 하 후보로 올리고 (`idea` 에 `기존 viz 재사용 : <vizId>`), 고르기에서 만들기를 고르면 `insert` 로 붙인다. review.json 은 처음 글 그대로 두고 다시 승인받지 않는다. 상 · 중 후보는 재사용할 수 없다.
- 검사 : `pnpm viz:backlog check` (문제 있으면 종료 코드 2). `built` 후보는 anchor 대신 글에 viz 블록이 있는지 본다. priority 가 `high` · `mid` · `low` 가 아니거나, 상 · 중 후보가 `open` 이면 알린다.

## 주석 (원문을 고치지 않고 표시만)
Obsidian 주석 문법을 쓴다. 사이트 빌드에서는 remark 플러그인이 지운다.
```md
%% typo? : "레지스터를" → "레지스터를" 의 조사 확인 %%
%% check : 원문 이미지가 깨져 있음 (tistory 원본 확인 필요) %%
%% unclear : 스캔 글씨를 읽지 못함 — 사용자에게 확인 %%
```
- 오타로 보이는 부분은 고치지 않고 `typo?` 로 표시한다. 고치는 것은 사용자가 작업대 (아티팩트) 나 Obsidian에서 한다.
- 표시는 바로 앞 줄과 같은 들여쓰기 · `> ` 를 붙여 독립된 한 줄로 단다. 문장 중간에 넣지 않고, 표시 안에 `]]` 를 쓰지 않는다.
- 표시 한 줄을 더하는 것 말고는 아무것도 바꾸지 않는다 (빈 줄을 더하거나 빼지 않는다). 빈 줄이 필요해지는 곳과 표 바로 다음 줄 (화면에 빈 표 행이 생김) 에는 달지 않고 PR 에 적는다.
- 코드 블록 안의 오타는 표시하지 않고 PR 에 적는다.
- `check` 는 문법이 깨졌거나 사실 · 수식이 분명히 틀린 곳에만 쓴다. 문체 · 의견 · 한자 약어 (多 · 大 / 小) 에는 달지 않는다. 확실하지 않으면 PR 에만 적는다.

## canonical
- 원래 플랫폼에 글을 남겨 두면, 새 사이트 글이 canonical 이 되도록 한다. 원래 플랫폼 쪽 처리 (삭제 · 비공개 · 링크 남기기) 는 사용자가 정한다.
