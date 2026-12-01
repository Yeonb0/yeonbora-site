// route aggregation 의 범위 띠 : 합친 prefix 의 범위를 최대 32 칸으로 나눠 칸마다 어느 prefix 에 속하는지 본다
import { contains, hostCount, prefixRange, type Prefix } from '../subnet-mask/ip'

export interface Slice {
  start: number
  // 속하는 prefix 의 번호 (어디에도 없으면 -1)
  owner: number
}

export interface Run {
  owner: number
  from: number
  to: number
}

export function stripSlices(Ps: Prefix[], Agg: Prefix): { Slices: Slice[]; Runs: Run[]; size: number } {
  const Total = hostCount(Agg.len)
  const Count = Math.min(32, Total)
  const size = Total / Count
  const First = prefixRange(Agg).first
  const Slices: Slice[] = Array.from({ length: Count }, (_, i) => {
    const start = First + i * size
    return { start, owner: Ps.findIndex((p) => contains(p, start)) }
  })
  const Runs: Run[] = []
  Slices.forEach((s, i) => {
    const Last = Runs[Runs.length - 1]
    if (Last && Last.owner === s.owner) Last.to = i
    else Runs.push({ owner: s.owner, from: i, to: i })
  })
  return { Slices, Runs, size }
}
