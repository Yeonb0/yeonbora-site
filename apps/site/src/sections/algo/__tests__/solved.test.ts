import { describe, expect, it } from 'vitest'
import { parseBojTitle, parseTierHash, previewOf, solvedByAlgo, toPostLite, type PostLite, type Solved, type TierName } from '../solved'

const P = (id: string, title: string, tier: TierName, algos: string[]): PostLite => ({ id, title, tier, algos, draft: false, date: new Date('2026-01-18') })
const S: Solved = { id: 'x', num: 1, name: 'x', tier: 'Silver', date: '2026.01.18' }

describe('solved', () => {
  it('parseBojTitle', () => {
    expect(parseBojTitle('[Silver / 1260] DFS와 BFS')).toEqual({ num: 1260, name: 'DFS와 BFS' })
    expect(parseBojTitle('BOJ 풀이 모음')).toEqual({ num: null, name: 'BOJ 풀이 모음' })
  })
  it('알고리즘별로 티어 → 번호 순', () => {
    const R = solvedByAlgo([P('a', '[Gold / 9019] DSLR', 'Gold', ['breadth-first-search']), P('b', '[Silver / 2178] 미로 탐색', 'Silver', ['breadth-first-search']), P('c', '[Silver / 1260] DFS와 BFS', 'Silver', ['breadth-first-search', 'depth-first-search'])])
    expect(R['breadth-first-search'].map((s) => s.num)).toEqual([1260, 2178, 9019])
    expect(R['depth-first-search']).toHaveLength(1)
    expect(R['depth-first-search'][0].date).toBe('2026.01.18')
  })
  it('같은 티어에서 번호 없는 글은 뒤로', () => {
    const R = solvedByAlgo([P('a', '모음', 'Silver', ['stack']), P('b', '[Silver / 5] y', 'Silver', ['stack'])])
    expect(R.stack.map((s) => s.num)).toEqual([5, null])
  })
  it('한 글에 같은 알고리즘이 겹쳐도 한 번만', () => {
    expect(solvedByAlgo([P('a', '[Silver / 1] x', 'Silver', ['stack', 'stack'])]).stack).toHaveLength(1)
  })
  it('draft 글은 세지 않는다', () => {
    expect(solvedByAlgo([{ ...P('a', '[Silver / 1] x', 'Silver', ['stack']), draft: true }])).toEqual({})
  })
  it('previewOf : 3개 + 나머지 수', () => {
    expect(previewOf(Array(28).fill(S)).more).toBe(25)
    expect(previewOf([S]).top).toHaveLength(1)
  })
  it('parseTierHash', () => {
    expect(parseTierHash('#tier=Silver', ['Bronze', 'Silver'])).toBe('Silver')
    expect(parseTierHash('#tier=Ruby', ['Bronze', 'Silver'])).toBe('all')
    expect(parseTierHash('', ['Bronze'])).toBe('all')
  })
  it('toPostLite : posts 항목에서 필요한 값만', () => {
    const D = new Date('2026-01-18')
    expect(toPostLite({ id: 'a', data: { title: 't', tier: 'Gold', date: D, algos: ['stack'], draft: false } })).toEqual({ id: 'a', title: 't', tier: 'Gold', date: D, algos: ['stack'], draft: false })
  })
})
