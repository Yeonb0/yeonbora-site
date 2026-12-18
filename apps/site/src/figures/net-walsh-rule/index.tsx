// Walsh table 만드는 규칙 (원본 medium-access-control img_24) : W₂ₙ = [W_N W_N ; W_N W̄_N], 오른쪽 아래만 뒤집기 (원본 분홍)
const P = 'fig-net-walsh-rule'

const W = ({ bar }: { bar?: boolean }) => (
  <span className={bar ? `${P}-bar` : undefined}>
    W<sub>N</sub>
  </span>
)

export default function NetWalshRule() {
  return (
    <div className={`${P}-wrap`}>
      <span>
        W<sub>2N</sub> =
      </span>
      <div className={`${P}-mat`}>
        <W />
        <W />
        <W />
        <W bar />
      </div>
    </div>
  )
}
