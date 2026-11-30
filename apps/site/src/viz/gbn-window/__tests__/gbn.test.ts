import { describe, expect, it } from 'vitest'
import { gbnFrames } from '../gbn'

describe('gbnFrames', () => {
  it('no loss : sends the window, then slides one by one with each ACK', () => {
    const F = gbnFrames({ total: 4, window: 2, lost: -1 })
    expect(F.map((f) => f.kind)).toEqual(['send', 'send', 'recv', 'send', 'recv', 'send', 'recv', 'recv'])
    expect(F.at(-1)).toMatchObject({ sf: 4, sn: 4, rn: 4, inflight: [] })
  })

  it('loss : later frames are discarded, timeout resends the whole window', () => {
    const F = gbnFrames({ total: 4, window: 3, lost: 1 })
    expect(F.map((f) => `${f.kind}${f.frame ?? ''}`)).toEqual([
      'send0', 'send1', 'send2',
      'recv0', 'send3',
      'lost1', 'drop2', 'drop3',
      'timeout',
      'send1', 'send2', 'send3',
      'recv1', 'recv2', 'recv3',
    ])
    expect(F.find((f) => f.kind === 'timeout')).toMatchObject({ sf: 1, sn: 1 })
    expect(F.at(-1)).toMatchObject({ sf: 4, rn: 4 })
  })

  it('the lost frame is lost only once, and sequence numbers wrap at 2^m', () => {
    const F = gbnFrames({ total: 10, window: 3, lost: 0 })
    expect(F.filter((f) => f.kind === 'lost')).toHaveLength(1)
    expect(F.at(-1)).toMatchObject({ sf: 10, rn: 10 })
  })

  it('window must be at most 2^m - 1 (m = 3)', () => {
    expect(() => gbnFrames({ total: 4, window: 8, lost: -1 })).toThrow('window')
  })
})
