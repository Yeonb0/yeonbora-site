// 최소제곱 직선 b = C + Dt : [m Σt ; Σt Σt²] [C ; D] = [Σb ; Σtb]
export type Pt = [number, number]

export interface Fit {
  C: number
  D: number
  // 오차 e_i = b_i − (C + D t_i) 와 E = Σ e_i²
  E: number
  errors: number[]
  sums: { m: number; t: number; tt: number; b: number; tb: number }
}

// 모든 t 가 같으면 (행렬이 특이) null
export function fitLine(Pts: Pt[]): Fit | null {
  const m = Pts.length
  const t = Pts.reduce((s, p) => s + p[0], 0)
  const tt = Pts.reduce((s, p) => s + p[0] * p[0], 0)
  const b = Pts.reduce((s, p) => s + p[1], 0)
  const tb = Pts.reduce((s, p) => s + p[0] * p[1], 0)
  const Det = m * tt - t * t
  if (m < 2 || Math.abs(Det) < 1e-12) return null
  const C = (tt * b - t * tb) / Det
  const D = (m * tb - t * b) / Det
  const Errors = Pts.map(([ti, bi]) => bi - (C + D * ti))
  return { C, D, E: Errors.reduce((s, e) => s + e * e, 0), errors: Errors, sums: { m, t, tt, b, tb } }
}

// "0,0 / 1,8" → [[0,0],[1,8]]
export function parsePoints(s: string): Pt[] {
  const Out = s
    .split('/')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => x.split(',').map((y) => Number(y.trim())))
  if (Out.some((p) => p.length !== 2 || p.some((y) => !Number.isFinite(y)))) throw new Error('점 형식이 아님')
  return Out as Pt[]
}
