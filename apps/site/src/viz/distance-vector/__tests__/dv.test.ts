import { describe, expect, it } from 'vitest'
import { advertOf, converge, cutLink, initDv, receive, round, type Link } from '../dv'

// 노트 Routing-12 의 graph : A-B 7 · A-E 1 · B-C 1 · B-E 8 · C-D 2 · D-E 2
const Nodes = ['A', 'B', 'C', 'D', 'E']
const Links: Link[] = [
  { a: 'A', b: 'B', cost: 7 },
  { a: 'A', b: 'E', cost: 1 },
  { a: 'B', b: 'C', cost: 1 },
  { a: 'B', b: 'E', cost: 8 },
  { a: 'C', b: 'D', cost: 2 },
  { a: 'D', b: 'E', cost: 2 },
]
const row = (S: ReturnType<typeof initDv>, n: string) => Object.fromEntries(Nodes.map((d) => [d, [S.Tables[n][d].dist, S.Tables[n][d].next]]))

describe('distance vector', () => {
  it('initial : only directly connected entries (Routing-12)', () => {
    const S = initDv(Nodes, Links)
    expect(row(S, 'A')).toEqual({ A: [0, null], B: [7, 'B'], C: [Infinity, null], D: [Infinity, null], E: [1, 'E'] })
    expect(row(S, 'C')).toEqual({ A: [Infinity, null], B: [1, 'B'], C: [0, null], D: [2, 'D'], E: [Infinity, null] })
  })

  it('converges to the final tables of Routing-13', () => {
    const S = converge(initDv(Nodes, Links), 'off')
    expect(row(S, 'A')).toEqual({ A: [0, null], B: [6, 'E'], C: [5, 'E'], D: [3, 'E'], E: [1, 'E'] })
    expect(row(S, 'B')).toEqual({ A: [6, 'C'], B: [0, null], C: [1, 'C'], D: [3, 'C'], E: [5, 'C'] })
    expect(row(S, 'C')).toEqual({ A: [5, 'D'], B: [1, 'B'], C: [0, null], D: [2, 'D'], E: [4, 'D'] })
    expect(row(S, 'D')).toEqual({ A: [3, 'E'], B: [3, 'C'], C: [2, 'C'], D: [0, null], E: [2, 'E'] })
    expect(row(S, 'E')).toEqual({ A: [1, 'A'], B: [5, 'D'], C: [4, 'D'], D: [2, 'D'], E: [0, null] })
  })

  it('A -> C : the 8-cost path through B is rejected, the 5-cost path A-E-D-C wins with more hops', () => {
    const S = converge(initDv(Nodes, Links), 'off')
    expect(S.Tables.A.C).toEqual({ dist: 5, next: 'E' })
  })

  it('a longer offer never replaces an existing entry (reduce only)', () => {
    let R = round(initDv(Nodes, Links), 'off')
    // 첫 라운드 뒤 A 의 B 는 아직 직접 7 : E 를 거치면 1 + 8 = 9 라 바뀌지 않는다
    expect(R.S.Tables.A.B).toEqual({ dist: 7, next: 'B' })
    // 새 정보 (A 의 C) 는 B 를 거치는 8 로 먼저 만들어지고, 다음 라운드에 더 짧은 5 (E 경유) 로 줄어든다
    expect(R.S.Tables.A.C).toEqual({ dist: 8, next: 'B' })
    R = round(R.S, 'off')
    expect(R.S.Tables.A.C).toEqual({ dist: 5, next: 'E' })
  })

  it('every round only changes cells, and stops changing at convergence', () => {
    let S = initDv(Nodes, Links)
    const Counts: number[] = []
    for (let i = 0; i < 6; i++) {
      const R = round(S, 'off')
      Counts.push(R.Changed.length)
      S = R.S
    }
    expect(Counts[0]).toBeGreaterThan(0)
    expect(Counts.at(-1)).toBe(0)
  })

  it('split horizon omits entries whose next is the receiver, poison sends them as infinity', () => {
    const S = converge(initDv(Nodes, Links), 'off')
    // A 의 E 행 next 는 E, A 가 E 에게 보낼 때 E 를 거치는 entry (B · C · D · E) 가 빠진다
    expect(Object.keys(advertOf(S, 'A', 'E', 'split'))).toEqual(['A'])
    expect(advertOf(S, 'A', 'E', 'poison').C).toBe(Infinity)
    expect(advertOf(S, 'A', 'E', 'off').C).toBe(5)
  })

  it('receive : one vector at a time', () => {
    const S = initDv(Nodes, Links)
    const R = receive(S, 'E', 'A', advertOf(S, 'E', 'A', 'off'))
    expect(R.S.Tables.A.D).toEqual({ dist: 3, next: 'E' })
    expect(R.Changed).toEqual([{ node: 'A', dest: 'D' }])
  })

  it('cut link keeps stale values from other neighbors', () => {
    const S = converge(initDv(Nodes, Links), 'off')
    const R = cutLink(S, 'E', 'D')
    // E 는 D 와 직접 연결이 끊겼지만 A 가 알려 준 오래된 값 (D 3) 로 D 3 + 1 = 4 를 믿는다
    expect(R.S.Tables.E.D).toEqual({ dist: 4, next: 'A' })
  })
})

describe('dvFrames', () => {
  it('starts at initial tables and ends with a round that changes nothing', async () => {
    const { dvFrames } = await import('../dv')
    const F = dvFrames(Nodes, Links)
    expect(F[0].round).toBe(0)
    expect(F[0].Changed).toEqual([])
    expect(F.at(-1)?.Changed).toEqual([])
    expect(F.slice(1, -1).every((f) => f.Changed.length > 0)).toBe(true)
    expect(F.at(-1)?.S.Tables.A.C).toEqual({ dist: 5, next: 'E' })
  })
})
