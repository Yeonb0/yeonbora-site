---
title: Byte Stuffing
aliases:
  - 바이트 스터핑
  - Byte Stuffing(바이트 스터핑)
tags: []
field: computer
topic: network
source: obsidian
sourcePath: 컴퓨터 네트워크/Data Link Layer/Byte Stuffing.md
created: 2026-08-01
---

- byte 단위로 처리되는 시스템 대상 [[Variable-size Framing]] 보호 기법
	- ==ex)== [[PPP|PPP(Point-to-Point)]]
- marker (flag) → `7E`
- marker 제외 `7E` → `7D 5E`
- 원래 data 에서 `7D` → `7D 5D`
- 수신 측에서 원래대로 복원

```viz byte-stuffing
caption: "byte stuffing : 7E · 7D 를 바꿔 쓰고 복원하기"
```
