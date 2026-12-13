// Go-Back-N 창 크기 = 2^m : ACK 이 모두 사라진 뒤 Time-out 으로 다시 온 Frame 0 을 새 Frame 으로 잘못 받는다 (원본 framing-error-control img_16)
import type { Flow, RecvState, SendState } from '../arq'

const s = (sn: number): SendState => ({ sf: 0, sn, out: [0, 1, 2, 3].slice(0, sn) })
const r = (rn: number): RecvState => ({ rn, marked: [rn] })

export const GbnWinFull: Flow = {
  send: { seq: [0, 1, 2, 3, 0], win: 4, ptr: ['f', 'n'] },
  recv: { seq: [0, 1, 2, 3, 0], win: 1, ptr: ['r'] },
  end: 5.4,
  scenes: [
    { t: 0.6, t0: 0, send: s(1), recv: r(0) },
    { t: 1.6, t0: 0.6, send: s(2), recv: r(1) },
    { t: 2.6, t0: 1.6, send: s(3), recv: r(2) },
    { t: 3.6, t0: 2.6, send: s(4), recv: r(3) },
    { t: 4.6, t0: 3.6, send: s(4), recv: r(4), status: 'Time-out' },
    { t: 5, send: s(4), recv: r(4), status: 'Time-out' },
  ],
  labels: [
    { t: 4, side: 'send', text: 'Time-out' },
    { t: 5, side: 'recv', text: 'Erroneously\naccepted', tone: 'box' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 0, t1: 0.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 0.6, t1: 1, lost: 0.35 },
    { label: 'Frame 1', dir: 'frame', t0: 1, t1: 1.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 1.6, t1: 2, lost: 0.35 },
    { label: 'Frame 2', dir: 'frame', t0: 2, t1: 2.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 2.6, t1: 3, lost: 0.35 },
    { label: 'Frame 3', dir: 'frame', t0: 3, t1: 3.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 3.6, t1: 4, lost: 0.35 },
    { label: 'Frame 0', dir: 'frame', t0: 4, t1: 4.6, at: 0.3 },
  ],
  timers: [{ col: 0, t0: 0, t1: 4, end: 'timeout' }],
}
