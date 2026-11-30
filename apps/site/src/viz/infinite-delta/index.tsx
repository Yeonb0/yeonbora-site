// Example 5 : lim_{x→0} 1/x² = ∞ 를 무한 극한의 정의로 증명하는 계산을 한 줄씩 펼친다
// 그래프 : y > M 영역 → 곡선이 y = M 과 만나는 x = ±1/√M → δ 띠 (−δ, δ) → 띠 안의 곡선이 M 위에 있음
import { useEffect, useState } from 'react'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { delta, lines } from './lines'

const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 360
const H = 260
const PadL = 14
const PadR = 14
const PadT = 14
const PadB = 34
const XMax = 1.5
const YMax = 12
const StepMs = 1800
const HoldMs = 2600

type Labels = { M: string; delta: string }
const Default: Labels = { M: 'M', delta: 'δ' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fmt = (x: number) => String(Number(x.toFixed(3)))

const toX = (x: number) => PadL + ((x + XMax) / (2 * XMax)) * (W - PadL - PadR)
const toY = (y: number) => PadT + (1 - y / YMax) * (H - PadT - PadB)

// 곡선 한쪽 (x 부호 s) : y 가 화면 위로 나가는 곳에서 자른다
function branch(s: 1 | -1, from: number, to: number) {
  const P: string[] = []
  const Lo = Math.max(from, 1 / Math.sqrt(YMax * 1.05))
  for (let i = 0; i <= 160; i++) {
    const x = Lo + ((to - Lo) * i) / 160
    P.push(`${i ? 'L' : 'M'}${toX(s * x).toFixed(1)},${toY(1 / (x * x)).toFixed(1)}`)
  }
  return P.join(' ')
}

export default function InfiniteDelta({ values }: VizProps) {
  const Start = Number(values.M) || 4
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const [M, setM] = useState(Start)
  useEffect(() => setM(Start), [Start])

  const L = lines()
  const Steps = useSteps(L.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: false, reduced: Reduced })
  const k = Math.min(Steps.k, L.length - 1)
  const S = L[k].show
  const D = delta(M)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`y = 1/x², ${Lab.M} = ${fmt(M)}, ${Lab.delta} = ${fmt(D)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <line x1={PadL} y1={toY(0)} x2={W - PadR} y2={toY(0)} stroke={Dim} />
        <line x1={toX(0)} y1={PadT} x2={toX(0)} y2={H - PadB} stroke={Dim} strokeDasharray="4 4" />

        {S.region && (
          <>
            <rect x={PadL} y={PadT} width={W - PadL - PadR} height={toY(M) - PadT} fill={NavyPoint} fillOpacity={0.3} />
            <line x1={PadL} y1={toY(M)} x2={W - PadR} y2={toY(M)} stroke={NavyText} />
            <text x={W - PadR} y={toY(M) - 6} fill={NavyText} fontSize={12} textAnchor="end">y = {Lab.M}</text>
          </>
        )}
        {S.delta && <rect x={toX(-D)} y={PadT} width={toX(D) - toX(-D)} height={toY(0) - PadT} fill={Accent} fillOpacity={0.22} />}
        {S.cross &&
          ([-1, 1] as const).map((s) => (
            <g key={s}>
              <line x1={toX(s * D)} y1={toY(M)} x2={toX(s * D)} y2={toY(0)} stroke={S.delta ? Accent : NavyText} strokeDasharray="4 3" />
              <circle cx={toX(s * D)} cy={toY(M)} r={4} fill={NavyText} />
              <text x={toX(s * D)} y={H - PadB + 16} fill={S.delta ? Accent : NavyText} fontSize={11} textAnchor="middle">
                {s < 0 ? '−' : ''}
                {S.delta ? Lab.delta : `1/√${Lab.M}`}
              </text>
            </g>
          ))}

        {([-1, 1] as const).map((s) => (
          <path key={s} d={branch(s, 0, XMax)} fill="none" stroke={Primary} strokeWidth={2.5} />
        ))}
        {S.proof && ([-1, 1] as const).map((s) => <path key={s} d={branch(s, 0, D)} fill="none" stroke={Accent} strokeWidth={4} />)}
        <text x={toX(0)} y={H - PadB + 16} fill={Fg} fontSize={12} textAnchor="middle">0</text>
        <text x={toX(XMax) - 4} y={toY(1 / (XMax * XMax)) - 8} fill={Primary} fontSize={12} textAnchor="end">y = 1/x²</text>
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 110, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.M} = {fmt(M)} → {Lab.delta} = {fmt(D)}
        </span>
        <input type="range" min={1} max={10} step={0.5} value={M} onChange={(e) => setM(Number(e.target.value))} aria-label={Lab.M} style={{ flex: 1, minHeight: 44, accentColor: Primary }} />
      </label>

      <ol style={{ listStyle: 'none', margin: 0, padding: '6px 4px 0', fontSize: 14, lineHeight: 1.7, minHeight: 6 * 24 + 10 }}>
        {L.slice(0, k + 1).map((l, i) => (
          <li key={i} style={{ color: i === k ? Accent : Fg }}>
            {l.text}
          </li>
        ))}
      </ol>

      <StepControls k={k} last={L.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
