// Selective Repeat timer 진행 : 원본 번호 목록 (framing-error-control img_21) 열 줄을 장면으로
// 그림 아래 글은 원본 문장 그대로, 시간축의 Frame · ACK · timer 는 그 문장이 말하는 것만 그린다 (창 칸은 원본에 없어 그리지 않음)
import type { Flow } from '../arq'

const Steps = [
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
const Times = [0.9, 2, 2.02, 2.1, 2.4, 2.8, 3.2, 3.6, 4.8, 5.4]
const Starts = [0, 0.9, 2, 2.02, 2.1, 2.4, 2.8, 3.2, 4.2, 4.8]

export const SrTimerSteps: Flow = {
  end: 5.6,
  rowH: 64,
  scenes: Steps.map((c, i) => ({
    t: Times[i],
    t0: Starts[i],
    caption: `${i + 1}. ${c}`,
    status: i < 2 ? 'Timer : Frame 0' : i < 8 ? 'Timer : Frame 1' : i === 8 ? 'timeout' : undefined,
  })),
  labels: [
    { t: 1.3, side: 'recv', text: '정상 수신' },
    { t: 2.4, side: 'recv', text: '버퍼에 저장' },
    { t: 2.8, side: 'recv', text: '버퍼에 저장' },
    { t: 4.2, side: 'send', text: 'timeout' },
    { t: 4.8, side: 'recv', text: '정상 수신' },
  ],
  msgs: [
    { label: 'Frame 0', dir: 'frame', t0: 0, t1: 1.3, at: 0.15 },
    { label: 'Frame 1', dir: 'frame', t0: 0.3, t1: 2.1, lost: 0.6, at: 0.3 },
    { label: 'Frame 2', dir: 'frame', t0: 0.6, t1: 2.4, at: 0.45 },
    { label: 'Frame 3', dir: 'frame', t0: 0.9, t1: 2.8, at: 0.62 },
    { label: 'ACK(1)', dir: 'ack', t0: 1.3, t1: 2, at: 0.15 },
    { label: 'Frame 4', dir: 'frame', t0: 3, t1: 3.6, lost: 0.6 },
    { label: 'Frame 1', dir: 'frame', t0: 4.2, t1: 4.8 },
    { label: 'ACK', dir: 'ack', t0: 4.8, t1: 5.4 },
  ],
  timers: [
    { col: 0, t0: 0, t1: 2, end: 'stop', name: '0' },
    { col: 1, t0: 2.02, t1: 5.4, end: 'stop', name: '1', marks: [{ t: 4.2 }] },
  ],
}
