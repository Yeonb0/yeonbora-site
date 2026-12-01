---
title: Quadrature Amplitude Modulation
aliases:
  - QAM
  - 직교 진폭 변조
  - Quadrature Amplitude Modulation(QAM)
tags: []
field: computer
topic: network
source: obsidian
sourcePath: 컴퓨터 네트워크/Physical Layer/Quadrature Amplitude Modulation.md
created: 2026-07-31
---

- 진폭 + 위상 동시 [[Modulation 1|변조]]하는 [[Digital-to-Analog Conversion]] 방식
- [[Constellation Diagram]] 의 점 [[배치 처리|배치]]로 정의

### 형태
- n-QAM : constellation diagram 에 ==n 개== 점 사용
	- 한 [[Signal Element]] 당 $\log_2 n$ 개 bit 전송

```viz qam
caption: "n-QAM : 점 수가 늘면 bit 수 log2 n 도 는다"
```

![[Analog-Transmission-12.png]]

### 특징
- 점 수 ↑ -> 속도 ↑, [[Noise]] 취약
- [[Amplitude Shift Keying]] · [[Phase Shift Keying]] 결합 형태
- 현재 가장 많이 쓰이는 변조 방식
