import { describe, expect, it } from 'vitest'
import { dot, growSteps, isPowerOfTwo, sceneMatrix, walsh } from '../walsh'

describe('walsh', () => {
  it('2 x 2 : codes (1, 1), (1, -1)', () => {
    expect(walsh(2)).toEqual([
      [1, 1],
      [1, -1],
    ])
  })

  it('4 x 4 matches the note picture (W4)', () => {
    expect(walsh(4)).toEqual([
      [1, 1, 1, 1],
      [1, -1, 1, -1],
      [1, 1, -1, -1],
      [1, -1, -1, 1],
    ])
  })

  it('W_2N = [[W, W], [W, -W]]', () => {
    const W4 = walsh(4)
    const W8 = walsh(8)
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        expect(W8[r][c]).toBe(W4[r][c])
        expect(W8[r][c + 4]).toBe(W4[r][c])
        expect(W8[r + 4][c]).toBe(W4[r][c])
        expect(W8[r + 4][c + 4]).toBe(-W4[r][c])
      }
  })

  it('codes are orthogonal : self product = N, others = 0', () => {
    for (const n of [2, 4, 8, 16]) {
      const W = walsh(n)
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) expect(dot(W[i], W[j])).toBe(i === j ? n : 0)
    }
  })

  it('rejects sizes that are not a power of two', () => {
    expect(isPowerOfTwo(8)).toBe(true)
    expect(isPowerOfTwo(6)).toBe(false)
    expect(() => walsh(6)).toThrow()
  })
})

describe('growSteps', () => {
  it('2 -> 4 -> 8 : each doubling is a copy scene then a flip scene', () => {
    expect(growSteps(8)).toEqual([
      { n: 2, phase: 'base' },
      { n: 4, phase: 'copy' },
      { n: 4, phase: 'flip' },
      { n: 8, phase: 'copy' },
      { n: 8, phase: 'flip' },
    ])
    expect(growSteps(2)).toEqual([{ n: 2, phase: 'base' }])
  })
})

describe('sceneMatrix', () => {
  it('copy scene has the bottom-right block not yet flipped, flip scene equals the Walsh table', () => {
    const Copy = sceneMatrix({ n: 4, phase: 'copy' })
    expect(Copy).toEqual([
      [1, 1, 1, 1],
      [1, -1, 1, -1],
      [1, 1, 1, 1],
      [1, -1, 1, -1],
    ])
    expect(sceneMatrix({ n: 4, phase: 'flip' })).toEqual(walsh(4))
    expect(sceneMatrix({ n: 8, phase: 'flip' })).toEqual(walsh(8))
    expect(sceneMatrix({ n: 2, phase: 'base' })).toEqual(walsh(2))
  })
})
