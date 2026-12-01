---
week: 10
edition: submitted
date: 2026-11-11
# 원문 : 수업 사이트 개인별 프로젝트 위키 10주 Hermes Agent (pageid 357). HTML 을 마크다운으로 옮김, 날짜는 History 의 마지막 수정일
---

# 10주 Hermes Agent

작성 2026-11-11. 10주차 과제 : 로컬 모델로 구동되는 Hermes Agent 첫 대화와 기억 (회상) 테스트.

### 1. 환경

| 항목 | 값 |
| --- | --- |
| OS | Omarchy 4 (Arch Linux) |
| GPU | RTX 3050 Laptop 4GB |
| 서빙 | llama.cpp llama-server (127.0.0.1:8081, OpenAI 호환, --jinja) |
| 에이전트 | Hermes Agent v0.23.0 (provider custom) |
| 모델 | Qwen3-4B Q4_K_M (컨텍스트 32768, thinking 끔) |

### 2. 과정

1. 처음에는 Qwen3-8B Q4_K_M (약 5GB) 을 썼으나 VRAM 4GB 에 다 올라가지 않아 대부분 CPU 로 돌았고, Hermes 응답 1회에 약 10분 (595초) 이 걸렸다.
2. Qwen3-4B Q4_K_M (약 2.5GB) 으로 바꾸자 응답 1회가 약 26초로 줄었다.
3. 첫 대화 : 이름과 답변 방식을 알려 주고 기억해 달라고 요청했다 (캡처 1).
4. 기억 테스트 : 첫 시도에서는 모델이 memory 도구를 부르지 않아 저장되지 않았고, 새 세션에서 이름을 묻자 "확인할 수 없습니다" 라고 답했다. memory 도구를 쓰라고 명시하자 저장되었고, 새 세션에서 "내 이름이 뭐였지?" 에 memory 조회 후 "관리자" 라고 답했다 (캡처 2).

### 3. 관찰

- 작은 모델은 "기억해 줘" 같은 요청에서 도구 호출을 스스로 하지 않는 경우가 있어, 도구 이름을 명시해야 했다.
- 저장된 기억은 새 세션의 시스템 프롬프트에 포함되었다 (14,551자 → 14,719자).
- 4GB GPU 에서는 모델 크기가 응답 시간을 좌우했다 (8B 약 595초 → 4B 약 26초).

### 4. 캡처

캡처 1 : 첫 대화

![Hermes Agent TUI 첫 대화 화면 (Qwen3-4B 로컬 모델)](./assets/10-hermes_capture1_first_chat.png)

캡처 2 : 새 세션에서 기억 회상

![새 세션에서 memory 조회 후 이름을 회상하는 Hermes 화면](./assets/10-hermes_capture2_recall.png)

### 5. AI 활용 내역

설치 · 서버 설정 · 문제 진단과 이 글의 초안 작성은 Claude (채팅 · Claude Code) 의 도움을 받았고, 대화와 캡처는 직접 수행했다.
