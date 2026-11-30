import { describe, expect, it } from 'vitest'
import { eliminationTerms, parseMatrix, pivotScenes } from '../pivot'

describe('pivotScenes', () => {
  it('필기 예제 : E₂₁(−2) → P₂₃, det = 3', () => {
    const S = pivotScenes(parseMatrix('1,-2,0 / 2,-4,-3 / 0,1,2'))
    expect(S.map((s) => s.kind)).toEqual(['start', 'E', 'P', 'end'])
    const E = S[1]
    if (E.kind !== 'E') throw new Error()
    expect([E.i, E.j, E.mult]).toEqual([1, 0, -2])
    const P = S[2]
    if (P.kind !== 'P') throw new Error()
    expect([P.i, P.j]).toEqual([1, 2])
    const End = S[3]
    if (End.kind !== 'end') throw new Error()
    expect(End.k).toBe(1)
    expect(End.diag).toEqual([1, 1, -3])
    expect(End.det).toBe(3)
  })
  it('여인수 예제 행렬도 det = 48', () => {
    const End = pivotScenes(parseMatrix('1,0,0,2 / 0,3,4,5 / 5,4,0,3 / 2,0,0,1')).at(-1)
    if (End?.kind !== 'end') throw new Error()
    expect(End.det).toBeCloseTo(48, 9)
  })
  it('특이 행렬은 det = 0', () => {
    const End = pivotScenes(parseMatrix('1,2 / 2,4')).at(-1)
    if (End?.kind !== 'end') throw new Error()
    expect(End.det).toBe(0)
  })
  it('정사각이 아니면 throw', () => {
    expect(() => parseMatrix('1,2 / 3')).toThrow()
  })
})

describe('eliminationTerms', () => {
  it('필기 예제 E₂₁(−2) : (2, −4, −3) + (−2, 4, 0) = (0, 0, −3)', () => {
    const T = eliminationTerms(parseMatrix('1,-2,0 / 2,-4,-3 / 0,1,2'), 1, 0, -2)
    expect(T.map((t) => t.add)).toEqual([-2, 4, 0])
    expect(T.map((t) => t.to)).toEqual([0, 0, -3])
  })
})
