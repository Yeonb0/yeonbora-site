// count-to-infinity : A - B 링크가 끊긴 뒤 B 와 C 가 서로 table 을 주고받으며 A 행 cost 를 올리는 과정
// 노트 Routing-16 ~ 19 의 graph : A - B 1 · B - C 1 · A - C 25
import { advertOf, converge, cutLink, initDv, receive, type Change, type DvState, type Link, type Mode } from '../distance-vector/dv'

export interface CtiFrame {
  kind: 'start' | 'cut' | 'send'
  // 보낸 쪽 · 받는 쪽 · 그 vector 의 A 행 (undefined : 빠짐, Infinity : poison)
  from?: string
  to?: string
  advertA?: number
  S: DvState
  Changed: Change[]
}

export const CtiNodes = ['A', 'B', 'C']
export const ctiLinks = (linkAC: number): Link[] => [
  { a: 'A', b: 'B', cost: 1 },
  { a: 'B', b: 'C', cost: 1 },
  { a: 'A', b: 'C', cost: linkAC },
]

// 끊기기 전 수렴 → 끊김 → B · C 가 번갈아 table 을 보낸다 (B 가 먼저), 연속 두 번 아무것도 안 바뀌면 끝
export function ctiFrames(o: { linkAC: number; mode: Mode; maxSteps?: number }): CtiFrame[] {
  const Max = o.maxSteps ?? 120
  let S = converge(initDv(CtiNodes, ctiLinks(o.linkAC)), o.mode)
  const Out: CtiFrame[] = [{ kind: 'start', S, Changed: [] }]
  const Cut = cutLink(S, 'A', 'B')
  S = Cut.S
  Out.push({ kind: 'cut', S, Changed: Cut.Changed })

  let from = 'B'
  let to = 'C'
  let Quiet = 0
  while (Quiet < 2 && Out.length < Max) {
    const V = advertOf(S, from, to, o.mode)
    const R = receive(S, from, to, V)
    S = R.S
    Quiet = R.Changed.length === 0 ? Quiet + 1 : 0
    // 아무것도 안 바뀐 마지막 두 번은 보여 줄 필요가 없다
    if (R.Changed.length > 0 || Quiet === 1) Out.push({ kind: 'send', from, to, advertA: V.A, S, Changed: R.Changed })
    ;[from, to] = [to, from]
  }
  return Out
}
