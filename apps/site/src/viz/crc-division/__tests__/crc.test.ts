import { describe, expect, it } from 'vitest'
import { crc, crcDivide } from '../crc'

describe('crcDivide', () => {
  it('1001000 ÷ 1011 (원문 예)', () => {
    const R = crcDivide('1001000', '1011')
    expect(R.quotient).toBe('1010')
    expect(R.remainder).toBe('110')
    expect(R.Steps).toHaveLength(4)
    expect(R.Steps[0]).toEqual({ offset: 0, q: 1, divisor: '1011', after: '0010000' })
    expect(R.Steps[1]).toEqual({ offset: 1, q: 0, divisor: '0000', after: '0010000' })
    expect(R.Steps[2]).toEqual({ offset: 2, q: 1, divisor: '1011', after: '0000110' })
    expect(R.Steps[3]).toEqual({ offset: 3, q: 0, divisor: '0000', after: '0000110' })
  })
  it('throws on bad input', () => {
    expect(() => crcDivide('10a', '1011')).toThrow()
    expect(() => crcDivide('1001000', '0011')).toThrow()
    expect(() => crcDivide('1001000', '1')).toThrow()
    expect(() => crcDivide('10', '1011')).toThrow()
  })
})

describe('crc', () => {
  it('dataword 1001 → codeword 1001110', () => {
    const R = crc('1001', '1011')
    expect(R.dividend).toBe('1001000')
    expect(R.remainder).toBe('110')
    expect(R.codeword).toBe('1001110')
  })
  it('receiver gets 000 when nothing changed', () => {
    expect(crcDivide('1001110', '1011').remainder).toBe('000')
  })
  it('receiver gets non-zero for a single flipped bit', () => {
    for (let i = 0; i < 7; i++) {
      const W = '1001110'.split('')
      W[i] = W[i] === '1' ? '0' : '1'
      expect(crcDivide(W.join(''), '1011').remainder).not.toBe('000')
    }
  })
})
