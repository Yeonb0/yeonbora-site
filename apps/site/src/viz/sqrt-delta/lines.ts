// Example 4 (lim_{x→0⁺} √x = 0) 의 계산 줄 : 1. δ 값 추측하기 → 2. 이 δ 가 되는지 보이기
// 장면 번호마다 그래프가 무엇을 보여 줄지도 함께 둔다

export interface Line {
  text: string
  // 이 줄부터 그래프에 보이는 것
  show: { band?: boolean; cross?: boolean; delta?: boolean; proof?: boolean }
  part?: string
}

export const delta = (eps: number) => eps * eps

export function lines(): Line[] {
  return [
    { part: '1. δ 값 추측하기', text: 'if 0 < x < δ then |√x − 0| < ε', show: { band: true } },
    { text: '곧 if 0 < x < δ then √x < ε', show: { band: true } },
    { text: '양변을 제곱하면 if 0 < x < δ then x < ε²', show: { band: true, cross: true } },
    { text: 'δ = ε² 로 고른다 (delta & epsilon 관계 찾기)', show: { band: true, cross: true, delta: true } },
    { part: '2. 이 δ 가 되는지 보이기', text: '0 < x < δ 이면 √x < √δ = √(ε²) = ε', show: { band: true, cross: true, delta: true, proof: true } },
    { text: '따라서 |√x − 0| < ε, 곧 x → 0⁺ 일 때 √x → 0', show: { band: true, cross: true, delta: true, proof: true } },
  ]
}
