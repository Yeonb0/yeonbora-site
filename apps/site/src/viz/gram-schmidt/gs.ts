// Gram-Schmidt : r_j = a_j − Σ (r_i · a_j / r_i · r_i) r_i, q_j = r_j / ‖r_j‖
import { norm, project, scale, sub, type Vec } from '../vec'

export interface GsResult {
  r: Vec[]
  q: Vec[]
  // projs[j][i] : a_j 를 r_i 위로 내린 정사영 (i < j)
  projs: Vec[][]
}

// 일차독립이 아니면 (r_j 가 영벡터) throw
export function gramSchmidt(As: Vec[]): GsResult {
  const R: Vec[] = []
  const Projs: Vec[][] = []
  for (const a of As) {
    const P = R.map((r) => project(a, r))
    const Rj = P.reduce((acc, p) => sub(acc, p), a)
    if (norm(Rj) < 1e-9) throw new Error('일차독립이 아님')
    R.push(Rj)
    Projs.push(P)
  }
  return { r: R, q: R.map((r) => scale(r, 1 / norm(r))), projs: Projs }
}

// 장면 : 0 = a 만, 1 ~ n = r_j 를 하나씩 (j ≥ 2 는 빼는 정사영과 함께), n + 1 = q 로 정규화
export type Scene = { kind: 'start' } | { kind: 'r'; j: number } | { kind: 'q' }

export const scenes = (n: number): Scene[] => [{ kind: 'start' }, ...Array.from({ length: n }, (_, j): Scene => ({ kind: 'r', j })), { kind: 'q' }]
