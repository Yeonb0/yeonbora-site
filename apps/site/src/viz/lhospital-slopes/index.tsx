// 4.4 로피탈 법칙 Note 3 : f(a) = g(a) = 0 이면 f(x) / g(x) 는 두 높이의 비이고, x → a 에서 두 접선 기울기의 비 f′(a) / g′(a) 로 간다
// Example 1 (ln x / (x − 1), a = 1) 로 x 를 1 쪽으로 움직여 본다
import { useEffect, useMemo, useState } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { Aval, df, dg, f, g, ratio, slopeRatio } from './ratio'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyText: NavyText } = Role

const W = 360
const H = 270
const PadL = 14
const PadR = 14
const PadT = 14
const PadB = 32
const X0 = 0.2
const X1 = 3
const Y0 = -1.6
const Y1 = 2.1

type Labels = { f: string; g: string; x: string; ratio: string; slope: string }
const Default: Labels = { f: 'f(x) = ln x', g: 'g(x) = x − 1', x: 'x', ratio: 'f(x) / g(x)', slope: "f′(x) / g′(x)" }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fmt = (x: number, d = 4) => String(Number(x.toFixed(d)))

const toX = (x: number) => PadL + ((x - X0) / (X1 - X0)) * (W - PadL - PadR)
const toY = (y: number) => PadT + ((Y1 - y) / (Y1 - Y0)) * (H - PadT - PadB)

export default function LhospitalSlopes({ values }: VizProps) {
  const Start = Number(values.x) || 2.5
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)

  const [X, setX] = useState(Start)
  useEffect(() => setX(Start), [Start])
  // x = 1 에서는 0/0 이라 정의되지 않으므로 슬라이더가 1 에 오면 바로 옆 값으로 비킨다
  const Xs = Math.abs(X - Aval) < 1e-9 ? Aval + 0.01 : X

  const LnPath = useMemo(() => {
    const P: string[] = []
    for (let i = 0; i <= 160; i++) {
      const x = X0 + ((X1 - X0) * i) / 160
      P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(f(x)).toFixed(1)}`)
    }
    return P.join(' ')
  }, [])

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.x} = ${fmt(Xs, 2)}, ${Lab.ratio} = ${fmt(ratio(Xs))}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <clipPath id="lh-plot">
            <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} />
          </clipPath>
        </defs>
        <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} fill="none" stroke={Line} />
        <line x1={PadL} y1={toY(0)} x2={W - PadR} y2={toY(0)} stroke={Dim} />
        <g clipPath="url(#lh-plot)">
          {/* x = 1 에서의 접선 : 두 기울기가 같아 (1, 0) 을 지나는 같은 직선 y = x − 1 */}
          <line x1={toX(X0)} y1={toY(df(Aval) * (X0 - Aval))} x2={toX(X1)} y2={toY(df(Aval) * (X1 - Aval))} stroke={Dim} strokeDasharray="5 4" />
          <line x1={toX(X0)} y1={toY(g(X0))} x2={toX(X1)} y2={toY(g(X1))} stroke={NavyText} strokeWidth={2.5} />
          <path d={LnPath} fill="none" stroke={Primary} strokeWidth={2.5} />
          {/* 높이 f(x) · g(x) */}
          <line x1={toX(Xs) - 4} y1={toY(0)} x2={toX(Xs) - 4} y2={toY(f(Xs))} stroke={Accent} strokeWidth={3} />
          <line x1={toX(Xs) + 4} y1={toY(0)} x2={toX(Xs) + 4} y2={toY(g(Xs))} stroke={NavyText} strokeWidth={3} />
          <circle cx={toX(Xs)} cy={toY(f(Xs))} r={4} fill={Accent} />
          <circle cx={toX(Xs)} cy={toY(g(Xs))} r={4} fill={NavyText} />
          <circle cx={toX(Aval)} cy={toY(0)} r={4} fill={Bg} stroke={Fg} strokeWidth={2} />
        </g>
        <text x={toX(Aval)} y={H - PadB + 16} fill={Dim} fontSize={11} textAnchor="middle">1</text>
        <text x={toX(Xs)} y={H - PadB + 16} fill={Accent} fontSize={12} textAnchor="middle">{Lab.x}</text>
        <text x={W - PadR - 4} y={toY(g(X1)) + 16} fill={NavyText} fontSize={12} textAnchor="end">{Lab.g}</text>
        <text x={toX(1.6)} y={toY(f(1.6)) + 22} fill={Primary} fontSize={12} textAnchor="middle">{Lab.f}</text>
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 70, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.x} = {fmt(Xs, 2)}
        </span>
        <input type="range" min={0.3} max={2.9} step={0.01} value={X} onChange={(e) => setX(Number(e.target.value))} aria-label={Lab.x} style={{ flex: 1, minHeight: 44, accentColor: Primary }} />
      </label>
      <div style={{ display: 'flex', gap: 16, fontSize: 14, padding: '4px 4px 0', fontVariantNumeric: 'tabular-nums', flexWrap: 'wrap' }}>
        <span style={{ color: Accent }}>
          {Lab.ratio} = {fmt(ratio(Xs))}
        </span>
        <span style={{ color: NavyText }}>
          {Lab.slope} = {fmt(slopeRatio(Xs))}
        </span>
        <span style={{ color: Dim }}>
          f′(1) / g′(1) = {fmt(df(Aval) / dg())}
        </span>
      </div>
    </div>
  )
}
