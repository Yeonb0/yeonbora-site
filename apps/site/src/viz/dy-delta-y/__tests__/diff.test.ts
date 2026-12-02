import { describe, expect, it } from 'vitest'
import { deltaY, dy } from '../diff'

describe('dy-delta-y', () => {
  it('교재 값 : dx = 0.05 이면 Δy = 0.717625, dy = 0.7. dx = 0.01 이면 Δy = 0.140701, dy = 0.14', () => {
    expect(deltaY(0.05)).toBeCloseTo(0.717625, 9)
    expect(dy(0.05)).toBeCloseTo(0.7, 9)
    expect(deltaY(0.01)).toBeCloseTo(0.140701, 9)
    expect(dy(0.01)).toBeCloseTo(0.14, 9)
  })
})
