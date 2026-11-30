// ε - δ : ε 를 줄이면 가로 띠 L ± ε 가 좁아지고, 그 안에 곡선이 머무는 x 구간 (xl, xr) 과 δ = min(a − xl, xr − a) 가 따라 줄어든다
// Example 1 (x³ − 5x + 6) 에서는 구간이 a 에 대해 비대칭이라 δ 를 짧은 쪽으로 고른다
import { useEffect, useMemo, useState } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { findDelta, FnOptions, Fns } from './delta'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 360
const H = 300
const PadL = 52
const PadR = 14
const PadT = 14
const PadB = 40

type Labels = { eps: string; delta: string; left: string; right: string; note: string }
const Default: Labels = { eps: 'ε', delta: 'δ', left: '왼쪽 거리', right: '오른쪽 거리', note: 'δ 보다 작은 것도 다 성립' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const fmt = (x: number, d = 3) => String(Number(x.toFixed(d)))

export default function EpsilonDelta({ values }: VizProps) {
  const Key = FnOptions[String(values.fn)] ?? 'cubic'
  const Fn = Fns[Key]
  const Start = Number(values.eps) || 0.2
  const Max = Number(values.epsMax) || 1
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)

  const [Eps, setEps] = useState(Start)
  useEffect(() => setEps(Start), [Start, Key])

  const D = useMemo(() => findDelta(Fn, Eps), [Fn, Eps])

  const X0 = Fn.a - Fn.w
  const X1 = Fn.a + Fn.w
  const Y0 = Fn.L - Fn.h
  const Y1 = Fn.L + Fn.h
  const toX = (x: number) => PadL + ((x - X0) / (X1 - X0)) * (W - PadL - PadR)
  const toY = (y: number) => PadT + ((Y1 - y) / (Y1 - Y0)) * (H - PadT - PadB)
  const clampY = (y: number) => Math.max(PadT - 20, Math.min(H - PadB + 20, y))

  const Path = useMemo(() => {
    const P: string[] = []
    for (let i = 0; i <= 240; i++) {
      const x = X0 + ((X1 - X0) * i) / 240
      P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${clampY(toY(Fn.f(x))).toFixed(1)}`)
    }
    return P.join(' ')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Fn])

  const Top = toY(Fn.L + Eps)
  const Bot = toY(Fn.L - Eps)
  const Dl = toX(Fn.a - D.delta)
  const Dr = toX(Fn.a + D.delta)
  const Asym = Math.abs(D.left - D.right) > 1e-3

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <div style={{ fontSize: 13, color: Dim, padding: '0 4px 4px' }}>
        {Fn.tex}, a = {Fn.a}, L = {Fn.L}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.eps} = ${fmt(Eps)}, ${Lab.delta} = ${fmt(D.delta)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <clipPath id="ed-plot">
            <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} />
          </clipPath>
        </defs>
        <rect x={PadL} y={PadT} width={W - PadL - PadR} height={H - PadT - PadB} fill="none" stroke={Line} />

        <g clipPath="url(#ed-plot)">
          {/* ε 띠 : L − ε < y < L + ε */}
          <rect x={PadL} y={Top} width={W - PadL - PadR} height={Bot - Top} fill={NavyPoint} fillOpacity={0.3} />
          <line x1={PadL} y1={Top} x2={W - PadR} y2={Top} stroke={NavyText} />
          <line x1={PadL} y1={Bot} x2={W - PadR} y2={Bot} stroke={NavyText} />
          <line x1={PadL} y1={toY(Fn.L)} x2={W - PadR} y2={toY(Fn.L)} stroke={Dim} strokeDasharray="4 4" />

          {/* δ 띠 : a − δ < x < a + δ */}
          <rect x={Dl} y={PadT} width={Dr - Dl} height={H - PadT - PadB} fill={Accent} fillOpacity={0.22} />
          <line x1={Dl} y1={PadT} x2={Dl} y2={H - PadB} stroke={Accent} />
          <line x1={Dr} y1={PadT} x2={Dr} y2={H - PadB} stroke={Accent} />

          {/* 곡선이 ε 띠를 나가는 곳 : 비대칭이면 짧은 쪽이 δ */}
          {Asym && (
            <>
              <line x1={toX(D.xl)} y1={PadT} x2={toX(D.xl)} y2={H - PadB} stroke={NavyText} strokeDasharray="3 3" />
              <line x1={toX(D.xr)} y1={PadT} x2={toX(D.xr)} y2={H - PadB} stroke={NavyText} strokeDasharray="3 3" />
            </>
          )}
          <line x1={toX(Fn.a)} y1={PadT} x2={toX(Fn.a)} y2={H - PadB} stroke={Dim} strokeDasharray="4 4" />

          <path d={Path} fill="none" stroke={Primary} strokeWidth={2.5} />
          {Fn.at !== undefined && (
            <>
              <circle cx={toX(Fn.a)} cy={toY(Fn.L)} r={4} fill={Bg} stroke={Primary} strokeWidth={2} />
              <circle cx={toX(Fn.a)} cy={clampY(toY(Fn.at))} r={4} fill={Primary} />
            </>
          )}
        </g>

        {/* 눈금 */}
        <text x={PadL - 6} y={toY(Fn.L) + 4} fill={Fg} fontSize={12} textAnchor="end">L</text>
        <text x={PadL - 6} y={Top + 4} fill={NavyText} fontSize={11} textAnchor="end">L + {Lab.eps}</text>
        <text x={PadL - 6} y={Bot + 4} fill={NavyText} fontSize={11} textAnchor="end">L − {Lab.eps}</text>
        <text x={toX(Fn.a)} y={H - PadB + 14} fill={Fg} fontSize={12} textAnchor="middle">a</text>
        <text x={Dl} y={H - PadB + 30} fill={Accent} fontSize={11} textAnchor="end">a − {Lab.delta}</text>
        <text x={Dr} y={H - PadB + 30} fill={Accent} fontSize={11} textAnchor="start">a + {Lab.delta}</text>
        {Asym && (
          <>
            <text x={toX(D.xl) - 2} y={H - PadB + 14} fill={NavyText} fontSize={10} textAnchor="end">{fmt(D.xl)}</text>
            <text x={toX(D.xr) + 2} y={H - PadB + 14} fill={NavyText} fontSize={10} textAnchor="start">{fmt(D.xr)}</text>
          </>
        )}
      </svg>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px 0', fontSize: 14 }}>
        <span style={{ minWidth: 70, fontVariantNumeric: 'tabular-nums' }}>
          {Lab.eps} = {fmt(Eps)}
        </span>
        <input
          type="range"
          min={0.01}
          max={Max}
          step={0.01}
          value={Eps}
          onChange={(e) => setEps(Number(e.target.value))}
          aria-label={Lab.eps}
          style={{ flex: 1, minHeight: 44, accentColor: Primary }}
        />
      </label>

      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '4px 4px 0', fontVariantNumeric: 'tabular-nums' }}>
        <div>
          {Lab.left} a − xₗ = {fmt(D.left)} · {Lab.right} xᵣ − a = {fmt(D.right)}
        </div>
        <div>
          {Lab.delta} = min = <b style={{ color: Accent }}>{fmt(D.delta)}</b>
          <span style={{ color: Dim }}> ({Lab.note})</span>
        </div>
      </div>
    </div>
  )
}
