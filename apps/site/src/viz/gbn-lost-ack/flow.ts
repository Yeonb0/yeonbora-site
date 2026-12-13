// Go-Back-N cumulative ACK : ACK 2 가 사라져도 ACK 3 이 오면 창이 두 칸 옮겨진다 (원본 framing-error-control img_17)
import type { Flow, RecvState, SendState } from '../arq'

const s = (sf: number, sn: number, out: number[] = []): SendState => ({ sf, sn, out })
const r = (rn: number): RecvState => ({ rn, marked: [rn] })

export const GbnLostAck: Flow = {
  send: { seq: [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2], win: 7, ptr: ['f', 'n'] },
  recv: { seq: [0, 1, 2, 3, 4, 5, 6, 7], win: 1, ptr: ['r'] },
  end: 7,
  scenes: [
    { t: 0, send: s(0, 0), recv: r(0), status: 'Start timer', caption: 'Initial : S_f · S_n · R_n 모두 0, timer 시작' },
    { t: 1.5, t0: 1, send: s(0, 1, [0]), recv: r(1), caption: 'Frame 0 도착 → R_n = 1, ACK 1 보냄' },
    { t: 2, send: s(1, 1), recv: r(1), caption: 'ACK 1 도착 → window 한 칸 밀림 (S_f = 1)' },
    { t: 3.5, t0: 3, send: s(1, 2, [1]), recv: r(2), caption: 'Frame 1 도착 → R_n = 2, ACK 2 보냄' },
    { t: 4.5, t0: 4, send: s(1, 3, [1, 2]), recv: r(3), caption: 'ACK 2 는 가다가 Lost, Frame 2 는 도착 → R_n = 3' },
    { t: 5.5, t0: 5, send: s(1, 4, [1, 2, 3]), recv: r(4), caption: 'Frame 3 도착 → R_n = 4, ACK 4 보냄' },
    { t: 6, send: s(3, 4, [3]), recv: r(4), caption: 'ACK 3 도착 → 1, 2 제대로 받았다는 것 확인, window 2 칸 옮김' },
    { t: 7, send: s(4, 4), recv: r(4), status: 'Stop timer', caption: 'ACK 4 도착 → S_f = S_n = 4, timer 멈춤' },
  ],
  labels: [
    { t: 0, side: 'send', text: 'Initial' },
    { t: 0, side: 'recv', text: 'Initial' },
    { t: 1, side: 'send', text: 'Request' },
    { t: 1.5, side: 'recv', text: 'Arrival' },
    { t: 2, side: 'send', text: 'Arrival' },
    { t: 3, side: 'send', text: 'Request' },
    { t: 3.5, side: 'recv', text: 'Arrival' },
    { t: 4, side: 'send', text: 'Request' },
    { t: 4.5, side: 'recv', text: 'Arrival' },
    { t: 5, side: 'send', text: 'Request' },
    { t: 5.5, side: 'recv', text: 'Arrival' },
    { t: 6, side: 'send', text: 'Arrival' },
    { t: 7, side: 'send', text: 'Arrival' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 1, t1: 1.5 },
    { label: 'ACK 1', dir: 'ack', t0: 1.5, t1: 2 },
    { label: 'Frame 1', dir: 'frame', t0: 3, t1: 3.5 },
    { label: 'ACK 2', dir: 'ack', t0: 3.5, t1: 4.4, lost: 0.85, at: 0.3 },
    { label: 'Frame 2', dir: 'frame', t0: 4, t1: 4.5, at: 0.3 },
    { label: 'ACK 3', dir: 'ack', t0: 4.5, t1: 6, at: 0.3 },
    { label: 'Frame 3', dir: 'frame', t0: 5, t1: 5.5, at: 0.3 },
    { label: 'ACK 4', dir: 'ack', t0: 5.5, t1: 7, at: 0.3 },
  ],
  timers: [{ col: 0, t0: 0, t1: 7, end: 'stop' }],
}
