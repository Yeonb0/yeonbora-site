// Stop-and-Wait 일련 번호 흐름 : Frame 1 손실 · ACK 1 손실 뒤 다시 보냄 (원본 framing-error-control img_11)
// 칸 · S_n · R_n · 라벨 · timer 는 원본 그림 그대로
import type { Flow, RecvState, SendState } from '../arq'

const s = (sn: number): SendState => ({ sn, out: [sn] })
const r = (rn: number): RecvState => ({ rn, marked: [rn] })

export const SawSeqFlow: Flow = {
  send: { seq: [0, 1, 0, 1, 0, 1], win: 0, ptr: ['n'], dashed: true },
  recv: { seq: [0, 1, 0, 1, 0, 1], win: 0, ptr: ['r'], dashed: true },
  end: 7.4,
  scenes: [
    { t: 0, send: s(0), recv: r(0), status: 'Start' },
    { t: 0.5, send: s(0), recv: r(1) },
    { t: 1, send: s(1), recv: r(1), status: 'Stop' },
    { t: 2.4, t0: 2, send: s(1), recv: r(1), status: 'Start' },
    { t: 3.5, t0: 3, send: s(1), recv: r(2), status: 'Time-out · restart' },
    { t: 4, send: s(2), recv: r(2), status: 'Stop' },
    { t: 5.5, t0: 5, send: s(2), recv: r(3), status: 'Start' },
    { t: 5.9, send: s(2), recv: r(3) },
    { t: 6.5, t0: 6, send: s(2), recv: r(3), status: 'Time-out · restart' },
    { t: 7, send: s(3), recv: r(3), status: 'Stop' },
  ],
  labels: [
    { t: 0, side: 'send', text: 'Request' },
    { t: 0.5, side: 'recv', text: 'Arrival' },
    { t: 1, side: 'send', text: 'Arrival' },
    { t: 2, side: 'send', text: 'Request' },
    { t: 3, side: 'send', text: 'Time-out' },
    { t: 3.5, side: 'recv', text: 'Arrival' },
    { t: 4, side: 'send', text: 'Arrival' },
    { t: 5, side: 'send', text: 'Request' },
    { t: 5.5, side: 'recv', text: 'Arrival' },
    { t: 6, side: 'send', text: 'Time-out' },
    { t: 6.5, side: 'recv', text: 'Arrival\nDiscard,\nduplicate' },
    { t: 7, side: 'send', text: 'Arrival' },
    { t: 7.4, side: 'send', text: '⋮' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 0, t1: 0.5 },
    { label: 'ACK 1', dir: 'ack', t0: 0.5, t1: 1 },
    { label: 'Frame 1', dir: 'frame', t0: 2, t1: 2.4, lost: 0.6 },
    { label: 'Frame 1 (resent)', dir: 'frame', t0: 3, t1: 3.5 },
    { label: 'ACK 0', dir: 'ack', t0: 3.5, t1: 4 },
    { label: 'Frame 0', dir: 'frame', t0: 5, t1: 5.5 },
    { label: 'ACK 1', dir: 'ack', t0: 5.5, t1: 5.9, lost: 0.6, at: 0.3 },
    { label: 'Frame 0 (resent)', dir: 'frame', t0: 6, t1: 6.5, at: 0.72 },
    { label: 'ACK 1', dir: 'ack', t0: 6.5, t1: 7, at: 0.6 },
  ],
  timers: [
    { col: 0, t0: 0, t1: 1, end: 'stop' },
    { col: 0, t0: 2, t1: 4, end: 'stop', marks: [{ t: 3 }] },
    { col: 0, t0: 5, t1: 7, end: 'stop', marks: [{ t: 6 }] },
  ],
}
