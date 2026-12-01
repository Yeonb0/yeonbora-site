import { describe, expect, it } from 'vitest'
import { cumulativeAckScenes } from '../cumack'

const Names = (total: number, window: number, lostAck: number) =>
  cumulativeAckScenes({ total, window, lostAck }).map((f) => `${f.kind}${f.kind === 'send' || f.kind === 'recv' ? f.frame : f.ack}`)

describe('cumulativeAckScenes', () => {
  it('note picture : ACK 2 lost, ACK 3 arrives and the window moves two cells', () => {
    expect(Names(4, 4, 2)).toEqual(['send0', 'send1', 'send2', 'send3', 'recv0', 'ack1', 'recv1', 'ackLost2', 'recv2', 'ack3', 'recv3', 'ack4'])
    const F = cumulativeAckScenes({ total: 4, window: 4, lostAck: 2 })
    const Lost = F.find((f) => f.kind === 'ackLost')!
    expect(Lost).toMatchObject({ sf: 1, rn: 2 })
    const Ack3 = F.find((f) => f.kind === 'ack' && f.ack === 3)!
    expect(Ack3).toMatchObject({ sf: 3, moved: 2 })
    expect(F.at(-1)).toMatchObject({ sf: 4, sn: 4, rn: 4, inflight: [] })
  })

  it('no loss : every ACK moves the window by one', () => {
    const F = cumulativeAckScenes({ total: 4, window: 4, lostAck: -1 })
    expect(F.filter((f) => f.kind === 'ack').map((f) => f.moved)).toEqual([1, 1, 1, 1])
  })

  it('window slides on and sends the next frame after an ACK', () => {
    expect(Names(6, 3, -1).slice(0, 7)).toEqual(['send0', 'send1', 'send2', 'recv0', 'ack1', 'send3', 'recv1'])
  })

  it('a lost ACK that is the last one is ignored (nothing later recovers it)', () => {
    expect(cumulativeAckScenes({ total: 3, window: 3, lostAck: 3 }).some((f) => f.kind === 'ackLost')).toBe(false)
  })

  it('lost ACK 1 is recovered by ACK 2', () => {
    const F = cumulativeAckScenes({ total: 3, window: 2, lostAck: 1 })
    expect(F.find((f) => f.kind === 'ack' && f.ack === 2)).toMatchObject({ moved: 2, sf: 2 })
  })

  it('window must be at least 2', () => {
    expect(() => cumulativeAckScenes({ total: 4, window: 1, lostAck: 2 })).toThrow()
  })
})
