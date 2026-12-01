import { describe, expect, it } from 'vitest'
import { frames, parseBytes, stuff, unstuff } from '../stuff'

describe('parseBytes', () => {
  it('reads hex pairs split by space or comma', () => {
    expect(parseBytes('7e 41,7D')).toEqual(['7E', '41', '7D'])
  })
  it('throws on bad token', () => {
    expect(() => parseBytes('41 ZZ')).toThrow()
    expect(() => parseBytes('414')).toThrow()
  })
  it('empty text is empty list', () => {
    expect(parseBytes('  ')).toEqual([])
  })
})

describe('stuff', () => {
  it('7E → 7D 5E, 7D → 7D 5D (원문 규칙)', () => {
    expect(stuff(['41', '7E', '42', '7D', '43'])).toEqual(['41', '7D', '5E', '42', '7D', '5D', '43'])
  })
  it('5E alone stays as it is', () => {
    expect(stuff(['5E', '5D'])).toEqual(['5E', '5D'])
  })
})

describe('unstuff', () => {
  it('restores the original', () => {
    expect(unstuff(['41', '7D', '5E', '42', '7D', '5D', '43'])).toEqual(['41', '7E', '42', '7D', '43'])
  })
  it('round trip', () => {
    const D = ['7E', '7D', '7D', '5E', '7E', '00']
    expect(unstuff(stuff(D))).toEqual(D)
  })
  it('throws on a dangling or unknown escape', () => {
    expect(() => unstuff(['41', '7D'])).toThrow()
    expect(() => unstuff(['7D', '41'])).toThrow()
  })
})

describe('frames', () => {
  it('step kinds for 41 7E', () => {
    const F = frames(['41', '7E'])
    expect(F.map((f) => f.kind)).toEqual(['start', 'flag', 'copy', 'esc', 'code', 'endflag', 'restore', 'restore'])
  })
  it('ends with flag + stuffed + flag and a restored copy of the input', () => {
    const Last = frames(['41', '7E']).at(-1)!
    expect(Last.out.map((o) => o.byte)).toEqual(['7E', '41', '7D', '5E', '7E'])
    expect(Last.out.map((o) => o.kind)).toEqual(['flag', 'data', 'esc', 'code', 'flag'])
    expect(Last.rx).toEqual(['41', '7E'])
  })
  it('restore step marks the cells it reads', () => {
    const F = frames(['41', '7E'])
    expect(F[6]).toMatchObject({ rx: ['41'], rxFrom: 1, rxLen: 1 })
    expect(F[7]).toMatchObject({ rx: ['41', '7E'], rxFrom: 2, rxLen: 2 })
  })
  it('empty input has just the two flags', () => {
    expect(frames([]).map((f) => f.kind)).toEqual(['start', 'flag', 'endflag'])
  })
})
