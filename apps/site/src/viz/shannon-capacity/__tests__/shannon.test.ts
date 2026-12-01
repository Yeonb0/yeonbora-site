import { describe, expect, it } from 'vitest'
import { approxCapacity, capacity, curve, dbToRatio, niceCeil } from '../shannon'

describe('capacity : C = B × log2(1 + SNR)', () => {
  it('SNR 1 이면 C = B, 3 이면 2B, 255 면 8B', () => {
    expect(capacity(10, 1)).toBeCloseTo(10)
    expect(capacity(10, 3)).toBeCloseTo(20)
    expect(capacity(10, 255)).toBeCloseTo(80)
  })
  it('SNR 0 이면 보낼 수 없다, B 에 비례', () => {
    expect(capacity(10, 0)).toBe(0)
    expect(capacity(20, 100)).toBeCloseTo(2 * capacity(10, 100))
  })
  it('B 10 · SNR 100 (20 dB) = 66.58', () => {
    expect(capacity(10, dbToRatio(20))).toBeCloseTo(66.58, 2)
  })
})

describe('dbToRatio', () => {
  it('10 dB = 10, 20 dB = 100, 0 dB = 1', () => {
    expect(dbToRatio(0)).toBe(1)
    expect(dbToRatio(10)).toBeCloseTo(10)
    expect(dbToRatio(20)).toBeCloseTo(100)
  })
})

describe('approxCapacity : high SNR 근사 C = B × SNR_dB / 3', () => {
  it('30 dB 에서 정확한 값과 1% 안쪽', () => {
    const A = approxCapacity(10, 30)
    expect(A).toBe(100)
    expect(Math.abs(A - capacity(10, dbToRatio(30))) / A).toBeLessThan(0.01)
  })
  it('낮은 SNR 에서는 맞지 않는다', () => {
    expect(approxCapacity(10, 0)).toBe(0)
    expect(capacity(10, dbToRatio(0))).toBeCloseTo(10)
  })
})

describe('curve · niceCeil', () => {
  it('SNR (dB) 구간을 같은 간격으로 나눈다', () => {
    const C = curve(10, 0, 40, 4)
    expect(C.map((p) => p.db)).toEqual([0, 10, 20, 30, 40])
    expect(C[0].c).toBeCloseTo(10)
  })
  it('눈금 최대값은 1 · 2 · 5 × 10^n', () => {
    expect(niceCeil(133)).toBe(200)
    expect(niceCeil(66)).toBe(100)
    expect(niceCeil(13.3)).toBe(20)
    expect(niceCeil(4.2)).toBe(5)
  })
})
