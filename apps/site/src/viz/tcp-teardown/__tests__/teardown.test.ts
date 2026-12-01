import { describe, expect, it } from 'vitest'
import { bandFill, newRange } from '../../tcp-handshake/timeline'
import { buildTeardown } from '../teardown'

describe('buildTeardown', () => {
  it('basic : FIN → ACK + FIN → ACK (3 segments)', () => {
    const D = buildTeardown('기본')
    expect(D.Segs.map((s) => `${s.from}:${s.label}`)).toEqual(['client:FIN', 'server:ACK + FIN', 'client:ACK'])
    expect(D.Band).toBeUndefined()
    expect(D.Scenes.at(-1)?.done).toBe(true)
  })

  it('half-close : ACK first, one-way data, FIN later, then the client ACK', () => {
    const D = buildTeardown('half-close')
    expect(D.Segs.map((s) => `${s.from}:${s.label}`)).toEqual([
      'client:FIN',
      'server:ACK',
      'server:data',
      'server:data',
      'server:FIN',
      'client:ACK',
    ])
    // data 구간 : ACK 다음부터 server FIN 까지
    expect(D.Band).toMatchObject({ from: 1, to: 4 })
    expect(D.Segs.filter((s) => s.kind === 'data').every((s) => s.from === 'server')).toBe(true)
  })

  it('half-close : the data scene adds two segments at once, the others one', () => {
    const D = buildTeardown('half-close')
    expect(D.Scenes.map((_, k) => newRange(D.Scenes, k))).toEqual([[0, 1], [1, 2], [2, 4], [4, 5], [5, 6]])
  })

  it('half-close : the band fills while the one-way data goes and is full at the server FIN', () => {
    const D = buildTeardown('half-close')
    expect(D.Scenes.map((s) => bandFill(D.Band, s.upto))).toEqual([0, 0, 2 / 3, 1, 1])
  })
})
