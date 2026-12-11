// 격자 너비 우선 탐색 단계 : 시작 (출발 칸을 큐에 넣음) → 칸을 꺼낼 때마다 한 단계 → 도착 칸을 꺼내면 끝
// 한 단계의 주인공은 꺼낸 칸 하나 (문법 2.1, 2026-12-10 관리자 "꺼낼 때마다")
import type { StateKey } from '../algoTheme'
import type { FrameText } from '../grammar/frame'
import { ro } from '../josa'

// 칸 열쇠 "r,c"
export interface Grid {
  rows: number
  cols: number
  start: string
  goal: string
  wall: Set<string>
}

export interface Frame extends FrameText {
  // 이번 단계에 꺼낸 칸 (시작 단계는 null)
  cur: string | null
  // 이번 단계에 큐에 넣은 칸
  pushed: string[]
  queue: string[]
  // 이번 단계 전에 꺼낸 칸
  done: string[]
  // 거리가 정해진 칸 (큐에 들어갈 때 정해진다)
  dist: Record<string, number>
  // 지금까지 꺼낸 칸 수
  pops: number
  end: boolean
}

export const key = (r: number, c: number) => `${r},${c}`
export const pos = (k: string) => `(${k.replace(',', ', ')})`
export const short = (k: string) => `(${k})`
const cell = (k: string) => k.split(',').map(Number) as [number, number]

// S 출발 · G 도착 · # 벽
export function parseGrid(Rows: string[]): Grid {
  const G: Grid = { rows: Rows.length, cols: Rows[0].length, start: '', goal: '', wall: new Set() }
  Rows.forEach((Row, r) =>
    [...Row].forEach((Ch, c) => {
      if (Ch === 'S') G.start = key(r, c)
      if (Ch === 'G') G.goal = key(r, c)
      if (Ch === '#') G.wall.add(key(r, c))
    }),
  )
  return G
}

// 위 · 오른쪽 · 아래 · 왼쪽
const Dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]]

export function frames(G: Grid): Frame[] {
  const Dist: Record<string, number> = { [G.start]: 0 }
  const Queue = [G.start]
  const Done: string[] = []
  let Goal = -1
  const hud = (pops: number, q: number, d: number | null, end: boolean): FrameText['hud'] => [
    ['꺼낸 칸', pops],
    ['큐 길이', q],
    ['cur 거리', d ?? '-'],
    ['최단 거리', end ? Goal : '-'],
  ]
  const [Sr, Sc] = cell(G.start)
  const F: Frame[] = [
    {
      cur: null, pushed: [G.start], queue: [G.start], done: [], dist: { ...Dist }, pops: 0, end: false,
      name: '시작',
      title: `출발 칸 ${pos(G.start)} 큐에 넣음`,
      body: '출발 칸의 거리는 0이다. 큐에서 칸을 꺼낼 때마다 처음 보는 이웃을 거리 + 1로 큐 뒤에 넣는다.',
      changes: [`dist[${Sr}][${Sc}] : 0`, `q : ${short(G.start)}`],
      hud: hud(0, 1, null, false),
    },
  ]
  let Prev = 0
  while (Queue.length) {
    const u = Queue.shift()!
    const d = Dist[u]
    const End = u === G.goal
    const Pushed: string[] = []
    if (!End) {
      const [r, c] = cell(u)
      for (const [dr, dc] of Dirs) {
        const a = r + dr
        const b = c + dc
        const v = key(a, b)
        if (a < 0 || b < 0 || a >= G.rows || b >= G.cols || G.wall.has(v) || v in Dist) continue
        Dist[v] = d + 1
        Queue.push(v)
        Pushed.push(v)
      }
    }
    const Pops = Done.length + 1
    const Q = Queue.slice()
    if (End) {
      Goal = d
      F.push({
        cur: u, pushed: [], queue: Q, done: Done.slice(), dist: { ...Dist }, pops: Pops, end: true,
        name: '도착',
        title: `${pos(u)} 도착, 거리 ${d}`,
        body: `도착 칸을 꺼낸 순간의 거리가 최단 거리다. 거리 ${d - 1} 이하인 칸은 모두 먼저 나왔다.`,
        changes: [`cur : ${pos(u)}`, `최단 거리 : ${d}`],
        hud: hud(Pops, Q.length, d, true),
      })
      break
    }
    const NewLayer = d > Prev
    Prev = d
    const Why = NewLayer ? `거리 ${d - 1} 칸은 모두 꺼냈다. 큐는 넣은 순서대로 나오므로 이제 거리 ${d} 칸이 나온다. ` : ''
    const What = Pushed.length ? `처음 보는 이웃 ${Pushed.length}칸을 거리 ${d + 1}${ro(d + 1)} 큐 뒤에 넣는다.` : '이웃이 벽이거나 이미 거리가 정해진 칸이라 넣을 칸이 없다.'
    F.push({
      cur: u, pushed: Pushed, queue: Q, done: Done.slice(), dist: { ...Dist }, pops: Pops, end: false,
      name: `${short(u)} 꺼냄`,
      title: `${pos(u)} 꺼냄${Pushed.length ? `, ${Pushed.length}칸 넣음` : ''}`,
      body: Why + What,
      changes: [`cur : ${pos(u)}`, Pushed.length ? `거리 ${d + 1} : ${Pushed.map(pos).join(' · ')}` : '새 칸 : 없음', `q : ${Q.length ? Q.map(short).join(' ') : '빔'}`],
      hud: hud(Pops, Q.length, d, false),
    })
    Done.push(u)
  }
  return F
}

export function tileState(f: Frame, k: string): StateKey {
  if (f.cur === k) return f.end ? 'found' : 'lead'
  if (f.queue.includes(k)) return 'queue'
  if (f.done.includes(k)) return 'done'
  return 'idle'
}
