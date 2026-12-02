// 3.10 Example 3 : y = x³ + x² − 2x + 1 에서 x 가 2 에서 2 + dx 로 바뀔 때 Δy (곡선) 와 dy (접선)

export const f = (x: number) => x ** 3 + x ** 2 - 2 * x + 1
export const df = (x: number) => 3 * x ** 2 + 2 * x - 2
export const A = 2

export const deltaY = (dx: number) => f(A + dx) - f(A)
export const dy = (dx: number) => df(A) * dx
