import { describe, expect, it } from 'vitest'
import { wrapFrames } from '../frames'

describe('wrapFrames', () => {
  it('36 in 4 bits : value, split, one wrap, complement', () => {
    const F = wrapFrames(36, 4, true)
    expect(F.map((f) => f.kind)).toEqual(['value', 'split', 'wrap', 'complement'])
    expect(F[2]).toMatchObject({ round: 0 })
    expect(F[3]).toMatchObject({ result: 6, complement: 9 })
  })
  it('63 needs two wraps', () => {
    const F = wrapFrames(63, 4, false)
    expect(F.map((f) => f.kind)).toEqual(['value', 'split', 'wrap', 'wrap', 'done'])
    expect(F.at(-1)).toMatchObject({ result: 3 })
  })
  it('no overflow : nothing to wrap', () => {
    const F = wrapFrames(9, 4, true)
    expect(F.map((f) => f.kind)).toEqual(['value', 'done', 'complement'])
    expect(F.at(-1)).toMatchObject({ result: 9, complement: 6 })
  })
})
