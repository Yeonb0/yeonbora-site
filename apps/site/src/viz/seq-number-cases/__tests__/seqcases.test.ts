import { describe, expect, it } from 'vitest'
import { seqCase } from '../seqcases'

describe('seqCase (Stop-and-Wait, 1 bit)', () => {
  it('case 1 : frame loss → receiver has no problem', () => {
    const E = seqCase('frame-loss')
    expect(E.map((e) => e.kind)).toEqual(['send', 'timeout', 'recv', 'ackIn'])
    expect(E[0].msg?.lost).toBe(true)
    expect(E.some((e) => e.kind === 'discard')).toBe(false)
    expect(E.map((e) => e.rn)).toEqual([0, 0, 1, 1])
    expect(E.at(-1)).toMatchObject({ sn: 1, rn: 1 })
  })

  it('case 2 : ACK lost → the resent frame 0 differs from the expected 1, so it is discarded', () => {
    const E = seqCase('ack-lost')
    expect(E.map((e) => e.kind)).toEqual(['send', 'recv', 'timeout', 'discard', 'ackIn'])
    expect(E[1].msg).toMatchObject({ label: 'ACK 1', lost: true })
    const D = E.find((e) => e.kind === 'discard')!
    expect(D).toMatchObject({ rn: 1, frame: 0 })
    expect(D.msg?.label).toBe('ACK 1')
    expect(E.at(-1)).toMatchObject({ sn: 1, rn: 1 })
  })

  it('case 3 : ACK arrives after timeout → numbers keep alternating 0 → 1 → 0', () => {
    const E = seqCase('late-ack')
    expect(E.map((e) => e.kind)).toEqual(['send', 'recv', 'timeout', 'discard', 'ackIn', 'send', 'ackIn', 'recv', 'ackIn'])
    // late ACK 1 : sender number 0 → 1
    expect(E[4]).toMatchObject({ ack: 1, sn: 1 })
    // the second ACK 1 is not the awaited ACK 0 : sender number unchanged
    expect(E[6]).toMatchObject({ ack: 1, sn: 1 })
    expect(E[7]).toMatchObject({ frame: 1, rn: 0 })
    expect(E.at(-1)).toMatchObject({ sn: 0, rn: 0 })
  })

  it('messages never end before they start', () => {
    for (const k of ['frame-loss', 'ack-lost', 'late-ack'] as const) {
      for (const e of seqCase(k)) if (e.msg) expect(e.msg.y1).toBeGreaterThan(e.msg.y0)
    }
  })
})
