import { describe, expect, it } from 'vitest'
import { check2d, encode2d } from '../parity'

const Rows = ['1100111', '1011101', '0111001', '0101001']

describe('encode2d', () => {
  it('7 × 4 + 7 + 4 + 1 (원문 구조)', () => {
    const B = encode2d(Rows)
    expect(B).toHaveLength(5)
    expect(B[0]).toHaveLength(8)
    expect(B[4]).toEqual([0, 1, 0, 1, 0, 1, 0, 1])
    expect(B.map((r) => r[7])).toEqual([1, 1, 0, 1, 1])
  })
  it('throws on ragged or bad rows', () => {
    expect(() => encode2d(['101', '10'])).toThrow()
    expect(() => encode2d(['1x1'])).toThrow()
  })
})

describe('check2d', () => {
  const B = encode2d(Rows)
  it('no flips', () => {
    expect(check2d(B, []).verdict).toBe('ok')
  })
  it('1 flip : one row and one column, located', () => {
    const R = check2d(B, [[1, 2]])
    expect(R).toMatchObject({ verdict: 'fixable', BadRows: [1], BadCols: [2], at: [1, 2] })
  })
  it('flipped row parity bit : the corner column notices too, located on the parity column', () => {
    expect(check2d(B, [[0, 7]])).toMatchObject({ verdict: 'fixable', BadRows: [0], BadCols: [7], at: [0, 7] })
  })
  it('2 flips in one row : detected by columns', () => {
    expect(check2d(B, [[0, 0], [0, 1]])).toMatchObject({ verdict: 'detected', BadRows: [], BadCols: [0, 1] })
  })
  it('3 flips : detected, not fixable', () => {
    expect(check2d(B, [[0, 0], [0, 1], [1, 0]]).verdict).toBe('detected')
  })
  it('4 flips on a rectangle : missed (원문)', () => {
    const R = check2d(B, [[0, 3], [0, 4], [2, 3], [2, 4]])
    expect(R).toMatchObject({ verdict: 'missed', BadRows: [], BadCols: [] })
  })
  it('flipping twice cancels', () => {
    expect(check2d(B, [[1, 2], [1, 2]]).verdict).toBe('ok')
  })
  it('Received has the flips applied', () => {
    expect(check2d(B, [[1, 2]]).Received[1][2]).toBe(1 - B[1][2])
  })
})
