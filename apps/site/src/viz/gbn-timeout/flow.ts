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
    { t: 0, send: s(0, 0), recv: r(0), status: 'Start timer', caption: 'Initial : S_f · S_n · R_n 모두 0, timer 시작' },
    { t: 1.5, t0: 1, send: s(0, 1, [0]), recv: r(1), caption: 'Frame 0 도착 → R_n = 1, ACK 1 보냄' },
    { t: 2, send: s(1, 1), recv: r(1), caption: 'ACK 1 도착 → window 한 칸 밀림 (S_f = 1)' },
    { t: 3.5, t0: 3, send: s(1, 2, [1]), recv: r(1), caption: 'Frame 1 이 가다가 Lost' },
    { t: 4.5, t0: 4, send: s(1, 3, [1, 2]), recv: r(1), caption: 'Frame 2 도착 : 기다리던 1 이 아니라 ACK 전송 X (No action)' },
    { t: 5.5, t0: 5, send: s(1, 4, [1, 2, 3]), recv: r(1), caption: 'Frame 3 도 out-of-order → ACK 전송 X (No action)' },
    { t: 6.5, t0: 6, send: s(1, 1, [1, 2, 3]), recv: r(2), status: 'Time-out · Restart', caption: 'Time-out → window 안 frame 모두 다시 보냄, Frame 1 (resent) 도착' },
    { t: 7.5, t0: 7, send: s(1, 2, [1, 2, 3]), recv: r(3), caption: 'Frame 2 (resent) 도착 → R_n = 3' },
    { t: 8.5, t0: 8, send: s(1, 3, [1, 2, 3]), recv: r(4), caption: 'Frame 3 (resent) 도착 → R_n = 4' },
    { t: 9, send: s(2, 4, [2, 3]), recv: r(4), caption: 'ACK 2 도착 → window 한 칸 밀림 (S_f = 2)' },
    { t: 10, send: s(3, 4, [3]), recv: r(4), caption: 'ACK 3 도착 → S_f = 3' },
    { t: 11, send: s(4, 4), recv: r(4), status: 'Stop timer', caption: 'ACK 4 도착 → S_f = S_n = 4, timer 멈춤' },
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
