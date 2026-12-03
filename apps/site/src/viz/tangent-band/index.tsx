// 3.10 Example 2 : 곡선 y = √(x + 3) 를 위아래로 e 만큼 옮긴 띠 안에 접선 L(x) 가 머무는 x 구간
// e 를 줄이면 구간이 x = 1 둘레로 좁아진다
import { useEffect, useMemo, useState } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { f, interval, L } from './band'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 360
const H = 260
const PadL = 14
const PadR = 14
const PadT = 14
const PadB = 40
const X0 = -3.5
const X1 = 10
const Y0 = -0.5
const Y1 = 5

type Labels = { curve: string; tangent: string; tol: string; ok: string }
const Default: Labels = { curve: 'y = √(x + 3)', tangent: 'L(x) = 7/4 + x/4', tol: '정확도', ok: '근사가 e 안으로 정확한 x' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fmt = (x: number) => String(Number(x.toFixed(2)))

const toX = (x: number) => PadL + ((x - X0) / (X1 - X0)) * (W - PadL - PadR)
const toY = (y: number) => PadT + ((Y1 - y) / (Y1 - Y0)) * (H - PadT - PadB)

function curve(shift: number) {
  const P: string[] = []
  for (let i = 0; i <= 200; i++) {
    const x = -3 + ((X1 + 3) * i) / 200
    P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(f(x) + shift).toFixed(1)}`)
  }
  return P.join(' ')
}

export default function TangentBand({ values }: VizProps) {
  const Start = Number(values.tol) || 0.5
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)

  const [E, setE] = useState(Start)
  useEffect(() => setE(Start), [Start])
  const [A, B] = interval(E)
  const Up = useMemo(() => curve(E), [E])
  const Down = useMemo(() => curve(-E), [E])
  const Mid = useMemo(() => curve(0), [])
  const Band = `${Up} ${Down.replace('M', 'L').split(' ').reverse().join(' ')} Z`

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.tol} ${fmt(E)} : ${fmt(A)} < x < ${fmt(B)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <clipPath id="tb-plot">
            <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} />
          </clipPath>
        </defs>
        <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} fill="none" stroke={Line} />
        <g clipPath="url(#tb-plot)">
          <rect x={toX(A)} y={PadT} width={Math.max(toX(Math.min(B, X1)) - toX(A), 0)} height={H - PadT - PadB} fill={Accent} fillOpacity={0.16} />
          <path d={Band} fill={NavyPoint} fillOpacity={0.3} stroke="none" />
          <path d={Up} fill="none" stroke={NavyText} strokeWidth={1.2} />
          <path d={Down} fill="none" stroke={NavyText} strokeWidth={1.2} />
          <line x1={toX(0)} y1={PadT} x2={toX(0)} y2={H - PadB} stroke={Dim} />
          <line x1={PadL} y1={toY(0)} x2={W - PadR} y2={toY(0)} stroke={Dim} />
          <path d={Mid} fill="none" stroke={Fg} strokeWidth={2} />
          <line x1={toX(X0)} y1={toY(L(X0))} x2={toX(X1)} y2={toY(L(X1))} stroke={Primary} strokeWidth={2.5} />
          <circle cx={toX(1)} cy={toY(2)} r={4} fill={Primary} />
          {[A, B].map((x, i) => x <= X1 && <circle key={i} cx={toX(x)} cy={toY(L(x))} r={4} fill={Accent} />)}
        </g>
        <text x={toX(A)} y={H - PadB + 16} fill={Accent} fontSize={11} textAnchor="middle">{fmt(A)}</text>
        {B <= X1 && <text x={toX(B)} y={H - PadB + 16} fill={Accent} fontSize={11} textAnchor="middle">{fmt(B)}</text>}
        <text x={toX(1)} y={H - PadB + 30} fill={Dim} fontSize={11} textAnchor="middle">1</text>
        <text x={toX(4.5)} y={toY(L(4.5) + E) - 8} fill={Primary} fontSize={12} textAnchor="middle">{Lab.tangent}</text>
        <text x={toX(7)} y={toY(f(7) - E) + 16} fill={Fg} fontSize={12} textAnchor="middle">{Lab.curve}</text>
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 90, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.tol} e = {fmt(E)}
        </span>
        <input type="range" min={0.05} max={1} step={0.05} value={E} onChange={(e) => setE(Number(e.target.value))} aria-label={Lab.tol} style={{ flex: 1, minHeight: 44, accentColor: Primary }} />
      </label>
      <div style={{ fontSize: 14, padding: '4px 4px 0', color: Accent, fontVariantNumeric: 'tabular-nums' }}>
        {Lab.ok} : {fmt(A)} &lt; x &lt; {fmt(B)}
      </div>
    </div>
  )
}
