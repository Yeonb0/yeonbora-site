import { describe, expect, it } from 'vitest'
import { delta, lines } from '../lines'

describe('sqrt-delta', () => {
  it('δ = ε² 이고, 0 < x < δ 이면 √x < ε', () => {
    for (const eps of [0.3, 0.5, 1]) {
      const D = delta(eps)
      expect(D).toBeCloseTo(eps * eps, 12)
      expect(Math.sqrt(D * 0.999)).toBeLessThan(eps)
    }
  })

  it('장면이 늘수록 그래프 표시가 줄지 않는다', () => {
    const L = lines()
    for (let i = 1; i < L.length; i++) for (const k of Object.keys(L[i - 1].show)) expect(L[i].show[k as keyof typeof L[0]['show']]).toBe(true)
  })
})
