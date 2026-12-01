// Distance Vector : 이웃이 알려 준 거리 (Heard) 로 각 node 가 자기 table 을 다시 계산한다 (Bellman-Ford 의 분산형)
// distance-vector 와 count-to-infinity 가 함께 쓰는 순수 모듈

export type NodeId = string
export interface Link {
  a: NodeId
  b: NodeId
  cost: number
}
// off : 그대로 전송 · split : next 가 받는 이웃인 entry 를 빼고 전송 · poison : 그 entry 의 거리를 ∞ 로 전송
export type Mode = 'off' | 'split' | 'poison'
// dist 가 Infinity 면 길 없음
export interface Entry {
  dist: number
  next: NodeId | null
}
export type Table = Record<NodeId, Entry>
// Heard[받는 node][보낸 이웃][목적지] = 이웃이 알려 준 거리 (없으면 ∞)
export type Heard = Record<NodeId, Record<NodeId, Record<NodeId, number>>>
export interface DvState {
  Nodes: NodeId[]
  Links: Link[]
  Tables: Record<NodeId, Table>
  Heard: Heard
}
export interface Change {
  node: NodeId
  dest: NodeId
}

export const neighborsOf = (Links: Link[], n: NodeId): { id: NodeId; cost: number }[] =>
  Links.flatMap((l) => (l.a === n ? [{ id: l.b, cost: l.cost }] : l.b === n ? [{ id: l.a, cost: l.cost }] : []))

export const linkCost = (Links: Link[], a: NodeId, b: NodeId): number | undefined =>
  Links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))?.cost

const cloneState = (S: DvState): DvState => ({
  Nodes: S.Nodes,
  Links: S.Links,
  Tables: Object.fromEntries(Object.entries(S.Tables).map(([n, T]) => [n, Object.fromEntries(Object.entries(T).map(([d, e]) => [d, { ...e }]))])),
  Heard: Object.fromEntries(Object.entries(S.Heard).map(([n, H]) => [n, Object.fromEntries(Object.entries(H).map(([m, v]) => [m, { ...v }]))])),
})

// 처음 : 직접 연결된 정보만
export function initDv(Nodes: NodeId[], Links: Link[]): DvState {
  const Tables: DvState['Tables'] = {}
  const Heard: Heard = {}
  for (const n of Nodes) {
    const T: Table = {}
    for (const d of Nodes) T[d] = d === n ? { dist: 0, next: null } : { dist: Infinity, next: null }
    for (const nb of neighborsOf(Links, n)) T[nb.id] = { dist: nb.cost, next: nb.id }
    Tables[n] = T
    Heard[n] = {}
  }
  return { Nodes, Links, Tables, Heard }
}

// 한 node 의 table 을 직접 연결 + 이웃이 알려 준 거리로 다시 계산한다
// 같은 거리면 지금 next 를 그대로 둔다 (거리가 줄 때만 갱신), 그것도 없으면 이름 순
function recompute(S: DvState, node: NodeId): Table {
  const T: Table = {}
  const Nb = neighborsOf(S.Links, node)
  for (const d of S.Nodes) {
    if (d === node) {
      T[d] = { dist: 0, next: null }
      continue
    }
    const Cands: { dist: number; next: NodeId }[] = []
    for (const n of Nb) {
      if (n.id === d) Cands.push({ dist: n.cost, next: d })
      const h = S.Heard[node]?.[n.id]?.[d]
      if (h !== undefined && Number.isFinite(h)) Cands.push({ dist: h + n.cost, next: n.id })
    }
    if (Cands.length === 0) {
      T[d] = { dist: Infinity, next: null }
      continue
    }
    const Min = Math.min(...Cands.map((c) => c.dist))
    const Ties = Cands.filter((c) => c.dist === Min).map((c) => c.next)
    const Cur = S.Tables[node]?.[d]?.next
    T[d] = { dist: Min, next: Cur && Ties.includes(Cur) ? Cur : [...Ties].sort()[0] }
  }
  return T
}

