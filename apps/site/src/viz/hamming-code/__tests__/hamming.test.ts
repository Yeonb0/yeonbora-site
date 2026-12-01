import { describe, expect, it } from 'vitest'
import { covered, encode, flip, syndrome, syndromeBits } from '../hamming'

describe('covered', () => {
  it('check bit 가 덮는 위치 (원문)', () => {
    expect(covered(1)).toEqual([3, 5, 7])
    expect(covered(2)).toEqual([3, 6, 7])
    expect(covered(4)).toEqual([5, 6, 7])
  })
})

describe('encode', () => {
  it('1011 → C1 C2 D3 C4 D5 D6 D7 = 0110011 (짝수 parity)', () => {
    expect(encode('1011')).toBe('0110011')
  })
  it('0000 → 0000000, 1111 → 1111111', () => {
    expect(encode('0000')).toBe('0000000')
    expect(encode('1111')).toBe('1111111')
  })
  it('throws on bad length', () => {
    expect(() => encode('101')).toThrow()
    expect(() => encode('10a1')).toThrow()
  })
})

describe('syndrome', () => {
  it('is 0 for every valid codeword', () => {
    for (let n = 0; n < 16; n++) expect(syndrome(encode(n.toString(2).padStart(4, '0')))).toBe(0)
  })
  it('single flipped bit → its position', () => {
    for (let n = 0; n < 16; n++) {
      const W = encode(n.toString(2).padStart(4, '0'))
      for (let p = 1; p <= 7; p++) expect(syndrome(flip(W, p))).toBe(p)
    }
  })
  it('bits are [s1, s2, s4]', () => {
    expect(syndromeBits(flip('0110011', 5))).toEqual([1, 0, 1])
  })
})
