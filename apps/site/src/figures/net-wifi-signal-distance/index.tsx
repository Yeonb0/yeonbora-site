// 거리에 따라 줄어드는 신호 세기 : 두 안테나 사이 화살표 + signal power · distance 곡선 (원본 case-study-wi-fi img_1)
// 원본 파랑 (안테나 · 화살표) 은 남색 글자색, 곡선 (진한 빨강) 은 포인트 노랑. 곡선은 원본 선을 따라 찍은 점
import { Head, Svg, Txt } from '../seq'

const Navy = 'var(--fig-navy-text)'
const Curve: [number, number][] = [
  [167, 158], [175, 166], [200, 200], [225, 233], [250, 258], [275, 276], [300, 291], [325, 301], [350, 308], [400, 320],
  [450, 328], [500, 335], [550, 341], [600, 346], [650, 351], [700, 357], [750, 362], [768, 364],
]

// 안테나 : 가운데 점 + 좌우 전파 호 세 겹 + 아래로 넓어지는 기둥
function Antenna({ x }: { x: number }) {
  const Y = 44
  return (
    <g style={{ stroke: Navy, strokeWidth: 4, fill: 'none', strokeLinecap: 'round' }}>
      <circle cx={x} cy={Y} r={5} style={{ fill: Navy, stroke: 'none' }} />
      {[14, 26, 38].map((r) => (
        <g key={r}>
          <path d={`M${x - r * 0.62} ${Y - r * 0.78}A${r} ${r} 0 0 0 ${x - r * 0.62} ${Y + r * 0.78}`} />
          <path d={`M${x + r * 0.62} ${Y - r * 0.78}A${r} ${r} 0 0 1 ${x + r * 0.62} ${Y + r * 0.78}`} />
        </g>
      ))}
      <path d={`M${x - 2} ${Y + 10}L${x - 7} ${Y + 66}H${x + 7}L${x + 2} ${Y + 10}Z`} style={{ fill: Navy, stroke: 'none' }} />
    </g>
  )
}

export default function NetWifiSignalDistance() {
  const Line = { stroke: 'var(--fig-fg)', strokeWidth: 2.4 }
  return (
    <Svg w={845} h={440} max={36}>
      <Antenna x={145} />
      <Antenna x={790} />
      <path d="M215 55H712V47L730 60L712 73V65H215Z" style={{ fill: Navy }} />
      <line x1={147} y1={425} x2={147} y2={132} style={Line} />
      <Head x={147} y={128} dx={0} dy={-1} size={14} />
      <line x1={113} y1={387} x2={804} y2={387} style={Line} />
      <Head x={808} y={387} dx={1} dy={0} size={14} />
      <polyline points={Curve.map((p) => p.join(',')).join(' ')} fill="none" style={{ stroke: 'var(--fig-point)', strokeWidth: 4, strokeLinejoin: 'round' }} />
      <Txt x={4} y={160} t="signal" size={40} anchor="start" />
      <Txt x={4} y={204} t="power" size={40} anchor="start" />
      <Txt x={808} y={434} t="distance" size={42} anchor="end" />
    </Svg>
  )
}
