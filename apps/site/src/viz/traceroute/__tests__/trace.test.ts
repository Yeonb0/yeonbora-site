import { describe, expect, it } from 'vitest'
import { remainingTtl, traceFrames } from '../trace'

describe('traceFrames', () => {
  const F = traceFrames(2)

  it('TTL grows 1 -> 2 -> 3, three scenes each (send, expire, reply)', () => {
    expect(F).toHaveLength(9)
    expect(F.map((f) => f.ttl)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3])
    expect(F.map((f) => f.kind).slice(0, 3)).toEqual(['send', 'expire', 'reply'])
  })

  it('packet stops one hop further each time', () => {
    const Stops = F.filter((f) => f.kind === 'expire').map((f) => f.data.at)
    expect(Stops).toEqual([1, 2, 3])
  })

  it('routers answer time exceeded, the last hop answers destination unreachable', () => {
    const Replies = F.filter((f) => f.kind === 'reply').map((f) => f.response)
    expect(Replies).toEqual(['exceeded', 'exceeded', 'unreachable'])
  })

  it('the reply chip ends at the source and the path is found hop by hop', () => {
    const Replies = F.filter((f) => f.kind === 'reply')
    expect(Replies.every((f) => f.icmp.at === 0 && f.icmp.show)).toBe(true)
    expect(Replies.map((f) => f.found)).toEqual([2, 3, 4])
    expect(F[0].found).toBe(1)
  })

  it('remaining TTL : 0 at a router that drops it, 1 when it reaches the destination', () => {
    expect(remainingTtl(1, 1, 2)).toBe(0)
    expect(remainingTtl(2, 2, 2)).toBe(0)
    expect(remainingTtl(3, 3, 2)).toBe(1)
  })

  it('works for other path lengths', () => {
    expect(traceFrames(1)).toHaveLength(6)
    expect(traceFrames(4)).toHaveLength(15)
  })
})
