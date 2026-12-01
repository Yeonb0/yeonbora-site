// n-QAM constellation : 정사각 격자 (좌표는 홀수), 작은 n 의 점은 큰 n 의 점에 들어 있다

export interface QamPoint {
  i: number
  q: number
}

export const sideOf = (n: number): number => Math.round(Math.sqrt(n))

export function qamPoints(n: number): QamPoint[] {
  const S = sideOf(n)
  const Axis = Array.from({ length: S }, (_, k) => 2 * k - (S - 1))
  return Axis.flatMap((q) => Axis.map((i) => ({ i, q })))
}

// 한 Signal Element 당 bit 수
export const bitsPerElement = (n: number): number => Math.round(Math.log2(n))

// 가장 바깥 점이 반지름 R 에 오도록 한 칸 (좌표 1) 의 길이
export const pointScale = (n: number, R: number): number => R / (sideOf(n) - 1)
