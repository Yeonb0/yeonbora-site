import { describe, expect, it } from 'vitest'
import { walsh } from '../../walsh-table/walsh'
import { channel, encodeBit, nextBit, recover, spread, toBit, type Bit } from '../cdma'

const Codes = walsh(4)

describe('encodeBit (note : 0 -> -1, 1 -> +1, silent -> 0)', () => {
  it('maps bits to levels', () => {
    expect(encodeBit(0)).toBe(-1)
    expect(encodeBit(1)).toBe(1)
    expect(encodeBit(null)).toBe(0)
  })
})

describe('note picture : station bits 0, 0, silent, 1', () => {
  const Bits: Bit[] = [0, 0, null, 1]

  it('d x c per station', () => {
    expect(spread(Bits[0], Codes[0])).toEqual([-1, -1, -1, -1])
    expect(spread(Bits[1], Codes[1])).toEqual([-1, 1, -1, 1])
    expect(spread(Bits[2], Codes[2])).toEqual([0, 0, 0, 0])
    expect(spread(Bits[3], Codes[3])).toEqual([1, -1, -1, 1])
  })

  it('the common channel carries the sum [-1 -1 -3 +1]', () => {
    expect(channel(Bits, Codes)).toEqual([-1, -1, -3, 1])
  })

  it('each receiver multiplies by its code and divides by 4', () => {
    const Ch = channel(Bits, Codes)
    expect(Codes.map((c) => recover(Ch, c))).toEqual([-1, -1, 0, 1])
    expect(Codes.map((c) => toBit(recover(Ch, c)))).toEqual(Bits)
  })

  it('station 2 : -4 / 4 = -1 -> bit 0 (note picture)', () => {
    const Ch = channel(Bits, Codes)
    expect(Ch.reduce((s, v, i) => s + v * Codes[1][i], 0)).toBe(-4)
  })
})

describe('every combination is recovered exactly', () => {
  it('3^4 states', () => {
    const States: Bit[] = [0, 1, null]
    for (const a of States)
      for (const b of States)
        for (const c of States)
          for (const d of States) {
            const Bits = [a, b, c, d]
            const Ch = channel(Bits, Codes)
            expect(Codes.map((code) => toBit(recover(Ch, code)))).toEqual(Bits)
          }
  })
})

describe('nextBit cycles 0 -> 1 -> silent -> 0', () => {
  it('cycles', () => {
    expect(nextBit(0)).toBe(1)
    expect(nextBit(1)).toBeNull()
    expect(nextBit(null)).toBe(0)
  })
})
