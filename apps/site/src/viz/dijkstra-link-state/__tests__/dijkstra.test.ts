import { describe, expect, it } from 'vitest'
import { DefaultEdges, DefaultNodes, dijkstraFrames } from '../dijkstra'

const dp = (F: ReturnType<typeof dijkstraFrames>[number], n: string) => `${Number.isFinite(F.D[n]) ? F.D[n] : '~'}, ${F.P[n] ?? ''}`.replace(/, $/, '')

describe('dijkstraFrames : Routing-22', () => {
  const F = dijkstraFrames(DefaultNodes, DefaultEdges, 'A')

  it('selection order : A -> D (1) -> E (2) -> B (2) -> C (3) -> F (4)', () => {
    expect(F.at(-1)?.Spt).toEqual(['A', 'D', 'E', 'B', 'C', 'F'])
    expect(F.map((f) => `${f.Added}${f.D[f.Added]}`)).toEqual(['A0', 'D1', 'E2', 'B2', 'C3', 'F4'])
  })

  it('the SPT column of each step : A, AD, ADE, ADEB, ADEBC', () => {
    expect(F.slice(0, 5).map((f) => f.Spt.join(''))).toEqual(['A', 'AD', 'ADE', 'ADEB', 'ADEBC'])
  })

  it('the D, P cells of each step match the slide', () => {
    const Rows = F.slice(0, 5).map((f) => ['B', 'C', 'D', 'E', 'F'].map((n) => dp(f, n)))
    expect(Rows).toEqual([
      ['2, A', '5, A', '1, A', '~', '~'],
      ['2, A', '4, D', '1, A', '2, D', '~'],
      ['2, A', '3, E', '1, A', '2, D', '4, E'],
      ['2, A', '3, E', '1, A', '2, D', '4, E'],
      ['2, A', '3, E', '1, A', '2, D', '4, E'],
    ])
  })

  it('the bold cell (next pick) of each step : D, E, B, C, F', () => {
    expect(F.slice(0, 5).map((f) => f.Pick)).toEqual(['D', 'E', 'B', 'C', 'F'])
    expect(F.at(-1)?.Pick).toBeNull()
  })

  it('a tie is reported : B and E both have 2 at step 1', () => {
    expect(F[1].Tied).toEqual(['B', 'E'])
    expect(F[0].Tied).toEqual([])
  })

  it('changed cells are the ones just relaxed', () => {
    expect(F[0].Changed).toEqual(['B', 'C', 'D'])
    expect(F[1].Changed).toEqual(['C', 'E'])
    expect(F[2].Changed).toEqual(['C', 'F'])
    expect(F[3].Changed).toEqual([])
  })
})

describe('dijkstraFrames : tie rule', () => {
  it('alpha picks B before E, final distances stay the same', () => {
    const F = dijkstraFrames(DefaultNodes, DefaultEdges, 'A', 'alpha')
    expect(F.at(-1)?.Spt).toEqual(['A', 'D', 'B', 'E', 'C', 'F'])
    const N = dijkstraFrames(DefaultNodes, DefaultEdges, 'A', 'newest')
    expect(F.at(-1)?.D).toEqual(N.at(-1)?.D)
  })

  it('works from another source', () => {
    const F = dijkstraFrames(DefaultNodes, DefaultEdges, 'F')
    expect(F[0].Added).toBe('F')
    expect(F.at(-1)?.D.A).toBe(4)
    expect(F.at(-1)?.Spt).toHaveLength(6)
  })
})
