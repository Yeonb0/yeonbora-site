import { describe, expect, it } from 'vitest'
import { caption, frames } from '../counting'

const A = [2, 5, 3, 0, 2, 3, 0, 3]
const F = frames(A, 5)

describe('계수 정렬 단계', () => {
  it('19단계', () => {
    expect(F).toHaveLength(19)
  })
  it('시작 · 세기 · 누적합', () => {
    expect(F[0]).toMatchObject({ phase: 'start', i: -1, to: -1, Count: [0, 0, 0, 0, 0, 0] })
    expect(F[0].Out).toEqual(Array(8).fill(null))
    expect(F[8].Count).toEqual([2, 0, 2, 3, 0, 1])
    expect(F[9]).toMatchObject({ phase: 'prefix', i: -1, to: -1, Count: [2, 2, 4, 7, 7, 8] })
  })
  it('뒤에서부터 놓기', () => {
    expect(F.slice(10, 18).map((f) => [f.i, f.to])).toEqual([[7, 6], [6, 1], [5, 5], [4, 3], [3, 0], [2, 4], [1, 7], [0, 2]])
    expect(F.at(-1)!.Out).toEqual([0, 0, 2, 2, 3, 3, 3, 5])
    expect(F.at(-1)).toMatchObject({ phase: 'end', i: -1, to: -1 })
  })
  it('문장', () => {
    expect(caption(F[0], 0, A)).toBe('값이 0 ~ 5인 배열을 정렬합니다. 먼저 값마다 몇 번 나오는지 C에 셉니다.')
    expect(caption(F[1], 1, A)).toBe('0번 칸 값 2를 세어 C[2]를 1로 늘립니다.')
    expect(caption(F[8], 8, A)).toBe('7번 칸 값 3을 세어 C[3]을 3으로 늘립니다.')
    expect(caption(F[9], 9, A)).toBe('C를 누적합으로 바꿉니다. 이제 뒤에서부터 C[v] - 1 자리에 놓습니다.')
    expect(caption(F[10], 10, A)).toBe('7번 칸 값 3을 출력 6번 자리에 놓고 C[3]을 6으로 줄입니다.')
    expect(caption(F[11], 11, A)).toBe('6번 칸 값 0을 출력 1번 자리에 놓고 C[0]을 1로 줄입니다.')
    expect(caption(F.at(-1)!, 18, A)).toBe('정렬이 끝났습니다. 같은 값은 원래 순서대로 놓였습니다.')
  })
})
