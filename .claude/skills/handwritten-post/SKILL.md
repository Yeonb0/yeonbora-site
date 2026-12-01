---
name: handwritten-post
description: Use when the user hands over handwritten notes as images (GoodNotes PDF or image zip, Concepts canvas export, paper scans or photos) to turn into a yeonbora-site post, or says "필기 글로 만들어줘", "손글씨 post", "GoodNotes 옮겨줘", "이 이미지로 post", or asks to review / apply (시안 반영) a handwritten post on the drafts workbench.
---

# handwritten-post : 손글씨 이미지 → post

손글씨는 글자 그대로 옮기지 않는다. Claude 가 다시 쓰고, 관리자가 시안 작업대에서 원본 그림과 나란히 보고 승인한 글만 공개한다. 규칙의 원본은 `docs/content-rules.md` 의 "손글씨 정리" 절이고, 이 스킬은 순서와 체크리스트만 담는다. 시작할 때 그 절을 읽는다.

## 1. 풀기 · 훑기 (모음 그림 몇 장)

1. 받은 파일을 scratchpad 의 새 폴더에 푼다. zip 안 한글 파일 이름은 NFD 일 수 있으니 이름을 직접 쓰지 말고 `glob` 으로 정렬해 다룬다. PDF 는 `pnpm migrate:handwritten pages <pdf> <폴더>` 로 쪽별 PNG 를 만든다.
2. `python3 -I .claude/skills/handwritten-post/scripts/sheets.py <쪽 그림 폴더> <scratchpad>/sheets` 로 모음 그림을 만든다 (18쪽에 각 1장, 칸마다 쪽 번호).
   - `heads-N.jpg` : 쪽마다 왼쪽 위. 절 제목 (`- Matrices`, `Chapter 1.`) 과 숙제 머리 (`0903_숙제`) 를 여기서 읽는다.
   - `thumbs-N.jpg` : 쪽 전체. 인쇄물 · 슬라이드 · 빈 쪽을 여기서 가른다.
   - 두 종류를 **한 번씩만** 본다. 쪽 하나하나를 크게 열지 않는다.
3. 쪽마다 하나로 나눈다 : 표지 · 개념 · 숙제 · 연습 문제 (퀴즈 포함) · 교재 · 학습지 인쇄물 · 슬라이드 위 필기.
   - 머리가 없는 쪽은 앞 쪽의 분류를 잇는다 (숙제 다음 쪽에 문제 번호가 이어지면 숙제).
   - 슬라이드 위 필기 쪽은 개념 쪽으로 센다 (나누기 · 편 구성에 넣는다). 절 제목은 슬라이드 제목 (`2.4 The Precise Definition of a Limit`, `One-Sided Limits`) 이고, 내용 없는 장 제목 슬라이드도 그 절에 넣는다.
   - 숙제 쪽 안에 개념 필기 (정리 증명 등) 가 있어도 숙제로 빼고, 보고에 "개념 후보 : 7쪽 피타고라스 증명" 처럼 적는다.
   - 개념 쪽에는 절 제목을 적는다. 절 제목은 대시 제목 (`- Matrices`) 과 번호 제목 (`1.6 Inverses …`, `Chapter 1.`) 만이다. 형광펜 소제목 · `Def)` 는 절이 아니다. 제목이 없는 쪽은 앞 쪽의 절을 잇는다.
