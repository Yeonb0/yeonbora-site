import { describe, expect, it } from 'vitest'
import { IsoSide, IsoWall } from '../../algoTheme'
import { boxFaces, drawOrder, iso, isoScale, points } from '../iso'

describe('아이소메트릭 (문법 4절)', () => {
  it('투영 : x 는 오른쪽 아래, z 는 위', () => {
    const P = iso(10)
    expect(P(1, 0, 0)[0]).toBeCloseTo(8.66)
    expect(P(1, 0, 0)[1]).toBeCloseTo(5)
    expect(P(0, 1, 0)[0]).toBeCloseTo(-8.66)
    expect(P(0, 0, 1)).toEqual([0, -10])
  })
  it('상자 세 면 : 윗면은 z0 + h', () => {
    const P = iso(10)
    const F = boxFaces(P, 0, 0, 0.5, 1, 1, 0.2)
    expect(F.top).toHaveLength(4)
    expect(F.top[0]).toEqual(P(0, 0, 0.7))
    expect(F.left).toContainEqual(P(0, 1, 0.5))
    expect(F.right).toContainEqual(P(1, 0, 0.5))
  })
  it('drawOrder back to front', () => {
    const O = drawOrder(4, 6)
    expect(O).toHaveLength(24)
    for (let i = 1; i < O.length; i++) expect(O[i][0] + O[i][1]).toBeGreaterThanOrEqual(O[i - 1][0] + O[i - 1][1])
  })
  it('isoScale fits width', () => {
    for (const W of [320, 640, 900]) {
      const S = isoScale(W, 4, 6)
      expect(S).toBeGreaterThanOrEqual(26)
      expect(S).toBeLessThanOrEqual(46)
      if (W >= 320) expect(10 * 0.866 * S, `${W}`).toBeLessThanOrEqual(W - 28)
    }
  })
  it('points 문자열', () => {
    expect(points([[1, 2], [3.25, 4]])).toBe('1,2 3.3,4')
  })
  it('옆면 · 벽 색은 팔레트 값', () => {
    expect(IsoSide.left).toMatch(/^rgba\(166, 136, 183/)
    expect(IsoWall.top).toBe('#3A3A3A')
  })
})
