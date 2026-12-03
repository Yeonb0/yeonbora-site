// 데카르트 엽선 x³ + y³ = 6xy 를 매개변수 t 로 그리고, x 의 함수 셋으로 나눈다
// x = 6t / (1 + t³), y = 6t² / (1 + t³). 세로 접선은 t0 = 2^(-1/3) (고리 끝)

export const T0 = Math.pow(2, -1 / 3)

export const point = (t: number): [number, number] => {
  const D = 1 + t * t * t
  return [(6 * t) / D, (6 * t * t) / D]
}

// 세 함수의 t 구간 : 각 구간에서 x 가 한 방향으로만 움직이므로 y 는 x 의 함수다
// f1 : 왼쪽 위 가지 (−1 < t < 0) + 고리 위쪽 (t ≥ t0), f2 : 고리 아래쪽 (0 ≤ t ≤ t0), f3 : 오른쪽 아래 가지 (t < −1)
export type Piece = [number, number][]
export const Pieces: Record<'f1' | 'f2' | 'f3', Piece> = {
  f1: [
    [-0.72, -0.0001],
    [T0, 60],
  ],
  f2: [[0, T0]],
  f3: [[-60, -1.38]],
}

export function sample(from: number, to: number, n = 160): [number, number][] {
  const Out: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    // 끝이 무한대로 가는 구간은 t 를 고르게 나누면 한쪽에 몰리므로 atan 으로 편다
    const a = Math.atan(from)
    const b = Math.atan(to)
    Out.push(point(Math.tan(a + ((b - a) * i) / n)))
  }
  return Out
}

export const onCurve = ([x, y]: [number, number]) => x ** 3 + y ** 3 - 6 * x * y
