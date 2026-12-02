// 3.10 미분소 : x 가 dx 만큼 바뀔 때 곡선이 오르는 양 Δy 와 접선이 오르는 양 dy (Figure 5)
// dx 를 줄이면 두 값이 함께 작아지며 차이도 줄어든다
import { useEffect, useMemo, useState } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { A, deltaY, df, dy, f } from './diff'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyText: NavyText } = Role

const W = 360
const H = 280
const PadL = 34
const PadR = 14
const PadT = 14
const PadB = 30
const X0 = 1.5
const X1 = 3.2
const Y0 = 0
const Y1 = 34

type Labels = { dx: string; dy: string; delta: string }
const Default: Labels = { dx: 'dx = Δx', dy: 'dy (접선)', delta: 'Δy (곡선)' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fmt = (x: number, d = 4) => String(Number(x.toFixed(d)))

const toX = (x: number) => PadL + ((x - X0) / (X1 - X0)) * (W - PadL - PadR)
const toY = (y: number) => PadT + ((Y1 - y) / (Y1 - Y0)) * (H - PadT - PadB)

export default function DyDeltaY({ values }: VizProps) {
  const Start = Number(values.dx) || 0.5
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)

  const [Dx, setDx] = useState(Start)
  useEffect(() => setDx(Start), [Start])

  const Curve = useMemo(() => {
    const P: string[] = []
    for (let i = 0; i <= 160; i++) {
      const x = X0 + ((X1 - X0) * i) / 160
      P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(f(x)).toFixed(1)}`)
    }
    return P.join(' ')
  }, [])

  const Fa = f(A)
  const Xq = A + Dx
  const Ty = (x: number) => Fa + df(A) * (x - A)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`dx = ${fmt(Dx, 2)}, Δy = ${fmt(deltaY(Dx))}, dy = ${fmt(dy(Dx))}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <clipPath id="dd-plot">
            <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} />
          </clipPath>
        </defs>
        <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} fill="none" stroke={Line} />
        <g clipPath="url(#dd-plot)">
          <line x1={toX(X0)} y1={toY(Ty(X0))} x2={toX(X1)} y2={toY(Ty(X1))} stroke={NavyText} strokeWidth={1.5} />
          <path d={Curve} fill="none" stroke={Primary} strokeWidth={2.5} />
          {/* dx : P 에서 S 까지 */}
          <line x1={toX(A)} y1={toY(Fa)} x2={toX(Xq)} y2={toY(Fa)} stroke={Fg} strokeWidth={2} />
          {/* dy : S 에서 R (접선) 까지, Δy : S 에서 Q (곡선) 까지 */}
          <line x1={toX(Xq) + 5} y1={toY(Fa)} x2={toX(Xq) + 5} y2={toY(Ty(Xq))} stroke={NavyText} strokeWidth={3} />
          <line x1={toX(Xq) - 5} y1={toY(Fa)} x2={toX(Xq) - 5} y2={toY(f(Xq))} stroke={Accent} strokeWidth={3} />
          <circle cx={toX(A)} cy={toY(Fa)} r={4} fill={Fg} />
          <circle cx={toX(Xq)} cy={toY(f(Xq))} r={4} fill={Accent} />
          <circle cx={toX(Xq)} cy={toY(Ty(Xq))} r={4} fill={NavyText} />
        </g>
        <text x={toX(A) - 6} y={toY(Fa) - 6} fill={Fg} fontSize={12} textAnchor="end">P</text>
        <text x={toX(A)} y={H - PadB + 16} fill={Dim} fontSize={11} textAnchor="middle">2</text>
        <text x={toX(Xq)} y={H - PadB + 16} fill={Dim} fontSize={11} textAnchor="middle">2 + dx</text>
        <text x={PadL - 4} y={toY(Fa) + 4} fill={Dim} fontSize={11} textAnchor="end">9</text>
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 100, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.dx} = {fmt(Dx, 2)}
        </span>
        <input type="range" min={0.01} max={1} step={0.01} value={Dx} onChange={(e) => setDx(Number(e.target.value))} aria-label={Lab.dx} style={{ flex: 1, minHeight: 44, accentColor: Primary }} />
      </label>
      <div style={{ display: 'flex', gap: 16, fontSize: 14, padding: '4px 4px 0', fontVariantNumeric: 'tabular-nums', flexWrap: 'wrap' }}>
        <span style={{ color: Accent }}>
          {Lab.delta} = {fmt(deltaY(Dx))}
        </span>
        <span style={{ color: NavyText }}>
          {Lab.dy} = {fmt(dy(Dx))}
        </span>
      </div>
    </div>
  )
}
