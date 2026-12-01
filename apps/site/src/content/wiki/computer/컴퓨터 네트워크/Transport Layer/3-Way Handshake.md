---
title: 3-Way Handshake
aliases:
  - 3-웨이 핸드셰이크
  - TCP Connection Setup
  - 3-Way Handshake(3-웨이 핸드셰이크)
tags: []
field: computer
topic: network
source: obsidian
sourcePath: 컴퓨터 네트워크/Transport Layer/3-Way Handshake.md
created: 2026-08-03
---

- [[TCP]] 연결 설정 절차
- bi-directional -> client & server 모두 정보 send & receive

### 절차
1. Client : `SYN`
2. [[서버|Server]] : `ACK` + `SYN`
3. Client : `ACK` -> connection 완료

```viz tcp-handshake
caption: "3-way handshake : SYN · ACK + SYN · ACK"
```

![[Transport-Layer-14.png]]

### 특징
- 연결 설정 시 data 전송 X -> [[TCP Sequence Number|sequence number]] 그대로 사용
- 악용 -> [[SYN Flooding Attack]]
- 종료 절차 -> [[TCP Connection Teardown]]
