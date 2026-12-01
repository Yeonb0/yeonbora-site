import { describe, expect, it } from 'vitest'
import { ami, b8zs, hdb3, mlt3, twoB1Q } from '../multi'

// 한 bit (2B1Q 는 bit 쌍) 를 level 하나로 : AMI · MLT-3 · 치환 방식은 -1 / 0 / +1, 2B1Q 는 ±1 · ±3
describe('ami', () => {
  it('0 -> 0V, 1 -> +V · -V 교대 (처음 1 은 +V)', () => {
    expect(ami('1011')).toEqual([1, 0, -1, 1])
    expect(ami('11010')).toEqual([1, -1, 0, 1, 0])
  })
  it('잘못된 bit 는 Error', () => {
    expect(() => ami('102')).toThrow('bit')
  })
})

describe('mlt3', () => {
  it('1 이 오면 0 -> + -> 0 -> - -> 0 순서로 돈다', () => {
    expect(mlt3('1111')).toEqual([1, 0, -1, 0])
    expect(mlt3('11011')).toEqual([1, 0, 0, -1, 0])
  })
  it('0 은 앞이랑 똑같이 (처음은 0)', () => {
    expect(mlt3('0001')).toEqual([0, 0, 0, 1])
    expect(mlt3('0110')).toEqual([0, 1, 0, 0])
  })
})

describe('b8zs', () => {
  it('00000000 -> 000VB0VB : V 는 전 신호 그대로, B 는 원래 rule', () => {
    const R = b8zs('1000000001')
    expect(R.Out).toEqual([1, 0, 0, 0, 1, -1, 0, -1, 1, -1])
    expect(R.Marks).toEqual({ 4: 'V', 5: 'B', 7: 'V', 8: 'B' })
    expect(R.Subs).toEqual([{ at: 1, len: 8, Symbols: '000VB0VB' }])
  })
  it('치환 바깥은 AMI 와 같다', () => {
    const R = b8zs('1000000001')
    expect(R.Ami).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, -1])
    expect(R.Out[0]).toBe(R.Ami[0])
    expect(R.Out[9]).toBe(R.Ami[9])
  })
  it('맨 앞의 0 8개는 -V 다음으로 본다', () => {
    expect(b8zs('00000000').Out).toEqual([0, 0, 0, -1, 1, 0, 1, -1])
  })
  it('0 이 8개보다 적으면 그대로', () => {
    const R = b8zs('1000000011')
    expect(R.Out).toEqual(R.Ami)
    expect(R.Subs).toEqual([])
  })
})

describe('hdb3', () => {
  // 교재 그림 : 11 0000 1 0000 0000 0
  const Bits = '1100001000000000'
  it('직전 V 이후 1 이 짝수 -> B00V, 홀수 -> 000V', () => {
    const R = hdb3(Bits)
    expect(R.Out).toEqual([1, -1, 1, 0, 0, 1, -1, 0, 0, 0, -1, 1, 0, 0, 1, 0])
    expect(R.Subs).toEqual([
      { at: 2, len: 4, Symbols: 'B00V', ones: 2, parity: 'even' },
      { at: 7, len: 4, Symbols: '000V', ones: 1, parity: 'odd' },
      { at: 11, len: 4, Symbols: 'B00V', ones: 0, parity: 'even' },
    ])
    expect(R.Marks).toEqual({ 2: 'B', 5: 'V', 10: 'V', 11: 'B', 14: 'V' })
  })
  it('AMI 파형은 원래 bit 그대로', () => {
    expect(hdb3(Bits).Ami).toEqual(ami(Bits))
  })
  it('V 는 앞의 V 와 부호가 번갈아 나온다 (한쪽으로 치우치지 않게)', () => {
    const R = hdb3('0000000000000000')
    const Vs = Object.keys(R.Marks).filter((i) => R.Marks[Number(i)] === 'V').map((i) => R.Out[Number(i)])
    expect(Vs).toEqual([1, -1, 1, -1])
  })
  it('0 이 4개보다 적으면 그대로', () => {
    expect(hdb3('10001').Out).toEqual(ami('10001'))
  })
})

describe('twoB1Q', () => {
  it('첫 bit 0 -> 앞이랑 부호 같음, 1 -> 반대, 둘째 bit 0 -> 크기 1, 1 -> 크기 3 (앞은 +)', () => {
    expect(twoB1Q('00')).toEqual([1])
    expect(twoB1Q('01')).toEqual([3])
    expect(twoB1Q('10')).toEqual([-1])
    expect(twoB1Q('11')).toEqual([-3])
  })
  it('앞 level 의 부호를 따라간다', () => {
    expect(twoB1Q('01101100')).toEqual([3, -1, 3, 1])
    expect(twoB1Q('1100')).toEqual([-3, -1])
  })
  it('bit 가 홀수 개면 Error', () => {
    expect(() => twoB1Q('101')).toThrow('짝수')
  })
})
