// 4.2 Example 3 : f(x) = x³ − x, [0, 2]. 할선 OB 의 기울기 (f(2) − f(0)) / 2 = 3 과 같은 접선 기울기를 갖는 c = 2/√3

export const f = (x: number) => x ** 3 - x
export const df = (x: number) => 3 * x ** 2 - 1
export const A = 0
export const B = 2
export const secant = (f(B) - f(A)) / (B - A)
export const C = 2 / Math.sqrt(3)

// 슬라이더 값이 c 에 이만큼 가까우면 "평행" 으로 본다
export const near = (c: number, tol = 0.006) => Math.abs(c - C) < tol
