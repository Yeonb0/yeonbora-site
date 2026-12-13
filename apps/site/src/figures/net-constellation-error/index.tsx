// 성상도 (constellation) 위 수신 점 : 가까우면 no error, 다른 점 쪽으로 넘어가면 error (원본 jk-0433)
// 원본 빨강 (받은 점 · 화살표) 은 포인트 노랑으로. 넓으면 나란히, 좁으면 위아래
import { Head, Svg, Txt } from '../seq'

const P = 'fig-net-constellation-error'
const Dots: [number, number, string, number, number][] = [
  [58, 55, '01', -20, -12],
  [218, 55, '00', 20, -12],
  [58, 215, '11', -22, 26],
  [218, 215, '10', 22, 26],
]
const Mark = { stroke: 'var(--fig-point)', strokeWidth: 2.4 }

function Panel({ to, label }: { to: [number, number]; label: string }) {
  const [dx, dy] = [to[0] - 218, to[1] - 55]
  const L = Math.hypot(dx, dy)
  const End: [number, number] = [to[0] - (dx / L) * 10, to[1] - (dy / L) * 10]
  return (
    <div className={`${P}-panel`}>
      <Svg w={280} h={300} max={16}>
        <line x1={20} y1={133} x2={262} y2={133} style={{ stroke: 'var(--fig-fg)', strokeWidth: 2 }} />
        <line x1={135} y1={250} x2={135} y2={14} style={{ stroke: 'var(--fig-fg)', strokeWidth: 2 }} />
        <Head x={264} y={133} dx={1} dy={0} />
        <Head x={135} y={12} dx={0} dy={-1} />
        {Dots.map(([x, y, t, tx, ty]) => (
          <g key={t}>
            <circle cx={x} cy={y} r={8} fill="none" style={{ stroke: 'var(--fig-fg)', strokeWidth: 2 }} />
            <Txt x={x + tx} y={y + ty} t={t} size={16} />
          </g>
        ))}
        <line x1={210} y1={60} x2={End[0]} y2={End[1]} style={Mark} />
        <Head x={End[0]} y={End[1]} dx={dx} dy={dy} tone="mark" size={11} />
        <circle cx={to[0]} cy={to[1]} r={8} fill="none" style={Mark} />
        <Txt x={140} y={288} t={label} size={20} />
      </Svg>
    </div>
  )
}

export default function NetConstellationError() {
  return (
    <div className={`${P}-pair`}>
      <Panel to={[170, 87]} label="no error" />
      <Panel to={[102, 102]} label="error" />
    </div>
  )
}
