# 인수인계 : 글 옮기기 M6-0 (글 검토 작업대) 구현

> 이 문서는 이전 세션 (claude.ai 프로젝트 "글옮기기") 에서 넘겨받은 맥락입니다. 아래 "다음 세션 지시"부터 수행하세요. 이전 대화는 볼 수 없으니, 여기 없는 사실은 추측하지 말고 사용자에게 확인하세요.

## 다음 세션 지시
1. 저장소 `C:\Users\arang\Desktop\Code\yeonbora-site` 에서 `main` 을 최신으로 받고 브랜치 `feat/drafts-post-review` 를 만든다.
2. 다음 두 파일이 저장소에 있는지 확인한다. 없으면 사용자에게 받아서 (이전 세션에서 내려받은 파일) 이 경로에 둔다.
   - `docs/superpowers/specs/2026-11-29-m6-handwritten-notes-design.md`
   - `docs/superpowers/plans/2026-11-29-m6-handwritten-notes.md`
3. `docs/migration/project-instructions.md` · `docs/content-rules.md` · 위 설계 문서 · 계획 문서를 처음부터 끝까지 읽는다.
4. superpowers:executing-plans 스킬로 계획의 Task 0 ~ 7 을 차례로 구현한다 (Task 마다 테스트 먼저 → 실패 확인 → 구현 → `pnpm test` 통과 → 커밋). 끝나면 브랜치 전체를 한 번 리뷰받는다.
5. Task 8 (샘플 1편으로 끝까지) 은 사용자가 빈 종이 GoodNotes 필기 PDF 를 줄 때 시작한다. 그전에는 Task 7 까지 하고 멈춰서 PDF 를 요청한다.
- 시작 전에 확인할 것 : 두 문서 파일이 있는지, `pdftoppm` (poppler) 이 PC 에 있는지 (없으면 설치 방법을 사용자에게 묻는다)

## 목표
관리자의 손글씨 정리 (GoodNotes · Concepts · 종이) 를 Claude 가 md 로 다시 쓰고, 관리자가 시안 작업대 (Claude 아티팩트) 에서 원본 그림과 나란히 보며 고쳐 승인한 글만 공개한다. M6-0 완료 기준 : 샘플 손글씨 글 1편이 작업대에 원본과 함께 뜸 · 블록 수정과 승인 / 반려가 db 에 기록됨 · "시안 반영" 으로 고친 내용 + draft 해제가 커밋됨 · 휴대폰에서 확인.

## 현재 상태
- 완료 : 설계 · 계획 문서 작성과 관리자 승인 (2026-11-29). 아직 저장소에 커밋되지 않음 (Task 0 에서 커밋)
- 남은 작업 : M6-0 (이 브랜치) → M6a GoodNotes (`migrate/goodnotes`) → M6b Concepts (`migrate/concepts`) → M6c 종이 (`migrate/paper`)
- `.devlog/config.yml` 의 `current_migration_phase` 는 아직 `M5` (M5 는 PR #73 으로 머지됨). Task 0 에서 `M6-0` 으로 바꾼다

## 결정 사항과 이유
| 결정 | 이유 | 기각한 대안 |
|---|---|---|
| 손글씨는 "원문 그대로" 의 예외 : Claude 가 구성 (제목 · 표 · 수식 · 콜아웃) 을 바꿔 다시 쓰고 관리자가 승인 | 손글씨는 글자 그대로 옮길 수 없고, 관리자가 원한 방식 | 글자 단위 전사 |
| 검토는 기존 시안 작업대에 "글 검토" 를 더함 | 휴대폰에서 원본과 나란히 고칠 수 있고, 기존 db 기록 · 시안 반영 흐름을 그대로 씀 | draft 글 + PR 리뷰 (원본 비교 · 휴대폰 편집이 불편) |
| 작업대는 사이트와 분리된 아티팩트 (`docs/migration/drafts-artifact.json` 의 slug 하나만 갱신) | 기존 결정 그대로, 비공개라 슬라이드 원본도 보여 줄 수 있음 | 사이트에 검토 화면 |
| 출처 값 `goodnotes` · `concepts` 를 따로 둠 | 나중에 어디서 온 글인지 frontmatter 로 구분 | 모두 `paper` |
| 슬라이드 위 필기 원본은 `raw/` (커밋 안 함) 에만 | 저장소가 공개라 강의 슬라이드를 올릴 수 없음 | `_assets/` 에 커밋 |
| 필기에 없는 내용은 더하지 않음, 도식은 원본 그림을 잘라 넣고 다시 그릴 것은 "시각화 후보" 로만 | 기존 규칙 (요청하지 않은 설명글 금지, 시각화는 관리자가 고른 것만) | Claude 가 설명 · 그림 보강 |
| 작업대에서 블록 새로 넣기 · 지우기는 하지 않음 | 범위를 줄임, 큰 수정은 Obsidian 에서 | 작업대 전체 편집기 |

## 이 세션에서 생긴 지침
- M6 은 M6-0 · M6a · M6b · M6c 로 나눈다 (관리자 요청)
- GoodNotes 필기는 빈 종이와 슬라이드 위가 섞여 있고 슬라이드 위가 더 많다. 슬라이드 위 필기는 관리자 글씨만 글로 쓰고 슬라이드 내용은 맥락에 필요한 한 줄만
- 손글씨 작성일 · 글 단위 (기본 : 강의 1회 · 단원 하나 = 1편) 는 묶음마다 관리자에게 묻는다. 오늘 날짜를 넣지 않는다

## 참고 자료
- 작업대 코드 : `apps/site/scripts/drafts/` (collect · bundle · render-post · apply · apply-cli), `apps/site/src/drafts/` (App · PostView · ReviewBar · edits · store)
- 스키마 : `apps/site/src/lib/content/schemas.ts`
- 작업대 아티팩트 : `docs/migration/drafts-artifact.json`
- 반복 이전 작업은 migrate-posts 스킬 (M6a ~ M6c)

## 미해결 질문
- 샘플 1편으로 쓸 빈 종이 GoodNotes 필기 PDF (사용자가 Task 8 에서 줌)
