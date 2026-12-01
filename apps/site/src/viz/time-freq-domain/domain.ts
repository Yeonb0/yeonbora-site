// 시간 영역 파형 = sine 여러 개의 합, 주파수 영역 = 각 sine 의 (주파수, 진폭) 막대
export interface Part {
  f: number
  a: number
}

// t 는 초
export const composite = (Parts: Part[], t: number): number => Parts.reduce((s, p) => s + p.a * Math.sin(2 * Math.PI * p.f * t), 0)

// 가능한 가장 큰 값 (y 축 범위용)
export const peak = (Parts: Part[]): number => Parts.reduce((s, p) => s + Math.abs(p.a), 0)
