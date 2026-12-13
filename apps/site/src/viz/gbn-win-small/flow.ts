// Go-Back-N 창 크기 < 2^m : ACK 이 모두 사라진 뒤 Time-out 으로 다시 온 Frame 0 은 버려진다 (원본 framing-error-control img_15)
// 원본 분홍 꺾인 화살표 (사라진 ACK) 는 라벨 없이 끊긴 ACK 선으로
import type { Flow, RecvState, SendState } from '../arq'

const s = (sn: number): SendState => ({ sf: 0, sn, out: [0, 1, 2].slice(0, sn) })
const r = (rn: number): RecvState => ({ rn, marked: [rn] })

export const GbnWinSmall: Flow = {
  send: { seq: [0, 1, 2, 3], win: 3, ptr: ['f', 'n'] },
  recv: { seq: [0, 1, 2, 3], win: 1, ptr: ['r'] },
  end: 4.4,
  scenes: [
    { t: 0.6, t0: 0, send: s(1), recv: r(0) },
    { t: 1.6, t0: 0.6, send: s(2), recv: r(1) },
    { t: 2.6, t0: 1.6, send: s(3), recv: r(2) },
    { t: 3.6, t0: 2.6, send: s(3), recv: r(3), status: 'Time-out' },
    { t: 4, send: s(3), recv: r(3), status: 'Time-out' },
  ],
  labels: [
    { t: 3, side: 'send', text: 'Time-out' },
    { t: 4, side: 'recv', text: 'Correctly\ndiscarded', tone: 'box' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 0, t1: 0.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 0.6, t1: 1, lost: 0.35 },
    { label: 'Frame 1', dir: 'frame', t0: 1, t1: 1.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 1.6, t1: 2, lost: 0.35 },
    { label: 'Frame 2', dir: 'frame', t0: 2, t1: 2.6, at: 0.3 },
    { label: '', dir: 'ack', t0: 2.6, t1: 3, lost: 0.35 },
    { label: 'Frame 0', dir: 'frame', t0: 3, t1: 3.6, at: 0.3 },
  ],
  timers: [{ col: 0, t0: 0, t1: 3, end: 'timeout' }],
}
