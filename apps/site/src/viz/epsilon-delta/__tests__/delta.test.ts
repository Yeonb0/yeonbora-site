import { describe, expect, it } from 'vitest'
import { findDelta, FnOptions, Fns } from '../delta'

describe('epsilon-delta findDelta', () => {
  it('2x − 1 : δ = ε / 2 (필기 동기 예)', () => {
    for (const eps of [0.1, 0.01, 0.5]) expect(findDelta(Fns.linear, eps).delta).toBeCloseTo(eps / 2, 6)
  })

  it('4x − 5 : δ = ε / 4 (Example 2)', () => {
    expect(findDelta(Fns.four, 0.4).delta).toBeCloseTo(0.1, 6)
  })

  it('x³ − 5x + 6, ε = 0.2 : 구간 약 (0.911, 1.124) 로 비대칭, δ 는 왼쪽 (Example 1)', () => {
    const D = findDelta(Fns.cubic, 0.2)
    expect(D.xl).toBeCloseTo(0.911, 3)
    expect(D.xr).toBeCloseTo(1.124, 3)
    expect(D.delta).toBeCloseTo(D.left, 9)
    expect(D.delta).toBeGreaterThan(0.08)
  })

  it('select 값이 모두 함수에 이어진다', () => {
    for (const k of Object.values(FnOptions)) expect(Fns[k]).toBeDefined()
  })
})
