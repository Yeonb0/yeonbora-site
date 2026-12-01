// BGP policy : 경로를 어느 쪽에서 배웠는지에 따라 어디로 알릴지 정한다
// 노트 BGP Policy 의 표 : to Customer 는 모든 link, to Peer · to Provider 는 Customer link 만 전송
// 우선순위 : customer > peer > provider, Tier 그림 (Routing-05) 의 AS 번호를 그대로 쓴다

export type AS = number
// 경로를 어디서 배웠나 : self 는 내가 출발한 경로
export type Learned = 'self' | 'customer' | 'peer' | 'provider'
// 받는 쪽이 보낸 쪽의 무엇인가 (보내는 방향)
export type ToKind = 'customer' | 'peer' | 'provider'

export const Tiers: AS[][] = [
  [100, 200],
  [10, 11, 12, 13],
  [1, 2, 3, 4],
]
// [provider, customer]
export const ProviderLinks: [AS, AS][] = [
  [100, 10],
  [100, 11],
  [200, 12],
  [200, 13],
  [10, 1],
  [11, 2],
  [12, 3],
  [13, 4],
]
export const PeerLinks: [AS, AS][] = [
  [100, 200],
  [10, 11],
  [11, 12],
  [12, 13],
]
export const AllAS: AS[] = Tiers.flat()

// to 가 from 의 무엇인가
export function kindOf(from: AS, to: AS): ToKind {
  if (ProviderLinks.some(([p, c]) => p === from && c === to)) return 'customer'
  if (ProviderLinks.some(([p, c]) => p === to && c === from)) return 'provider'
  return 'peer'
}

export const neighbors = (n: AS): AS[] =>
  [...ProviderLinks, ...PeerLinks].flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : [])).sort((x, y) => x - y)

export interface Route {
  learned: Learned
  via: AS | null
  // n 에서 출발 AS 까지 (자기 번호는 없다)
  path: AS[]
}
export interface PolicyMsg {
  from: AS
  to: AS
  kind: ToKind
  status: 'sent' | 'blocked'
}
export interface PolicyFrame {
  wave: number
  Msgs: PolicyMsg[]
  Best: Record<AS, Route | null>
  // 이번 wave 에 best 가 바뀐 AS
  Changed: AS[]
}

const Rank: Record<Learned, number> = { self: 0, customer: 1, peer: 2, provider: 3 }
// 우선순위 : customer > peer > provider, 같으면 짧은 path, 그래도 같으면 이웃 번호가 작은 쪽
const better = (a: Route, b: Route): boolean => (Rank[a.learned] !== Rank[b.learned] ? Rank[a.learned] < Rank[b.learned] : a.path.length !== b.path.length ? a.path.length < b.path.length : (a.via ?? 0) < (b.via ?? 0))

// 보낼 수 있는가 : customer 에게는 모든 경로, peer · provider 에게는 내가 출발했거나 customer 에게서 배운 경로만
export const mayExport = (learned: Learned, to: ToKind): boolean => to === 'customer' || learned === 'self' || learned === 'customer'

export function policyFrames(origin: AS, Max = 12): PolicyFrame[] {
  const Best: Record<AS, Route | null> = Object.fromEntries(AllAS.map((n) => [n, null]))
  const Rib: Record<AS, Route[]> = Object.fromEntries(AllAS.map((n) => [n, []]))
  Best[origin] = { learned: 'self', via: null, path: [] }
  const snap = () => ({ ...Best })
  const Out: PolicyFrame[] = [{ wave: 0, Msgs: [], Best: snap(), Changed: [origin] }]

  let Advertisers: AS[] = [origin]
  for (let wave = 1; wave <= Max && Advertisers.length > 0; wave++) {
    const Msgs: PolicyMsg[] = []
    const Before = snap()
    for (const x of Advertisers) {
      const R = Before[x]!
      const PathOut = [x, ...R.path]
      for (const n of neighbors(x)) {
        // 경로를 준 이웃과 이미 path 에 있는 AS 는 건너뛴다
        if (n === R.via || PathOut.includes(n)) continue
        const kind = kindOf(x, n)
        if (!mayExport(R.learned, kind)) {
          Msgs.push({ from: x, to: n, kind, status: 'blocked' })
          continue
        }
        Msgs.push({ from: x, to: n, kind, status: 'sent' })
        // 받는 쪽에서 본 보낸 쪽 : customer 의 customer 이면 customer 에게서 배운 경로
        const Learned_: Learned = kindOf(n, x)
        Rib[n].push({ learned: Learned_, via: x, path: PathOut })
      }
    }
    if (Msgs.length === 0) break
    const Changed: AS[] = []
    for (const n of AllAS) {
      if (n === origin || Rib[n].length === 0) continue
      const B = Rib[n].reduce((m, r) => (better(r, m) ? r : m))
      const Cur = Best[n]
      if (Cur === null || Cur.via !== B.via || Cur.learned !== B.learned) {
        Best[n] = B
        Changed.push(n)
      }
    }
    Out.push({ wave, Msgs, Best: snap(), Changed })
    Advertisers = Changed
  }
  return Out
}
