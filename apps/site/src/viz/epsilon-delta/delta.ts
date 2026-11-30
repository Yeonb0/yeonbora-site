// ε - δ 계산 : a 둘레에서 |f(x) − L| < ε 가 이어지는 구간 (xl, xr) 을 찾고 δ = min(a − xl, xr − a)
// 필기 (미적분학I 2.4) 의 세 함수 : 동기 예 2x − 1 · Example 1 x³ − 5x + 6 · Example 2 4x − 5

export type FnKey = 'linear' | 'cubic' | 'four'

export interface Fn {
  key: FnKey
  // 글에 보이는 식
  tex: string
  f: (x: number) => number
  a: number
  L: number
  // x = a 에서 실제 값이 L 과 다르면 그 값 (2x − 1 은 f(3) = 6)
  at?: number
  // 화면 범위 : x 는 a ± w, y 는 L ± h
  w: number
  h: number
}

export const Fns: Record<FnKey, Fn> = {
  linear: { key: 'linear', tex: 'f(x) = 2x − 1 (x ≠ 3), f(3) = 6', f: (x) => 2 * x - 1, a: 3, L: 5, at: 6, w: 0.6, h: 1.4 },
  cubic: { key: 'cubic', tex: 'f(x) = x³ − 5x + 6', f: (x) => x ** 3 - 5 * x + 6, a: 1, L: 2, w: 0.3, h: 0.6 },
  four: { key: 'four', tex: 'f(x) = 4x − 5', f: (x) => 4 * x - 5, a: 3, L: 7, w: 0.3, h: 1.4 },
}

// config.json 의 select 값 → 함수
export const FnOptions: Record<string, FnKey> = {
  '2x − 1 (a = 3)': 'linear',
  'x³ − 5x + 6 (a = 1, Example 1)': 'cubic',
  '4x − 5 (a = 3, Example 2)': 'four',
}

export interface Delta {
  xl: number
  xr: number
  left: number
  right: number
  delta: number
}

// a 에서 한쪽으로 걸어가며 |f − L| ≥ ε 가 되는 첫 곳을 찾고, 그 사이를 이분법으로 좁힌다
function edge(fn: Fn, eps: number, dir: 1 | -1, limit: number): number {
  const In = (x: number) => Math.abs(fn.f(x) - fn.L) < eps
  const Step = limit / 400
  let inside = fn.a
  let x = fn.a + dir * Step
  while (Math.abs(x - fn.a) <= limit && In(x)) {
    inside = x
    x += dir * Step
  }
  if (Math.abs(x - fn.a) > limit) return fn.a + dir * limit
  let lo = inside
  let hi = x
  for (let i = 0; i < 50; i++) {
    const Mid = (lo + hi) / 2
    if (In(Mid)) lo = Mid
    else hi = Mid
  }
  return lo
}

export function findDelta(fn: Fn, eps: number, limit = fn.w * 4): Delta {
  const xl = edge(fn, eps, -1, limit)
  const xr = edge(fn, eps, 1, limit)
  const left = fn.a - xl
  const right = xr - fn.a
  return { xl, xr, left, right, delta: Math.min(left, right) }
}
