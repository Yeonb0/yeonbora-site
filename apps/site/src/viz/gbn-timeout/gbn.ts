// Go-Back-N timeout case : 원본 그림 (framing-error-control img_18) 의 줄을 장면으로 옮긴 자료
// 칸 번호 · S_f · S_n · R_n · 라벨은 원본 그대로 (원본 줄 순서 = 장면 순서)

// 송신 칸 줄 : 0 1 2 3 4 5 6 7 0 1 2
export const SendSeq = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2]
// 수신 칸 줄 : 0 ~ 7
export const RecvSeq = [0, 1, 2, 3, 4, 5, 6, 7]
// 송신 창 크기 (원본 회색 띠 칸 수)
export const WinSize = 7

export type Timer = 'start' | 'timeout' | 'stop'

export interface Scene {
  // 송신 쪽 줄 라벨 (Initial · Request · Time-out · Arrival, 없으면 '')
  send: string
  // 칸 번호 (SendSeq 의 자리)
  sf: number
  sn: number
  // 보냈지만 ACK 을 못 받은 칸 (원본 빨간 칸)
  out: number[]
  // 수신 쪽 줄 라벨 (Initial · Arrival, 없으면 '') · R_n 자리 · No action
  recv: string
  rn: number
  noAction?: boolean
  timer?: Timer
}

export const Scenes: Scene[] = [
  { send: 'Initial', sf: 0, sn: 0, out: [], recv: 'Initial', rn: 0, timer: 'start' },
  { send: 'Request', sf: 0, sn: 1, out: [0], recv: 'Arrival', rn: 1 },
  { send: '', sf: 1, sn: 1, out: [], recv: '', rn: 1 },
  { send: 'Request', sf: 1, sn: 2, out: [1], recv: '', rn: 1 },
  { send: 'Request', sf: 1, sn: 3, out: [1, 2], recv: 'Arrival', rn: 1, noAction: true },
  { send: 'Request', sf: 1, sn: 4, out: [1, 2, 3], recv: 'Arrival', rn: 1, noAction: true },
  { send: 'Time-out', sf: 1, sn: 1, out: [1, 2, 3], recv: 'Arrival', rn: 2, timer: 'timeout' },
  { send: '', sf: 1, sn: 2, out: [1, 2, 3], recv: 'Arrival', rn: 3 },
  { send: '', sf: 1, sn: 3, out: [1, 2, 3], recv: 'Arrival', rn: 4 },
  { send: 'Arrival', sf: 2, sn: 4, out: [2, 3], recv: '', rn: 4 },
  { send: 'Arrival', sf: 3, sn: 4, out: [3], recv: '', rn: 4 },
  { send: 'Arrival', sf: 4, sn: 4, out: [], recv: '', rn: 4, timer: 'stop' },
]

export type Dir = 'frame' | 'ack'

export interface Msg {
  label: string
  dir: Dir
  // 보낸 장면 · 도착한 장면 (손실이면 lost 장면에서 멈춤)
  from: number
  to: number
  lost?: boolean
}

// 원본 띠 : Frame 은 A → B, ACK 은 B → A. ACK 2 · 3 · 4 는 다시 보낸 Frame 과 엇갈리며 몇 장면에 걸쳐 온다
export const Msgs: Msg[] = [
  { label: 'Frame 0', dir: 'frame', from: 1, to: 1 },
  { label: 'ACK 1', dir: 'ack', from: 2, to: 2 },
  { label: 'Frame 1', dir: 'frame', from: 3, to: 3, lost: true },
  { label: 'Frame 2', dir: 'frame', from: 4, to: 4 },
  { label: 'Frame 3', dir: 'frame', from: 5, to: 5 },
  { label: 'Frame 1 (resent)', dir: 'frame', from: 6, to: 6 },
  { label: 'Frame 2 (resent)', dir: 'frame', from: 7, to: 7 },
  { label: 'ACK 2', dir: 'ack', from: 7, to: 9 },
  { label: 'Frame 3 (resent)', dir: 'frame', from: 8, to: 8 },
  { label: 'ACK 3', dir: 'ack', from: 8, to: 10 },
  { label: 'ACK 4', dir: 'ack', from: 9, to: 11 },
]

// 장면 k 끝에서 메시지가 간 거리 (0 = 보낸 쪽, 1 = 받은 쪽), 장면 밖이면 null
// 손실 메시지는 가운데 (0.5) 에서 멈춘다
export function progress(m: Msg, k: number): number | null {
  if (k < m.from || k > m.to) return null
  const P = (k - m.from + 1) / (m.to - m.from + 1)
  return m.lost ? P * 0.5 : P
}

// 장면이 바뀌는 동안 (t : 0 → 1) 의 거리 : 이전 장면 끝에서 이번 장면 끝까지
export function travel(m: Msg, k: number, t: number): number | null {
  const End = progress(m, k)
  if (End === null) return null
  const Start = progress(m, k - 1) ?? 0
  return Start + (End - Start) * t
}
