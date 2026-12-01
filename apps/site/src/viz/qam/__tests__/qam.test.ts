import { describe, expect, it } from 'vitest'
import { bitsPerElement, pointScale, qamPoints } from '../qam'

describe('qam', () => {
  it('n-QAM has n points on an odd-coordinate lattice', () => {
    const P = qamPoints(16)
    expect(P).toHaveLength(16)
    expect(new Set(P.map((p) => p.i))).toEqual(new Set([-3, -1, 1, 3]))
    expect(qamPoints(4).map((p) => [p.i, p.q])).toEqual(expect.arrayContaining([[1, 1], [-1, 1], [1, -1], [-1, -1]]))
    expect(qamPoints(64)).toHaveLength(64)
  })
  it('smaller constellations sit inside bigger ones', () => {
    const Has = (Big: { i: number; q: number }[], p: { i: number; q: number }) => Big.some((b) => b.i === p.i && b.q === p.q)
    expect(qamPoints(4).every((p) => Has(qamPoints(16), p))).toBe(true)
    expect(qamPoints(16).every((p) => Has(qamPoints(64), p))).toBe(true)
  })
  it('log2 n bits per signal element', () => {
    expect([4, 16, 64].map(bitsPerElement)).toEqual([2, 4, 6])
  })
  it('more points shrink the spacing at a fixed box size', () => {
    expect(pointScale(4, 100)).toBe(100)
    expect(pointScale(16, 99)).toBe(33)
    expect(pointScale(64, 98)).toBe(14)
  })
})
