// Path MTU Discovery : D = 1 로 보내고, 막히면 ICMP 를 받아 size 를 줄여 다시 보낸다
// 노드 번호 : 0 출발, 링크 i 는 노드 i 와 i + 1 사이 (Mtus[i])
export const pathMtu = (Mtus: number[]) => Math.min(...Mtus)

export interface Attempt {
  size: number
  // 처음으로 size 보다 MTU 가 작은 링크 번호 (-1 이면 모두 통과)
  blockedAt: number
  // ICMP 가 알려 주는 막은 링크의 MTU
  next?: number
}

export function pmtuAttempts(start: number, Mtus: number[]): Attempt[] {
  const Out: Attempt[] = []
  let size = start
  for (;;) {
    const i = Mtus.findIndex((m) => m < size)
    if (i < 0) {
      Out.push({ size, blockedAt: -1 })
      return Out
    }
    Out.push({ size, blockedAt: i, next: Mtus[i] })
    size = Mtus[i]
  }
}

export type Kind = 'send' | 'drop' | 'icmp' | 'arrive'
export interface PmtuFrame {
  kind: Kind
  size: number
  // 막힌 링크의 MTU (drop · icmp 장면)
  mtu?: number
  blockedAt: number
  data: { at: number; show: boolean }
  icmp: { at: number; show: boolean }
  // 처음 보내는 장면인지 (다시 보내는 장면과 글이 다르다)
  first: boolean
}

export function pmtuFrames(start: number, Mtus: number[]): PmtuFrame[] {
  const Frames: PmtuFrame[] = []
  const Last = Mtus.length
  pmtuAttempts(start, Mtus).forEach((a, n) => {
    const base = { size: a.size, blockedAt: a.blockedAt, mtu: a.next, first: n === 0 }
    Frames.push({ ...base, kind: 'send', data: { at: 0, show: true }, icmp: { at: 0, show: false } })
    if (a.blockedAt < 0) {
      Frames.push({ ...base, kind: 'arrive', data: { at: Last, show: true }, icmp: { at: 0, show: false } })
      return
    }
    Frames.push({ ...base, kind: 'drop', data: { at: a.blockedAt, show: true }, icmp: { at: a.blockedAt, show: false } })
    Frames.push({ ...base, kind: 'icmp', data: { at: a.blockedAt, show: false }, icmp: { at: 0, show: true } })
  })
  return Frames
}
