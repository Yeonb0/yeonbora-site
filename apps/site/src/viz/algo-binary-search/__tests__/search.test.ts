import { describe, expect, it } from 'vitest'
import { caption, frames, pointerCol } from '../search'

const A = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 91]

describe('이분 탐색 단계', () => {
  it('72 : 시작 + 비교 4번, 마지막이 찾음', () => {
    const F = frames(A, 72)
    expect(F.map((f) => f.mid)).toEqual([-1, 5, 8, 10, 9])
    expect(F.map((f) => f.cmp)).toEqual([null, 'less', 'less', 'greater', 'equal'])
    expect(F.at(-1)).toMatchObject({ lo: 9, hi: 9, end: true })
  })
  it('40 : 없으면 빈 범위로 끝', () => {
    const F = frames(A, 40)
    expect(F.map((f) => f.mid)).toEqual([-1, 5, 8, 6, 7, -1])
    expect(F.at(-1)).toMatchObject({ lo: 7, hi: 6, cmp: null, end: true })
  })
  it('맨 앞 · 맨 끝', () => {
    expect(frames(A, 2).map((f) => f.mid)).toEqual([-1, 5, 2, 0])
    expect(frames(A, 91).map((f) => f.mid)).toEqual([-1, 5, 8, 10, 11])
  })
  it('문장', () => {
    const F = frames(A, 72)
    expect(caption(F[0], 0, A, 72)).toBe('정렬된 배열에서 72를 찾습니다. 범위는 0 ~ 11번 칸입니다.')
    expect(caption(F[1], 1, A, 72)).toBe('가운데 5번 칸 23은 72보다 작으니 오른쪽 6 ~ 11번 칸만 남깁니다.')
    expect(caption(F[3], 3, A, 72)).toBe('가운데 10번 칸 81은 72보다 크니 왼쪽 9번 칸만 남깁니다.')
    expect(caption(F[4], 4, A, 72)).toBe('가운데 9번 칸에서 72를 찾았습니다. 4번 비교했습니다.')
    const G = frames(A, 40)
    expect(caption(G[4], 4, A, 40)).toBe('가운데 7번 칸 45는 40보다 크니 남은 칸이 없습니다.')
    expect(caption(G[5], 5, A, 40)).toBe('범위가 비었습니다. 40은 배열에 없습니다.')
  })
})

describe('포인터 자리', () => {
  it('숨은 포인터는 마지막으로 보인 칸에 머문다', () => {
    const G = frames(A, 40)
    expect(pointerCol(G, 5, 'mid')).toBe(7)
    expect(pointerCol(G, 5, 'lo')).toBe(7)
    expect(pointerCol(G, 5, 'hi')).toBe(7)
  })
  it('시작 단계의 mid 는 첫 비교 칸에서 나타난다', () => {
    expect(pointerCol(frames(A, 72), 0, 'mid')).toBe(5)
  })
})
