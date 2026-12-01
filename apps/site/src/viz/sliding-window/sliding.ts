// Sliding Window (send window) : 번호는 4 bit 라 0 ~ 15 를 돈다
// sf · sn 은 번호가 아니라 지금까지 센 순서 (0, 1, 2 ...) 라서 15 → 0 으로 넘어가도 이어진다

export const SeqBits = 4
export const SeqMod = 2 ** SeqBits

export interface SwState {
  // 첫 outstanding frame
  sf: number
  // 다음 보낼 frame
  sn: number
}

export type CellKind = 'outstanding' | 'ready' | 'outside'

export const initState = (sent: number, size: number): SwState => ({ sf: 0, sn: Math.max(0, Math.min(sent, size)) })
export const canSend = (s: SwState, size: number) => s.sn - s.sf < size
export const canAck = (s: SwState) => s.sn > s.sf
export const send = (s: SwState, size: number): SwState => (canSend(s, size) ? { sf: s.sf, sn: s.sn + 1 } : s)
// ACK 를 받으면 window 가 오른쪽으로 한 칸 (size 는 그대로)
export const ack = (s: SwState): SwState => (canAck(s) ? { sf: s.sf + 1, sn: s.sn } : s)

// 번호 i 의 칸 종류 : sf 로부터 떨어진 거리로 가른다
export function cellKind(i: number, s: SwState, size: number): CellKind {
  const D = (((i - s.sf) % SeqMod) + SeqMod) % SeqMod
  if (D < s.sn - s.sf) return 'outstanding'
  if (D < size) return 'ready'
  return 'outside'
}
