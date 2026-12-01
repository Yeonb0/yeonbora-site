import { describe, expect, it } from 'vitest'
import { encode4b5b, frontBackOk, maxZeroRun, Nibbles, splitNibbles } from '../fourb'

describe('4B5B 표', () => {
  it('4 bit 16개가 서로 다른 5 bit 로 바뀐다', () => {
    expect(Nibbles).toHaveLength(16)
    expect(Nibbles[0]).toBe('0000')
    expect(Nibbles[15]).toBe('1111')
    expect(Nibbles).toEqual([...Nibbles].sort())
    expect(new Set(Nibbles.map(encode4b5b)).size).toBe(16)
    expect(encode4b5b('0000')).toBe('11110')
    expect(encode4b5b('0001')).toBe('01001')
    expect(encode4b5b('1111')).toBe('11101')
  })
  it('잘못된 입력은 Error', () => {
    expect(() => encode4b5b('01')).toThrow('4 bit')
  })
})

describe('frontBackOk : 앞 둘 중 1, 뒤 셋 중 1', () => {
  it('노트 예 : 01001 (O) / 00111 (X)', () => {
    expect(frontBackOk('01001')).toBe(true)
    expect(frontBackOk('00111')).toBe(false)
  })
  it('표의 16 code 는 모두 조건을 만족한다', () => {
    for (const n of Nibbles) expect(frontBackOk(encode4b5b(n)), n).toBe(true)
  })
})

describe('maxZeroRun', () => {
  it('가장 긴 0 연속 길이', () => {
    expect(maxZeroRun('0000')).toBe(4)
    expect(maxZeroRun('11110')).toBe(1)
    expect(maxZeroRun('10100')).toBe(2)
    expect(maxZeroRun('111')).toBe(0)
  })
  it('code 를 이어 붙여도 0 이 4개 이상 연속하지 않는다', () => {
    for (const a of Nibbles) for (const b of Nibbles) expect(maxZeroRun(encode4b5b(a) + encode4b5b(b))).toBeLessThanOrEqual(3)
  })
})

describe('splitNibbles', () => {
  it('4 bit 씩 자르고 모자라는 끝은 버린다', () => {
    expect(splitNibbles('00001111')).toEqual(['0000', '1111'])
    expect(splitNibbles('000011')).toEqual(['0000'])
  })
})
