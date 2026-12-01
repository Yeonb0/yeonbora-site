import { describe, expect, it } from 'vitest'
import { ack, cellState, holds, initial, send, write } from '../window'

const Total = 16

describe('send window pointers : LastByteAcked ≤ LastByteSent ≤ LastByteWritten', () => {
  it('initial state is clamped into the order', () => {
    expect(initial({ acked: 2, sent: 5, written: 9 }, Total)).toEqual({ acked: 2, sent: 5, written: 9 })
    expect(initial({ acked: 6, sent: 3, written: 4 }, Total)).toEqual({ acked: 3, sent: 3, written: 4 })
    expect(initial({ acked: 0, sent: 0, written: 99 }, Total)).toEqual({ acked: 0, sent: 0, written: Total })
  })

  it('write : the application prepares more bytes (Written moves right, up to the end)', () => {
    expect(write({ acked: 2, sent: 5, written: 9 }, 2, Total).written).toBe(11)
    expect(write({ acked: 2, sent: 5, written: 15 }, 2, Total).written).toBe(Total)
  })

  it('send : Sent moves right but never past Written', () => {
    expect(send({ acked: 2, sent: 5, written: 9 }, 2).sent).toBe(7)
    expect(send({ acked: 2, sent: 8, written: 9 }, 2).sent).toBe(9)
  })

  it('ack : Acked moves right but never past Sent (the window slides)', () => {
    expect(ack({ acked: 2, sent: 5, written: 9 }, 2).acked).toBe(4)
    expect(ack({ acked: 4, sent: 5, written: 9 }, 2).acked).toBe(5)
  })

  it('other pointers stay put', () => {
    expect(send({ acked: 2, sent: 5, written: 9 }, 2)).toEqual({ acked: 2, sent: 7, written: 9 })
    expect(ack({ acked: 2, sent: 5, written: 9 }, 2)).toEqual({ acked: 4, sent: 5, written: 9 })
  })

  it('the order holds after any sequence of buttons', () => {
    let S = initial({ acked: 2, sent: 5, written: 9 }, Total)
    const Acts = [write, send, ack, ack, send, write, send, ack, write, ack]
    for (let i = 0; i < 60; i++) {
      const Fn = Acts[(i * 7) % Acts.length]
      S = Fn === write ? write(S, 1 + (i % 3), Total) : (Fn as typeof send)(S, 1 + (i % 3))
      expect(holds(S)).toBe(true)
      expect(S.written).toBeLessThanOrEqual(Total)
    }
  })
})

describe('cellState', () => {
  it('byte i (1 ~ n) is acked, sent without ACK, written but unsent, or not yet written', () => {
    const S = { acked: 2, sent: 5, written: 9 }
    expect([1, 2, 3, 5, 6, 9, 10, 16].map((i) => cellState(S, i))).toEqual(['acked', 'acked', 'sent', 'sent', 'ready', 'ready', 'empty', 'empty'])
  })
})
