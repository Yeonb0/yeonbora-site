// Selective Repeat : Frame 1 손실 → NAK 1 → Frame 1 만 다시 보냄, 받아 둔 2 · 3 과 함께 넘김 (원본 framing-error-control img_20)
// timer 는 Frame 마다 하나 (원본 0 · 1 · 2 · 3)
import type { Flow, RecvState, SendState } from '../arq'

const s = (sf: number, sn: number, out: number[] = []): SendState => ({ sf, sn, out })
const r = (rn: number, marked: number[] = []): RecvState => ({ rn, marked })

export const SrNak: Flow = {
  send: { seq: [0, 1, 2, 3, 4, 5, 6, 7, 0], win: 4, ptr: ['f', 'n'] },
  recv: { seq: [0, 1, 2, 3, 4, 5, 6, 7], win: 4, ptr: ['r'], edge: true },
  end: 7,
  scenes: [
    { t: 0, send: s(0, 0), recv: r(0), caption: 'Initial : send window · receive window 크기 같음 (4 칸)' },
    { t: 1.5, t0: 1, send: s(0, 1, [0]), recv: r(1), caption: 'Frame 0 도착 → Frame 0 delivered, ACK 1 보냄' },
    { t: 2, send: s(1, 1), recv: r(1), caption: 'ACK 1 (0 번 frame 까지 받음) 도착 → S_f = 1' },
    { t: 3.5, t0: 3, send: s(1, 2, [1]), recv: r(1), caption: 'Frame 1 이 가다가 Lost' },
    { t: 4.5, t0: 4, send: s(1, 3, [1, 2]), recv: r(1, [2]), caption: 'Frame 2 도착 : window 안의 frame 이라 받아 둠' },
    { t: 5.5, t0: 5, send: s(1, 4, [1, 2, 3]), recv: r(1, [2, 3]), caption: '1 대신 다른 frame 이 와서 NAK 1 보냄, Frame 3 도 도착' },
    { t: 6, send: s(1, 4, [1, 2, 3]), recv: r(1, [2, 3]), caption: 'NAK 1 도착 → timeout 기다리지 않고 Frame 1 만 다시 보냄' },
    { t: 6.6, send: s(1, 4, [1, 2, 3]), recv: r(4), caption: 'Frame 1 (resend) 도착 → Frames 1, 2, 3 delivered, ACK 4 보냄' },
    { t: 7, send: s(4, 4), recv: r(4), caption: 'ACK 4 도착 → window 밀림 (S_f = 4), timer 모두 멈춤' },
  ],
  labels: [
    { t: 0, side: 'send', text: 'Initial' },
    { t: 0, side: 'recv', text: 'Initial' },
    { t: 1, side: 'send', text: 'Request' },
    { t: 1.5, side: 'recv', text: 'Arrival\nFrame 0\ndelivered' },
    { t: 2, side: 'send', text: 'Arrival' },
    { t: 3, side: 'send', text: 'Request' },
    { t: 4, side: 'send', text: 'Request' },
    { t: 4.5, side: 'recv', text: 'Arrival' },
    { t: 5, side: 'send', text: 'Request' },
    { t: 5.5, side: 'recv', text: 'Arrival' },
    { t: 6, side: 'send', text: 'Arrival' },
    { t: 6.6, side: 'recv', text: 'Arrival\nFrames 1, 2, 3\ndelivered' },
    { t: 7, side: 'send', text: 'Arrival' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 1, t1: 1.5 },
    { label: 'ACK 1', dir: 'ack', t0: 1.5, t1: 2 },
    { label: 'Frame 1', dir: 'frame', t0: 3, t1: 3.4, lost: 0.6 },
    { label: 'Frame 2', dir: 'frame', t0: 4, t1: 4.5, at: 0.3 },
    { label: 'NAK 1', dir: 'ack', t0: 4.6, t1: 6, at: 0.3 },
    { label: 'Frame 3', dir: 'frame', t0: 5, t1: 5.5, at: 0.3 },
    { label: 'Frame 1 (resend)', dir: 'frame', t0: 6, t1: 6.6, at: 0.45 },
    { label: 'ACK 4', dir: 'ack', t0: 6.6, t1: 7, at: 0.5 },
  ],
  timers: [
    { col: 2, t0: 1, t1: 2, end: 'stop', name: '0' },
    { col: 2, t0: 3, t1: 7, end: 'stop', name: '1', marks: [{ t: 6, name: '1' }] },
    { col: 1, t0: 4, t1: 7, end: 'stop', name: '2' },
    { col: 0, t0: 5, t1: 7, end: 'stop', name: '3' },
  ],
}
