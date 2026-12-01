import { describe, expect, it } from 'vitest'
import { fragmentPlan } from '../fragment'

describe('fragmentPlan', () => {
  it('note example : payload 80 byte at byte 800 ~ 879 -> total length 100, offset 100', () => {
    const F = fragmentPlan({ payload: 1000, mtu: 100 })
    expect(F).toHaveLength(13)
    expect(F[10]).toEqual({ index: 10, start: 800, end: 879, len: 80, total: 100, offset: 100, more: true })
  })
  it('the last fragment has M = 0 and the rest', () => {
    const F = fragmentPlan({ payload: 1000, mtu: 100 })
    expect(F[12]).toMatchObject({ start: 960, end: 999, len: 40, total: 60, offset: 120, more: false })
    expect(F.slice(0, 12).every((f) => f.more)).toBe(true)
    expect(F[0]).toMatchObject({ start: 0, offset: 0, more: true })
  })
  it('payload per fragment is a multiple of 8 : MTU 110 -> 88 byte of data, not 90', () => {
    const F = fragmentPlan({ payload: 200, mtu: 110 })
    expect(F.map((f) => f.len)).toEqual([88, 88, 24])
    expect(F.map((f) => f.offset)).toEqual([0, 11, 22])
  })
  it('no fragmentation when it fits in the MTU', () => {
    const F = fragmentPlan({ payload: 80, mtu: 100 })
    expect(F).toEqual([{ index: 0, start: 0, end: 79, len: 80, total: 100, offset: 0, more: false }])
  })
  it('the pieces cover the payload exactly', () => {
    const F = fragmentPlan({ payload: 777, mtu: 200 })
    expect(F.reduce((s, f) => s + f.len, 0)).toBe(777)
    F.slice(1).forEach((f, i) => expect(f.start).toBe(F[i].end + 1))
  })
  it('rejects an MTU that cannot carry 8 byte of data', () => {
    expect(() => fragmentPlan({ payload: 100, mtu: 27 })).toThrow('mtu')
    expect(() => fragmentPlan({ payload: 0, mtu: 100 })).toThrow('payload')
  })
})
