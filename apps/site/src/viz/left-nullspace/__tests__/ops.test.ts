import { describe, expect, it } from 'vitest'
import { frames, mul, NoteA, NoteSteps, rank, split } from '../ops'

describe('left-nullspace ops', () => {
  const F = frames(NoteA, NoteSteps)
  const { R, E } = split(F[F.length - 1].M, 4)

  it('필기의 중간 결과와 같음', () => {
    expect(F[1].M).toEqual([
      [1, 2, 3, 1, 1, 0, 0],
      [0, -1, -1, 0, -1, 1, 0],
      [0, 0, 0, 0, -1, 0, 1],
    ])
    expect(F[2].M[0]).toEqual([1, 0, 1, 1, -1, 2, 0])
  })

  it('[R | E] 가 필기와 같음', () => {
    expect(R).toEqual([
      [1, 0, 1, 1],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
    ])
    expect(E).toEqual([
      [-1, 2, 0],
      [1, -1, 0],
      [-1, 0, 1],
    ])
  })

  it('EA = R', () => {
    expect(mul(E, NoteA)).toEqual(R)
  })

  it('E 의 마지막 (m - r) 행은 왼쪽 영공간에 있음', () => {
    const r = rank(R)
    expect(r).toBe(2)
    for (const y of E.slice(r)) expect(mul([y], NoteA)).toEqual([[0, 0, 0, 0]])
  })

  it('바뀐 행을 기록함', () => {
    expect(F[1].changed).toEqual([1, 2])
    expect(F[3].ops).toEqual(['D2(-1)'])
  })
})
