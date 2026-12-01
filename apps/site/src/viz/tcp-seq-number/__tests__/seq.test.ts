import { describe, expect, it } from 'vitest'
import { arrivals, buildScenes } from '../seq'

describe('arrivals', () => {
  it('segments are numbered by their first byte : seq = start + bytes before', () => {
    const A = arrivals({ start: 1000, count: 4, length: 100, missing: 0 })
    expect(A.map((s) => [s.n, s.seq, s.len, s.end])).toEqual([
      [1, 1000, 100, 1100],
      [2, 1100, 100, 1200],
      [3, 1200, 100, 1300],
      [4, 1300, 100, 1400],
    ])
  })

  it('a lost segment never arrives', () => {
    const A = arrivals({ start: 1000, count: 4, length: 100, missing: 3 })
    expect(A.map((s) => s.seq)).toEqual([1000, 1100, 1300])
  })

  it('the last segment cannot be shown as missing (no later segment reveals the hole)', () => {
    expect(arrivals({ start: 0, count: 4, length: 50, missing: 4 })).toHaveLength(4)
    expect(arrivals({ start: 0, count: 4, length: 50, missing: 9 })).toHaveLength(4)
  })
})

describe('buildScenes : seq + length is what the next segment should start at', () => {
  it('no loss : every segment starts where the previous one ended', () => {
    const S = buildScenes({ start: 1000, count: 3, length: 100, missing: 0 })
    expect(S.map((s) => s.gap)).toEqual([undefined, undefined, undefined, undefined])
    expect(S.slice(1).map((s) => s.expected)).toEqual([1000, 1100, 1200])
  })

  it('segment 3 lost : segment 4 starts at 1300 but 1200 was expected → bytes 1200 ~ 1299 are missing', () => {
    const S = buildScenes({ start: 1000, count: 4, length: 100, missing: 3 })
    expect(S).toHaveLength(4)
    expect(S[0].seg).toBeUndefined()
    expect(S[3]).toMatchObject({ expected: 1200, gap: { from: 1200, to: 1299 } })
    expect(S[1].gap).toBeUndefined()
    expect(S[2].gap).toBeUndefined()
  })

  it('first segment lost : the gap is the first bytes', () => {
    const S = buildScenes({ start: 500, count: 3, length: 50, missing: 1 })
    expect(S[1]).toMatchObject({ expected: 500, gap: { from: 500, to: 549 } })
  })
})
