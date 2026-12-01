import { describe, expect, it } from 'vitest'
import { buildHandshake } from '../handshake'
import { bandFill, newRange } from '../timeline'

describe('buildHandshake', () => {
  it('follows the note : SYN → ACK + SYN → ACK, then connection 완료', () => {
    const D = buildHandshake()
    expect(D.Segs.map((s) => `${s.from}:${s.label}`)).toEqual(['client:SYN', 'server:ACK + SYN', 'client:ACK'])
    expect(D.Scenes.map((s) => s.upto)).toEqual([1, 2, 3])
    expect(D.Scenes.map((s) => !!s.done)).toEqual([false, false, true])
  })

  it('each scene adds exactly one segment', () => {
    const D = buildHandshake()
    expect(D.Scenes.map((_, k) => newRange(D.Scenes, k))).toEqual([[0, 1], [1, 2], [2, 3]])
  })

  it('labels can be replaced', () => {
    const D = buildHandshake({ client: 'C', server: 'S', s1: 'a', s2: 'b', s3: 'c', done: 'd' })
    expect(D.clientLabel).toBe('C')
    expect(D.Scenes[2].text).toBe('c')
    expect(D.doneText).toBe('d')
  })
})

describe('bandFill', () => {
  it('no band → 0, grows from the band start to the band end', () => {
    expect(bandFill(undefined, 3)).toBe(0)
    const B = { from: 1, to: 4, lines: [] }
    expect([1, 2, 3, 4, 5, 6].map((u) => bandFill(B, u))).toEqual([0, 0, 1 / 3, 2 / 3, 1, 1])
  })
})
