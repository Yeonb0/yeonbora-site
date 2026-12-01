// Leaky Bucket : 들어오는 양은 들쭉날쭉해도 나가는 양은 일정하다 (burst 허락 X)
// 시간 · 전송률 단위는 노트 그림을 따라 s · Mbps (rate × 시간 = Mb)
import { edges, rateAt, type Scene, type Seg } from '../token-bucket/bucket'

// 표본 간격 (s) : 0.01 단위로 쪼개 셈한다
export const Dt = 0.01

export interface LeakySample {
  t: number
  // 구멍으로 나간 속도
  out: number
  // bucket 에 쌓여 있는 양
  backlog: number
}

export function leakyBucket(Segs: Seg[], out: number, end: number): LeakySample[] {
  const Out: LeakySample[] = [{ t: 0, out: 0, backlog: 0 }]
  let Backlog = 0
  const N = Math.round(end / Dt)
  for (let i = 0; i < N; i++) {
    const t = i * Dt
    const Want = Backlog + rateAt(Segs, t + 1e-9) * Dt
    const Send = Math.min(Want, out * Dt)
    Backlog = Math.max(0, Want - Send)
    Out.push({ t: (i + 1) * Dt, out: Send / Dt, backlog: Backlog })
  }
  return Out
}

const round = (v: number) => Math.round(v * 100) / 100

// 장면 : 처음 · 입력 구간마다 · 합계 한 줄
export function leakyCaptions(Segs: Seg[], out: number, end: number): Scene[] {
  const E = edges(Segs, end)
  const S = leakyBucket(Segs, out, end)
  const At = (t: number) => S.reduce((best, s) => (Math.abs(s.t - t) < Math.abs(best.t - t) ? s : best), S[0])
  const Result: Scene[] = [{ t: 0, text: '처음에는 bucket 이 비어 있음' }]
  for (let i = 0; i + 1 < E.length; i++) {
    const [a, b] = [E[i], E[i + 1]]
    const In = rateAt(Segs, a + 1e-9)
    const Head = `${a} ~ ${b} s : `
    const Left = round(At(b).backlog)
    Result.push({ t: b, text: `${Head}${In === 0 ? '들어옴 없음' : `${In} Mbps 들어옴`}, ${out} Mbps 나감 → ${Left} Mb 쌓임` })
  }
  Result.push({ t: end, text: `들어오는 건 들쭉날쭉, 나가는 건 ${out} Mbps 일정` })
  return Result
}
