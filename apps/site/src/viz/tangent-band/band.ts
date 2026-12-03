// √(x + 3) 와 그 x = 1 에서의 선형화 L(x) = 7/4 + x/4 (3.10 Example 2)
// 접선이 곡선 위에 있으므로 |f − L| < e ⇔ L − f < e. √(x + 3) = s 로 두면 (s − 2)² < 4e

export const f = (x: number) => Math.sqrt(x + 3)
export const L = (x: number) => 7 / 4 + x / 4

// 선형 근사가 e 안으로 정확한 x 구간 (양 끝은 열린 구간)
export function interval(e: number): [number, number] {
  const r = 2 * Math.sqrt(e)
  const lo = Math.max(2 - r, 0)
  return [lo * lo - 3, (2 + r) ** 2 - 3]
}
