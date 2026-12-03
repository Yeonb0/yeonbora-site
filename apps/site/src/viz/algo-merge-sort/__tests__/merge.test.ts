import { describe, expect, it } from 'vitest'
import { caption, frames, Start } from '../merge'

const F = frames([5, 2, 7, 1, 6, 3, 8, 4])

describe('병합 정렬 단계', () => {
  it('12단계', () => {
    expect(F.map((f) => f.phase)).toEqual(['start', 'split', 'split', 'split', ...Array(7).fill('merge'), 'end'])
  })
  it('시작 : 모두 줄 0, 활성 없음', () => {
    expect(F[0].Place.map(([r]) => r)).toEqual(Array(8).fill(0))
    expect(F[0]).toMatchObject({ active: [], size: 8 })
  })
  it('나누기 뒤에는 모두 줄 3', () => {
    expect(F[3].Place.every(([r]) => r === 3)).toBe(true)
    expect(F.slice(1, 4).map((f) => f.size)).toEqual([4, 2, 1])
  })
  it('첫 합치기 : 5 · 2 가 줄 2 의 0 · 1 자리로, 2 가 앞', () => {
    expect(F[4]).toMatchObject({ Left: [5], Right: [2], active: [0, 1] })
    expect(F[4].Place[1]).toEqual([2, 0])
    expect(F[4].Place[0]).toEqual([2, 1])
  })
  it('끝 : 줄 0 에 정렬된 순서', () => {
    const End = F.at(-1)!
    const Row = [...End.Place.keys()].sort((a, b) => End.Place[a][1] - End.Place[b][1]).map((id) => Start[id])
    expect(Row).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(End.Place.every(([r]) => r === 0)).toBe(true)
    expect(End.Merged.every(Boolean)).toBe(true)
  })
  it('문장', () => {
    expect(caption(F[0], 0)).toBe('8칸 배열을 정렬합니다. 먼저 한 칸이 될 때까지 반으로 나눕니다.')
    expect(caption(F[1], 1)).toBe('4칸씩 나눕니다.')
    expect(caption(F[3], 3)).toBe('한 칸씩 나눕니다. 한 칸짜리는 이미 정렬되어 있습니다.')
    expect(caption(F[4], 4)).toBe('왼쪽 5와 오른쪽 2를 앞에서부터 비교하며 합칩니다 : 2, 5')
    expect(caption(F[8], 8)).toBe('왼쪽 2, 5와 오른쪽 1, 7을 앞에서부터 비교하며 합칩니다 : 1, 2, 5, 7')
    expect(caption(F.at(-1)!, 11)).toBe('정렬이 끝났습니다 : 1, 2, 3, 4, 5, 6, 7, 8')
  })
  it('다른 입력도 끝 문장을 단계에서 계산', () => {
    const G = frames([3, 1, 2, 3])
    const End = G.at(-1)!
    expect(End.Place.every(([r]) => r === 0)).toBe(true)
    expect(caption(End, G.length - 1)).toBe('정렬이 끝났습니다 : 1, 2, 3, 3')
  })
})
