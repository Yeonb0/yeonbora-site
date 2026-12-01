import { describe, expect, it } from 'vitest'
import { AllAS, kindOf, mayExport, policyFrames } from '../policy'

const say = (m: { from: number; to: number; status: string }) => `${m.from}>${m.to} ${m.status}`

describe('export table (BGP Policy note)', () => {
  it('to Customer : every link', () => {
    for (const l of ['self', 'customer', 'peer', 'provider'] as const) expect(mayExport(l, 'customer')).toBe(true)
  })
  it('to Peer and to Provider : customer links only (and what I originate)', () => {
    for (const to of ['peer', 'provider'] as const) {
      expect(mayExport('customer', to)).toBe(true)
      expect(mayExport('self', to)).toBe(true)
      expect(mayExport('peer', to)).toBe(false)
      expect(mayExport('provider', to)).toBe(false)
    }
  })
  it('relations of the Tier figure', () => {
    expect(kindOf(100, 10)).toBe('customer')
    expect(kindOf(10, 100)).toBe('provider')
    expect(kindOf(10, 11)).toBe('peer')
    expect(kindOf(100, 200)).toBe('peer')
  })
})

describe('policyFrames from AS 1', () => {
  const F = policyFrames(1)

  it('goes up to the provider, across the peer, then only down', () => {
    expect(F.map((f) => f.Msgs.map(say))).toEqual([
      [],
      ['1>10 sent'],
      ['10>11 sent', '10>100 sent'],
      ['100>11 sent', '100>200 sent', '11>2 sent', '11>12 blocked', '11>100 blocked'],
      ['200>12 sent', '200>13 sent'],
      ['12>3 sent', '12>11 blocked', '12>13 blocked', '13>4 sent', '13>12 blocked'],
    ])
  })

  it('wave 2 : a route learned from a customer goes to a peer and a provider', () => {
    expect(F[2].Msgs.map(say)).toEqual(['10>11 sent', '10>100 sent'])
  })

  it('wave 3 : a route learned from a peer is held back from the peer and the provider', () => {
    const W = F[3].Msgs.map(say)
    expect(W).toContain('11>12 blocked')
    expect(W).toContain('11>100 blocked')
    expect(W).toContain('11>2 sent')
    expect(W).toContain('100>200 sent')
  })

  it('last wave : the two peers 12 and 13 do not pass the provider route to each other', () => {
    const W = F.at(-1)!.Msgs.map(say)
    expect(W).toContain('12>13 blocked')
    expect(W).toContain('13>12 blocked')
    expect(W).toContain('12>3 sent')
    expect(W).toContain('13>4 sent')
  })

  it('priority customer > peer > provider : 11 keeps the peer route from 10, not the provider route from 100', () => {
    const B = F.at(-1)!.Best[11]!
    expect(B.learned).toBe('peer')
    expect(B.via).toBe(10)
  })

  it('every AS ends with a route, and no route goes down and then back up', () => {
    const L = F.at(-1)!
    expect(AllAS.every((n) => L.Best[n] !== null)).toBe(true)
    // 한 번 내려가기 시작하면 다시 올라가기 X : 경로를 출발 쪽에서 거슬러 따라가며 방향을 본다
    for (const n of AllAS) {
      const Path = [n, ...L.Best[n]!.path].reverse()
      let Down = false
      for (let i = 0; i + 1 < Path.length; i++) {
        const k = kindOf(Path[i], Path[i + 1])
        if (k === 'customer') Down = true
        else if (Down) expect.fail(`${Path.join(' ')} goes up after going down`)
      }
    }
  })
})

describe('policyFrames from other AS', () => {
  it('AS 2 reaches AS 4 only through the top (2 11 100 200 13 4)', () => {
    const L = policyFrames(2).at(-1)!
    expect([4, ...L.Best[4]!.path].join(' ')).toBe('4 13 200 100 11 2')
  })
  it('a Tier 1 origin : customers get it from their provider, the peer Tier 1 gets it as peer', () => {
    const L = policyFrames(100).at(-1)!
    expect(L.Best[200]!.learned).toBe('peer')
    expect(L.Best[10]!.learned).toBe('provider')
  })
})
