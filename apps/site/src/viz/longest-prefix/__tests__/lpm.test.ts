import { describe, expect, it } from 'vitest'
import { parseIp, parsePrefix } from '../../subnet-mask/ip'
import { compareDest, pickLongest } from '../lpm'

const London = parsePrefix('194.24.0.0/19')!
const Sf = parsePrefix('194.24.12.0/22')!

describe('compareDest (note : dest 194.24.14.72)', () => {
  const Dest = parseIp('194.24.14.72')!
  it('London : 19 bit match, contained', () => {
    expect(compareDest(Dest, London)).toEqual({ contained: true, matchLen: 19 })
  })
  it('San Francisco : 22 bit match, contained', () => {
    expect(compareDest(Dest, Sf)).toEqual({ contained: true, matchLen: 22 })
  })
})

describe('compareDest : not contained', () => {
  it('194.24.2.5 differs from the SF prefix at bit 20 (0-based)', () => {
    expect(compareDest(parseIp('194.24.2.5')!, Sf)).toEqual({ contained: false, matchLen: 20 })
  })
  it('194.24.40.1 is outside London /19', () => {
    expect(compareDest(parseIp('194.24.40.1')!, London)).toEqual({ contained: false, matchLen: 18 })
  })
})

describe('pickLongest', () => {
  it('both contain -> San Francisco, with the reason', () => {
    expect(pickLongest([London, Sf], parseIp('194.24.14.72')!)).toEqual({ index: 1, contained: [0, 1] })
  })
  it('only London contains', () => {
    expect(pickLongest([London, Sf], parseIp('194.24.2.5')!)).toEqual({ index: 0, contained: [0] })
  })
  it('neither', () => {
    expect(pickLongest([London, Sf], parseIp('194.24.40.1')!)).toEqual({ index: -1, contained: [] })
  })
})
