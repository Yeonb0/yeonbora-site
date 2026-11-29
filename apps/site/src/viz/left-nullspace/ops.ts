// [A | I] 에 행 연산을 차례로 적용해 [R | E] 를 만든다 (필기 2.4 ex 의 순서 그대로)

export type Mat = number[][]

export type Op =
  // E_ij(c) : i 행에 j 행의 c 배를 더함 (행 번호는 1부터)
  | { kind: 'E'; i: number; j: number; c: number }
  // D_i(c) : i 행에 c 를 곱함
  | { kind: 'D'; i: number; c: number }

export interface Frame {
  // 이번 단계에 적용한 연산 이름 (첫 장면은 빈 배열)
  ops: string[]
  M: Mat
  // 이번 단계에서 바뀐 행 (0부터)
  changed: number[]
}

export const opName = (o: Op) => (o.kind === 'E' ? `E${o.i}${o.j}(${o.c})` : `D${o.i}(${o.c})`)

export function apply(M: Mat, o: Op): Mat {
  const Out = M.map((r) => [...r])
  if (o.kind === 'E') Out[o.i - 1] = Out[o.i - 1].map((v, k) => v + o.c * M[o.j - 1][k])
  else Out[o.i - 1] = Out[o.i - 1].map((v) => v * o.c)
  // -0 을 0 으로
  return Out.map((r) => r.map((v) => (Object.is(v, -0) ? 0 : v)))
}

export function augment(A: Mat): Mat {
  const m = A.length
  return A.map((r, i) => [...r, ...Array.from({ length: m }, (_, k) => (k === i ? 1 : 0))])
}

// Steps : 한 장면에 함께 적용하는 연산 묶음
export function frames(A: Mat, Steps: Op[][]): Frame[] {
  let M = augment(A)
  const Out: Frame[] = [{ ops: [], M, changed: [] }]
  for (const Group of Steps) {
    for (const o of Group) M = apply(M, o)
    Out.push({ ops: Group.map(opName), M, changed: Group.map((o) => o.i - 1) })
  }
  return Out
}

export function split(M: Mat, n: number): { R: Mat; E: Mat } {
  return { R: M.map((r) => r.slice(0, n)), E: M.map((r) => r.slice(n)) }
}

export const rank = (R: Mat) => R.filter((r) => r.some((v) => v !== 0)).length

export function mul(X: Mat, Y: Mat): Mat {
  return X.map((r) => Y[0].map((_, j) => r.reduce((s, v, k) => s + v * Y[k][j], 0)))
}

// 필기 예 : A (3 x 4) 와 연산 순서
export const NoteA: Mat = [
  [1, 2, 3, 1],
  [1, 1, 2, 1],
  [1, 2, 3, 1],
]

export const NoteSteps: Op[][] = [
  [
    { kind: 'E', i: 2, j: 1, c: -1 },
    { kind: 'E', i: 3, j: 1, c: -1 },
  ],
  [{ kind: 'E', i: 1, j: 2, c: 2 }],
  [{ kind: 'D', i: 2, c: -1 }],
]
