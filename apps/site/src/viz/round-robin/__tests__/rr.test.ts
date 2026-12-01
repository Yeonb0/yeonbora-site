import { describe, expect, it } from 'vitest'
import { rrCaption, schedule } from '../rr'

const Names = ['A', 'B', 'C']
const order = (T: ReturnType<typeof schedule>) => T.map((t) => Names[t.queue]).join('')

describe('schedule : Round Robin (weight 1)', () => {
  it('takes one packet from each queue in turn', () => {
    expect(order(schedule([3, 3, 3], [1, 1, 1]))).toBe('ABCABCABC')
  })
  it('skips a queue that ran out', () => {
    expect(order(schedule([1, 3, 2], [1, 1, 1]))).toBe('ABCBCB')
  })
  it('counts rounds and the packet index inside each queue', () => {
    const T = schedule([2, 1, 1], [1, 1, 1])
    expect(T.map((t) => t.round)).toEqual([1, 1, 1, 2])
    expect(T.map((t) => t.idx)).toEqual([0, 0, 0, 1])
  })
})

describe('schedule : Weighted Round Robin', () => {
  it('weight 3 sends 3 packets per turn, weight 1 sends 1', () => {
    const T = schedule([6, 3, 3], [3, 1, 1])
    expect(order(T)).toBe('AAABCAAABCBC')
    expect(T.slice(0, 5).map((t) => `${t.nth}/${t.quota}`)).toEqual(['1/3', '2/3', '3/3', '1/1', '1/1'])
  })
  it('a turn sends only what is left', () => {
    expect(order(schedule([2, 1], [3, 1]))).toBe('AAB')
  })
  it('empty or invalid weights fall back to 1', () => {
    expect(order(schedule([2, 2], [0, NaN]))).toBe('ABAB')
  })
})

describe('rrCaption', () => {
  it('describes the first scene and each turn', () => {
    const W = [3, 1, 1]
    const T = schedule([6, 3, 3], W)
    expect(rrCaption(null, false, W, Names)).toBe('flow 별 queue 에서 순서대로 하나씩')
    expect(rrCaption(null, true, W, Names)).toBe('한 바퀴에 A 3개 · B 1개 · C 1개')
    expect(rrCaption(T[0], false, W, Names)).toBe('1 바퀴 : A 에서 하나 꺼냄')
    expect(rrCaption(T[1], true, W, Names)).toBe('1 바퀴 : A (weight 3) 2번째 꺼냄')
    expect(rrCaption(T[3], true, W, Names)).toBe('1 바퀴 : B (weight 1) 1번째 꺼냄')
  })
})
