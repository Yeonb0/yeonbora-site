import { describe, expect, it } from 'vitest'
import { pollingScenes } from '../polling'

const Names = (m: boolean, a: boolean, b: boolean) => pollingScenes({ master: m, a, b }).map((s) => `${s.kind}:${s.from}>${s.to}`)

describe('pollingScenes', () => {
  it('note picture : select B, then poll A (NAK) and poll B (data)', () => {
    expect(Names(true, false, true)).toEqual([
      'sel:M>B', 'ack:B>M', 'data:M>B', 'ack:B>M',
      'poll:M>A', 'nak:A>M',
      'poll:M>B', 'data:B>M', 'ack:M>B',
    ])
  })

  it('nothing to send : both slaves answer NAK', () => {
    expect(Names(false, false, false)).toEqual(['poll:M>A', 'nak:A>M', 'poll:M>B', 'nak:B>M'])
  })

  it('slave with data answers the poll with data, master ACKs it', () => {
    expect(Names(false, true, false)).toEqual(['poll:M>A', 'data:A>M', 'ack:M>A', 'poll:M>B', 'nak:B>M'])
  })

  it('rows grow downward, one per message', () => {
    const S = pollingScenes({ master: true, a: true, b: true })
    S.forEach((s, i) => expect(s.row).toBe(i))
  })
})
