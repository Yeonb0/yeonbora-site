import { describe, expect, it } from 'vitest'
import { subnetView } from '../subnet'

describe('subnetView : 205.16.37.39/28', () => {
  const V = subnetView('205.16.37.39', 28)!
  it('four 32 bit rows', () => {
    expect(V.ipBits).toBe('11001101000100000010010100100111')
    expect(V.maskBits).toBe('11111111111111111111111111110000')
    expect(V.firstBits).toBe('11001101000100000010010100100000')
    expect(V.lastBits).toBe('11001101000100000010010100101111')
  })
  it('text and count', () => {
    expect([V.mask, V.first, V.last, V.count]).toEqual(['255.255.255.240', '205.16.37.32', '205.16.37.47', 16])
  })
  it('bad ip or length -> null', () => {
    expect(subnetView('205.16.37', 28)).toBeNull()
    expect(subnetView('205.16.37.39', 33)).toBeNull()
  })
  it('/32 : nothing changes', () => {
    const S = subnetView('1.2.3.4', 32)!
    expect(S.firstBits).toBe(S.ipBits)
    expect(S.lastBits).toBe(S.ipBits)
    expect(S.count).toBe(1)
  })
})