4. 겹침 확인 : `grep -rl "course: <과목>" apps/site/src/content/posts/goodnotes apps/site/src/content/posts/concepts apps/site/src/content/posts/paper` 로 같은 과목의 손글씨 글을 찾고, 있으면 그 글의 scans 를 `sheets.py` 로 모아 받은 쪽과 비교한다. sheets 를 눈으로 비교하면 충분하다. 이미 글에 들어간 쪽은 2단계에서 알린다.
5. 나누기 (개념 쪽이 9쪽 이상이면) : 아래 기준으로 글 나누기 안을 만든다.
   - 절을 순서대로 보며 편을 채운다 :
     1. 개념 3쪽 이상인 절은 새 편을 시작한다. 8쪽을 넘는 절은 가운데쯤의 `Def)` 에서 둘로 나눈다.
     2. 개념 2쪽 이하인 절은 지금 편에 붙인다. 붙이면 8쪽을 넘을 때는 새 편을 시작한다.
     3. 첫 절이 2쪽 이하면 다음 절과 같은 편으로 시작한다.
   - 편 제목은 첫 절 제목, 붙은 절은 괄호에 (`Matrices (+ Matrix Multiplication)`).
   - 숙제 · 인쇄물 쪽은 어느 편에도 넣지 않는다 (중간에 끼어 있어도 건너뛴다).
   - 표로 만든다 : `편 | 제목 (절 제목) | 넣는 쪽 | 개념 쪽 수`, 그 아래 `뺀 쪽 : 1 (표지) · 4 · 7 (숙제) · 17 (인쇄물)`.

## 2. 묻기 (한 번에 모아서, 쓰기 전에)

AskUserQuestion 으로 한 번에 묻는다. 나눈 결과를 질문 안에 적는다.
- 범위 : 기본은 **개념 쪽만**. 숙제 · 연습 문제 · 교재 문제 · 인쇄물은 빼는 것이 기본이다 (저장소 공개, 교재 저작권).
- 작성일 : 필기의 숙제 날짜 등으로 **추정하지 않는다**. `draft: true` 로 숨긴다고 추정이 허락되는 것이 아니다. 관리자가 준 날짜만 쓴다.
- 과목 (`course`) : `apps/site/src/sections/school/data.ts` 의 과목 이름 그대로.
- 글 단위 : 1단계 5번의 나누기 안 표를 질문에 그대로 넣고 (이대로 · 고쳐서) 를 묻는다. 개념 8쪽 이하면 1편.
- 순서 : 여러 편이면 한 번에 최대 3편씩 3 ~ 7단계를 하고, 작업대에 함께 올려 검토받은 뒤 다음 3편으로 넘어간다. 작성일이 편마다 다를 수 있으니 "모든 편 같은 날짜인지" 도 함께 묻는다.
- 겹침 : 1단계 4번에서 이미 글에 들어간 쪽이 있으면 묻는다. 선택지는 (그 편만 건너뛰기 · 기존 글에 더하기 · 새 글로 다시 · 그만두기) 이고, 기존 글이 `review: approved` 면 "그 편만 건너뛰기" 를 추천으로 둔다.

## 3. 원본 그림 정리

- 출처 값 : GoodNotes → `goodnotes`, Concepts → `concepts`, 종이 → `paper`.
- 글에 넣는 쪽만 너비 1600px, JPEG 품질 85 로 줄여 `apps/site/src/content/_assets/<출처>/<묶음>/p<원래 쪽 번호 두 자리>.jpg` 에 둔다. 표지 · 숙제 · 인쇄물 쪽은 두지 않는다.
- 슬라이드 위 필기 쪽은 `raw/<출처>/<묶음>/` 에만 두고 scans 에 `raw:` 로 적는다 (커밋하지 않음, 출판사 슬라이드). 관리자가 슬라이드 그림 위에 손으로 그린 도식도 crops 로 자르지 않고, 필요하면 "시각화 후보" 로 적는다.
- 손으로 그린 도식은 원본에서 잘라 `<묶음>/crops/<이름>.jpg` 에 둔다 (scans 에는 넣지 않는다). 자른 그림을 모두 한 장에 모아 한 번 보고 맞는지 확인한다.

## 4. 읽기 (필요한 만큼만 크게)

- 글에 넣는 쪽만 위 · 아래 절반씩 너비 1400px 로 읽는다 (쪽당 2장).
- 작은 글씨가 안 보일 때만 그 부분을 잘라 원본 해상도로 본다. 같은 곳을 두 번 보지 않는다.

## 5. 쓰기

