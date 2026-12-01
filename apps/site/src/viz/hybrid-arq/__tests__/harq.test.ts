import { describe, expect, it } from 'vitest'
import Config from '../config.json'
import { hard, noise, simulate } from '../harq'

describe('noise', () => {
  it('is deterministic per seed', () => {
    expect(noise(8, 3, 1)).toEqual(noise(8, 3, 1))
    expect(noise(8, 3, 1)).not.toEqual(noise(8, 4, 1))
  })
  it('sigma 0 is silent', () => {
    expect(noise(4, 7, 0).every((v) => v === 0)).toBe(true)
  })
})

describe('simulate', () => {
  it('no noise : no errors anywhere', () => {
    const S = simulate('10110010', 1, 0)
    expect(S.Sent).toEqual([1, -1, 1, 1, -1, -1, 1, -1])
    expect(S.Err1).toEqual([])
    expect(S.Err2).toEqual([])
    expect(S.ErrC).toEqual([])
  })
  it('combined is the average of both receptions', () => {
    const S = simulate('1011', 5, 1)
    S.Comb.forEach((v, i) => expect(v).toBeCloseTo((S.Rx1[i] + S.Rx2[i]) / 2))
  })
  it('error index lists match hard decisions', () => {
    const S = simulate('10110010', 9, 1.2)
    S.Rx1.forEach((y, i) => expect(S.Err1.includes(i)).toBe(hard(y) !== ('10110010'[i] === '1' ? 1 : 0)))
  })
  it('default config : both receptions have errors, combining has fewer than either', () => {
    const V = (k: 'bits' | 'seed' | 'noise') => Config[k].value
    const S = simulate(String(V('bits')), Number(V('seed')), Number(V('noise')))
    expect(S.Err1.length).toBeGreaterThan(0)
    expect(S.Err2.length).toBeGreaterThan(0)
    expect(S.ErrC.length).toBeLessThan(Math.min(S.Err1.length, S.Err2.length))
  })
})
