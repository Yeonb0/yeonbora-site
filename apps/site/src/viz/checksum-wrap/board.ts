// Checksum : 다섯 수 더하기 · - 바꾸기 (원본 error-detection-and-correction img_11),
// wrapped sum 두 예 36 · 63 과 1's complement (img_12). 글자 · 숫자 · 색은 원본 손글씨 그대로
import type { Board, BoardTone, Item } from '../board'

const Items: Item[] = []
const add = (i: Item) => Items.push({ mono: true, size: 20, ...i })
const word = (i: Item) => Items.push({ mono: false, size: 15, anchor: 'start', ...i })

// 위 : 7 + 11 + 12 + 0 + 6 = 36 , 아래 줄 4-bit
const Nums = ['7', '11', '12', '0', '6']
const Bins = ['0111', '1011', '1100', '0000', '0110']
const Xs = [44, 108, 172, 236, 300]
Nums.forEach((n, i) => {
  add({ id: `n${i}`, t: n, x: Xs[i], y: 34, from: 0 })
  add({ id: `bin${i}`, t: Bins[i], x: Xs[i], y: 64, from: 0, size: 16 })
  if (i) add({ id: `p${i}`, t: '+', x: Xs[i] - 32, y: 34, from: 0, tone: 'navy' })
})
add({ id: 'eq', t: '=', x: 346, y: 34, from: 1 })
add({ id: 'sum', t: '36', x: 396, y: 34, from: 1, tone: 'navy' })
add({ id: 'neg', t: '-36', x: 396, y: 64, from: 2, tone: 'point' })
word({ id: 'l1', t: '① 다 더하기', x: 24, y: 100, from: 1, tone: 'navy' })
word({ id: 'l2', t: '② - 바꾸기', x: 200, y: 100, from: 2, tone: 'point' })

// 아래 : 칸 c 의 숫자 자리
const CW = 13
const col = (c: number) => 120 + c * CW

// 숫자 줄 : 한 자리씩 따로 (나눠 칠하고 베껴 내린다)
function digits(id: string, s: string, c0: number, y: number, from: number, tone?: BoardTone, split?: { k: number; head: number }) {
  s.split('').forEach((d, j) => {
    const Marks = split ? [{ k: split.k, tone: (j < split.head ? 'point' : 'navy') as BoardTone }] : undefined
    add({ id: `${id}${j}`, t: d, x: col(c0 + j), y, from, tone, marks: Marks })
  })
}

// 베껴 쓰기 : 원래 자리 (c, y) 에서 k 장면에 (c2, y2) 로 내려온다
function copy(id: string, d: string, c: number, y: number, c2: number, y2: number, k: number, tone: BoardTone) {
  add({ id, t: d, x: col(c), y, from: k, tone, marks: [{ k, x: col(c2), y: y2 }] })
}

const rule = (id: string, y: number, from: number) => Items.push({ id, rule: col(5) - col(0) + 20, x: col(0) - 10, y, from })

// 오른쪽 : → 1's complement (비트 반전) → 결과
function complement(id: string, y: number, from: number, out: string) {
  add({ id: `${id}a`, t: '→', x: col(5) + 28, y, from, mono: false, size: 18 })
  word({ id: `${id}c`, t: "1's complement", x: col(5) + 46, y, from, tone: 'point' })
  word({ id: `${id}r`, t: '(비트 반전)', x: col(5) + 103, y: y + 21, from, size: 12, anchor: 'middle' })
  add({ id: `${id}b`, t: '→', x: 366, y, from, mono: false, size: 18 })
  add({ id: `${id}o`, t: out, x: 408, y, from })
}

// 36 : 100100 → 0100 + 10 = 0110 → 1001
const Y36 = 142
word({ id: 'ex', t: 'ex)', x: 20, y: Y36, from: 3, tone: 'point' })
add({ id: 'h36', t: '36 :', x: 54, y: Y36, from: 3, anchor: 'start', size: 18 })
digits('a', '100100', 0, Y36, 3, undefined, { k: 4, head: 2 })
for (let j = 2; j < 6; j++) copy(`a-lo${j}`, '100100'[j], j, Y36, j, 176, 4, 'navy')
for (let j = 0; j < 2; j++) copy(`a-hi${j}`, '100100'[j], j, Y36, j + 4, 206, 4, 'point')
add({ id: 'a-plus', t: '+', x: col(0), y: 206, from: 4 })
rule('a-rule', 220, 5)
digits('a-sum', '0110', 2, 244, 5)
complement('a-c', 244, 6, '1001')

// 63 : 111111 → 1111 + 11 = 10010 → 여전히 4bit 초과 → 0010 + 1 = 0011 → 1100
const Y63 = 318
add({ id: 'h63', t: '63 :', x: 54, y: Y63, from: 7, anchor: 'start', size: 18 })
digits('b', '111111', 0, Y63, 7, undefined, { k: 8, head: 2 })
for (let j = 2; j < 6; j++) copy(`b-lo${j}`, '1', j, Y63, j, 358, 8, 'navy')
for (let j = 0; j < 2; j++) copy(`b-hi${j}`, '1', j, Y63, j + 4, 388, 8, 'point')
add({ id: 'b-plus', t: '+', x: col(0), y: 388, from: 8 })
// 받아올림 표시 (작은 1 1 1)
for (let c = 2; c < 5; c++) add({ id: `b-carry${c}`, t: '1', x: col(c), y: 341, from: 9, size: 11, tone: 'dim' })
rule('b-rule', 402, 9)
digits('b-sum', '10010', 1, 426, 9, undefined, { k: 10, head: 1 })
word({ id: 'b-over', t: '→ 여전히 4bit 초과', x: col(5) + 28, y: 426, from: 10, tone: 'navy' })
copy('b-hi', '1', 1, 426, 5, 456, 11, 'point')
add({ id: 'b-plus2', t: '+', x: col(0), y: 456, from: 11 })
rule('b-rule2', 470, 11)
digits('b-out', '0011', 2, 494, 11)
complement('b-c', 494, 12, '1100')

export const ChecksumWrap: Board = { w: 440, h: 530, scenes: 13, items: Items }

// 장면마다 한 줄 설명 (본문 Checksum · Wrapped sum 과 img_11 · img_12 의 글로만)
export const ChecksumNotes: string[] = [
  '5개의 4-bit 숫자 7 · 11 · 12 · 0 · 6 을 보낸다',
  '① 다 더하기 : 다섯 수를 다 더하면 36',
  '② - 바꾸기 : -36. 받은 값을 다 더해 0 이면 no error',
  '36 을 bit 로 표현하면 100100 → 4-bit 초과',
  '4-bit 를 넘는 윗자리 10 을 떼어 아래 0100 에 더한다',
  '0100 + 10 = 0110 : 4-bit 로 나타낸 wrapped sum',
  "1's complement (비트 반전) : 0110 → 1001",
  '63 은 111111 → 역시 4-bit 초과',
  '윗자리 11 을 떼어 아래 1111 에 더한다',
  '1111 + 11 = 10010',
  '10010 → 여전히 4bit 초과',
  '윗자리 1 을 떼어 다시 더하면 0010 + 1 = 0011',
  "1's complement (비트 반전) : 0011 → 1100",
]
