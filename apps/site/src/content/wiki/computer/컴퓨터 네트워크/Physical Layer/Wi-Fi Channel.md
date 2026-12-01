---
title: Wi-Fi Channel
aliases:
  - Wi-Fi 채널
  - Wi-Fi Channel(Wi-Fi 채널)
tags: []
field: computer
topic: network
source: obsidian
sourcePath: 컴퓨터 네트워크/Physical Layer/Wi-Fi Channel.md
created: 2026-08-03
---

- Wi-Fi 가 쓰는 [[Bandwidth]] 할당 단위 -> 한 channel 당 ==20MHz==
- channel 당 ==5MHz== 씩 이동 [[배치 처리|배치]]

### 2.4GHz
![[Case-Study-Wi-Fi-04.png]]

- Channel 1 -> 2402 ~ 2422 MHz
- Channel 6 -> 2427 ~ 2447 MHz
- channel 2 ~ 5 는 서로 겹치거나 딱 붙음 -> 간섭 발생
- 겹치지 않는 ==1 · 6 · 11== 사용

```viz wifi-channels
caption: "2.4GHz 채널의 겹침과 1 · 6 · 11"
```

### 특징
- 주변 채널 몰아 사용 -> 40MHz -> 속도 ↑
- channel 내부 격자 분할 -> [[OFDM]] subcarrier
- 세대별 최대 채널 넓이 ↑ -> [[IEEE 802.11]]
