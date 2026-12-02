// 4.2 평균값 정리 (Example 3) : c 를 움직여 접선이 할선 OB 와 평행해지는 곳을 찾는다
// f(x) = x³ − x, [0, 2] 에서 그곳은 c = 2/√3
import { useEffect, useMemo, useState } from 'react'
import { tween } from '../motion'
import { Role } from '../palette'
import { useReducedMotion } from '../useReducedMotion'
import type { VizProps } from '../types'
import { A, B, C, df, f, near, secant } from './mvt'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyText: NavyText } = Role

const W = 360
const H = 280
const PadL = 14
const PadR = 14
const PadT = 14
const PadB = 32
const X0 = -0.6
const X1 = 2.4
const Y0 = -1.5
const Y1 = 7

type Labels = { secant: string; tangent: string; c: string; found: string }
const Default: Labels = { secant: '할선 OB', tangent: '접선', c: 'c', found: '평행 : c = 2/√3' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fmt = (x: number, d = 2) => String(Number(x.toFixed(d)))

const toX = (x: number) => PadL + ((x - X0) / (X1 - X0)) * (W - PadL - PadR)
const toY = (y: number) => PadT + ((Y1 - y) / (Y1 - Y0)) * (H - PadT - PadB)

export default function MvtSecant({ values }: VizProps) {
  const Start = Number(values.c) || 0.6
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)

  const [Cx, setCx] = useState(Start)
  useEffect(() => setCx(Start), [Start])
  const Hit = near(Cx)
  const Reduced = useReducedMotion()
  // 평행에 닿으면 접선 색이 서서히 바뀐다
  const Tr = tween(Reduced, 240, ['stroke', 'fill', 'stroke-width'])

  const Curve = useMemo(() => {
    const P: string[] = []
    for (let i = 0; i <= 160; i++) {
      const x = X0 + ((X1 - X0) * i) / 160
      P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(f(x)).toFixed(1)}`)
    }
    return P.join(' ')
  }, [])

  const Tan = (x: number) => f(Cx) + df(Cx) * (x - Cx)
  const TanColor = Hit ? Accent : NavyText

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.c} = ${fmt(Cx)}, f'(c) = ${fmt(df(Cx))}, ${Lab.secant} ${secant}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <clipPath id="mv-plot">
            <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} />
          </clipPath>
        </defs>
        <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} fill="none" stroke={Line} />
        <line x1={PadL} y1={toY(0)} x2={W - PadR} y2={toY(0)} stroke={Dim} />
        <line x1={toX(0)} y1={PadT} x2={toX(0)} y2={H - PadB} stroke={Dim} />
        <g clipPath="url(#mv-plot)">
          <line x1={toX(X0)} y1={toY(secant * X0)} x2={toX(X1)} y2={toY(secant * X1)} stroke={Dim} strokeDasharray="5 4" />
          <line x1={toX(A)} y1={toY(f(A))} x2={toX(B)} y2={toY(f(B))} stroke={Fg} strokeWidth={2} />
          <path d={Curve} fill="none" stroke={Primary} strokeWidth={2.5} />
          <line x1={toX(X0)} y1={toY(Tan(X0))} x2={toX(X1)} y2={toY(Tan(X1))} stroke={TanColor} strokeWidth={Hit ? 3 : 2} style={{ transition: Tr }} />
          <line x1={toX(Cx)} y1={toY(f(Cx))} x2={toX(Cx)} y2={toY(0)} stroke={TanColor} strokeDasharray="3 3" style={{ transition: Tr }} />
          <circle cx={toX(Cx)} cy={toY(f(Cx))} r={5} fill={TanColor} style={{ transition: Tr }} />
          <circle cx={toX(A)} cy={toY(f(A))} r={4} fill={Fg} />
          <circle cx={toX(B)} cy={toY(f(B))} r={4} fill={Fg} />
        </g>
        <text x={toX(A) - 6} y={toY(f(A)) - 6} fill={Fg} fontSize={12} textAnchor="end">O</text>
        <text x={toX(B) + 6} y={toY(f(B)) + 4} fill={Fg} fontSize={12}>B</text>
        <text x={toX(Cx)} y={H - PadB + 16} fill={TanColor} fontSize={12} textAnchor="middle">{Lab.c}</text>
        <text x={toX(B)} y={H - PadB + 16} fill={Dim} fontSize={11} textAnchor="middle">2</text>
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 70, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.c} = {fmt(Cx)}
        </span>
        <input type="range" min={0.01} max={1.99} step={0.01} value={Cx} onChange={(e) => setCx(Number(e.target.value))} aria-label={Lab.c} style={{ flex: 1, minHeight: 44, accentColor: Primary }} />
      </label>
      <div style={{ display: 'flex', gap: 16, fontSize: 14, padding: '4px 4px 0', fontVariantNumeric: 'tabular-nums', flexWrap: 'wrap' }}>
        <span style={{ color: TanColor }}>
          {Lab.tangent} f′(c) = {fmt(df(Cx))}
        </span>
        <span>
          {Lab.secant} = {secant}
        </span>
        {Hit && <span style={{ color: Accent }}>{Lab.found} ≈ {fmt(C, 4)}</span>}
      </div>
    </div>
  )
}
