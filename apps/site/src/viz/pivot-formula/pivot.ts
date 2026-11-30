// Pivot formula : A 를 U 로 줄이며 행 교환 수 k 를 센다. det A = (−1)^k · (U 의 대각 곱)
export type Matrix = number[][]

export type Scene =
  | { kind: 'start'; m: Matrix }
  | { kind: 'E'; m: Matrix; i: number; j: number; mult: number; pivot: [number, number] }
  | { kind: 'P'; m: Matrix; i: number; j: number; k: number }
  | { kind: 'end'; m: Matrix; k: number; diag: number[]; det: number }

const Eps = 1e-12
const clean = (x: number) => (Math.abs(x) < Eps ? 0 : x)

// "1,-2,0 / 2,-4,-3 / 0,1,2" → 정사각 행렬, 아니면 throw
export function parseMatrix(s: string): Matrix {
  const M = s
    .split('/')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.split(',').map((x) => Number(x.trim())))
  if (M.length === 0 || M.some((r) => r.length !== M.length || r.some((x) => !Number.isFinite(x)))) throw new Error('정사각 행렬이 아님')
  return M
}

// 장면 : 처음 → (P_ij 또는 E_ij(m)) … → 끝. E 는 배수가 0 이면 건너뛴다
export function pivotScenes(A: Matrix): Scene[] {
  const N = A.length
  let M = A.map((r) => [...r])
  let K = 0
  const Out: Scene[] = [{ kind: 'start', m: M }]
  for (let c = 0; c < N; c++) {
    if (M[c][c] === 0) {
      const R = M.findIndex((row, r) => r > c && row[c] !== 0)
      if (R < 0) continue
      M = M.map((row) => [...row])
      ;[M[c], M[R]] = [M[R], M[c]]
      K += 1
      Out.push({ kind: 'P', m: M, i: c, j: R, k: K })
    }
    for (let r = c + 1; r < N; r++) {
      if (M[r][c] === 0) continue
      const Mult = -M[r][c] / M[c][c]
      M = M.map((row) => [...row])
      M[r] = M[r].map((x, q) => clean(x + Mult * M[c][q]))
      Out.push({ kind: 'E', m: M, i: r, j: c, mult: Mult, pivot: [c, c] })
    }
  }
  const Diag = M.map((row, i) => row[i])
  const Det = clean((K % 2 === 0 ? 1 : -1) * Diag.reduce((p, x) => p * x, 1))
  Out.push({ kind: 'end', m: M, k: K, diag: Diag, det: Det })
  return Out
}

// E_ij(m) 한 칸씩 : row i 의 원래 값 + m · (row j 의 값) = 결과
export function eliminationTerms(prev: Matrix, i: number, j: number, mult: number) {
  return prev[i].map((x, q) => {
    const Add = clean(mult * prev[j][q])
    return { from: x, add: Add, to: clean(x + Add) }
  })
}
