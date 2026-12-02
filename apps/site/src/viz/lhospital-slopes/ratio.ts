// 4.4 Example 1 : f(x) = ln x, g(x) = x − 1, a = 1 (f(a) = g(a) = 0)
// f(x) / g(x) = (f(x) − f(a)) / (g(x) − g(a)) 는 x → a 에서 기울기의 비 f′(a) / g′(a) 로 간다 (Note 3)

export const f = (x: number) => Math.log(x)
export const g = (x: number) => x - 1
export const df = (x: number) => 1 / x
export const dg = () => 1
export const Aval = 1

export const ratio = (x: number) => f(x) / g(x)
export const slopeRatio = (x: number) => df(x) / dg()
