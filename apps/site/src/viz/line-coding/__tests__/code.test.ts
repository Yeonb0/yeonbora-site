import { describe, expect, it } from 'vitest'
import { encode } from '../code'

// 한 bit 를 반 칸 두 개로 : +1 = 위 (+V), -1 = 아래 (-V)
describe('encode', () => {
  it('NRZ-L : 0 -> +V, 1 -> -V', () => {
    expect(encode('nrz-l', '0110')).toEqual([1, 1, -1, -1, -1, -1, 1, 1])
  })
  it('NRZ-I : 1 이면 전이, 0 이면 그대로 (처음 level +V)', () => {
    expect(encode('nrz-i', '0110')).toEqual([1, 1, -1, -1, 1, 1, 1, 1])
  })
  it('Manchester : 0 은 위 -> 아래, 1 은 아래 -> 위', () => {
    expect(encode('manchester', '01')).toEqual([1, -1, -1, 1])
  })
  it('잘못된 bit 는 Error', () => {
    expect(() => encode('nrz-l', '012')).toThrow('bit')
  })
})
