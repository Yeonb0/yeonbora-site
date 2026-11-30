// 2 x 2 행렬의 네 부분공간과 x = x_r + x_n 나누기
import { norm, project, scale, sub, type Vec } from '../vec'

export type Mat2 = [[number, number], [number, number]]

// "1 2 ; 2 4" → [[1, 2], [2, 4]]
export function parseMat(s: string): Mat2 {
  const Rows = s.split(';').map((r) => r.trim().split(/\s+/).map(Number))
  if (Rows.length !== 2 || Rows.some((r) => r.length !== 2 || r.some((x) => !Number.isFinite(x)))) throw new Error('2 x 2 행렬이 아님')
  return [
    [Rows[0][0], Rows[0][1]],
    [Rows[1][0], Rows[1][1]],
  ]
}

const Eps = 1e-9
const unit = (v: Vec) => scale(v, 1 / norm(v))
const perp = (v: Vec): Vec => [-v[1], v[0]]

export interface Spaces {
  rank: 0 | 1 | 2
  // rank 1 일 때만 방향 (단위 벡터), 나머지는 null
  row: Vec | null
  nul: Vec | null
  col: Vec | null
  left: Vec | null
}

export function subspaces(A: Mat2): Spaces {
  const Det = A[0][0] * A[1][1] - A[0][1] * A[1][0]
  if (Math.abs(Det) > Eps) return { rank: 2, row: null, nul: null, col: null, left: null }
  const Rows: Vec[] = [A[0], A[1]]
  const Cols: Vec[] = [
    [A[0][0], A[1][0]],
    [A[0][1], A[1][1]],
  ]
  const R = Rows.find((r) => norm(r) > Eps)
  const C = Cols.find((c) => norm(c) > Eps)
  if (!R || !C) return { rank: 0, row: null, nul: null, col: null, left: null }
  const Row = unit(R)
  const Col = unit(C)
  return { rank: 1, row: Row, nul: perp(Row), col: Col, left: perp(Col) }
}

export const apply = (A: Mat2, x: Vec): Vec => [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]]

// rank 2 : x_r = x, x_n = 0 · rank 0 : x_r = 0, x_n = x
export function split(A: Mat2, x: Vec): { xr: Vec; xn: Vec; ax: Vec } {
  const S = subspaces(A)
  const Xr = S.rank === 2 ? x : S.rank === 0 ? [0, 0] : project(x, S.row as Vec)
  return { xr: Xr, xn: sub(x, Xr), ax: apply(A, x) }
}
