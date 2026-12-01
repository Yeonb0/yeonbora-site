import { describe, expect, it } from 'vitest'
import { pathMtu, pmtuAttempts, pmtuFrames } from '../pmtu'

describe('pmtuAttempts', () => {
  it('path MTU is the smallest link MTU', () => {
    expect(pathMtu([1500, 1400, 1300])).toBe(1300)
  })

  it('shrinks on every ICMP until the packet passes all links', () => {
    expect(pmtuAttempts(1480, [1500, 1400, 1300])).toEqual([
      { size: 1480, blockedAt: 1, next: 1400 },
      { size: 1400, blockedAt: 2, next: 1300 },
      { size: 1300, blockedAt: -1 },
    ])
  })

  it('small enough from the start : one attempt', () => {
    expect(pmtuAttempts(1200, [1500, 1400, 1300])).toEqual([{ size: 1200, blockedAt: -1 }])
  })

  it('a larger first-link MTU than the packet is not a block', () => {
    expect(pmtuAttempts(1480, [1500, 1500, 1500])[0].blockedAt).toBe(-1)
  })
})

describe('pmtuFrames', () => {
  const F = pmtuFrames(1480, [1500, 1400, 1300])

  it('each blocked attempt : send, drop, icmp. the last one : send, arrive', () => {
    expect(F.map((f) => f.kind)).toEqual(['send', 'drop', 'icmp', 'send', 'drop', 'icmp', 'send', 'arrive'])
  })

  it('packet stops at the router in front of the narrow link', () => {
    expect(F[1].data.at).toBe(1)
    expect(F[4].data.at).toBe(2)
    expect(F[7].data.at).toBe(3)
  })

  it('ICMP travels back to the source and is hidden again when the next try starts', () => {
    expect(F[2].icmp).toEqual({ at: 0, show: true })
    expect(F[3].icmp.show).toBe(false)
  })

  it('sizes follow the ICMP : 1480 -> 1400 -> 1300', () => {
    expect(F.filter((f) => f.kind === 'send').map((f) => f.size)).toEqual([1480, 1400, 1300])
  })
})
