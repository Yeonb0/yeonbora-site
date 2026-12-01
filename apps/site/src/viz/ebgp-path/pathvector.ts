// eBGP path vector : path (지나온 AS 번호) 를 붙여 전달하고, 전달받을 AS 번호가 이미 path 에 있으면 보내지 않는다
// 노트 eBGP 의 예 : 30 → 14 → 56 → 123 (그리고 34 101 203 123 으로 가는 두 번째 길)

export type AS = number
export interface Msg {
  from: AS
  to: AS
  // 보낸 path : 보낸 AS 가 맨 앞에 붙는다
  path: AS[]
  status: 'sent' | 'blocked'
}
export interface PvFrame {
  wave: number
  Msgs: Msg[]
  // AS 마다 받은 path 들 (받은 그대로, 자기 번호는 없다) 과 그 중 고른 best
  Rib: Record<AS, AS[][]>
  Best: Record<AS, AS[] | null>
}

// 고리 모양 : 노트의 30 14 56 123 과 34 101 203 123 이 한 고리를 이룬다
export const RingNodes: AS[] = [30, 14, 56, 123, 203, 101, 34]
export const ringEdges = (Nodes: AS[]): [AS, AS][] => Nodes.map((n, i) => [n, Nodes[(i + 1) % Nodes.length]])

export const pathText = (p: AS[]): string => p.join(' ')

// 짧은 path 먼저, 같으면 번호가 작은 쪽
const better = (a: AS[], b: AS[]): boolean => {
  if (a.length !== b.length) return a.length < b.length
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]
  return false
}
const bestOf = (Paths: AS[][]): AS[] | null => Paths.reduce<AS[] | null>((m, p) => (m === null || better(p, m) ? p : m), null)

export function pathVectorFrames(Nodes: AS[], Edges: [AS, AS][], origin: AS, Max = 12): PvFrame[] {
  const Rib: Record<AS, AS[][]> = Object.fromEntries(Nodes.map((n) => [n, []]))
  const Best: Record<AS, AS[] | null> = Object.fromEntries(Nodes.map((n) => [n, null]))
  const copy = () => ({ Rib: Object.fromEntries(Nodes.map((n) => [n, Rib[n].map((p) => [...p])])), Best: { ...Best } })
  const Out: PvFrame[] = [{ wave: 0, Msgs: [], ...copy() }]
  const nbrs = (n: AS) => Edges.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : []))

  // 처음에는 출발 AS 만 알린다 (path 는 비어 있다)
  let Advertisers: AS[] = [origin]
  for (let wave = 1; wave <= Max && Advertisers.length > 0; wave++) {
    const Msgs: Msg[] = []
    const Next = new Set<AS>()
    // 같은 순간에 보내므로 보내기 전의 best 를 쓴다
    const Snapshot = { ...Best }
    for (const x of Advertisers) {
      const Out_ = [x, ...(x === origin ? [] : (Snapshot[x] ?? []))]
      for (const n of [...nbrs(x)].sort((a, b) => a - b)) {
        if (Out_.includes(n)) {
          Msgs.push({ from: x, to: n, path: Out_, status: 'blocked' })
          continue
        }
        Msgs.push({ from: x, to: n, path: Out_, status: 'sent' })
        if (!Rib[n].some((p) => pathText(p) === pathText(Out_))) Rib[n].push(Out_)
      }
    }
    for (const n of Nodes) {
      if (n === origin) continue
      const B = bestOf(Rib[n])
      if (B !== null && (Best[n] === null || pathText(B) !== pathText(Best[n]!))) {
        Best[n] = B
        Next.add(n)
      }
    }
    Out.push({ wave, Msgs, ...copy() })
    Advertisers = [...Next]
  }
  return Out
}
