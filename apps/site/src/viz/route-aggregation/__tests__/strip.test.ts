import { describe, expect, it } from 'vitest'
import { aggregate, formatIp, parsePrefix } from '../../subnet-mask/ip'
import { stripSlices } from '../strip'

const Three = ['194.24.0.0/21', '194.24.8.0/22', '194.24.16.0/20'].map((s) => parsePrefix(s)!)

describe('stripSlices : 194.24.0.0/19 in 32 slices (one per 3rd octet)', () => {
  const Agg = aggregate(Three)!
  const S = stripSlices(Three, Agg)
  it('32 slices of 256 addresses', () => {
    expect(S.Slices).toHaveLength(32)
    expect(S.size).toBe(256)
    expect(formatIp(S.Slices[0].start)).toBe('194.24.0.0')
    expect(formatIp(S.Slices[31].start)).toBe('194.24.31.0')
  })
  it('owners : 0 ~ 7 first, 8 ~ 11 second, 12 ~ 15 empty (note : 중간 12 ~ 15), 16 ~ 31 third', () => {
    const Owner = S.Slices.map((s) => s.owner)
    expect(Owner.slice(0, 8)).toEqual(Array(8).fill(0))
    expect(Owner.slice(8, 12)).toEqual(Array(4).fill(1))
    expect(Owner.slice(12, 16)).toEqual(Array(4).fill(-1))
    expect(Owner.slice(16)).toEqual(Array(16).fill(2))
  })
  it('runs : segments of the same owner', () => {
    expect(S.Runs.map((r) => [r.owner, r.from, r.to])).toEqual([
      [0, 0, 7],
      [1, 8, 11],
      [-1, 12, 15],
      [2, 16, 31],
    ])
  })
})

describe('stripSlices : small aggregate', () => {
  it('a /30 has 4 slices of 1 address', () => {
    const P = parsePrefix('10.0.0.0/30')!
    const S = stripSlices([P], P)
    expect(S.Slices).toHaveLength(4)
    expect(S.size).toBe(1)
  })
})
