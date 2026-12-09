import { describe, expect, it } from 'vitest'
import { AllSwatches, Role, contrast } from '../../../viz/palette'
import { Fills } from '..'

describe('net-osi-layers 계층 색', () => {
  it('일곱 계층 모두 palette 견본에서 고르고, 서로 다르고, 위 글자 대비가 4.5 이상', () => {
    const C = Object.values(Fills)
    expect(C).toHaveLength(7)
    expect(new Set(C).size).toBe(7)
    for (const c of C) {
      expect(AllSwatches).toContain(c)
      expect(contrast(c, Role.onPoint)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
