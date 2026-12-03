import { describe, expect, it } from 'vitest'
import { caption, frames } from '../bfs'

const Pos: [number, number][] = [[90, 200], [220, 100], [220, 300], [350, 50], [350, 200], [350, 350], [480, 110], [480, 290], [600, 200]]
const Edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]]

describe('bfs frames', () => {
  const F = frames(Pos, Edges, 0)
  it('시작 + 정점 9번 꺼냄 + 끝 = 11단계', () => {
    expect(F).toHaveLength(11)
  })
  it('꺼내는 순서는 BFS 순서', () => {
    expect(F.slice(1, -1).map((f) => f.cur)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  })
  it('최단 거리', () => {
    expect(F.at(-1)!.dist).toEqual([0, 1, 1, 2, 2, 2, 3, 3, 4])
  })
  it('시작 · 끝 단계', () => {
    expect(F[0]).toMatchObject({ cur: -1, pushed: [0], queue: [0], popped: [], end: false })
    expect(F.at(-1)).toMatchObject({ cur: -1, pushed: [], queue: [], end: true })
    expect(F.at(-1)!.popped).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  })
  it('부모는 처음 만난 정점', () => {
    expect(F.at(-1)!.parent).toEqual([-1, 0, 0, 1, 1, 2, 3, 4, 6])
  })
  it('꺼낸 단계의 큐와 처리 끝 목록', () => {
    expect(F[1]).toMatchObject({ cur: 0, pushed: [1, 2], queue: [1, 2], popped: [] })
    expect(F[2]).toMatchObject({ cur: 1, pushed: [3, 4], queue: [2, 3, 4], popped: [0] })
  })
  it('조사', () => {
    expect(caption(F[0], 0)).toBe('시작 정점 0을 큐에 넣습니다. 거리는 0입니다.')
    expect(caption(F[1], 1)).toBe('0을 꺼내고, 처음 만난 이웃 1, 2를 거리 1로 큐에 넣습니다.')
    expect(caption(F[3], 3)).toBe('2를 꺼내고, 처음 만난 이웃 5를 거리 2로 큐에 넣습니다.')
    expect(caption(F[4], 4)).toBe('3을 꺼내고, 처음 만난 이웃 6을 거리 3으로 큐에 넣습니다.')
    expect(caption(F[5], 5)).toBe('4를 꺼내고, 처음 만난 이웃 7을 거리 3으로 큐에 넣습니다.')
    expect(caption(F[6], 6)).toBe('5를 꺼냈지만 이웃은 모두 이미 방문했습니다.')
    expect(caption(F.at(-1)!, 10)).toBe('큐가 비었습니다. 모든 정점까지의 최단 거리가 정해졌습니다.')
  })
})
