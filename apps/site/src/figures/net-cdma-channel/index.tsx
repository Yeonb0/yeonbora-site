// CDMA (원본 medium-access-control img_20) : Station 마다 data d 에 code c 를 곱해 보내고, Common channel 에는 네 곱의 합이 실린다
import { Ch, ChannelFrame } from '../mac-channel'
import { Rich } from '../mac-text'

const Sub = ['₁', '₂', '₃', '₄']

export default function NetCdmaChannel() {
  return (
    <div className="fig-net-cdma-channel-wrap">
    <ChannelFrame
      labels={Sub.map((n) => ({ far: `d${n}`, near: `d${n} · c${n}` }))}
      inner={
        <g>
          <rect x={58} y={Ch.y0 + 16} width={262} height={36} style={{ fill: 'var(--fig-point)', stroke: 'var(--fig-on-point)', strokeWidth: 1 }} />
          <Rich x={189} y={Ch.y0 + 39} t="d₁ · c₁  +  d₂ · c₂  +  d₃ · c₃  +  d₄ · c₄" size={14} fill="on-point" />
          <Rich x={189} y={Ch.y1 - 14} t="Data" size={13} />
        </g>
      }
    />
    </div>
  )
}
