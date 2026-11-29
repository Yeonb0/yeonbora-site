import { describe, expect, it } from 'vitest'
import { fmt, parseVecs, project } from '../vec'

describe('vec', () => {
  it('projects b onto a (1편 예 : a = (1,2,3), b = (1,2,2))', () => {
    const P = project([1, 2, 2], [1, 2, 3])
    expect(P.map((x) => x * 14)).toEqual([11, 22, 33].map((x) => expect.closeTo(x, 9)))
  })
  it('zero vector a gives zero', () => {
    expect(project([1, 2], [0, 0])).toEqual([0, 0])
  })
  it('parses vectors', () => {
    expect(parseVecs('1,1,0 / 1,1,1')).toEqual([
      [1, 1, 0],
      [1, 1, 1],
    ])
    expect(() => parseVecs('1,a')).toThrow()
    expect(() => parseVecs('1,2 / 1,2,3')).toThrow()
  })
  it('formats numbers', () => {
    expect(fmt(1.5)).toBe('1.5')
    expect(fmt(-0.0001)).toBe('0')
    expect(fmt(2 / 3)).toBe('0.67')
  })
})
