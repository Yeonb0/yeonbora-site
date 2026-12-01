---
title: Time Domain vs. Frequency Domain
aliases:
  - 시간 영역과 주파수 영역
  - Time Domain과 Frequency Domain
tags: []
field: computer
topic: network
source: obsidian
sourcePath: 컴퓨터 네트워크/Physical Layer/Time Domain vs. Frequency Domain.md
created: 2026-07-31
---

- 같은 [[Analog Signal]] 을 x축 기준 달리해 표현하는 두 방식

### Time Domain
- x축 = 시간, y축 = 진폭(amplitude)
- 일반적으로 생각하는 표현법

![[Data-and-Signals-05.png]]

### Frequency Domain
- x축 = 주파수(1초에 진동 횟수), y축 = 진폭(amplitude)

```viz time-freq-domain
caption: "같은 신호의 시간 영역 파형과 주파수 영역 막대"
```

![[Data-and-Signals-06.png]]

- Time Domain 보다 간단, 직관성 ↓

![[Data-and-Signals-07.png]]

- 한 [[신호]]에 여러 주파수 겹칠 때 유용 -> [[Composite Signal]] 분석
- [[Bandwidth]] 파악 용이
