import { describe, expect, it } from 'vitest'
import { C, df, near, secant } from '../mvt'

describe('mvt-secant', () => {
  it('할선 기울기는 3 이고 c = 2/√3 에서 접선 기울기도 3', () => {
    expect(secant).toBe(3)
    expect(df(C)).toBeCloseTo(3, 12)
    expect(C).toBeGreaterThan(0)
    expect(C).toBeLessThan(2)
  })

  it('슬라이더 눈금 (0.01) 중 c 에 가장 가까운 값은 평행으로 보고, 먼 값은 아니다', () => {
    expect(near(1.15)).toBe(true)
    expect(near(1.14)).toBe(false)
    expect(near(1.17)).toBe(false)
  })
})
