// e^x 와 e^(−x) 로 쌍곡선 함수를 만든다 : cosh 는 두 값의 평균, sinh 는 차의 절반

export const cosh = (x: number) => (Math.exp(x) + Math.exp(-x)) / 2
export const sinh = (x: number) => (Math.exp(x) - Math.exp(-x)) / 2

// 평균을 보일 x 위치 : 두 점 (x, e^x), (x, e^(−x)) 의 가운데가 cosh x
export const Marks = [-1.6, -0.8, 0.8, 1.6]
