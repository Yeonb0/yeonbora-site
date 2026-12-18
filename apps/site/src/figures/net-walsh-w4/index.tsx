// 4 x 4 Walsh table (원본 medium-access-control img_25) : W₂ 를 세 번 그대로 (노란 칸), 오른쪽 아래는 뒤집은 W₂ (원본 분홍 글자)
// 원본의 세로 타원 넷 (열 하나가 code 하나) 은 열 테두리로
const P = 'fig-net-walsh-w4'

const M = [
  ['+1', '+1', '+1', '+1'],
  ['+1', '-1', '+1', '-1'],
  ['+1', '+1', '-1', '-1'],
  ['+1', '-1', '-1', '+1'],
]

export default function NetWalshW4() {
  return (
    <div className={`${P}-wrap`}>
      <span>
        W<sub>4</sub> =
      </span>
      <div className={`${P}-mat`}>
        {[0, 1, 2, 3].map((c) => (
          <div key={c} className={`${P}-col`}>
            {M.map((r, i) => (
              <span key={i} className={i >= 2 && c >= 2 ? `${P}-flip` : `${P}-hi`}>
                {r[c]}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
