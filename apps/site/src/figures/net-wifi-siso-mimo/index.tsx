// 안테나 갯수에 따른 분류 : SISO · SIMO · MISO · MIMO 의 Tx · Rx 상자와 안테나 (원본 case-study-wi-fi img_6)
// 좌표는 원본 그림 크기 (491 × 485) 그대로. 여러 안테나 사이의 ⋮ 도 원본처럼
import { Head, Svg, Txt } from '../seq'

const Ln = { stroke: 'var(--fig-fg)', strokeWidth: 2, fill: 'none' }
const Rows: [string, number, number, number][] = [
  ['SISO', 87, 1, 1],
  ['SIMO', 205, 1, 2],
  ['MISO', 321, 2, 1],
  ['MIMO', 438, 2, 2],
]

// 보내는 안테나 : 상자에서 나와 위로 솟은 화살표 + 오른쪽 전파 호
function TxAnt({ y0, top, big }: { y0: number; top: number; big: boolean }) {
  const R = big ? [12, 21, 30] : [7, 12.5, 18]
  const [cx, cy] = [218, top + (big ? 14 : 10)]
  return (
    <g>
      <path d={`M187 ${y0}H215V${top}`} style={Ln} />
      <Head x={215} y={top - 1} dx={0} dy={-1} size={8} />
      {R.map((r) => (
        <path key={r} d={`M${cx + r * 0.5} ${cy - r * 0.87}A${r} ${r} 0 0 1 ${cx + r * 0.5} ${cy + r * 0.87}`} style={{ ...Ln, strokeWidth: 2.2 }} />
      ))}
    </g>
  )
}

// 받는 안테나 : 위 끝이 갈라진 줄이 내려와 상자로 들어간다
function RxAnt({ top, y1 }: { top: number; y1: number }) {
  return <path d={`M342 ${top - 8}V${y1}H370M342 ${top + 3}L337 ${top - 8}M342 ${top + 3}L347 ${top - 8}`} style={Ln} />
}

const Dots = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y - 7}v3M${x} ${y}v3M${x} ${y + 7}v3`} style={Ln} />

export default function NetWifiSisoMimo() {
  return (
    <Svg w={491} h={485} max={30}>
      {Rows.map(([name, cy, nt, nr]) => (
        <g key={name}>
          <Txt x={18} y={cy + 8} t={name} size={22} anchor="start" />
          <rect x={93} y={cy - 30} width={94} height={60} style={Ln} />
          <Txt x={140} y={cy + 8} t="Tx" size={22} />
          <rect x={370} y={cy - 30} width={93} height={60} style={Ln} />
          <Txt x={416} y={cy + 8} t="Rx" size={22} />
          {nt === 1 ? (
            <TxAnt y0={cy} top={cy - 62} big />
          ) : (
            <>
              <TxAnt y0={cy - 24} top={cy - 58} big={false} />
              <TxAnt y0={cy + 20} top={cy - 14} big={false} />
              <Dots x={200} y={cy - 1} />
            </>
          )}
          {nr === 1 ? (
            <RxAnt top={cy - 55} y1={cy} />
          ) : (
            <>
              <RxAnt top={cy - 55} y1={cy - 22} />
              <RxAnt top={cy - 11} y1={cy + 22} />
              <Dots x={357} y={cy - 1} />
            </>
          )}
        </g>
      ))}
    </Svg>
  )
}
