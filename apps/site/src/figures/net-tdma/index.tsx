// TDMA (원본 medium-access-control img_19) : Station 마다 시간 칸 하나 (나머지 칸은 점선), Common channel 에는 칸 넷이 이어진다
// 원본 칸 색 (파랑 · 노랑 · 연두 · 분홍) 은 팔레트 견본으로
import { Axes, Ch, ChannelFrame } from '../mac-channel'
import { Rich } from '../mac-text'
import { Navy, Purple, PurpleTint, Yellow } from '../../viz/palette'

const Fills = [Navy[3], Yellow[2], PurpleTint[12], Purple.matteLilacRose]
const Solid = (c: string) => ({ fill: c, stroke: 'var(--fig-bg)', strokeWidth: 1 })
const Dash = { fill: 'none', stroke: 'var(--fig-fg)', strokeWidth: 1, strokeDasharray: '4 3' }

export default function NetTdma() {
  return (
    <div className="fig-net-tdma-wrap">
    <ChannelFrame
      labels={[{ outer: 'Data' }, { outer: 'Data' }, { outer: 'Silent', outerFill: 'navy-text' }, { outer: 'Data' }]}
      side={(s) => {
        const Ox = s.n % 2 === 1 ? s.x + 34 : s.x - 116
        const Oy = s.top ? 92 : 296
        return (
          <g>
            <Axes x={Ox} y={Oy} w={88} h={70} />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={Ox + 3 + k * 14} y={Oy - 42} width={11} height={41} style={k === s.n - 1 ? Solid(Fills[k]) : Dash} />
            ))}
            <Rich x={Ox + 74} y={Oy - 22} t="•••" size={12} />
          </g>
        )
      }}
      inner={
        <g>
          <rect x={70} y={Ch.y0 + 8} width={250} height={62} style={{ fill: 'var(--fig-bg)', stroke: 'var(--fig-fg)', strokeWidth: 1 }} />
          <Axes x={92} y={Ch.y0 + 62} w={218} h={50} />
          {Fills.map((c, k) => (
            <rect key={k} x={95 + k * 15} y={Ch.y0 + 26} width={13} height={35} style={{ ...Solid(c), stroke: 'var(--fig-on-point)' }} />
          ))}
          <Rich x={166} y={Ch.y0 + 52} t="•••" size={12} />
          <Rich x={195} y={Ch.y1 - 8} t="Data" size={13} />
        </g>
      }
    />
    </div>
  )
}