// from 이 to 에게 보내는 vector : 목적지 → 거리 (빠진 목적지는 ∞ 와 같다)
export function advertOf(S: DvState, from: NodeId, to: NodeId, mode: Mode): Record<NodeId, number> {
  const V: Record<NodeId, number> = {}
  for (const d of S.Nodes) {
    const e = S.Tables[from][d]
    if (!Number.isFinite(e.dist)) continue
    const Back = d !== from && e.next === to
    if (Back && mode === 'split') continue
    V[d] = Back && mode === 'poison' ? Infinity : e.dist
  }
  return V
}

const diff = (Old: DvState, New: DvState, node: NodeId): Change[] =>
  Old.Nodes.filter((d) => Old.Tables[node][d].dist !== New.Tables[node][d].dist || Old.Tables[node][d].next !== New.Tables[node][d].next).map((d) => ({ node, dest: d }))

// 이웃 하나의 vector 를 받는다
export function receive(S: DvState, from: NodeId, to: NodeId, V: Record<NodeId, number>): { S: DvState; Changed: Change[] } {
  const N = cloneState(S)
  N.Heard[to][from] = { ...V }
  N.Tables[to] = recompute(N, to)
  return { S: N, Changed: diff(S, N, to) }
}

// 한 라운드 : 모든 node 가 같은 순간의 table 을 모든 이웃에게 보낸다
export function round(S: DvState, mode: Mode): { S: DvState; Changed: Change[] } {
  const N = cloneState(S)
  for (const to of S.Nodes) {
    for (const nb of neighborsOf(S.Links, to)) N.Heard[to][nb.id] = advertOf(S, nb.id, to, mode)
  }
  for (const n of S.Nodes) N.Tables[n] = recompute(N, n)
  return { S: N, Changed: S.Nodes.flatMap((n) => diff(S, N, n)) }
}

// 바뀌는 칸이 없을 때까지 라운드를 돌린다
export function converge(S: DvState, mode: Mode, Max = 60): DvState {
  let Cur = S
  for (let i = 0; i < Max; i++) {
    const R = round(Cur, mode)
    Cur = R.S
    // 표는 그대로여도 이웃이 알려 준 값 (Heard) 은 이 라운드에서 새로 받은 것이다
    if (R.Changed.length === 0) return Cur
  }
  return Cur
}

// link 가 끊긴다 : 양 끝은 그 이웃이 알려 준 값을 잊고, 남은 값 (오래된 것 포함) 으로 다시 계산한다
export function cutLink(S: DvState, a: NodeId, b: NodeId): { S: DvState; Changed: Change[] } {
  const N = cloneState(S)
  N.Links = S.Links.filter((l) => !((l.a === a && l.b === b) || (l.a === b && l.b === a)))
  delete N.Heard[a][b]
  delete N.Heard[b][a]
  N.Tables[a] = recompute(N, a)
  N.Tables[b] = recompute(N, b)
  return { S: N, Changed: [...diff(S, N, a), ...diff(S, N, b)] }
}

// 한 칸 : 화면에 쓰는 글자
export const distText = (d: number): string => (Number.isFinite(d) ? String(d) : '-')

// 라운드마다의 장면 : 0 은 처음, 마지막은 바뀌는 칸이 없는 라운드 (수렴)
export interface DvFrame {
  round: number
  S: DvState
  Changed: Change[]
}
export function dvFrames(Nodes: NodeId[], Links: Link[], mode: Mode = 'off', Max = 30): DvFrame[] {
  let S = initDv(Nodes, Links)
  const Out: DvFrame[] = [{ round: 0, S, Changed: [] }]
  for (let r = 1; r <= Max; r++) {
    const R = round(S, mode)
    Out.push({ round: r, S: R.S, Changed: R.Changed })
    if (R.Changed.length === 0) break
    S = R.S
  }
  return Out
}
