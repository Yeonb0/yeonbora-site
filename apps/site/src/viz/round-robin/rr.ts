// Round Robin · Weighted Round Robin : queue 를 차례로 돌며 한 번에 weight 개씩 꺼낸다
// Round Robin 은 weight 가 모두 1 인 경우

export interface Turn {
  // 꺼낸 queue (0 = A)
  queue: number
  // 그 queue 에서 몇 번째 packet 인지 (0부터)
  idx: number
  // 몇 바퀴째 (1부터)
  round: number
  // 이 차례에서 몇 번째로 꺼내는지 (1부터)와 이 queue 의 weight
  nth: number
  quota: number
}

const toWeight = (w: number) => (Number.isFinite(w) && w >= 1 ? Math.floor(w) : 1)

// Counts : queue 마다 들어 있는 packet 수
export function schedule(Counts: number[], Weights: number[]): Turn[] {
  const Left = [...Counts]
  const Taken = Counts.map(() => 0)
  const Out: Turn[] = []
  for (let round = 1; Left.some((n) => n > 0); round++) {
    Left.forEach((_, q) => {
      const Quota = toWeight(Weights[q])
      for (let nth = 1; nth <= Quota && Left[q] > 0; nth++) {
        Out.push({ queue: q, idx: Taken[q]++, round, nth, quota: Quota })
        Left[q]--
      }
    })
  }
  return Out
}

// 장면 설명 한 줄 : T 가 null 이면 처음 장면
export function rrCaption(T: Turn | null, weighted: boolean, Weights: number[], Names: string[]): string {
  if (!T) {
    if (!weighted) return 'flow 별 queue 에서 순서대로 하나씩'
    return `한 바퀴에 ${Names.map((n, q) => `${n} ${toWeight(Weights[q])}개`).join(' · ')}`
  }
  const N = Names[T.queue]
  if (!weighted) return `${T.round} 바퀴 : ${N} 에서 하나 꺼냄`
  return `${T.round} 바퀴 : ${N} (weight ${T.quota}) ${T.nth}번째 꺼냄`
}
