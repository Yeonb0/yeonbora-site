// OFDM : subcarrier (세로, 주파수) × symbol (가로, 시간) 격자, guard interval, pilot · data, data rate
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { ofdmParams, pilotRows, type Bandwidth, type Gi } from './ofdm'

const StepMs = 1400
const HoldMs = 2600

// guard interval 은 포인트 노랑, pilot 은 포인트 남색, data 는 주 색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { freq: string; time: string; guard: string; pilot: string; data: string; unit: string; partial: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { freq: L.freq ?? '', time: L.time ?? '', guard: L.guard ?? '', pilot: L.pilot ?? '', data: L.data ?? '', unit: L.unit ?? '', partial: L.partial ?? '' }
}

const num = (n: number) => n.toLocaleString('en-US')

const W = 440
const X0 = 44
const GridW = 380
const Top = 44
const GridH = 170
const Symbols = 4
// 줄 하나가 1.5px 로 뭉치지 않게 격자는 이 줄 수만 그린다 (pilot 줄 수도 같은 비율로 줄인다)
const ShownRows = 28
// 아래 식 줄 (Bottom + 98) 이 잘리지 않게 여유를 둔다
const H = Top + GridH + 98 + 22

export default function Ofdm({ values }: VizProps) {
  const Bw: Bandwidth = String(values.bandwidth) === '20' ? 20 : 40
  const Gi: Gi = values.gi === 'long' ? 'long' : 'short'
  const Streams = Math.min(4, Math.max(1, Math.round(Number(values.streams) || 1)))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const P = useMemo(() => ofdmParams({ bandwidth: Bw, gi: Gi, streams: Streams }), [Bw, Gi, Streams])
  const Rows = Math.min(P.subcarriers, ShownRows)
  const Pilots = useMemo(() => new Set(pilotRows(Rows, Math.max(1, Math.round((P.pilot * Rows) / P.subcarriers)))), [Rows, P.subcarriers, P.pilot])

  // 장면 : 주파수 분할 · 시간 분할 · guard interval · pilot 과 data · data rate (· spatial multiplexing)
  const Count = Streams > 1 ? 6 : 5
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Count - 1)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['fill', 'opacity'])

  const SymW = GridW / Symbols
  const GiW = (SymW * P.giUs) / (P.symbolUs + P.giUs)
  const RowH = GridH / Rows
  const Gap = 1.6
  const Bottom = Top + GridH

  const Desc = [
    `subcarrier ${P.subcarriers} ${Lab.unit} (${Lab.freq} 분할)`,
    `symbol ${P.symbolUs} μs (${Lab.time} 분할)`,
    `${Lab.guard} ${P.giUs} μs`,
    `${Lab.data} ${P.data} · ${Lab.pilot} ${P.pilot}`,
    `${P.bitsPerCell} bit × 5/6 × ${P.data} × ${num(P.symbolsPerSec)} = ${P.rateMbps / P.streams} Mbps`,
    `× ${P.streams} spatial multiplexing = ${P.rateMbps} Mbps`,
  ][k]
  const Final = k >= 4

  const rowFill = (r: number) => (k >= 3 ? (Pilots.has(r) ? Navy : Deep) : Line)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`OFDM ${Bw}MHz. ${Desc}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 격자 : subcarrier 줄마다 symbol 4칸 */}
        <g className={FadeInClass}>
          {Array.from({ length: Rows }, (_, r) => {
            const y = Top + r * RowH
            return (
              <g key={r}>
                {Array.from({ length: Symbols }, (_, s) => (
                  <g key={s}>
                    <rect x={X0 + s * SymW} y={y} width={SymW} height={RowH - Gap} style={{ fill: rowFill(r), transition: T }} />
                    {k >= 2 && <rect x={X0 + s * SymW} y={y} width={GiW} height={RowH - Gap} fill={Point} className={FadeInClass} />}
                  </g>
                ))}
              </g>
            )
          })}
        </g>

        {/* symbol 경계와 이름 */}
        {k >= 1 && (
          <g className={FadeInClass}>
            {Array.from({ length: Symbols + 1 }, (_, s) => (
              <line key={s} x1={X0 + s * SymW} x2={X0 + s * SymW} y1={Top - 4} y2={Bottom} stroke={Bg} strokeWidth={2} />
            ))}
            {Array.from({ length: Symbols }, (_, s) => (
              <text key={s} x={X0 + s * SymW + SymW / 2} y={Top - 10} fill={NavyText} fontSize={12} textAnchor="middle">
                symbol {s + 1}
              </text>
            ))}
          </g>
        )}

        {/* 주파수 축 */}
        <g className={FadeInClass}>
          <line x1={X0 - 8} x2={X0 - 8} y1={Top} y2={Bottom} stroke={Dim} strokeWidth={1.5} />
          <text transform={`translate(${X0 - 16}, ${Top + GridH / 2}) rotate(-90)`} fill={Dim} fontSize={12} textAnchor="middle">
            {Lab.freq} ↓ subcarrier {P.subcarriers} ({Lab.partial})
          </text>
        </g>

        {/* 시간 축 */}
        {k >= 1 && (
          <g className={FadeInClass}>
            <line x1={X0} x2={X0 + GridW} y1={Bottom + 28} y2={Bottom + 28} stroke={Dim} strokeWidth={1.5} />
            <path d={`M${X0 + GridW - 6} ${Bottom + 24}L${X0 + GridW} ${Bottom + 28}L${X0 + GridW - 6} ${Bottom + 32}`} fill="none" stroke={Dim} strokeWidth={1.5} />
            <text x={X0 + GridW} y={Bottom + 46} fill={Dim} fontSize={12} textAnchor="end">
              {Lab.time}
            </text>
          </g>
        )}

        {/* guard interval 표시 : 첫 symbol 앞부분 */}
        {k >= 2 && (
          <g className={FadeInClass}>
            <text x={X0} y={Bottom + 16} fill={Point} fontSize={12}>
              GI {P.giUs} μs
            </text>
          </g>
        )}

        {/* 범례 */}
        {k >= 2 && (
          <g className={FadeInClass}>
            {[
              [Point, Lab.guard, X0, 2],
              [Deep, Lab.data, X0 + 150, 3],
              [Navy, Lab.pilot, X0 + 250, 3],
            ].map(([c, t, x, from]) =>
              k >= Number(from) ? (
                <g key={String(t)} className={FadeInClass}>
                  <rect x={Number(x)} y={Bottom + 58} width={12} height={12} rx={2} fill={String(c)} stroke={Primary} strokeWidth={Number(from) === 3 ? 0.5 : 0} />
                  <text x={Number(x) + 18} y={Bottom + 68} fill={Fg} fontSize={12}>
                    {t}
                  </text>
                </g>
              ) : null,
            )}
          </g>
        )}

        <text key={`d${k}`} className={FadeInClass} x={W / 2} y={Bottom + 98} fill={Final ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Desc}
        </text>
      </svg>
      <StepControls k={k} last={Count - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
