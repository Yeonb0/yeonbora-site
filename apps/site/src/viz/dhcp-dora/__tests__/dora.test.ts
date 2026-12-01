import { describe, expect, it } from 'vitest'
import { doraFrames, DoraMsgs } from '../dora'

describe('DORA', () => {
  it('four messages in order, client and server take turns', () => {
    expect(DoraMsgs.map((m) => m.name)).toEqual(['DISCOVER', 'OFFER', 'REQUEST', 'ACK'])
    expect(DoraMsgs.map((m) => m.from)).toEqual(['client', 'server', 'client', 'server'])
    expect(DoraMsgs.every((m) => m.from !== m.to)).toBe(true)
  })

  it('a client without an address broadcasts, the server answers one client', () => {
    expect(DoraMsgs.map((m) => m.cast)).toEqual(['broadcast', 'unicast', 'broadcast', 'unicast'])
  })

  it('one intro scene, then one scene per message', () => {
    const F = doraFrames()
    expect(F.map((f) => f.shown)).toEqual([0, 1, 2, 3, 4])
    expect(F[0].current).toBeNull()
    expect(F[3].current?.name).toBe('REQUEST')
  })
})
