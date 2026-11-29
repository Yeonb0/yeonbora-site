import { describe, expect, it } from 'vitest'
import { parseMat, split, subspaces } from '../split'

describe('four subspaces', () => {
  it('rank 1 : row ⊥ null, A x_n = 0', () => {
    const A = parseMat('1 2 ; 2 4')
    const S = subspaces(A)
    expect(S.rank).toBe(1)
    expect(S.row![0] * S.nul![0] + S.row![1] * S.nul![1]).toBeCloseTo(0, 12)
    const { xr, xn, ax } = split(A, [3, -1])
    expect(xr[0] + xn[0]).toBeCloseTo(3, 12)
    expect(xr[1] + xn[1]).toBeCloseTo(-1, 12)
    // x 와 x_r 은 같은 곳으로 간다
    expect(ax).toEqual([1, 2])
    expect(1 * xn[0] + 2 * xn[1]).toBeCloseTo(0, 12)
  })
  it('rank 2 : x_n = 0', () => {
    const A = parseMat('2 1 ; 1 3')
    expect(subspaces(A).rank).toBe(2)
    expect(split(A, [1, 1]).xn).toEqual([0, 0])
  })
  it('rejects non 2 x 2', () => {
    expect(() => parseMat('1 2 3 ; 4 5 6')).toThrow()
  })
})
