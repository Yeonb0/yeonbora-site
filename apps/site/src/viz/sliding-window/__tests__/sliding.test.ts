import { describe, expect, it } from 'vitest'
import { ack, canAck, canSend, cellKind, initState, send } from '../sliding'

const Kinds = (s: ReturnType<typeof initState>, size: number) => Array.from({ length: 16 }, (_, i) => cellKind(i, s, size))

describe('sliding window (4 bit, size 15)', () => {
  it('note picture : 0 ~ 6 outstanding, 7 ~ 14 can send, 15 outside', () => {
    const S = initState(7, 15)
    expect(S).toEqual({ sf: 0, sn: 7 })
    const K = Kinds(S, 15)
    expect(K.slice(0, 7)).toEqual(Array(7).fill('outstanding'))
    expect(K.slice(7, 15)).toEqual(Array(8).fill('ready'))
    expect(K[15]).toBe('outside')
  })

  it('ACK slides the window right by one, size stays', () => {
    let S = initState(7, 15)
    for (let i = 0; i < 3; i++) S = ack(S)
    expect(S).toEqual({ sf: 3, sn: 7 })
    const K = Kinds(S, 15)
    // window 3 .. 1 (wraps), cell 2 is left outside
    expect(K[2]).toBe('outside')
    expect(K[3]).toBe('outstanding')
    expect(K[0]).toBe('ready')
    expect(K[1]).toBe('ready')
    expect(K.filter((k) => k !== 'outside')).toHaveLength(15)
  })

  it('send is blocked when the window is full, ack when nothing is outstanding', () => {
    let S = initState(0, 4)
    expect(canAck(S)).toBe(false)
    for (let i = 0; i < 4; i++) S = send(S, 4)
    expect(canSend(S, 4)).toBe(false)
    expect(send(S, 4)).toEqual(S)
    expect(ack(initState(0, 4))).toEqual({ sf: 0, sn: 0 })
  })

  it('numbers wrap after 15', () => {
    let S = initState(15, 15)
    S = ack(S)
    S = send(S, 15)
    expect(S).toEqual({ sf: 1, sn: 16 })
    // frame 15 (number 15) is now outstanding, number 0 is the cell just left of the window
    expect(cellKind(15, S, 15)).toBe('outstanding')
    expect(cellKind(0, S, 15)).toBe('outside')
    // one more ACK and number 0 is back in the window (as frame 16)
    expect(cellKind(0, ack(S), 15)).toBe('ready')
  })

  it('initial sent count is limited by the window size', () => {
    expect(initState(9, 4)).toEqual({ sf: 0, sn: 4 })
  })
})
