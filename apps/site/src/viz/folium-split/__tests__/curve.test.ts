import { describe, expect, it } from 'vitest'
import { onCurve, Pieces, point, sample, T0 } from '../curve'

describe('folium-split', () => {
  it('매개변수 점이 모두 x³ + y³ = 6xy 위에 있다', () => {
    for (const t of [-5, -2, -0.5, 0, 0.3, T0, 2, 9]) expect(onCurve(point(t))).toBeCloseTo(0, 9)
  })

  it('세로 접선 점은 (2^(5/3), 2^(4/3))', () => {
    const [x, y] = point(T0)
    expect(x).toBeCloseTo(Math.pow(2, 5 / 3), 9)
    expect(y).toBeCloseTo(Math.pow(2, 4 / 3), 9)
  })

  it('각 조각 안에서 x 가 한 방향으로만 움직인다 (y 가 x 의 함수)', () => {
    for (const P of Object.values(Pieces))
      for (const [a, b] of P) {
        const S = sample(a, b)
        const Sign = Math.sign(S[S.length - 1][0] - S[0][0])
        for (let i = 1; i < S.length; i++) expect(Math.sign(S[i][0] - S[i - 1][0]) * Sign).toBeGreaterThanOrEqual(0)
      }
  })
})
