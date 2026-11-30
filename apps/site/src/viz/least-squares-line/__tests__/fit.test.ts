import { describe, expect, it } from 'vitest'
import { fitLine, parsePoints } from '../fit'

describe('fitLine', () => {
  it('1편 예 : 세 점 → b = 7/3 + 3/4 t', () => {
    const F = fitLine([[-2, 1], [0, 2], [2, 4]])!
    expect(F.C).toBeCloseTo(7 / 3, 9)
    expect(F.D).toBeCloseTo(3 / 4, 9)
  })
  it('1편 예 : 네 점 → b = 1 + 4t, 평균 이동하면 b = 9 + 4T', () => {
    const F = fitLine(parsePoints('0,0 / 1,8 / 3,8 / 4,20'))!
    expect(F.C).toBeCloseTo(1, 9)
    expect(F.D).toBeCloseTo(4, 9)
    const S = fitLine([[-2, 0], [-1, 8], [1, 8], [2, 20]])!
    expect(S.sums).toEqual({ m: 4, t: 0, tt: 10, b: 36, tb: 40 })
    expect(S.C).toBeCloseTo(9, 9)
  })
  it('null when all t equal', () => {
    expect(fitLine([[1, 0], [1, 3]])).toBeNull()
  })
  it('rejects bad points', () => {
    expect(() => parsePoints('1,2,3')).toThrow()
  })
})
