import { describe, expect, it } from 'vitest'
import { Aval, ratio, slopeRatio } from '../ratio'

describe('lhospital-slopes', () => {
  it('x → 1 에서 f/g 와 f′/g′ 가 모두 1 로 간다', () => {
    for (const h of [0.1, 0.01, 0.001]) {
      expect(Math.abs(ratio(Aval + h) - 1)).toBeLessThan(h)
      expect(Math.abs(ratio(Aval - h) - 1)).toBeLessThan(h)
      expect(Math.abs(slopeRatio(Aval + h) - 1)).toBeLessThan(h)
    }
  })
})
