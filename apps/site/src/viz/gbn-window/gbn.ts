// Go-Back-N 한 번 돌리기 : 장면마다 송신 window (Sf · Sn) · 수신 Rn · 전송 중 frame 을 기록한다
// 채널은 보낸 순서대로 도착하고, 채널이 비었는데 ACK 를 못 받은 frame 이 있으면 timeout 으로 친다

// sequence number bit 수 : 번호는 0 ~ 2^m - 1 을 돈다
export const SeqBits = 3
export const SeqMod = 2 ** SeqBits

export type FrameKind = 'send' | 'recv' | 'lost' | 'drop' | 'timeout'

export interface Frame {
  kind: FrameKind
  // 이 장면의 frame (보낸 순서 번호, timeout 은 없음)
  frame?: number
  // 다시 보낸 frame 인지
  resend?: boolean
  sf: number
  sn: number
  rn: number
  // 전송 중 frame (보낸 순서 번호, 먼저 보낸 것이 앞)
  inflight: number[]
}

export interface GbnInput {
  // 보낼 frame 수
  total: number
  // send window 크기 N
  window: number
  // 처음 보낼 때 사라지는 frame (없으면 -1)
  lost: number
}

export const seq = (i: number) => i % SeqMod

export function gbnFrames({ total, window: N, lost }: GbnInput): Frame[] {
  if (N < 1 || N > SeqMod - 1) throw new Error(`window 는 1 ~ ${SeqMod - 1} 이어야 한다 (${N})`)
  let sf = 0
  let sn = 0
  let rn = 0
  let LostDone = false
  const Sent = new Set<number>()
  const Inflight: number[] = []
  const Out: Frame[] = []
  const push = (kind: FrameKind, frame?: number, resend?: boolean) =>
    Out.push({ kind, frame, resend, sf, sn, rn, inflight: [...Inflight] })

  const sendAll = () => {
    while (sn < sf + N && sn < total) {
      const f = sn
      const Resend = Sent.has(f)
      Sent.add(f)
      sn++
      Inflight.push(f)
      push('send', f, Resend || undefined)
    }
  }

  sendAll()
  // 장면 수가 끝없이 늘지 않게 막는 안전 장치
  for (let Guard = 0; sf < total && Guard < 10000; Guard++) {
    const f = Inflight.shift()
    if (f === undefined) {
      // 채널이 비었는데 Sf 의 ACK 가 없다 : timer 만료, window 처음부터 다시 보낸다
      sn = sf
      push('timeout')
      sendAll()
      continue
    }
    if (f === lost && !LostDone) {
      LostDone = true
      push('lost', f)
    } else if (f === rn) {
      // 기다리던 frame : 받고 ACK (다음 기대 번호) 를 보내면 Sf 가 따라온다
      rn++
      sf = rn
      push('recv', f)
      sendAll()
    } else {
      // receive window 가 1 칸 : 순서가 아닌 frame 은 버린다
      push('drop', f)
    }
  }
  return Out
}
