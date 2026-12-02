import { describe, expect, it } from 'vitest'
import { cosh, sinh } from '../fns'

describe('cosh-sinh-build', () => {
  it('Math.cosh · Math.sinh 와 같고 cosh² − sinh² = 1', () => {
    for (const x of [-2, -0.5, 0, 1, 2.3]) {
      expect(cosh(x)).toBeCloseTo(Math.cosh(x), 12)
      expect(sinh(x)).toBeCloseTo(Math.sinh(x), 12)
      expect(cosh(x) ** 2 - sinh(x) ** 2).toBeCloseTo(1, 9)
    }
  })
})
