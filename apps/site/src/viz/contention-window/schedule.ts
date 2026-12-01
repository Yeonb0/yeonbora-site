// Contention Window : IFS 뒤에 countdown, idle 일 때만 줄고 busy 면 멈췄다 (초기화 X) 이어간다

export interface Params {
  // station 마다 뽑은 window 값 (countdown 시작 칸 수)
  windows: number[]
  slotUs: number
  ifsUs: number
  frameUs: number
}

export type Span = [number, number]

export interface Round {
  ifs: Span
  count: Span
  send: Span
  // 이번 라운드에서 0 에 닿아 보낸 station (둘 이상이면 충돌)
  winners: number[]
  collision: boolean
  // 라운드 시작 · 끝의 남은 칸 수 (이미 보낸 station 은 null)
  before: (number | null)[]
  after: (number | null)[]
}

// idle 이 시작되는 시각은 0
export function schedule(P: Params): Round[] {
  const Rounds: Round[] = []
  let Left: (number | null)[] = [...P.windows]
  let t = 0
  while (Left.some((v) => v !== null)) {
    const Live = Left.filter((v): v is number => v !== null)
    const m = Math.min(...Live)
    const Ifs: Span = [t, t + P.ifsUs]
    const Count: Span = [Ifs[1], Ifs[1] + m * P.slotUs]
    const Send: Span = [Count[1], Count[1] + P.frameUs]
    const Winners = Left.flatMap((v, i) => (v === m ? [i] : []))
    const After = Left.map((v) => (v === null ? null : v - m))
    Rounds.push({ ifs: Ifs, count: Count, send: Send, winners: Winners, collision: Winners.length > 1, before: Left, after: After })
    // 보낸 station 은 이 장면에서 빠진다
    Left = After.map((v, i) => (Winners.includes(i) ? null : v))
    t = Send[1]
  }
  return Rounds
}
