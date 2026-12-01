import { describe, expect, it } from 'vitest'
import { curvePath, peakG, pureS, slottedS } from '../throughput'

describe('throughput formulas (ALOHA note)', () => {
  it('Pure ALOHA : S = G e^{-2G}', () => {
    expect(pureS(1)).toBeCloseTo(0.135, 3)
    expect(pureS(0.5)).toBeCloseTo(0.184, 3)
    expect(pureS(0)).toBe(0)
  })

  it('Slotted ALOHA : S = G e^{-G}', () => {
    expect(slottedS(1)).toBeCloseTo(0.368, 3)
    expect(slottedS(0.5)).toBeCloseTo(0.303, 3)
  })

  it('maxima are at G = 1/2 (Pure) and G = 1 (Slotted)', () => {
    expect(peakG('pure')).toBe(0.5)
    expect(peakG('slotted')).toBe(1)
    // 최적 G 가 정말 극대인지
    for (const d of [0.05, 0.2, 0.5]) {
      expect(pureS(0.5)).toBeGreaterThan(pureS(0.5 - d))
      expect(pureS(0.5)).toBeGreaterThan(pureS(0.5 + d))
      expect(slottedS(1)).toBeGreaterThan(slottedS(1 - d))
      expect(slottedS(1)).toBeGreaterThan(slottedS(1 + d))
    }
    // Slotted 의 최대는 Pure 의 두 배
    expect(slottedS(1) / pureS(0.5)).toBeCloseTo(2, 5)
  })
})

describe('curvePath', () => {
  it('samples the curve from G = 0 to Gmax with the given mapper', () => {
    const d = curvePath(pureS, 3, 4, (g, s) => [g * 10, 100 - s * 100])
    expect(d.startsWith('M0 100')).toBe(true)
    expect(d.match(/L/g)).toHaveLength(4)
    expect(d).toContain(`L30 ${+(100 - pureS(3) * 100).toFixed(2)}`)
  })
})
