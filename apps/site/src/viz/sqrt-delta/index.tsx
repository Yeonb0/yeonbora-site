// Example 4 : lim_{x→0⁺} √x = 0 을 우극한의 정의로 증명하는 계산을 한 줄씩 펼친다
// 그래프 : ε 띠 (0 ≤ y < ε) → 곡선이 y = ε 와 만나는 x = ε² → δ 띠 (0, δ) → 띠 안의 곡선이 ε 아래에 있음
import { useEffect, useState } from 'react'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { delta, lines } from './lines'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 360
const H = 260
const PadL = 40
const PadR = 14
const PadT = 14
const PadB = 34
const XMax = 1.6
const YMax = 1.4
const StepMs = 1800
const HoldMs = 2600

type Labels = { eps: string; delta: string }
const Default: Labels = { eps: 'ε', delta: 'δ' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fmt = (x: number) => String(Number(x.toFixed(3)))

const toX = (x: number) => PadL + (x / XMax) * (W - PadL - PadR)
const toY = (y: number) => PadT + (1 - y / YMax) * (H - PadT - PadB)

const Curve = (() => {
  const P: string[] = []
  for (let i = 0; i <= 200; i++) {
    const x = (XMax * i) / 200
    P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(Math.sqrt(x)).toFixed(1)}`)
  }
  return P.join(' ')
})()

export default function SqrtDelta({ values }: VizProps) {
  const Start = Number(values.eps) || 0.8
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const [Eps, setEps] = useState(Start)
  useEffect(() => setEps(Start), [Start])

  const L = lines()
  const Steps = useSteps(L.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: false, reduced: Reduced })
  const k = Math.min(Steps.k, L.length - 1)
  const S = L[k].show
  const D = delta(Eps)

  // 띠 안 (0 < x < δ) 의 곡선
  const Inside: string[] = []
  for (let i = 0; i <= 60; i++) {
    const x = (D * i) / 60
    Inside.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(Math.sqrt(x)).toFixed(1)}`)
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`y = √x, ${Lab.eps} = ${fmt(Eps)}, ${Lab.delta} = ${fmt(D)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <line x1={PadL} y1={toY(0)} x2={W - PadR} y2={toY(0)} stroke={Dim} />
        <line x1={toX(0)} y1={PadT} x2={toX(0)} y2={H - PadB} stroke={Dim} />

        {S.band && (
          <>
            <rect x={toX(0)} y={toY(Eps)} width={W - PadR - toX(0)} height={toY(0) - toY(Eps)} fill={NavyPoint} fillOpacity={0.3} />
            <line x1={toX(0)} y1={toY(Eps)} x2={W - PadR} y2={toY(Eps)} stroke={NavyText} />
            <text x={PadL - 6} y={toY(Eps) + 4} fill={NavyText} fontSize={12} textAnchor="end">{Lab.eps}</text>
          </>
        )}
        {S.delta && <rect x={toX(0)} y={PadT} width={toX(D) - toX(0)} height={toY(0) - PadT} fill={Accent} fillOpacity={0.22} />}
        {S.cross && (
          <>
            <line x1={toX(D)} y1={toY(Eps)} x2={toX(D)} y2={toY(0)} stroke={S.delta ? Accent : NavyText} strokeDasharray="4 3" />
            <circle cx={toX(D)} cy={toY(Eps)} r={4} fill={NavyText} />
            <text x={toX(D)} y={H - PadB + 16} fill={S.delta ? Accent : NavyText} fontSize={12} textAnchor="middle">
              {S.delta ? `${Lab.delta} = ${Lab.eps}²` : `${Lab.eps}²`} = {fmt(D)}
            </text>
          </>
        )}

        <path d={Curve} fill="none" stroke={Primary} strokeWidth={2.5} />
        {S.proof && <path d={Inside.join(' ')} fill="none" stroke={Accent} strokeWidth={4} />}
        <circle cx={toX(0)} cy={toY(0)} r={4} fill={Bg} stroke={Primary} strokeWidth={2} />
        <text x={toX(0)} y={H - PadB + 16} fill={Fg} fontSize={12} textAnchor="middle">0</text>
        <text x={W - PadR} y={toY(Math.sqrt(XMax)) - 6} fill={Primary} fontSize={12} textAnchor="end">y = √x</text>
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 70, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.eps} = {fmt(Eps)}
        </span>
        <input type="range" min={0.1} max={1.1} step={0.01} value={Eps} onChange={(e) => setEps(Number(e.target.value))} aria-label={Lab.eps} style={{ flex: 1, minHeight: 44, accentColor: Primary }} />
      </label>

      <ol style={{ listStyle: 'none', margin: 0, padding: '6px 4px 0', fontSize: 14, lineHeight: 1.7, minHeight: 6 * 24 + 40 }}>
        {L.slice(0, k + 1).map((l, i) => (
          <li key={i}>
            {l.part && <div style={{ color: Dim, fontSize: 12, marginTop: i ? 6 : 0 }}>{l.part}</div>}
            <span style={{ color: i === k ? Accent : Fg }}>{l.text}</span>
          </li>
        ))}
      </ol>

      <StepControls k={k} last={L.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
