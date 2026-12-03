// 너비 우선 탐색 단계 : 시작 (시작 정점을 큐에 넣음) → 꺼낼 때마다 한 단계 → 끝 (큐가 빔)

export interface Frame {
  // 이번 단계에 꺼낸 정점 (시작 · 끝 단계는 -1)
  cur: number
  // 이번 단계에 큐에 넣은 정점
  pushed: number[]
  queue: number[]
  // 시작 정점에서의 거리 (아직 못 만나면 -1)
  dist: number[]
  // 탐색 트리의 부모 (없으면 -1)
  parent: number[]
  // 이번 단계 전에 처리가 끝난 정점
  popped: number[]
  end: boolean
}

// 정점마다 이웃을 번호 순으로
export function neighbors(n: number, Edges: [number, number][]): number[][] {
  const Adj: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of Edges) {
    Adj[a].push(b)
    Adj[b].push(a)
  }
  return Adj.map((L) => L.sort((x, y) => x - y))
}

export function frames(Pos: [number, number][], Edges: [number, number][], start: number): Frame[] {
  const Adj = neighbors(Pos.length, Edges)
  const Dist = Pos.map(() => -1)
  const Parent = Pos.map(() => -1)
  Dist[start] = 0
  const Queue = [start]
  const Popped: number[] = []
  const Out: Frame[] = [{ cur: -1, pushed: [start], queue: [start], dist: Dist.slice(), parent: Parent.slice(), popped: [], end: false }]
  while (Queue.length) {
    const u = Queue.shift()!
    const Pushed: number[] = []
    for (const v of Adj[u]) {
      if (Dist[v] >= 0) continue
      Dist[v] = Dist[u] + 1
      Parent[v] = u
      Queue.push(v)
      Pushed.push(v)
    }
    Out.push({ cur: u, pushed: Pushed, queue: Queue.slice(), dist: Dist.slice(), parent: Parent.slice(), popped: Popped.slice(), end: false })
    Popped.push(u)
  }
  Out.push({ cur: -1, pushed: [], queue: [], dist: Dist.slice(), parent: Parent.slice(), popped: Popped.slice(), end: true })
  return Out
}

// 숫자를 읽은 소리의 끝 받침으로 조사를 고른다 (영 일 이 삼 사 오 육 칠 팔 구, 0 으로 끝나면 십 · 백 · 천)
const Final = ['ㅇ', 'ㄹ', '', 'ㅁ', '', '', 'ㄱ', 'ㄹ', 'ㄹ', '']
const last = (n: number) => Final[Math.abs(n) % 10]
export const eul = (n: number) => (last(n) ? '을' : '를')
export const ro = (n: number) => (last(n) && last(n) !== 'ㄹ' ? '으로' : '로')

export function caption(F: Frame, k: number): string {
  if (k === 0) {
    const s = F.pushed[0] ?? 0
    return `시작 정점 ${s}${eul(s)} 큐에 넣습니다. 거리는 ${F.dist[s] ?? 0}입니다.`
  }
  if (F.end) return '큐가 비었습니다. 모든 정점까지의 최단 거리가 정해졌습니다.'
  const u = F.cur
  if (F.pushed.length === 0) return `${u}${eul(u)} 꺼냈지만 이웃은 모두 이미 방문했습니다.`
  const d = F.dist[u] + 1
  return `${u}${eul(u)} 꺼내고, 처음 만난 이웃 ${F.pushed.join(', ')}${eul(F.pushed[F.pushed.length - 1])} 거리 ${d}${ro(d)} 큐에 넣습니다.`
}
