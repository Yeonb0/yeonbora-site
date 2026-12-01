// Stop-and-Wait 에서 sequence number 를 1 bit (0, 1) 로 번갈아 쓸 때 세 가지 경우
// 번호 : frame 은 sender 가 붙인 번호, ACK 는 next expected (다음에 기다리는 번호)
// y0 · y1 은 시간 축 위치 (칸 단위) : 위에서 아래로 흐른다

export type CaseKind = 'frame-loss' | 'ack-lost' | 'late-ack'
export const CaseKinds: CaseKind[] = ['frame-loss', 'ack-lost', 'late-ack']

export interface Msg {
  // sender → receiver 면 fwd (frame), 돌아오면 back (ACK)
  dir: 'fwd' | 'back'
  label: string
  y0: number
  y1: number
  // 도중에 사라짐
  lost?: boolean
}

export type EvKind = 'send' | 'recv' | 'discard' | 'timeout' | 'ackIn'

export interface Ev {
  kind: EvKind
  // 이 장면에서 새로 그리는 메시지
  msg?: Msg
  // 이 장면의 frame · ACK 번호
  frame?: number
  ack?: number
  // timeout 표시 위치 (sender 쪽 y)
  timeoutY?: number
  // 장면 뒤 sender 번호 Sn · receiver 가 기다리는 번호 Rn
  sn: number
  rn: number
}

const F = (n: number) => `F(${n})`
const A = (n: number) => `ACK ${n}`

export function seqCase(kind: CaseKind): Ev[] {
  switch (kind) {
    case 'frame-loss':
      return [
        { kind: 'send', frame: 0, msg: { dir: 'fwd', label: F(0), y0: 0.2, y1: 1.6, lost: true }, sn: 0, rn: 0 },
        { kind: 'timeout', frame: 0, timeoutY: 2.4, msg: { dir: 'fwd', label: F(0), y0: 2.4, y1: 3.8 }, sn: 0, rn: 0 },
        { kind: 'recv', frame: 0, ack: 1, msg: { dir: 'back', label: A(1), y0: 3.8, y1: 5.2 }, sn: 0, rn: 1 },
        { kind: 'ackIn', ack: 1, sn: 1, rn: 1 },
      ]
    case 'ack-lost':
      return [
        { kind: 'send', frame: 0, msg: { dir: 'fwd', label: F(0), y0: 0.2, y1: 1.6 }, sn: 0, rn: 0 },
        { kind: 'recv', frame: 0, ack: 1, msg: { dir: 'back', label: A(1), y0: 1.6, y1: 3, lost: true }, sn: 0, rn: 1 },
        { kind: 'timeout', frame: 0, timeoutY: 3.6, msg: { dir: 'fwd', label: F(0), y0: 3.6, y1: 5 }, sn: 0, rn: 1 },
        { kind: 'discard', frame: 0, ack: 1, msg: { dir: 'back', label: A(1), y0: 5, y1: 6.4 }, sn: 0, rn: 1 },
        { kind: 'ackIn', ack: 1, sn: 1, rn: 1 },
      ]
    case 'late-ack':
      return [
        { kind: 'send', frame: 0, msg: { dir: 'fwd', label: F(0), y0: 0.2, y1: 1.6 }, sn: 0, rn: 0 },
        { kind: 'recv', frame: 0, ack: 1, msg: { dir: 'back', label: A(1), y0: 1.6, y1: 4 }, sn: 0, rn: 1 },
        { kind: 'timeout', frame: 0, timeoutY: 2.2, msg: { dir: 'fwd', label: F(0), y0: 2.2, y1: 3.6 }, sn: 0, rn: 1 },
        { kind: 'discard', frame: 0, ack: 1, msg: { dir: 'back', label: A(1), y0: 3.6, y1: 5 }, sn: 0, rn: 1 },
        { kind: 'ackIn', ack: 1, sn: 1, rn: 1 },
        { kind: 'send', frame: 1, msg: { dir: 'fwd', label: F(1), y0: 4.2, y1: 5.6 }, sn: 1, rn: 1 },
        { kind: 'ackIn', ack: 1, sn: 1, rn: 1 },
        { kind: 'recv', frame: 1, ack: 0, msg: { dir: 'back', label: A(0), y0: 5.6, y1: 7 }, sn: 1, rn: 0 },
        { kind: 'ackIn', ack: 0, sn: 0, rn: 0 },
      ]
  }
}
