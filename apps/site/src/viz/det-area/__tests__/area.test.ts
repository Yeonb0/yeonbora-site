import { describe, expect, it } from 'vitest'
import { applyOp, det2, expectedDet, type Op, type Rows } from '../area'

const R: Rows = [
  [2, 0.5],
  [1, 2],
]

describe('det2', () => {
  it('ad − bc', () => {
    expect(det2(R)).toBeCloseTo(3.5, 9)
    expect(det2([[1, 0], [0, 1]])).toBe(1)
  })
})

describe('applyOp', () => {
  it.each<Op>(['swap', 'scale', 'shear', 'equal'])('%s 뒤 det 가 성질대로 바뀐다', (op) => {
    const After = applyOp(R, op, 2, 1.5)
    expect(det2(After)).toBeCloseTo(expectedDet(det2(R), op, 2), 9)
  })
  it('shear 는 row 2 에 a · row 1 을 더한다', () => {
    expect(applyOp(R, 'shear', 2, -1)[1]).toEqual([-1, 1.5])
  })
})
