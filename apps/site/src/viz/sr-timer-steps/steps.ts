// Selective Repeat timer 하나 : 원본 번호 목록 (framing-error-control img_21) 의 문장과 장면마다의 칸 · 칩 자리
// 칸 상태 · 칩 움직임은 그 장면 문장이 말하는 것만 (0 ~ 9 번째 장면 = 원본 1 ~ 10 번째 줄)

export const Steps = [
  'Sender가 Frame 0, 1, 2, 3을 전송 (Timer를 Frame 0에 대해 시작)',
  'Frame 0 → 정상 수신, ACK(1) 도착',
  'Timer를 Frame 1에 대해 리셋',
  'Frame 1 → lost',
  'Frame 2 → 정상 수신, 버퍼에 저장',
  'Frame 3 → 정상 수신, 버퍼에 저장',
  'ACK(1)을 받았으므로 window가 이동하여 Sender가 Frame 4를 전송',
  'Frame 4 → lost',
  'Frame 1에 대한 timeout 발생 → Frame 1만 재전송',
  'Frame 1 정상 수신 → ACK 도착',
]

type SendCell = 'none' | 'sent' | 'acked'
type RecvCell = 'none' | 'ok' | 'buf'

const sendRow = (sent: number[], acked: number[]): SendCell[] => [0, 1, 2, 3, 4].map((c) => (acked.includes(c) ? 'acked' : sent.includes(c) ? 'sent' : 'none'))
const recvRow = (ok: number[], buf: number[]): RecvCell[] => [0, 1, 2, 3, 4].map((c) => (ok.includes(c) ? 'ok' : buf.includes(c) ? 'buf' : 'none'))

const S0123 = [0, 1, 2, 3]
const S01234 = [0, 1, 2, 3, 4]
export const SendCells: SendCell[][] = [
  sendRow(S0123, []),
  sendRow(S0123, [0]),
  sendRow(S0123, [0]),
  sendRow(S0123, [0]),
  sendRow(S0123, [0]),
  sendRow(S0123, [0]),
  sendRow(S01234, [0]),
  sendRow(S01234, [0]),
  sendRow(S01234, [0]),
  sendRow(S01234, [0, 1]),
]
export const RecvCells: RecvCell[][] = [
  recvRow([], []),
  recvRow([0], []),
  recvRow([0], []),
  recvRow([0], []),
  recvRow([0], [2]),
  recvRow([0], [2, 3]),
  recvRow([0], [2, 3]),
  recvRow([0], [2, 3]),
  recvRow([0], [2, 3]),
  recvRow([0, 1], [2, 3]),
]
// window 첫 칸 : 7 번째 줄에서 한 칸 옮겨짐
export const WinFrom = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1]
export const TimerAt: { col: number; timeout?: boolean }[] = [
  { col: 0 },
  { col: 0 },
  { col: 1 },
  { col: 1 },
  { col: 1 },
  { col: 1 },
  { col: 1 },
  { col: 1 },
  { col: 1, timeout: true },
  { col: 1 },
]

export interface Chip {
  label: string
  col: number
  dir: 'down' | 'up'
  // 장면마다 간 거리 (0 = 보낸 칸, 1 = 받은 칸), 없으면 안 보임
  pos: (number | undefined)[]
  // 끊긴 자리
  lostAt?: number
  // 장면 안에서 움직이는 구간 (0 ~ 1), 없으면 장면 전체
  win?: Record<number, [number, number]>
}

const _ = undefined
const Mid = 0.42
const LostAt = 0.6
export const Chips: Chip[] = [
  { label: 'Frame 0', col: 0, dir: 'down', pos: [Mid, 1], win: { 1: [0, 0.5] } },
  { label: 'ACK(1)', col: 0, dir: 'up', pos: [_, 1], win: { 1: [0.5, 1] } },
  { label: 'Frame 1', col: 1, dir: 'down', pos: [Mid, Mid, Mid, LostAt, LostAt, LostAt, LostAt, LostAt], lostAt: LostAt },
  { label: 'Frame 2', col: 2, dir: 'down', pos: [Mid, Mid, Mid, Mid, 1] },
  { label: 'Frame 3', col: 3, dir: 'down', pos: [Mid, Mid, Mid, Mid, Mid, 1] },
  { label: 'Frame 4', col: 4, dir: 'down', pos: [_, _, _, _, _, _, Mid, LostAt, LostAt, LostAt], lostAt: LostAt },
  { label: 'Frame 1', col: 1, dir: 'down', pos: [_, _, _, _, _, _, _, _, Mid, 1], win: { 9: [0, 0.5] } },
  { label: 'ACK', col: 1, dir: 'up', pos: [_, _, _, _, _, _, _, _, _, 1], win: { 9: [0.5, 1] } },
]
