// Shannon capacity : C = B × log2(1 + SNR), SNR 은 dB 가 아닌 비율

// SNR (dB) → 비율
export const dbToRatio = (db: number): number => 10 ** (db / 10)

// B 와 SNR 비율로 maximum bit rate (B 가 MHz 면 Mbps)
export const capacity = (b: number, snr: number): number => b * Math.log2(1 + snr)

// high SNR 근사 : C = B × SNR_dB / 3
export const approxCapacity = (b: number, db: number): number => (b * db) / 3

export interface CurvePoint {
  db: number
  c: number
}

// SNR (dB) 구간을 n 칸으로 나눈 점들
export function curve(b: number, from: number, to: number, n: number): CurvePoint[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const Db = from + ((to - from) * i) / n
    return { db: Db, c: capacity(b, dbToRatio(Db)) }
  })
}

// 눈금 최대값 : 1 · 2 · 5 × 10^n 중 x 이상인 가장 작은 값
export function niceCeil(x: number): number {
  if (x <= 0) return 1
  const E = 10 ** Math.floor(Math.log10(x))
  for (const m of [1, 2, 5, 10]) if (m * E >= x) return m * E
  return 10 * E
}
