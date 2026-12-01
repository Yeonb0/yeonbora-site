// Cumulative ACK : ACK(n) 은 n-1 까지 다 받았다는 뜻이라 중간 ACK 하나가 사라져도 다음 ACK 로 이어진다
// frame 은 순서대로 도착하고, 받을 때마다 ACK(다음 기대 번호) 를 돌려 보낸다
export { seq } from '../gbn-window/gbn'

export type CumKind = 'send' | 'recv' | 'ack' | 'ackLost'

export interface CumScene {
  kind: CumKind
  // send · recv 의 frame (보낸 순서 번호)
  frame?: number
  // ack · ackLost 의 ACK 번호 (n : n-1 까지 받음)
  ack?: number
  // ack 로 window 가 옮겨 간 칸 수
  moved?: number
  sf: number
  sn: number
  rn: number
  // 전송 중 frame (먼저 보낸 것이 앞)
  inflight: number[]
}

export interface CumInput {
  total: number
  window: number
  // 사라지는 ACK 번호 (없으면 -1). 마지막 ACK 는 뒤에 이어 줄 ACK 가 없어 무시한다
  lostAck: number
}

export function cumulativeAckScenes({ total, window: N, lostAck }: CumInput): CumScene[] {
  if (N < 2) throw new Error(`window 는 2 이상이어야 한다 (${N})`)
  const Lost = lostAck >= 1 && lostAck < total ? lostAck : -1
  let sf = 0
  let sn = 0
  let rn = 0
  const Inflight: number[] = []
  const Out: CumScene[] = []
  const push = (s: Omit<CumScene, 'sf' | 'sn' | 'rn' | 'inflight'>) => Out.push({ ...s, sf, sn, rn, inflight: [...Inflight] })
  const sendAll = () => {
    while (sn < sf + N && sn < total) {
      Inflight.push(sn)
      sn++
      push({ kind: 'send', frame: sn - 1 })
    }
  }
  sendAll()
  // 장면 수가 끝없이 늘지 않게 막는 안전 장치
  for (let Guard = 0; sf < total && Guard < 10000; Guard++) {
    const f = Inflight.shift()
    if (f === undefined) break
    rn = f + 1
    push({ kind: 'recv', frame: f })
    if (rn === Lost) {
      push({ kind: 'ackLost', ack: rn })
    } else {
      const Moved = rn - sf
      sf = rn
      push({ kind: 'ack', ack: rn, moved: Moved })
      sendAll()
    }
  }
  return Out
}
