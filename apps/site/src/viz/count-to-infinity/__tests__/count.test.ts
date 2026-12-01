import { describe, expect, it } from 'vitest'
import { ctiFrames } from '../count'

const A = (F: ReturnType<typeof ctiFrames>[number], n: string) => [F.S.Tables[n].A.dist, F.S.Tables[n].A.next]

describe('ctiFrames : off', () => {
  const F = ctiFrames({ linkAC: 25, mode: 'off' })

  it('before the cut C reaches A through B (2), as in Routing-17', () => {
    expect(F[0].kind).toBe('start')
    expect(A(F[0], 'B')).toEqual([1, 'A'])
    expect(A(F[0], 'C')).toEqual([2, 'B'])
  })

  it('right after the cut B believes A is reachable through C (3)', () => {
    expect(F[1].kind).toBe('cut')
    expect(A(F[1], 'B')).toEqual([3, 'C'])
    expect(A(F[1], 'C')).toEqual([2, 'B'])
  })

  it('B and C raise each other : C 4 (Routing-18), B 5 (Routing-19), 6, 7 ...', () => {
    expect(F[2]).toMatchObject({ from: 'B', to: 'C' })
    expect(A(F[2], 'C')).toEqual([4, 'B'])
    expect(F[3]).toMatchObject({ from: 'C', to: 'B' })
    expect(A(F[3], 'B')).toEqual([5, 'C'])
    expect(A(F[4], 'C')).toEqual([6, 'B'])
  })

  it('cost keeps rising until 25, where C takes the direct A - C link', () => {
    const Last = F.at(-1)!
    expect(A(Last, 'C')).toEqual([25, 'A'])
    expect(A(Last, 'B')).toEqual([26, 'C'])
    // 25 가 처음 나오는 장면 : B 의 A 행이 25
    expect(F.some((f) => f.S.Tables.B.A.dist === 25)).toBe(true)
    // 그 전까지는 값이 하나씩 계속 오른다
    const Costs = F.slice(1).map((f) => Math.max(f.S.Tables.B.A.dist, f.S.Tables.C.A.dist))
    for (let i = 1; i < Costs.length; i++) expect(Costs[i]).toBeGreaterThanOrEqual(Costs[i - 1])
  })

  it('a smaller A - C link ends sooner', () => {
    expect(ctiFrames({ linkAC: 6, mode: 'off' }).length).toBeLessThan(F.length)
    expect(A(ctiFrames({ linkAC: 6, mode: 'off' }).at(-1)!, 'C')).toEqual([6, 'A'])
  })
})

describe('ctiFrames : split horizon', () => {
  for (const mode of ['split', 'poison'] as const) {
    it(`${mode} : B learns nothing wrong, C goes straight to the direct link`, () => {
      const F = ctiFrames({ linkAC: 25, mode })
      // 끊긴 직후 B 는 A 로 가는 길이 없다
      expect(A(F[1], 'B')).toEqual([Infinity, null])
      expect(F.length).toBeLessThanOrEqual(5)
      expect(A(F.at(-1)!, 'C')).toEqual([25, 'A'])
      expect(A(F.at(-1)!, 'B')).toEqual([26, 'C'])
    })
  }

  it('poison reverse sends the A row as infinity', () => {
    const F = ctiFrames({ linkAC: 25, mode: 'poison' })
    expect(F[2].advertA === undefined || F[2].advertA === Infinity).toBe(true)
  })
})
