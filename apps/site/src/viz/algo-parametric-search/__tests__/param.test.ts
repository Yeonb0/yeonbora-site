import { describe, expect, it } from 'vitest'
import { caption, frames, markMid } from '../param'

const F = frames([9, 7, 4], 6, 9)

describe('매개 변수 탐색 단계', () => {
  it('시작 + 판정 4번 + 끝 = 6단계', () => {
    expect(F).toHaveLength(6)
  })
  it('시작 단계', () => {
    expect(F[0]).toMatchObject({ lo: 1, hi: 9, mid: -1, pieces: 0, ok: null, best: 0, end: false })
    expect(F[0].Known).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0])
  })
  it('mid · 조각 · 판정', () => {
    expect(F.slice(1, 5).map((f) => [f.mid, f.pieces, f.ok])).toEqual([[5, 2, false], [2, 9, true], [3, 6, true], [4, 4, false]])
    expect(F.at(-1)).toMatchObject({ best: 3, end: true, mid: -1, ok: null })
  })
  it('단조성으로 칠한다', () => {
    expect(F[1].Known).toEqual([0, 0, 0, 0, -1, -1, -1, -1, -1])
    expect(F[2].Known).toEqual([1, 1, 0, 0, -1, -1, -1, -1, -1])
    expect(F.at(-1)!.Known).toEqual([1, 1, 1, -1, -1, -1, -1, -1, -1])
  })
  it('lo · hi 는 판정 뒤에 남는 범위', () => {
    expect(F.slice(1).map((f) => [f.lo, f.hi])).toEqual([[1, 4], [3, 4], [4, 4], [4, 3], [4, 3]])
  })
  it('문장', () => {
    const L = [9, 7, 4]
    expect(caption(F[0], 0, L, 6)).toBe('통나무 9, 7, 4를 같은 길이로 잘라 6조각 이상 얻는 가장 긴 길이를 찾습니다. 범위는 1 ~ 9입니다.')
    expect(caption(F[1], 1, L, 6)).toBe('길이 5로 자르면 2조각입니다. 6조각보다 적으니 5 이상은 모두 안 됩니다. 1 ~ 4로 좁힙니다.')
    expect(caption(F[2], 2, L, 6)).toBe('길이 2로 자르면 9조각입니다. 6조각 이상이니 2 이하는 모두 됩니다. 3 ~ 4로 좁힙니다.')
    expect(caption(F[3], 3, L, 6)).toBe('길이 3으로 자르면 6조각입니다. 6조각 이상이니 3 이하는 모두 됩니다. 4로 좁힙니다.')
    expect(caption(F[4], 4, L, 6)).toBe('길이 4로 자르면 4조각입니다. 6조각보다 적으니 4 이상은 모두 안 됩니다. 남은 후보가 없습니다.')
    expect(caption(F[5], 5, L, 6)).toBe('범위가 비었습니다. 6조각 이상 얻는 가장 긴 길이는 3입니다.')
  })
  it('markMid : 숨은 금은 나타날 자리 · 사라진 자리에 둔다', () => {
    const L = [9, 7, 4]
    expect(markMid(F, 1, 0, 1, L)).toBe(2)
    expect(markMid(F, 1, 0, 0, L)).toBe(5)
    expect(markMid(F, 5, 0, 1, L)).toBe(4)
    expect(markMid(F, 5, 0, 3, L)).toBe(2)
  })
})
