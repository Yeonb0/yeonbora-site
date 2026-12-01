// CSMA/CD frame 최소 크기 : 전송 시간 T 가 왕복 시간 2 × Tp 이상이어야 충돌을 알아챈다

// frame 전송 시간 (us) = Frame Size / Link Bandwidth, 대역폭은 Mbps (bit / us)
export const frameTimeUs = (bits: number, mbps: number): number => bits / mbps

// 최소 frame 크기 (bit) = 대역폭 × 2 × Tp
export const minFrameBits = (mbps: number, tpUs: number): number => mbps * 2 * tpUs

export const canDetect = (tUs: number, tpUs: number): boolean => tUs >= 2 * tpUs - 1e-9

export interface Geometry {
  // 가장 먼 B 가 A 의 첫 bit 가 닿기 직전에 보내 충돌이 B 쪽에서 일어나는 시각
  collideAt: number
  // 충돌 신호가 A 에게 돌아오는 시각
  returnAt: number
  // A 의 전송이 끝나는 시각
  aEnd: number
  detect: boolean
}

export function geometry(tpUs: number, tUs: number): Geometry {
  return { collideAt: tpUs, returnAt: 2 * tpUs, aEnd: tUs, detect: canDetect(tUs, tpUs) }
}
