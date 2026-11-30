import { describe, expect, it } from 'vitest'
import { delta, lines } from '../lines'

describe('infinite-delta', () => {
  it('δ = 1/√M 이고, 0 < |x| < δ 이면 1/x² > M', () => {
    for (const M of [1, 4, 25]) {
      const D = delta(M)
      expect(D).toBeCloseTo(1 / Math.sqrt(M), 12)
      const x = D * 0.999
      expect(1 / (x * x)).toBeGreaterThan(M)
    }
  })

  it('장면이 늘수록 그래프 표시가 줄지 않는다', () => {
    const L = lines()
    for (let i = 1; i < L.length; i++) for (const k of Object.keys(L[i - 1].show)) expect(L[i].show[k as keyof typeof L[0]['show']]).toBe(true)
  })
})
