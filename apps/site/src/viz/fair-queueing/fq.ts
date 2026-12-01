// Fair Queueing : queue 마다 S 를 두고, 보낼 때 packet 크기를 S 에 더한다
// 매번 S 가 가장 작은 queue 가 보낸다 (같으면 A > B > C)

export const Names = ['A', 'B', 'C']

export interface FqStep {
  step: number
  // 이 step 을 고르기 전의 S
  S: number[]
  // 보낸 queue (0 = A) 와 packet 크기
  serve: number
  size: number
  // S 가 가장 작은 값으로 겨룬 queue 들 (앞쪽이 이긴다)
  tied: number[]
  // use it or lose it 로 올린 뒤의 S (올리지 않으면 S[serve] 와 같다)
  lifted: number
  // 보낸 뒤의 S
  after: number[]
}

export interface FqOptions {
  // S 처음 값 (기본 0)
  init?: number[]
  // use it or lose it : 가장 낮은 queue 가 보낼 때 자신 이외 최소 S 로 올린다
  lift?: boolean
}

export function fairQueue(Queues: number[][], o: FqOptions = {}): FqStep[] {
  const Rest = Queues.map((q) => [...q])
  let S = Queues.map((_, i) => o.init?.[i] ?? 0)
  const Out: FqStep[] = []
  for (;;) {
    const Live = Rest.map((q, i) => (q.length > 0 ? i : -1)).filter((i) => i >= 0)
    if (Live.length === 0) return Out
    const Min = Math.min(...Live.map((i) => S[i]))
    const Tied = Live.filter((i) => S[i] === Min)
    const Serve = Tied[0]
    const Size = Rest[Serve].shift() as number
    const Others = Live.filter((i) => i !== Serve)
    const Lifted = o.lift && Others.length > 0 ? Math.max(S[Serve], Math.min(...Others.map((i) => S[i]))) : S[Serve]
    const After = S.map((v, i) => (i === Serve ? Lifted + Size : v))
    Out.push({ step: Out.length + 1, S, serve: Serve, size: Size, tied: Tied, lifted: Lifted, after: After })
    S = After
  }
}

const MaxPackets = 6
const MaxSize = 9

// text 문구 { A: '4 4', B: '2 2 2 2', C: '8' } → queue 별 packet 크기 (1 ~ 9, 최대 6개)
export function parseQueues(v: unknown): number[][] {
  const R = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>
  return Names.map((n) =>
    String(R[n] ?? '')
      .split(/[\s,]+/)
      .filter((t) => t !== '')
      .map(Number)
      .filter((x) => Number.isFinite(x))
      .map((x) => Math.min(MaxSize, Math.max(1, Math.round(x))))
      .slice(0, MaxPackets),
  )
}

// 장면 설명 한 줄 : pick = S 를 비교해 고름, send = 보내고 S 갱신
export function fqCaption(F: FqStep, phase: 'pick' | 'send'): string {
  const N = Names[F.serve]
  if (phase === 'pick') {
    if (F.tied.length === 1) return `step ${F.step} : S 가 가장 작은 ${N} 선택`
    const Same = F.tied.length === F.S.length ? 'S 가 모두 같음' : `${F.tied.map((i) => `S_${Names[i]}`).join(' = ')} 가 같음`
    return `step ${F.step} : ${Same} → A > B > C 로 ${N} 선택`
  }
  if (F.lifted !== F.S[F.serve]) return `step ${F.step} : ${N}:${F.size} 전송 → S_${N} 를 ${F.lifted} 로 올린 뒤 + ${F.size} = ${F.after[F.serve]}`
  return `step ${F.step} : ${N}:${F.size} 전송 → S_${N} = ${F.S[F.serve]} + ${F.size} = ${F.after[F.serve]}`
}
