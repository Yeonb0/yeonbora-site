import { describe, expect, it } from 'vitest'
import { f, interval, L } from '../band'

describe('tangent-band', () => {
  it('교재 값 : 0.5 안이면 약 −2.66 < x < 8.66, 0.1 안이면 약 −1.13 < x < 3.93', () => {
    const [a, b] = interval(0.5)
    expect(a).toBeCloseTo(-2.657, 2)
    expect(b).toBeCloseTo(8.657, 2)
    const [c, d] = interval(0.1)
    expect(c).toBeCloseTo(-1.13, 2)
    expect(d).toBeCloseTo(3.93, 2)
  })

  it('구간 끝에서 L − f = e, 안쪽에서는 더 작다', () => {
    for (const e of [0.05, 0.3, 0.8]) {
      const [a, b] = interval(e)
      expect(L(b) - f(b)).toBeCloseTo(e, 9)
      expect(L((a + b) / 2) - f((a + b) / 2)).toBeLessThan(e)
    }
  })
})
