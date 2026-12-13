// 802.11n 최고 속도 계산 슬라이드 (원본 case-study-wi-fi img_11) : 64QAM · Coding 5/6 · 108 subcarriers · Short GI
// 글줄은 원본 그대로, 장면마다 한 항목씩. 곱셈에 쓰는 수 (6 · 5/6 · 540 · 277,777) 는 앞 줄의 자리에서 미끄러져 온다
import type { Board, BoardTone, Item } from '../board'

const Items: Item[] = []
const S = 16
// 고정폭 글꼴의 글자 폭은 기기마다 0.5 ~ 0.6 em : 낱말마다 제 칸에 따로 놓아 어긋남이 한 낱말 안에서 끝나게 한다
const CW = S * 0.56
const X0 = 8
const x = (col: number) => X0 + col * CW
const Y = [22, 48, 88, 114, 154, 180, 220, 246, 288]

// 글줄 : col0 칸에서 시작해 낱말마다 item 하나 (화면 읽기 글은 낱말을 띄어 이어 붙인 원문 그대로)
function words(id: string, t: string, col0: number, line: number, from: number, tone?: BoardTone) {
  let col = col0
  t.split(' ').forEach((w, j) => {
    if (w) Items.push({ id: `${id}-${j}`, t: w, x: x(col), y: Y[line], from, tone, mono: true, size: S, anchor: 'start' })
    col += w.length + 1
  })
}
// 베껴 쓰는 수 : 앞 줄의 (col, line) 자리에서 기다리다가 from 장면에 (col, line) 으로 미끄러져 온다
function copy(id: string, t: string, src: [number, number], dst: [number, number], from: number) {
  Items.push({ id, t, x: x(src[0]), y: Y[src[1]], from, tone: 'navy', mono: true, size: S, anchor: 'start', marks: [{ k: from, x: x(dst[0]), y: Y[dst[1]] }] })
}

// 0 : Modulation
words('l0', '• Modulation: 64QAM', 0, 0, 0)
words('l0s', '– 6 bits are coded per subcarrier', 2, 1, 0)

// 1 : Coding
words('l1', '• Coding: 5/6', 0, 2, 1)
words('l1s', '– 16.6% redundant bits for error correction', 2, 3, 1)

// 2 : Data bits per OFDM symbol (40MHz) : 6 x (5/6) x 108 subcarriers (6 · 5/6 은 위 줄에서)
words('l2', '• Data bits per OFDM symbol (40MHz)', 0, 4, 2)
words('l2s-a', '–', 2, 5, 2)
copy('l2s-6', '6', [4, 1], [4, 5], 2)
words('l2s-b', 'x (', 6, 5, 2)
copy('l2s-r', '5/6', [10, 2], [9, 5], 2)
words('l2s-c', ') x 108 subcarriers', 12, 5, 2)
// 3 : = 540 bits
words('l2s-eq', '= 540 bits', 32, 5, 3, 'point')

// 4 : Short Guard Interval
words('l3', '• Using Short Guard Interval (3.6us symbol)', 0, 6, 4)
words('l3s', '– Number of OFDM symbols per second =', 2, 7, 4)
words('l3s-n', '277,777', 40, 7, 4, 'point')

// 5 : Data rate: 540 x 277,777 (위 두 줄에서)
words('l4', '• Data rate:', 0, 8, 5)
copy('l4-540', '540', [34, 5], [13, 8], 5)
words('l4-x', 'x', 17, 8, 5)
copy('l4-n', '277,777', [40, 7], [19, 8], 5)
// 6 : = 150Mbps
words('l4-eq', '= 150Mbps', 27, 8, 6, 'point')

export const DataRate: Board = { w: 440, h: 304, scenes: 7, items: Items }

// 오른쪽 64 QAM 성상도 : 8 × 8 점, 가운데 I · Q 축 (원본 보라 점은 주 색)
const Dot = (cx: number, cy: number) => `M${cx - 2.6} ${cy}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0M${cx - 1} ${cy}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0`
const [CX, CY, G] = [165, 96, 17]
const Pos = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((v) => v * G + (v > 0 ? 4 : -4))
const Dots = Pos.flatMap((dx) => Pos.map((dy) => Dot(CX + dx, CY + dy))).join('')

export const Qam: Board = {
  w: 330,
  h: 200,
  scenes: 1,
  items: [
    { id: 'q-axis-i', d: `M${CX - 82} ${CY}H${CX + 88}M${CX + 82} ${CY - 4}L${CX + 88} ${CY}L${CX + 82} ${CY + 4}`, x: 0, y: 0, from: 0 },
    { id: 'q-axis-q', d: `M${CX} ${CY + 82}V${CY - 82}M${CX - 4} ${CY - 76}L${CX} ${CY - 82}L${CX + 4} ${CY - 76}`, x: 0, y: 0, from: 0 },
    { id: 'q-dots', d: Dots, x: 0, y: 0, from: 0, tone: 'primary' },
    { id: 'q-q', t: 'Q', x: CX, y: 6, from: 0, size: 11 },
    { id: 'q-i', t: 'I', x: CX + 98, y: CY, from: 0, size: 11 },
    { id: 'q-name', t: '64 QAM', x: CX, y: 188, from: 0, size: 16 },
  ],
}

// 장면마다 한 줄 설명 (본문 Example 과 img_11 의 글로만)
export const DataRateNotes: string[] = [
  '64QAM → 각 칸 (subcarrier) 마다 6 bit 전송',
  'Coding 5/6 → 6 bit 중 5 bit 만 실제 데이터',
  '40MHz → channel 108 개 : 6 x (5/6) x 108',
  'OFDM symbol 하나에 540 bits',
  'Short Guard Interval : 전송 3.2 μs + interval 0.4 μs, 초당 277,777 번',
  'Data rate = OFDM symbol 의 540 bits x 초당 277,777 번',
  '540 x 277,777 = 150Mbps',
]