`apps/site/src/content/posts/<출처>/<slug>.md`. slug 는 영문 (`linear-algebra-1-vectors`), 제목은 기존 글처럼 `[과목 약칭] …`.

```yaml
---
title: '[선형대수] ℝⁿ · 내적 · 노름'
field: computer
context: course
course: 선형대수학
source: goodnotes
date: 2024-09-25          # 관리자가 준 날짜
tags: [linear-algebra]
draft: true
review: pending
scans:
  - goodnotes/linear-algebra-1/p02.jpg
---
```

필기 → 마크다운 대응 :

| 필기 | 마크다운 |
|---|---|
| `Def)` 상자 | `> [!note] Def) …` |
| `Properties)` 상자 | `> [!abstract] Properties) …` |
| 네모 친 식 | `$$ … $$` |
| 형광펜 | `==…==` |
| 증명의 등식 줄 + 화살표 근거 | `aligned` 안 `&= … && \leftarrow \text{근거}` |
| 옆에 적은 용어 메모 | 괄호 안 한 줄, 여러 개면 표 |
| 손그림 | `![설명](../../_assets/<출처>/<묶음>/crops/<이름>.jpg)` |

슬라이드 위 필기 (2026-11-30 결정) :
- 슬라이드의 정의 · 정리 · 예제 풀이 흐름은 Claude 가 다시 써서 본문에 넣는다. 슬라이드 문장을 그대로 옮기지 않고, 그림 · 표는 문장이나 수식으로 푼다.
- 관리자 필기는 따로 떼지 않고 해당 설명에 녹여 쓴다 (2026-12-01). 형광펜만 문장 안 `==…==`.
- 간략하게 (2026-12-01) : 관리자 정리글 (`posts/jekyll/2026-01-23-trees.md` · `2026-03-15-heaps.md`) 처럼 `용어 : 한 줄 정의` 글머리표 중심, 산문 · 반복 · 겹치는 예는 뺀다. 원본판 · 수정판 차이는 본문에 쓰지 않는다.
- 슬라이드 번호 (`Precise Definition of a Limit (3 of 17)`) 와 출판사 표기는 옮기지 않는다.

틀리거나 애매한 곳 (표시는 바로 앞 줄과 같은 들여쓰기 · `> ` 를 붙여 **따로 한 줄**, 문장 끝에 붙이지 않는다) :
- 분명한 오타 · 증명 오류 : 고치고 다음 줄에 `%% fixed : 원래 … %%`. 영어 철자 (`Scwarz` → `Schwarz`) 처럼 한 글자만 고쳐도 표시한다. 고친 것은 모두 `fixed` 로 남는다.
- 뜻이 없는 흔적 (빈 괄호, 지운 줄, 낙서) : 옮기지 않고 표시도 달지 않는다. 보고에 한 줄로 적는다.
- 맞는지 애매한 것 : 고치지 않고 `%% typo? : … %%`.
- 읽지 못한 글씨 : 읽은 대로 쓰고 `%% unclear : … %%`. 묶어서 관리자에게 알린다.
- 수식 `\text{}` 안에 `→` · `←` 를 쓰지 않는다 (KaTeX 경고). `\rightarrow` · `\leftarrow` 를 쓴다.
- 필기 (슬라이드 위 필기면 그 슬라이드 포함) 에 없는 설명 · 예시 · 결론을 더하지 않는다. 다시 그릴 만한 도식은 보고의 "시각화 후보" 에만 적는다.

## 6. 확인 · 묶기 · 올리기

