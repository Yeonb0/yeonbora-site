// MIMO 경로 손그림 (원본 case-study-wi-fi img_7 · img_8 · img_9) 의 공용 조각 : 보내는 안테나 · 받는 안테나 · 점선 화살표
// 원본 파랑 (TX) 은 남색 글자색, 노랑 (RX) 은 포인트 노랑, 흰 점선은 글자색. 손그림 바탕 모눈은 옮기지 않는다
// 안테나는 가로줄 끝이 두 갈래로 벌어진 모양 (갈래가 서로를 향한다). 좌표는 원본 그림 픽셀 그대로
import { Svg } from './seq'

// [줄 시작 x, 갈래 꼭지 x, y]
export type Ant = [number, number, number]
// [x0, y0, x1, y1] : 화살촉은 (x1, y1)
export type Link = [number, number, number, number]

const Arm = 15

// 굵은 화살촉 (원본 손그림처럼 열린 꺾쇠)
function Chevron({ x, y, dx, dy }: { x: number; y: number; dx: number; dy: number }) {
  const L = Math.hypot(dx, dy)
  const [ux, uy] = [dx / L, dy / L]
  const [bx, by, nx, ny] = [x - ux * 16, y - uy * 16, -uy * 12, ux * 12]
  return <path d={`M${bx + nx} ${by + ny}L${x} ${y}L${bx - nx} ${by - ny}`} style={{ stroke: 'var(--fig-fg)', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }} />
}

function Antenna({ a, tone, dir }: { a: Ant; tone: string; dir: 1 | -1 }) {
  const [x0, v, y] = a
  const S = { stroke: tone, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }
  return <path d={`M${x0} ${y}H${v}M${v + dir * Arm} ${y - 13}L${v} ${y}L${v + dir * Arm} ${y + 13}`} style={S} />
}

export function MimoPaths({ w, h, tx, rx, links, view }: { w: number; h: number; tx: Ant[]; rx: Ant[]; links: Link[]; view: [number, number] }) {
  return (
    <Svg w={w} h={h} max={22}>
      <g transform={`translate(${-view[0]} ${-view[1]})`}>
        {links.map(([x0, y0, x1, y1], i) => (
          <g key={i}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} style={{ stroke: 'var(--fig-fg)', strokeWidth: 4, strokeDasharray: '14 11', strokeLinecap: 'round' }} />
            <Chevron x={x1} y={y1} dx={x1 - x0} dy={y1 - y0} />
          </g>
        ))}
        {tx.map((a, i) => (
          <Antenna key={`t${i}`} a={a} tone="var(--fig-navy-text)" dir={1} />
        ))}
        {rx.map((a, i) => (
          <Antenna key={`r${i}`} a={a} tone="var(--fig-point)" dir={-1} />
        ))}
      </g>
    </Svg>
  )
}
