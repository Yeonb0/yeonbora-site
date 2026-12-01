import { describe, expect, it } from 'vitest'
import { parityOf, recoverFrames, smallWriteFrames, xorBits } from '../parity'

describe('parity', () => {
  it('책 예 : 0011 → 0, 0100 → 1 (한 행의 1 은 짝수 개)', () => {
    expect(xorBits('0', '0', '1', '1')).toBe('0')
    expect(xorBits('0', '1', '0', '0')).toBe('1')
  })
  it('책 4비트 블록 예', () => {
    expect(parityOf(['00', '10', '11', '10'])).toBe('11')
    expect(parityOf(['10', '01', '00', '01'])).toBe('10')
  })
  it('길이가 다르거나 비트가 아니면 오류', () => {
    expect(() => xorBits('01', '1')).toThrow()
    expect(() => xorBits('0a')).toThrow()
  })
})

describe('recoverFrames', () => {
  const D = ['1011', '0100', '1110', '0010']
  it('정상 → 고장 → 비트마다 복구', () => {
    const F = recoverFrames(D, 2)
    expect(F).toHaveLength(2 + 4)
    expect(F[0].failed).toBe(-1)
    expect(F[1].data[2]).toBe('????')
    expect(F[2].data[2]).toBe('1???')
    expect(F.at(-1)?.data).toEqual(D)
  })
  it('복구 식은 나머지 비트와 패리티의 XOR', () => {
    const F = recoverFrames(['1', '0', '1', '0'], 2)
    // 나머지 1 0 0 + 패리티 0 → 1
    expect(F[2].eq).toBe('1 ⊕ 0 ⊕ 0 ⊕ 0 = 1')
  })
  it('어느 디스크가 고장나도 원래 값', () => {
    for (let k = 0; k < 4; k++) expect(recoverFrames(D, k).at(-1)?.data).toEqual(D)
  })
})

describe('smallWriteFrames', () => {
  const D = ['1011', '0100', '1110', '0010']
  it('감산적 : P_new = (C_old ⊕ C_new) ⊕ P_old 가 전체 XOR 과 같다', () => {
    const F = smallWriteFrames(D, 1, '1111')
    const After = D.map((d, i) => (i === 1 ? '1111' : d))
    expect(F.at(-1)?.parity).toBe(parityOf(After))
    expect(F.at(-1)?.data).toEqual(After)
  })
  it('I/O 는 읽기 2 + 쓰기 2', () => {
    expect(smallWriteFrames(D, 0, '0000').map((f) => f.io)).toEqual([0, 2, 2, 4])
  })
})
