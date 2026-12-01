// Dijkstra : 단계마다 SPT 밖에서 거리가 가장 작은 node 를 하나씩 고르고, 그 이웃의 D (거리) · P (parent) 를 갱신한다
// 노트 Link-State Routing 의 예 (Routing-22) 의 graph 가 기본값이다

export interface Edge {
  a: string
  b: string
  w: number
}
// 같은 거리일 때 : newest 는 거리가 가장 나중에 정해진 node 먼저 (노트의 순서 A D E B C F), alpha 는 이름 순
export type Tie = 'newest' | 'alpha'

export const DefaultNodes = ['A', 'B', 'C', 'D', 'E', 'F']
export const DefaultEdges: Edge[] = [
  { a: 'A', b: 'B', w: 2 },
  { a: 'A', b: 'C', w: 5 },
  { a: 'A', b: 'D', w: 1 },
  { a: 'B', b: 'C', w: 3 },
  { a: 'B', b: 'D', w: 2 },
  { a: 'C', b: 'D', w: 3 },
  { a: 'C', b: 'E', w: 1 },
  { a: 'C', b: 'F', w: 5 },
  { a: 'D', b: 'E', w: 1 },
  { a: 'E', b: 'F', w: 2 },
]

export interface DjFrame {
  step: number
  // 이번 단계에 SPT 에 들어간 node 와, 들어간 뒤의 SPT (들어간 순서)
  Added: string
  Spt: string[]
  // 갱신한 뒤의 거리와 parent (Infinity · null 은 아직 모름)
  D: Record<string, number>
  P: Record<string, string | null>
  // 이번 단계에서 값이 바뀐 node
  Changed: string[]
  // 다음에 고를 node (더 없으면 null), 같은 거리로 겨룬 후보들 (둘 이상일 때만)
  Pick: string | null
  Tied: string[]
}

export function dijkstraFrames(Nodes: string[], Edges: Edge[], source: string, tie: Tie = 'newest'): DjFrame[] {
  const D: Record<string, number> = Object.fromEntries(Nodes.map((n) => [n, Infinity]))
  const P: Record<string, string | null> = Object.fromEntries(Nodes.map((n) => [n, null]))
  const At: Record<string, number> = Object.fromEntries(Nodes.map((n) => [n, -1]))
  D[source] = 0
  const Spt: string[] = []
  const Out: DjFrame[] = []
  let Added = source

  for (let step = 0; step < Nodes.length; step++) {
    Spt.push(Added)
    const Changed: string[] = []
    for (const e of Edges) {
      const v = e.a === Added ? e.b : e.b === Added ? e.a : null
      if (v === null || Spt.includes(v)) continue
      const nd = D[Added] + e.w
      if (nd < D[v]) {
        D[v] = nd
        P[v] = Added
        At[v] = step
        Changed.push(v)
      }
    }
    const Open = Nodes.filter((n) => !Spt.includes(n) && Number.isFinite(D[n]))
    let Pick: string | null = null
    let Tied: string[] = []
    if (Open.length > 0) {
      const Min = Math.min(...Open.map((n) => D[n]))
      const Cands = Open.filter((n) => D[n] === Min).sort()
      if (Cands.length > 1) Tied = Cands
      Pick = tie === 'newest' ? [...Cands].sort((x, y) => At[y] - At[x] || (x < y ? -1 : 1))[0] : Cands[0]
    }
    Out.push({ step, Added, Spt: [...Spt], D: { ...D }, P: { ...P }, Changed, Pick, Tied })
    if (Pick === null) break
    Added = Pick
  }
  return Out
}
