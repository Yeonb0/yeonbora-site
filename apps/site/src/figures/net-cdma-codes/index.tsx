// CDMA Station 마다의 code (원본 medium-access-control img_21) : C₁ ~ C₄ 네 칸, 원본 색 구분은 팔레트 견본으로
import { Navy, Purple, PurpleTint, Yellow } from '../../viz/palette'

const P = 'fig-net-cdma-codes'
const Codes: [string, string, string][] = [
  ['₁', '[+1 +1 +1 +1]', Navy[3]],
  ['₂', '[+1 -1 +1 -1]', Yellow[2]],
  ['₃', '[+1 +1 -1 - 1]', PurpleTint[12]],
  ['₄', '[+1 -1 -1 +1]', Purple.matteLilacRose],
]

export default function NetCdmaCodes() {
  return (
    <div className={`${P}-row`}>
      {Codes.map(([n, c, bg]) => (
        <div key={n} className={`${P}-item`}>
          <div className={`${P}-name`}>C{n}</div>
          <div className={`${P}-code`} style={{ background: bg }}>
            {c}
          </div>
        </div>
      ))}
    </div>
  )
}
