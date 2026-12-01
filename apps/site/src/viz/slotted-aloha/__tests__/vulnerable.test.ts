import { describe, expect, it } from 'vitest'
import { collidesPure, collidesSlotted, overlap, pureVulnerable, slottedVulnerable } from '../vulnerable'

describe('vulnerable time of the target frame sent at t (T_fr = 1)', () => {
  it('Pure : t - T_fr ~ t + T_fr = 2 T_fr', () => {
    expect(pureVulnerable(2, 1)).toEqual({ start: 1, end: 3 })
  })

  it('Slotted : only the slot of the frame is left = T_fr', () => {
    expect(slottedVulnerable(2, 1)).toEqual({ start: 2, end: 3 })
  })

  it('Slotted is half of Pure', () => {
    const P = pureVulnerable(5, 0.5)
    const S = slottedVulnerable(5, 0.5)
    expect(S.end - S.start).toBeCloseTo((P.end - P.start) / 2)
    // 앞쪽 절반이 사라진 것
    expect(S.start).toBe(5)
    expect(S.end).toBe(P.end)
  })
})

describe('collision', () => {
  it('Pure : any frame starting within T_fr before or after collides', () => {
    expect(collidesPure(2, 1.5, 1)).toBe(true)
    expect(collidesPure(2, 2.5, 1)).toBe(true)
    expect(collidesPure(2, 0.9, 1)).toBe(false)
    expect(collidesPure(2, 3, 1)).toBe(false)
    expect(collidesPure(2, 1, 1)).toBe(false)
  })

  it('Slotted : starts only at slot starts, so only the same slot collides', () => {
    expect(collidesSlotted(2, 2)).toBe(true)
    expect(collidesSlotted(2, 1)).toBe(false)
    expect(collidesSlotted(2, 3)).toBe(false)
  })
})

describe('overlap', () => {
  it('returns the shared span of two frames, or null', () => {
    expect(overlap({ start: 1.5, end: 2.5 }, { start: 2, end: 3 })).toEqual({ start: 2, end: 2.5 })
    expect(overlap({ start: 1, end: 2 }, { start: 2, end: 3 })).toBeNull()
  })
})
