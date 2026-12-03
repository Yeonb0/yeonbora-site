import { describe, expect, it } from 'vitest'
import { caption, frames } from '../bubble'

const F = frames([5, 2, 6, 1, 4, 3])

describe('버블 정렬 단계', () => {
  it('시작 + 비교 14번 + 끝 = 16단계 (넷째 바퀴에 교환이 없어 멈춤)', () => {
    expect(F).toHaveLength(16)
  })
  it('바퀴마다 확정', () => {
    expect(F[5]).toMatchObject({ Order: [2, 5, 1, 4, 3, 6], sortedFrom: 5 })
    expect(F[9]).toMatchObject({ Order: [2, 1, 4, 3, 5, 6], sortedFrom: 4 })
    expect(F.at(-1)).toMatchObject({ Order: [1, 2, 3, 4, 5, 6], sortedFrom: 0, end: true })
  })
  it('시작 단계', () => {
    expect(F[0]).toMatchObject({ Order: [5, 2, 6, 1, 4, 3], j: -1, before: null, swapped: false, sortedFrom: 6, end: false })
  })
  it('문장', () => {
    expect(caption(F[0], 0)).toBe('5, 2, 6, 1, 4, 3을 정렬합니다. 이웃한 두 칸을 비교해 큰 값을 뒤로 보냅니다.')
    expect(caption(F[1], 1)).toBe('5와 2를 비교합니다. 5가 더 크니 자리를 바꿉니다.')
    expect(caption(F[2], 2)).toBe('5와 6을 비교합니다. 순서가 맞아 그대로 둡니다.')
    expect(caption(F[5], 5)).toBe('6과 3을 비교합니다. 6이 더 크니 자리를 바꿉니다. 6이 제자리에 놓였습니다.')
    expect(caption(F.at(-1)!, 15)).toBe('한 바퀴 동안 바꾼 것이 없어 정렬이 끝났습니다.')
  })
})
