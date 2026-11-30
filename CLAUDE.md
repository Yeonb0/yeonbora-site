# yeonbora-site : Claude 작업 규칙

## Git · PR (2026-11-30 결정)
- 작업 브랜치에 push 하면 바로 PR 을 만든다. 따로 묻지 않는다.
  - base 는 `main`. 그 브랜치에 열린 PR 이 이미 있으면 새로 만들지 않는다 (push 가 그 PR 을 갱신한다). 새 커밋 내용이 PR 설명과 달라졌으면 설명만 고친다.
  - 제목은 커밋 제목 형식 그대로 (`migrate(goodnotes) : …`, `viz : …`, `drafts : …`). 커밋이 여럿이면 묶어서 한 줄로.
  - 설명 : 무엇을 바꿨는지 · 확인한 것 (`pnpm test` · `check` · `build` 결과) · 남은 일.
  - `main` 에 직접 push 하지 않고, 머지는 관리자가 한다.
- 콘텐츠 규칙은 `docs/content-rules.md`, 글 옮기기 프로젝트 지침은 `docs/migration/project-instructions.md` 를 따른다.
