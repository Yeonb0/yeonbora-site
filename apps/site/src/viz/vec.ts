// 선형대수 시각화 공용 : 벡터 계산 · 입력 문자열 읽기 · 숫자 표기
export type Vec = number[]

export const dot = (a: Vec, b: Vec) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0)
export const add = (a: Vec, b: Vec) => a.map((x, i) => x + (b[i] ?? 0))
export const sub = (a: Vec, b: Vec) => a.map((x, i) => x - (b[i] ?? 0))
export const scale = (a: Vec, c: number) => a.map((x) => x * c)
export const norm = (a: Vec) => Math.sqrt(dot(a, a))

// b 를 a 위로 내린 정사영 : (a · b / a · a) a, a 가 영벡터면 영벡터
export function project(b: Vec, a: Vec): Vec {
  const Aa = dot(a, a)
  return Aa === 0 ? a.map(() => 0) : scale(a, dot(a, b) / Aa)
}

// "1,1,0 / 1,1,1" → [[1,1,0],[1,1,1]] : 숫자가 아니거나 길이가 다르면 throw
export function parseVecs(s: string): Vec[] {
  const Out = s
    .split('/')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.split(',').map((x) => Number(x.trim())))
  if (Out.some((v) => v.some((x) => !Number.isFinite(x)))) throw new Error('숫자가 아님')
  if (Out.some((v) => v.length !== Out[0].length)) throw new Error('길이가 다름')
  return Out
}

// 소수 둘째 자리까지, 뒤 0 은 지움 (-0 은 0)
export function fmt(x: number): string {
  const R = Math.round(x * 100) / 100
  return String(Object.is(R, -0) ? 0 : R)
}

export const fmtVec = (v: Vec) => `(${v.map(fmt).join(', ')})`