1. `pnpm migrate:handwritten check` → 문제 0.
2. `pnpm test` → 전부 통과. 명령을 `;` 로 이어 붙여 실패를 지나치지 않는다 (종료 코드를 확인한다).
3. `pnpm drafts:bundle` → "검토 글 N편".
4. 화면 확인 (한 번만) : `node .claude/skills/handwritten-post/scripts/shot.cjs .drafts-dist <scratchpad>/shots` → 출력의 `katexErrors` · `pageErrors` · `missing` 이 모두 0. `desk.png` 한 장만 본다.
5. 커밋 (`migrate(<출처>) : <묶음> N편 시안`) 후 push.
6. 작업대 주소는 `docs/migration/drafts-artifact.json` 의 `accounts` (계정마다 하나). 순서대로 `scope: files` 목록을 열어 보고 처음 열리는 작업대에 index.html + 바뀐 파일만 `files` 로 올리고 없어진 파일은 `null` 로 지운다 (root `.drafts-dist`, capabilities 는 넘기지 않음). 모두 열리지 않으면 새로 만들지 말고 관리자에게 묻는다 (새 계정이면 관리자 허락을 받아 만들고 `accounts` 에 더한다).
7. 관리자에게 알린다 : 작업대 주소, 고친 곳 (`fixed`) 목록, `typo?` · `unclear` 목록. "unclear 칸을 고치지 않고 승인하면 적힌 대로 확정한다" 고 함께 적는다.

## 7. 시안 반영 ("시안 반영해 줘")

1. ArtifactData `query` (collection `edits`, where `applied == false`, `out_dir`) → `{ id, ...data }` 배열을 `at` 순으로 pending.json 에 쓴다.
2. `pnpm drafts:apply <pending.json>` → Applied · Skipped 확인. 승인된 글은 `draft` 줄이 빠지고 `review: approved`.
3. 승인된 글에 남은 `%% unclear` 줄은 지운다 (그대로 승인 = 확정).
4. `check` → `pnpm test` → `pnpm build` (`dist/posts/<slug>/` 생김, 그 HTML 에 `%%` 없음).
5. 커밋 `drafts : 시안 반영 N건 (…, 건너뜀 M)` → push.
6. ArtifactData `batch` 로 반영한 문서에 `update { applied: { commit, at } }` (`if_version` 포함).
7. 다시 묶어 올린다. Skipped 는 이유와 함께 관리자에게 알린다.

## 흔한 실수

| 실수 | 대신 |
|---|---|
| 숙제 · 교재 문제 쪽까지 글에 넣음 | 개념 쪽만. 나머지는 2단계에서 묻고 기본은 뺀다 |
| 숙제 날짜로 작성일을 추정하고 draft 로 숨김 | 묻는다. 모르면 쓰기 전에 멈춘다 |
| 모든 쪽을 원본 해상도로 `_assets` 에 커밋 | 넣는 쪽만 1600px 로 줄여서 |
| 오류를 `check` 표시만 하고 둠 | 분명한 오류는 고치고 `fixed` 로 원래 필기를 남긴다 |
| 고친 것을 표시하지 않음 | 고친 곳마다 `fixed` 한 줄 |
| `review` · `scans` 없이 draft 만 둠 | frontmatter 템플릿 그대로 (작업대 검토 목록에 뜨려면 필요) |
| 쪽 전체를 조각 수십 장으로 읽음 | 썸네일 한 장 + 넣는 쪽 절반 2장 + 필요한 곳만 확대 |
| 작업대가 안 열려서 새 아티팩트를 만듦 | 관리자에게 묻는다 |
| 이미 글에 들어간 쪽을 또 옮김 | 1단계 4번 겹침 확인 |
| 큰 zip 에서 앞 절 1편만 하고 나머지를 버려둠 | 1단계 5번 나누기 안으로 전체 계획을 먼저 보여 준다 |
| 쪽을 하나씩 크게 열어 절 제목을 찾음 | `heads-N.jpg` 로 한 번에 |

## 보고

```
나누기 안 : N편 중 이번 1 ~ 3편 (남은 편 : …)
글 : posts/<출처>/<slug>.md (draft · review: pending)
쪽 : 넣음 2 · 3 · 5 / 뺌 1 (표지) · 4 (숙제)
그림 : 쪽 N장 · crops M장
고친 곳 (fixed) : …
애매한 곳 (typo?) · 못 읽은 곳 (unclear) : …
시각화 후보 : …
작업대 : <url>
```
