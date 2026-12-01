import { describe, expect, it } from 'vitest'
import { distance, frames, xor } from '../distance'

describe('distance (원문 예)', () => {
  it.each([
    ['000', '000', 0],
    ['000', '011', 2],
    ['0100', '0010', 2],
    ['10101', '11110', 3],
  ])('d(%s, %s) = %i', (a, b, d) => {
    expect(distance(a, b)).toBe(d)
    expect(xor(a, b).split('1').length - 1).toBe(d)
  })
  it('throws on different length or bad chars', () => {
    expect(() => distance('01', '011')).toThrow()
    expect(() => distance('0a', '01')).toThrow()
  })
})

describe('frames', () => {
  it('start, one scan per bit, done', () => {
    const F = frames('10101', '11110')
    expect(F).toHaveLength(7)
    expect(F[0]).toEqual({ kind: 'start', pos: -1, xor: '', count: 0 })
    expect(F[1]).toEqual({ kind: 'scan', pos: 0, xor: '0', count: 0 })
    expect(F[2]).toEqual({ kind: 'scan', pos: 1, xor: '01', count: 1 })
    expect(F[5]).toEqual({ kind: 'scan', pos: 4, xor: '01011', count: 3 })
    expect(F[6]).toEqual({ kind: 'done', pos: 5, xor: '01011', count: 3 })
  })
})
