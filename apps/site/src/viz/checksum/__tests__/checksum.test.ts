import { describe, expect, it } from 'vitest'
import { checksumScene, complement, receiverScene, toBin, wrapRounds } from '../checksum'

describe('wrapRounds', () => {
  it('36 → 100100 → 0100 + 10 = 0110 (원문)', () => {
    expect(wrapRounds(36, 4)).toEqual({ Rounds: [{ from: 36, hi: 2, lo: 4, to: 6 }], result: 6 })
  })
  it('63 wraps twice → 3 (원문 그림)', () => {
    expect(wrapRounds(63, 4)).toEqual({
      Rounds: [
        { from: 63, hi: 3, lo: 15, to: 18 },
        { from: 18, hi: 1, lo: 2, to: 3 },
      ],
      result: 3,
    })
  })
  it('no overflow : no rounds', () => {
    expect(wrapRounds(9, 4)).toEqual({ Rounds: [], result: 9 })
  })
})

describe('complement', () => {
  it('flips bits inside the width', () => {
    expect(complement(6, 4)).toBe(9)
    expect(complement(3, 4)).toBe(12)
    expect(complement(15, 4)).toBe(0)
  })
})

describe('toBin', () => {
  it('pads to width', () => {
    expect(toBin(6, 4)).toBe('0110')
    expect(toBin(36, 4)).toBe('100100')
  })
})

describe('checksumScene', () => {
  it('7 + 11 + 12 + 0 + 6 = 36 → 6 → checksum 9', () => {
    const S = checksumScene([7, 11, 12, 0, 6], 4)
    expect(S.sum).toBe(36)
    expect(S.wrapped).toBe(6)
    expect(S.complement).toBe(9)
  })
  it('receiver : adding the checksum gives 0 → no error', () => {
    const S = receiverScene([7, 11, 12, 0, 6], 9, 4)
    expect(S.Values).toEqual([7, 11, 12, 0, 6, 9])
    expect(S.sum).toBe(45)
    expect(S.wrapped).toBe(15)
    expect(S.complement).toBe(0)
  })
  it('receiver : a changed value gives non-zero', () => {
    expect(receiverScene([6, 11, 12, 0, 6], 9, 4).complement).not.toBe(0)
  })
})
