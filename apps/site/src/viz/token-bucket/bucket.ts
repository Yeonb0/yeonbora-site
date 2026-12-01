// Token Bucket : token 이 r 로 쌓이고 (bucket 크기까지만), packet 을 보낼 때 token 을 쓴다
// 시간 · 전송률 단위는 호출하는 쪽이 정한다 (노트 예시는 ms · kbps 라서 rate × 시간 = bit)

// 입력 traffic 한 구간 : from ~ to 동안 rate
export interface Seg {
  from: number
  to: number
  rate: number
}

// 시간 t 직후의 상태 : 쌓인 token, 못 보내고 밀린 양
export interface Sample {
  t: number
  level: number
  backlog: number
}

// [from, to) 안에 든 구간의 rate (없으면 0)
export function rateAt(Segs: Seg[], t: number): number {
  const S = Segs.find((s) => s.from <= t && t < s.to)
  return S ? S.rate : 0
}

// 구간이 바뀌는 시각들 (0 · 각 구간의 from / to · end), 오름차순
export function edges(Segs: Seg[], end: number): number[] {
  const E = new Set<number>([0, end])
  for (const s of Segs) {
    if (s.from > 0 && s.from < end) E.add(s.from)
    if (s.to > 0 && s.to < end) E.add(s.to)
  }
  return [...E].sort((a, b) => a - b)
}

// 입력 traffic 의 계단선 : upto 까지 (시각, 전송률) 점들, 구간 사이는 세로로 잇는다
export function stepPoints(Segs: Seg[], end: number, upto: number): [number, number][] {
  const E = edges(Segs, end)
  const Pts: [number, number][] = []
  for (let i = 0; i + 1 < E.length; i++) {
    const a = E[i]
    if (a >= upto) break
    const r = rateAt(Segs, a + 1e-9)
    Pts.push([a, r], [Math.min(E[i + 1], upto), r])
  }
  return Pts
}

// 1 단위 시간마다 token 을 더하고 (크기 제한) 쓰는 시뮬레이션, 처음 bucket 은 가득
export function tokenBucket(Segs: Seg[], r: number, capacity: number, end: number): Sample[] {
  const Out: Sample[] = [{ t: 0, level: capacity, backlog: 0 }]
  let Tokens = capacity
  let Backlog = 0
  for (let t = 0; t < end; t++) {
    // 들어온 token 과 쓰는 양을 함께 셈하고, 남은 token 만 크기로 자른다
    const Avail = Tokens + r
    const Want = Backlog + rateAt(Segs, t)
    const Send = Math.min(Want, Avail)
    Tokens = Math.min(capacity, Avail - Send)
    Backlog = Want - Send
    Out.push({ t: t + 1, level: Tokens, backlog: Backlog })
  }
  return Out
}

// 시각 t 의 값 (표본 사이는 직선으로 잇는다)
export function valueAt<K extends string>(Samples: ({ t: number } & Record<K, number>)[], t: number, key: K): number {
  if (t <= Samples[0].t) return Samples[0][key]
  const Last = Samples[Samples.length - 1]
  if (t >= Last.t) return Last[key]
  const i = Samples.findIndex((s) => s.t > t)
  const A = Samples[i - 1]
  const B = Samples[i]
  return A[key] + ((B[key] - A[key]) * (t - A.t)) / (B.t - A.t)
}

export const levelAt = (Samples: Sample[], t: number, key: 'level' | 'backlog' = 'level') => valueAt(Samples, t, key)

// 지연 없이 보내려면 필요한 bucket 최소 크기 : 처음 가득 찬 bucket 에서 가장 많이 빠지는 만큼
export function minBucket(Segs: Seg[], r: number, end: number): number {
  let Need = 0
  let Max = 0
  for (let t = 0; t < end; t++) {
    Need = Math.max(0, Need + rateAt(Segs, t) - r)
    Max = Math.max(Max, Need)
  }
  return Max
}

export interface Scene {
  // 이 장면이 끝나는 시각
  t: number
  text: string
}

// 장면 : 처음 · 구간마다 (노트 풀이 한 줄) · 합계
export function tokenCaptions(Segs: Seg[], r: number, end: number, capacity: number): Scene[] {
  const E = edges(Segs, end)
  const Out: Scene[] = [{ t: 0, text: `처음 bucket 에 token ${capacity} 가득` }]
  const Terms: number[] = []
  for (let i = 0; i + 1 < E.length; i++) {
    const [a, b] = [E[i], E[i + 1]]
    const In = rateAt(Segs, a)
    const Head = `${a} ~ ${b}ms : `
    if (In === 0) {
      Out.push({ t: b, text: `${Head}사용 X` })
      continue
    }
    const Net = In - r
    const Need = Net * (b - a)
    Terms.push(Need)
    Out.push({ t: b, text: `${Head}${In} - ${r} = ${Net} × ${b - a} = ${Need} bit ${Need < 0 ? '(얻음)' : '필요'}` })
  }
  const Min = minBucket(Segs, r, end)
  const Sum = Terms.reduce((x, y) => x + y, 0)
  const Expr = Terms.map((v, i) => (i === 0 ? `${v}` : v < 0 ? `- ${-v}` : `+ ${v}`)).join(' ')
  Out.push({ t: end, text: Sum === Min && Terms.length > 1 ? `${Expr} = 총 ${Min} bits 필요` : `총 ${Min} bits 필요` })
  return Out
}
