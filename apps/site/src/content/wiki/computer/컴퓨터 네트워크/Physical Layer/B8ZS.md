---
title: B8ZS
aliases:
  - Bipolar with 8-Zero Substitution
  - B8ZS(Bipolar with 8-Zero Substitution)
tags: []
field: computer
topic: network
source: obsidian
sourcePath: 컴퓨터 네트워크/Physical Layer/B8ZS.md
created: 2026-07-31
---

- 북미 표준 [[Scrambling]] 방식
- 00000000 -> 000VB0VB
	- V (Violation) : [[AMI]] 규칙 위반 -> 전 [[신호]] 그대로 사용
	- B (Bipolar) : 원래 rule 대로 위 -> 아래 -> 위 순서 이동

```viz b8zs
caption: "B8ZS : 0 8개가 000VB0VB 로 바뀐다"
```

![[Digital-Transmission-13.png]]
