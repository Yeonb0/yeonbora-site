// 최소제곱 직선 : 점을 끌면 b = C + Dt 와 세로 오차 e_i, E = Σ e_i² 가 다시 계산된다
// 평균 이동을 켜면 T = t − t̄ 축을 함께 보여 준다
import { useEffect, useMemo, useState } from 'react'
import { dragHandlers } from '../drag'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { fmt } from '../vec'
import { HtmlLabel } from '../label'
import { fitLine, parsePoints, type Pt } from './fit'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 360
const H = 260
const Pad = { l: 34, r: 14, t: 14, b: 28 }

type Labels = { t: string; b: string; line: string; err: string; shift: string }
const Default: Labels = { t: 't', b: 'b', line: 'b = C + Dt', err: 'e', shift: 'T = t − t̄' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const niceRange = (lo: number, hi: number): [number, number] => {
  const Span = Math.max(hi - lo, 1)
  return [Math.floor(lo - Span * 0.25), Math.ceil(hi + Span * 0.25)]
}

export default function LeastSquaresLine({ values }: VizProps) {
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 440
  const Shift = values.shift === true
  const Lab = readLabels(values.labels)
  const Init = useMemo<Pt[]>(() => {
    try {
      return parsePoints(String(values.points ?? ''))
    } catch {
      return []
    }
  }, [values.points])
  const [Pts, setPts] = useState<Pt[]>(Init)
  useEffect(() => setPts(Init), [Init])

  if (Init.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  // 축 범위는 처음 점으로 정하고, 끄는 동안에는 바꾸지 않는다
  const [T0, T1] = niceRange(Math.min(...Init.map((p) => p[0])), Math.max(...Init.map((p) => p[0])))
  const [B0, B1] = niceRange(Math.min(0, ...Init.map((p) => p[1])), Math.max(...Init.map((p) => p[1])))
  const sx = (t: number) => Pad.l + ((t - T0) / (T1 - T0)) * (W - Pad.l - Pad.r)
  const sy = (b: number) => H - Pad.b - ((b - B0) / (B1 - B0)) * (H - Pad.t - Pad.b)
  const back = (x: number, y: number): Pt => [
    Math.max(T0, Math.min(T1, T0 + ((x - Pad.l) / (W - Pad.l - Pad.r)) * (T1 - T0))),
    Math.max(B0, Math.min(B1, B0 + ((H - Pad.b - y) / (H - Pad.t - Pad.b)) * (B1 - B0))),
  ]

  const F = fitLine(Pts)
  const Tbar = Pts.reduce((s, p) => s + p[0], 0) / Pts.length
  const Shifted = Shift ? fitLine(Pts.map(([t, b]) => [t - Tbar, b])) : null

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: 8, boxSizing: 'border-box' }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={F ? `${Lab.line} : C = ${fmt(F.C)}, D = ${fmt(F.D)}` : Lab.line} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'none' }}>
        <line x1={Pad.l} y1={sy(0)} x2={W - Pad.r} y2={sy(0)} stroke={Line} />
        <line x1={sx(0)} y1={Pad.t} x2={sx(0)} y2={H - Pad.b} stroke={Line} />
        <text x={W - Pad.r} y={sy(0) + 16} fill={Dim} fontSize={12} textAnchor="end">{Lab.t}</text>
        <text x={sx(0) - 8} y={Pad.t + 10} fill={Dim} fontSize={12} textAnchor="end">{Lab.b}</text>
        {[T0, T1].map((t) => (
          <text key={`t${t}`} x={sx(t)} y={H - 8} fill={Dim} fontSize={11} textAnchor="middle">{t}</text>
        ))}
        {[B0, B1].map((b) => (
          <text key={`b${b}`} x={Pad.l - 6} y={sy(b) + 4} fill={Dim} fontSize={11} textAnchor="end">{b}</text>
        ))}

        {Shift && (
          <g>
            <line x1={sx(Tbar)} y1={Pad.t} x2={sx(Tbar)} y2={H - Pad.b} stroke={NavyPoint} strokeDasharray="4 4" />
            <text x={sx(Tbar) + 6} y={Pad.t + 12} fill={NavyText} fontSize={12}>{`t̄ = ${fmt(Tbar)}`}</text>
          </g>
        )}

        {F && <line x1={sx(T0)} y1={sy(F.C + F.D * T0)} x2={sx(T1)} y2={sy(F.C + F.D * T1)} stroke={Accent} strokeWidth={2.5} />}
        {F && Pts.map(([t, b], i) => (
          <line key={`e${i}`} x1={sx(t)} y1={sy(b)} x2={sx(t)} y2={sy(F.C + F.D * t)} stroke={Primary} strokeWidth={2} strokeDasharray="3 3" />
        ))}
        {Pts.map(([t, b], i) => {
          const Drag = dragHandlers((x, y) => setPts((Prev) => Prev.map((p, j) => (j === i ? back(x, y) : p))))
          return (
            <g key={`p${i}`}>
              <circle cx={sx(t)} cy={sy(b)} r={5.5} fill={Fg} />
              <circle cx={sx(t)} cy={sy(b)} r={16} fill="transparent" style={{ cursor: 'grab' }} {...Drag} aria-label={`(${fmt(t)}, ${fmt(b)}) 끌기`} />
            </g>
          )
        })}
      </svg>
      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '6px 8px 0', color: Fg, fontVariantNumeric: 'tabular-nums' }}>
        {F ? (
          <>
            <div>
              <span style={{ color: Accent }}>{Lab.line}</span> : C = {fmt(F.C)}, D = {fmt(F.D)}
            </div>
            <div style={{ color: Dim }}>
              [{F.sums.m} {fmt(F.sums.t)} ; {fmt(F.sums.t)} {fmt(F.sums.tt)}] [C ; D] = [{fmt(F.sums.b)} ; {fmt(F.sums.tb)}]
            </div>
            <div>
              <span style={{ color: Primary }}><HtmlLabel text={`E = Σ ${Lab.err}_i^2`} /></span> = {fmt(F.E)}
            </div>
            {Shifted && (
              <div style={{ color: NavyText }}>
                {Lab.shift} : [{Shifted.sums.m} {fmt(Shifted.sums.t)} ; {fmt(Shifted.sums.t)} {fmt(Shifted.sums.tt)}] [C ; D] = [{fmt(Shifted.sums.b)} ; {fmt(Shifted.sums.tb)}], b = {fmt(Shifted.C)} + {fmt(Shifted.D)}T
              </div>
            )}
          </>
        ) : (
          <div style={{ color: Dim }}>t 가 모두 같음</div>
        )}
      </div>
    </div>
  )
}
