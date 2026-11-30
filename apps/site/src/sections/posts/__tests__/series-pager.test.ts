import { describe, expect, it } from 'vitest'
import { needsPager, pageCount, pageOf, pageRange } from '../series-pager'

describe('series-pager', () => {
  it('쪽 수', () => {
    expect(pageCount(20)).toBe(4)
    expect(pageCount(7)).toBe(2)
    expect(pageCount(5)).toBe(1)
  })

  it('글이 있는 쪽', () => {
    expect(pageOf(0)).toBe(0)
    expect(pageOf(4)).toBe(0)
    expect(pageOf(5)).toBe(1)
    expect(pageOf(12)).toBe(2)
    expect(pageOf(-1)).toBe(0)
  })

  it('쪽 범위 : 마지막 쪽은 실제 글 수까지', () => {
    expect(pageRange(2, 20)).toEqual({ from: 11, to: 15 })
    expect(pageRange(1, 7)).toEqual({ from: 6, to: 7 })
  })

  it('5편 이하는 막대 없음', () => {
    expect(needsPager(5)).toBe(false)
    expect(needsPager(6)).toBe(true)
  })
})
