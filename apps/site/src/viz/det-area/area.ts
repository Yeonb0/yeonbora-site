// 2 × 2 행렬식 = 두 행벡터가 이루는 평행사변형의 넓이 (부호 = 방향)
import { fmt, type Vec } from '../vec'

export type Rows = [Vec, Vec]

export const det2 = ([r1, r2]: Rows) => r1[0] * r2[1] - r1[1] * r2[0]

// 4.2절 성질을 한 번씩 해 보는 연산
export type Op = 'swap' | 'scale' | 'shear' | 'equal'

export function applyOp([r1, r2]: Rows, op: Op, k: number, a: number): Rows {
  switch (op) {
    case 'swap':
      return [r2, r1]
    case 'scale':
      return [r1.map((x) => x * k), r2]
    case 'shear':
      return [r1, r2.map((x, i) => x + a * r1[i])]
    case 'equal':
      return [r1, [...r1]]
  }
}

// 연산 뒤 det 가 어떻게 되는지 (P2 · P3 · P5 · P4)
export function expectedDet(before: number, op: Op, k: number): number {
  switch (op) {
    case 'swap':
      return -before
    case 'scale':
      return k * before
    case 'shear':
      return before
    case 'equal':
      return 0
  }
}

// 연산 뒤 det 를 펼친 식 : " = " 로 나눈 조각들, 마지막 조각이 결과 값
// 숫자는 연산 전 행 [a b ; c d] 로 쓴다 (k : P3 의 배수, t : P5 의 배수)
const n = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x))

export function formulaSegments([r1, r2]: Rows, op: Op, k: number, t: number): string[] {
  const [a, b] = r1
  const [c, d] = r2
  const D = det2([r1, r2])
  switch (op) {
    case 'swap':
      return [`${n(c)}·${n(b)} − ${n(d)}·${n(a)}`, `−(${n(a)}·${n(d)} − ${n(b)}·${n(c)})`, fmt(-D)]
    case 'scale':
      return [`(${n(k)}·${n(a)})·${n(d)} − (${n(k)}·${n(b)})·${n(c)}`, `${n(k)} · ${n(D)}`, fmt(k * D)]
    case 'shear':
      return [
        `${n(a)}·(${n(d)} + ${n(t)}·${n(b)}) − ${n(b)}·(${n(c)} + ${n(t)}·${n(a)})`,
        `${n(D)} + ${n(t)}·(${n(a)}·${n(b)} − ${n(b)}·${n(a)})`,
        fmt(D),
      ]
    case 'equal':
      return [`${n(a)}·${n(b)} − ${n(b)}·${n(a)}`, '0']
  }
}
