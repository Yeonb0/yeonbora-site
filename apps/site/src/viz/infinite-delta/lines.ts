// Example 5 (lim_{x→0} 1/x² = ∞) 의 계산 줄 : 등치 사슬을 한 단계씩 펼친 뒤 δ = 1/√M 을 고른다

export interface Line {
  text: string
  show: { region?: boolean; cross?: boolean; delta?: boolean; proof?: boolean }
}

export const delta = (M: number) => 1 / Math.sqrt(M)

export function lines(): Line[] {
  return [
    { text: 'if 0 < |x| < δ then 1/x² > M (M 은 epsilon 대신)', show: { region: true } },
    { text: '1/x² > M ⇔ x² < 1/M', show: { region: true } },
    { text: '⇔ √(x²) < √(1/M)', show: { region: true } },
    { text: '⇔ |x| < 1/√M', show: { region: true, cross: true } },
    { text: 'δ = 1/√M 로 고른다', show: { region: true, cross: true, delta: true } },
    { text: '0 < |x| < δ 이면 1/x² > M, 곧 x → 0 일 때 1/x² → ∞', show: { region: true, cross: true, delta: true, proof: true } },
  ]
}
