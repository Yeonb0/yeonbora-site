import { describe, expect, it } from 'vitest'
import { frameTextProblems } from '../../grammar/frame'
import { frames, parseGrid, pos, short, tileState } from '../bfs'

const G = parseGrid(['S..#..', '.#.#..', '.#...#', '...#.G'])
const F = frames(G)

describe('격자 읽기', () => {
  it('출발 · 도착 · 벽', () => {
    expect(G).toMatchObject({ rows: 4, cols: 6, start: '0,0', goal: '3,5' })
    expect([...G.wall].sort()).toEqual(['0,3', '1,1', '1,3', '2,1', '2,5', '3,3'])
    expect(pos('1,2')).toBe('(1, 2)')
    expect(short('1,2')).toBe('(1,2)')
  })
})

describe('BFS 단계 (꺼낼 때마다)', () => {
  it('시작 + 17번 꺼냄 = 18단계, 꺼내는 순서', () => {
    expect(F.map((f) => f.name)).toEqual([
      '시작', '(0,0) 꺼냄', '(0,1) 꺼냄', '(1,0) 꺼냄', '(0,2) 꺼냄', '(2,0) 꺼냄', '(1,2) 꺼냄', '(3,0) 꺼냄', '(2,2) 꺼냄',
      '(3,1) 꺼냄', '(2,3) 꺼냄', '(3,2) 꺼냄', '(2,4) 꺼냄', '(1,4) 꺼냄', '(3,4) 꺼냄', '(0,4) 꺼냄', '(1,5) 꺼냄', '도착',
    ])
  })
  it('start frame', () => {
    expect(F[0]).toMatchObject({ cur: null, queue: ['0,0'], end: false, pops: 0, title: '출발 칸 (0, 0) 큐에 넣음' })
    expect(F[0].changes).toEqual(['dist[0][0] : 0', 'q : (0,0)'])
    expect(F[0].hud).toEqual([['꺼낸 칸', 0], ['큐 길이', 1], ['cur 거리', '-'], ['최단 거리', '-']])
    expect(tileState(F[0], '0,0')).toBe('queue')
    expect(tileState(F[0], '0,1')).toBe('idle')
  })
  it('(2,0) 꺼냄 : 1칸 넣음', () => {
    const f = F[5]
    expect(f.title).toBe('(2, 0) 꺼냄, 1칸 넣음')
    expect(f.body).toBe('처음 보는 이웃 1칸을 거리 3으로 큐 뒤에 넣는다.')
    expect(f.changes).toEqual(['cur : (2, 0)', '거리 3 : (3, 0)', 'q : (1,2) (3,0)'])
    expect(f.hud).toEqual([['꺼낸 칸', 5], ['큐 길이', 2], ['cur 거리', 2], ['최단 거리', '-']])
    expect(tileState(f, '2,0')).toBe('lead')
    expect(tileState(f, '3,0')).toBe('queue')
    expect(tileState(f, '0,2')).toBe('done')
  })
  it('새 거리를 처음 꺼내는 단계는 겹이 바뀐 이유를 쓴다', () => {
    expect(F[2].body).toMatch(/^거리 0 칸은 모두 꺼냈다\. 큐는 넣은 순서대로 나오므로 이제 거리 1 칸이 나온다\. /)
    expect(F[3].body).not.toMatch(/모두 꺼냈다/)
  })
  it('no neighbors', () => {
    const f = F.find((x) => x.name === '(3,1) 꺼냄')!
    expect(f.body).toBe('이웃이 벽이거나 이미 거리가 정해진 칸이라 넣을 칸이 없다.')
    expect(f.changes).toContain('새 칸 : 없음')
    expect(f.title).toBe('(3, 1) 꺼냄')
  })
  it('end frame', () => {
    const E = F.at(-1)!
    expect(E).toMatchObject({ end: true, cur: '3,5', title: '(3, 5) 도착, 거리 8' })
    expect(E.body).toBe('도착 칸을 꺼낸 순간의 거리가 최단 거리다. 거리 7 이하인 칸은 모두 먼저 나왔다.')
    expect(E.changes).toEqual(['cur : (3, 5)', '최단 거리 : 8'])
    expect(tileState(E, '3,5')).toBe('found')
    expect(tileState(E, '0,5')).toBe('queue')
    expect(E.hud.at(-1)).toEqual(['최단 거리', 8])
  })
  it('모든 단계에 name · title · body · changes · hud, 해라체', () => {
    for (const f of F) {
      expect(frameTextProblems(f), f.name).toEqual([])
      expect(`${f.title} ${f.body}`).not.toMatch(/요[.?]?(\s|$)|그러면|수밖에/)
    }
  })
  it('한 장면에 주인공 하나', () => {
    for (const f of F) {
      const Keys = Object.keys(f.dist)
      expect(Keys.filter((k) => ['lead', 'found'].includes(tileState(f, k))).length, f.name).toBeLessThanOrEqual(1)
    }
  })
})
