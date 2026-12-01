import { describe, expect, it } from 'vitest'
import { channelRange, channelRelation, contact, nonOverlapping } from '../channels'

describe('channelRange', () => {
  it('channel 1 = 2402 ~ 2422, channel 6 = 2427 ~ 2447 MHz (노트)', () => {
    expect(channelRange(1)).toEqual([2402, 2422])
    expect(channelRange(6)).toEqual([2427, 2447])
  })
  it('channel 당 5MHz 씩 이동, 폭 20MHz', () => {
    expect(channelRange(2)[0] - channelRange(1)[0]).toBe(5)
    expect(channelRange(13)).toEqual([2462, 2482])
  })
})

describe('channelRelation', () => {
  it('channel 2 ~ 4 는 1 과 겹치고, 5 는 딱 붙고, 6 은 떨어짐', () => {
    expect([2, 3, 4].map((n) => channelRelation(1, n))).toEqual(['overlap', 'overlap', 'overlap'])
    expect(channelRelation(1, 5)).toBe('touch')
    expect(channelRelation(1, 6)).toBe('clear')
  })
  it('channel 6 기준 : 2 는 딱 붙고 3 ~ 5 는 겹침', () => {
    expect(channelRelation(6, 2)).toBe('touch')
    expect([3, 4, 5].map((n) => channelRelation(6, n))).toEqual(['overlap', 'overlap', 'overlap'])
  })
})

describe('contact', () => {
  it('겹치는 구간 또는 붙는 지점', () => {
    expect(contact(1, 3)).toEqual([2412, 2422])
    expect(contact(1, 5)).toEqual([2422, 2422])
    expect(contact(1, 6)).toBeNull()
  })
})

describe('nonOverlapping', () => {
  it('1 ~ 13 에서 겹치지 않는 채널은 1 · 6 · 11', () => {
    expect(nonOverlapping(13)).toEqual([1, 6, 11])
  })
})
