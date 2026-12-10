// Go-Back-N timeout case : 원본 그림 (framing-error-control img_18) 의 줄을 장면 · 시각으로 옮긴 자료
// 칸 번호 · S_f · S_n · R_n · 라벨은 원본 그림 그대로 (원본 줄 순서 = 시각)
import type { Flow, RecvState, SendState } from '../arq'

const s = (sf: number, sn: number, out: number[] = []): SendState => ({ sf, sn, out })
const r = (rn: number): RecvState => ({ rn, marked: [rn] })

export const GbnTimeout: Flow = {
  send: { seq: [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2], win: 7, ptr: ['f', 'n'] },
  recv: { seq: [0, 1, 2, 3, 4, 5, 6, 7], win: 1, ptr: ['r'] },
  end: 11,
  scenes: [
    { t: 0, send: s(0, 0), recv: r(0), status: 'Start timer' },
    { t: 1.5, t0: 1, send: s(0, 1, [0]), recv: r(1) },
    { t: 2, send: s(1, 1), recv: r(1) },
    { t: 3.5, t0: 3, send: s(1, 2, [1]), recv: r(1) },
    { t: 4.5, t0: 4, send: s(1, 3, [1, 2]), recv: r(1) },
    { t: 5.5, t0: 5, send: s(1, 4, [1, 2, 3]), recv: r(1) },
    { t: 6.5, t0: 6, send: s(1, 1, [1, 2, 3]), recv: r(2), status: 'Time-out · Restart' },
    { t: 7.5, t0: 7, send: s(1, 2, [1, 2, 3]), recv: r(3) },
    { t: 8.5, t0: 8, send: s(1, 3, [1, 2, 3]), recv: r(4) },
    { t: 9, send: s(2, 4, [2, 3]), recv: r(4) },
    { t: 10, send: s(3, 4, [3]), recv: r(4) },
    { t: 11, send: s(4, 4), recv: r(4), status: 'Stop timer' },
  ],
  labels: [
    { t: 0, side: 'send', text: 'Initial' },
    { t: 0, side: 'recv', text: 'Initial' },
    { t: 1, side: 'send', text: 'Request' },
    { t: 1.5, side: 'recv', text: 'Arrival' },
    { t: 3, side: 'send', text: 'Request' },
    { t: 4, side: 'send', text: 'Request' },
    { t: 4.5, side: 'recv', text: 'Arrival\nNo action' },
    { t: 5, side: 'send', text: 'Request' },
    { t: 5.5, side: 'recv', text: 'Arrival\nNo action' },
    { t: 6, side: 'send', text: 'Time-out' },
    { t: 6.5, side: 'recv', text: 'Arrival' },
    { t: 7.5, side: 'recv', text: 'Arrival' },
    { t: 8.5, side: 'recv', text: 'Arrival' },
    { t: 9, side: 'send', text: 'Arrival' },
    { t: 10, side: 'send', text: 'Arrival' },
    { t: 11, side: 'send', text: 'Arrival' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 1, t1: 1.5 },
    { label: 'ACK 1', dir: 'ack', t0: 1.5, t1: 2 },
    { label: 'Frame 1', dir: 'frame', t0: 3, t1: 3.4, lost: 0.6 },
    { label: 'Frame 2', dir: 'frame', t0: 4, t1: 4.5 },
    { label: 'Frame 3', dir: 'frame', t0: 5, t1: 5.5 },
    { label: 'Frame 1 (resent)', dir: 'frame', t0: 6, t1: 6.5 },
    { label: 'ACK 2', dir: 'ack', t0: 6.5, t1: 9, at: 0.85 },
    { label: 'Frame 2 (resent)', dir: 'frame', t0: 7, t1: 7.5, at: 0.55 },
    { label: 'ACK 3', dir: 'ack', t0: 7.5, t1: 10, at: 0.85 },
    { label: 'Frame 3 (resent)', dir: 'frame', t0: 8, t1: 8.5, at: 0.55 },
    { label: 'ACK 4', dir: 'ack', t0: 8.5, t1: 11, at: 0.85 },
  ],
  timers: [{ col: 0, t0: 0, t1: 11, end: 'stop', marks: [{ t: 6 }] }],
}
