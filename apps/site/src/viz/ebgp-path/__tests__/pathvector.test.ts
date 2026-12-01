import { describe, expect, it } from 'vitest'
import { pathText, pathVectorFrames, RingNodes, ringEdges } from '../pathvector'

const F = pathVectorFrames(RingNodes, ringEdges(RingNodes), 123)
const say = (m: { from: number; to: number; path: number[]; status: string }) => `${m.from}>${m.to} ${pathText(m.path)} ${m.status}`

describe('pathVectorFrames : the eBGP note example', () => {
  it('AS 30 learns 14 56 123 and also 34 101 203 123 (multi path)', () => {
    const L = F.at(-1)!
    expect(L.Rib[30].map(pathText).sort()).toEqual(['14 56 123', '34 101 203 123'])
    // 가장 짧은 path 가 best : 30 → 14 → 56 → 123
    expect(pathText(L.Best[30]!)).toBe('14 56 123')
  })

  it('the first wave : 123 advertises to its neighbors with the path "123"', () => {
    expect(F[1].Msgs.map(say)).toEqual(['123>56 123 sent', '123>203 123 sent'])
  })

  it('a router never sends a path back to a number already in it', () => {
    expect(F[2].Msgs.map(say)).toEqual(['56>14 56 123 sent', '56>123 56 123 blocked', '203>101 203 123 sent', '203>123 203 123 blocked'])
    for (const f of F) for (const m of f.Msgs) expect(m.status === 'blocked').toBe(m.path.includes(m.to))
  })

  it('30 and 34 each offer their own path to the other, and 14 is blocked for 30', () => {
    expect(F[4].Msgs.map(say)).toEqual(['30>14 30 14 56 123 blocked', '30>34 30 14 56 123 sent', '34>30 34 101 203 123 sent', '34>101 34 101 203 123 blocked'])
  })

  it('stops by itself : no path ever contains the same AS twice', () => {
    expect(F).toHaveLength(5)
    for (const f of F) for (const p of Object.values(f.Rib).flat()) expect(new Set(p).size).toBe(p.length)
  })

  it('origin never stores a path', () => {
    expect(F.at(-1)!.Rib[123]).toEqual([])
  })

  it('works from another origin', () => {
    const G = pathVectorFrames(RingNodes, ringEdges(RingNodes), 30)
    expect(G[1].Msgs.map(say)).toEqual(['30>14 30 sent', '30>34 30 sent'])
    expect(G.at(-1)!.Best[123]).not.toBeNull()
  })
})
