import { describe, expect, it } from 'vitest'
import { gramSchmidt, scenes } from '../gs'

const close = (a: number[], b: number[]) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 9))

describe('gramSchmidt', () => {
  it('2편 예 ③ : (1,1,0), (1,1,1) → r₂ = (0,0,1)', () => {
    const G = gramSchmidt([
      [1, 1, 0],
      [1, 1, 1],
    ])
    close(G.r[1], [0, 0, 1])
    close(G.q[0], [1 / Math.SQRT2, 1 / Math.SQRT2, 0])
  })
  it('2편 QR 예 (ℝ⁴) : r₃ = (1,-1,1,-1)', () => {
    const G = gramSchmidt([
      [1, 1, 1, 1],
      [3, 1, 1, 3],
      [5, 0, 2, 3],
    ])
    close(G.r[1], [1, -1, -1, 1])
    close(G.r[2], [1, -1, 1, -1])
  })
  it('throws on dependent vectors', () => {
    expect(() => gramSchmidt([
      [1, 2, 0],
      [2, 4, 0],
    ])).toThrow()
  })
  it('scenes : start + n + q', () => {
    expect(scenes(2).map((s) => s.kind)).toEqual(['start', 'r', 'r', 'q'])
  })
})
