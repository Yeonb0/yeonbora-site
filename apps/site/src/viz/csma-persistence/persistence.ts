// CSMA persistence 세 방식 : 같은 busy 구간에서 언제 sensing 하고 언제 보내는지 계획을 만든다
// 시간은 칸 (tick) 단위, t = 0 에 보낼 frame 이 생겼고 channel 은 busy 칸 동안 busy 다

export type Method = 'one' | 'non' | 'p'
export const Methods: Method[] = ['one', 'non', 'p']

export interface Params {
  // busy 가 끝나는 시각 (그 칸부터 idle)
  busy: number
  // p-persistent 의 전송 확률
  p: number
  seed: number
  // non-persistent 의 대기 길이 상한 (1 ~ retryMax 칸)
  retryMax: number
}

export interface Plan {
  // 한 번씩 sensing 한 시각 (non-persistent)
  senses: number[]
  // 계속 sensing 한 구간 (1-persistent · p-persistent)
  listen: [number, number] | null
  // 기다린 구간
  waits: [number, number][]
  // p-persistent 가 idle 칸마다 뽑은 결과
  draws: { t: number; send: boolean }[]
  sendAt: number
}

// 씨앗 값으로 같은 열을 다시 만드는 난수 (mulberry32)
function rng(seed: number): () => number {
  let a = Math.floor(seed) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// p-persistent 가 계속 실패해도 멈추게 하는 상한
const MaxTries = 60

export function persistencePlan(method: Method, P: Params): Plan {
  const Empty: Plan = { senses: [], listen: null, waits: [], draws: [], sendAt: P.busy }
  if (method === 'one') {
    return { ...Empty, listen: [0, P.busy] }
  }
  if (method === 'non') {
    const Rand = rng(P.seed)
    const Senses: number[] = []
    const Waits: [number, number][] = []
    let t = 0
    for (;;) {
      Senses.push(t)
      if (t >= P.busy) return { ...Empty, senses: Senses, waits: Waits, sendAt: t }
      const w = 1 + Math.floor(Rand() * P.retryMax)
      Waits.push([t, t + w])
      t += w
    }
  }
  const Rand = rng(P.seed + 101)
  const Draws: { t: number; send: boolean }[] = []
  const Waits: [number, number][] = []
  let t = P.busy
  for (let i = 0; i < MaxTries; i++) {
    const Send = i === MaxTries - 1 || Rand() < P.p
    Draws.push({ t, send: Send })
    if (Send) break
    Waits.push([t, t + 1])
    t += 1
  }
  return { ...Empty, listen: [0, t], waits: Waits, draws: Draws, sendAt: t }
}
