// Delay : transmission + propagation + queuing + processing (노트의 식)

export interface DelayInput {
  // message 크기 (kbit) · bandwidth (Mbps)
  sizeKbit: number
  bandwidthMbps: number
  // 거리 (km) · 전파 속도 (km/s)
  distanceKm: number
  speedKmPerSec: number
  // 노트에는 값이 없는 두 delay (ms)
  queuingMs: number
  processingMs: number
}

// 모두 ms
export interface DelayParts {
  transmission: number
  propagation: number
  queuing: number
  processing: number
  total: number
}

export function delayParts(i: DelayInput): DelayParts {
  // kbit / Mbps = ms
  const Transmission = i.sizeKbit / i.bandwidthMbps
  // km / (km/s) = s → ms
  const Propagation = (i.distanceKm / i.speedKmPerSec) * 1000
  return {
    transmission: Transmission,
    propagation: Propagation,
    queuing: i.queuingMs,
    processing: i.processingMs,
    total: Transmission + Propagation + i.queuingMs + i.processingMs,
  }
}

// 송신 쪽 시간선 : processing → queuing → transmission 순으로 쌓은 뒤 전파 (ms)
export interface Timeline {
  queueStart: number
  sendStart: number
  sendEnd: number
  firstArrive: number
  lastArrive: number
}

export function timeline(p: DelayParts): Timeline {
  const QueueStart = p.processing
  const SendStart = QueueStart + p.queuing
  const SendEnd = SendStart + p.transmission
  return { queueStart: QueueStart, sendStart: SendStart, sendEnd: SendEnd, firstArrive: SendStart + p.propagation, lastArrive: SendEnd + p.propagation }
}

// 소수 둘째 자리까지, 끝의 0 은 뗀다
export const fmtMs = (n: number): string => String(Math.round(n * 100) / 100)
