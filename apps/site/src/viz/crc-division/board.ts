// CRC : Dataword 1001 + 000 을 divisor 1011 로 나눈다 (원본 error-detection-and-correction img_14)
// 줄 · 숫자 자리 · 색은 원본 손글씨 그대로 (몫이 0 인 단계는 원본처럼 따로 쓰지 않는다)
import type { Board, BoardTone, Item } from '../board'

const Items: Item[] = []
const add = (i: Item) => Items.push({ mono: true, size: 22, ...i })

const CW = 17
const col = (c: number) => 150 + c * CW

function digits(id: string, s: string, c0: number, y: number, from: number, tone?: BoardTone) {
  s.split('').forEach((d, j) => add({ id: `${id}${j}`, t: d, x: col(c0 + j), y, from, tone }))
}
const rule = (id: string, c0: number, c1: number, y: number, from: number) => Items.push({ id, rule: col(c1) - col(c0) + 20, x: col(c0) - 10, y, from })

// divisor 와 나눗셈 틀
add({ id: 'dv-l', t: 'divisor', x: 62, y: 30, from: 0, tone: 'point', mono: false, size: 17 })
add({ id: 'dv-a', t: '↓', x: 62, y: 60, from: 0, tone: 'point', mono: false, size: 17 })
add({ id: 'dv', t: '1011', x: 62, y: 100, from: 0, tone: 'point' })
Items.push({ id: 'bracket', d: `M${col(0) - 12} 84 Q${col(0) - 21} 100 ${col(0) - 14} 116 M${col(0) - 12} 84 H${col(6) + 12}`, x: 0, y: 0, from: 0 })
digits('dd', '1001', 0, 100, 0)
digits('dz', '000', 4, 100, 0, 'navy')

// 몫 1010 : 한 자리씩
'1010'.split('').forEach((d, j) => add({ id: `q${j}`, t: d, x: col(3 + j), y: 68, from: j + 1 }))

digits('s1', '1011', 0, 132, 1)
rule('r1', 0, 4, 146, 2)
digits('x1', '1000', 2, 172, 2)
digits('s2', '1011', 2, 202, 3)
rule('r2', 2, 6, 216, 4)
digits('rem', '110', 4, 242, 4, 'point')
add({ id: 'rem-l', t: '→ remainder', x: col(6) + 18, y: 242, from: 4, tone: 'point', mono: false, size: 16, anchor: 'start' })

// Codeword : 1001 | 110
add({ id: 'cw-l', t: 'Codeword :', x: 30, y: 300, from: 5, mono: false, size: 18, anchor: 'start' })
'1001110'.split('').forEach((d, j) => add({ id: `cw${j}`, t: d, x: 160 + j * 15, y: 300, from: 5, tone: j < 4 ? 'fg' : 'point' }))

export const CrcBinary: Board = { w: 380, h: 326, scenes: 6, items: Items }

// 장면마다 한 줄 설명 (본문 Cyclic Redundancy Check 와 img_14 의 글로만)
export const CrcNotes: string[] = [
  'Dataword 1001 + 000 을 divisor 1011 로 나눈다',
  '몫 1 : 1001 아래에 divisor 1011 을 쓴다',
  'Modulo-2 로 빼고 (XOR) 다음 자리를 내려 1000',
  '몫 1 : 1000 아래에 divisor 1011 을 쓴다',
  '다시 XOR 로 빼면 나머지 110 이 remainder',
  'remainder 를 dataword 뒤에 붙여 codeword 1001110',
]
