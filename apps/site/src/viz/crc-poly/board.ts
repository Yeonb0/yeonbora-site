// CRC 다항식 : 왼쪽 bit 나눗셈 (../crc-division) 과 같은 계산을 다항식으로 (원본 error-detection-and-correction img_15)
// 원본 손글씨 그대로 : g(x) 줄의 "x³ + x + x" 도 고치지 않는다
import type { Board, BoardTone, Item } from '../board'

const Items: Item[] = []
const add = (i: Item) => Items.push({ mono: false, size: 20, ...i })
const word = (i: Item) => add({ anchor: 'start', size: 18, ...i })

const Sup = ['', '', '²', '³', '⁴', '⁵', '⁶']
const term = (d: number) => (d === 0 ? '1' : d === 1 ? 'x' : `x${Sup[d]}`)

// 차수 d 의 칸
const PW = 40
const pc = (d: number) => 200 + (6 - d) * PW

// 다항식 한 줄 : 항마다 제 차수 칸, 사이에 +
function poly(id: string, degs: number[], y: number, from: number, tone?: BoardTone) {
  degs.forEach((d, j) => {
    add({ id: `${id}${d}`, t: term(d), x: pc(d), y, from, tone })
    if (j) add({ id: `${id}p${d}`, t: '+', x: pc(d) - PW / 2, y, from, tone })
  })
}
const rule = (id: string, d0: number, d1: number, y: number, from: number, tone?: BoardTone) => Items.push({ id, rule: pc(d1) - pc(d0) + 34, x: pc(d0) - 17, y, from, tone })

// 위 : d(x) · g(x)
word({ id: 'd', t: 'd(x) = x³ + 1', x: 16, y: 34, from: 0 })
word({ id: 'mul', t: '× x³', x: 176, y: 34, from: 0, tone: 'navy' })
add({ id: 'mul0', t: '000', x: 228, y: 12, from: 0, tone: 'navy', size: 14 })
word({ id: 'g', t: 'g(x) = x³ + x + x', x: 16, y: 66, from: 0, tone: 'point' })

// 나눗셈 틀 : 왼쪽 g(x), 위 몫
add({ id: 'dv', t: 'x³ + x + 1', x: 164, y: 146, from: 0, tone: 'point', anchor: 'end' })
Items.push({ id: 'dv-rule', rule: 104, x: 62, y: 162, from: 0, tone: 'point' })
add({ id: 'dv-g', t: 'g(x)', x: 114, y: 182, from: 0, tone: 'point', size: 16 })
Items.push({ id: 'bracket', d: `M178 128 Q169 146 176 164 M178 128 H${pc(0) + 16}`, x: 0, y: 0, from: 0 })
poly('dd', [6, 3], 146, 0)

add({ id: 'q3', t: term(3), x: pc(3), y: 112, from: 1 })
add({ id: 'qp', t: '+', x: pc(1) - PW / 2, y: 112, from: 3 })
add({ id: 'q1', t: term(1), x: pc(1), y: 112, from: 3 })

poly('s1', [6, 4, 3], 178, 1)
rule('r1', 6, 3, 192, 2)
poly('x1', [4], 216, 2)
poly('s2', [4, 2, 1], 246, 3)
rule('r2', 4, 1, 260, 4)
poly('rem', [2, 1], 286, 4, 'point')
word({ id: 'rem-l', t: '→ remainder', x: pc(1) + 22, y: 286, from: 4, tone: 'point', size: 16 })

// T(x) = d(x) · x³ + r(x)
add({ id: 'T', t: 'T(x) =', x: pc(6) - 26, y: 340, from: 5, anchor: 'end' })
poly('T', [6, 3], 340, 5)
add({ id: 'Tp', t: '+', x: pc(2) - PW / 2, y: 340, from: 5 })
poly('Tr', [2, 1], 340, 5, 'point')
rule('Td-u', 6, 3, 356, 5)
rule('Tr-u', 2, 1, 356, 5, 'point')
add({ id: 'Td', t: 'd(x)', x: (pc(6) + pc(3)) / 2, y: 378, from: 5, size: 16 })
add({ id: 'Tr-l', t: 'r(x)', x: (pc(2) + pc(1)) / 2, y: 378, from: 5, size: 16, tone: 'point' })

export const CrcPoly: Board = { w: 530, h: 396, scenes: 6, items: Items }

// 장면마다 한 줄 설명 : 왼쪽 bit 나눗셈과 같은 장면 (본문 Binary Polynomial 과 img_15 의 글로만)
export const CrcPolyNotes: string[] = [
  '000 붙이기는 d(x) × x³ : x⁶ + x³ 을 g(x) 로 나눈다',
  '몫 x³ : 아래에 x⁶ + x⁴ + x³ (bit 로 1011)',
  'Modulo-2 로 빼면 x⁴ 가 남는다 (bit 로 1000)',
  '몫 x : 아래에 x⁴ + x² + x (bit 로 1011)',
  '빼고 남은 x² + x 가 remainder r(x) (bit 로 110)',
  'T(x) = x⁶ + x³ + x² + x : d(x) 뒤에 r(x), codeword 1001110',
]
