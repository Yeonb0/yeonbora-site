// 시간 영역과 주파수 영역 : sine 을 하나씩 더하며 같은 신호의 파형 (시간) 과 막대 (주파수) 를 나란히 본다
import { useMemo } from 'react'
import { FadeInClass, easeOut, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { composite, peak, type Part } from './domain'

const W = 440
const Top = 40
const PlotH = 120
const TimeX = 22
const TimeW = 196
const FreqX = 250
const FreqW = 176
const BarW = 16
const StepMs = 1500
const HoldMs = 3000
const Mono = 'ui-monospace, monospace'

// 새로 더한 sine 과 그 막대는 포인트 노랑, 합친 파형과 이미 있던 막대는 기본 보라
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point } = Role

type Labels = Record<'time' | 'freq' | 'amp' | 'xtime' | 'xfreq' | 'first' | 'add' | 'note', string>
const Default: Labels = { time: '', freq: '', amp: '', xtime: '', xfreq: '', first: '', add: '', note: '' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const num = (v: unknown, d: number) => (Number.isFinite(Number(v)) && Number(v) !== 0 ? Number(v) : d)

export default function TimeFreqDomain({ values }: VizProps) {
  const Count = Math.min(3, Math.max(2, Math.round(num(values.parts, 3))))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Parts = useMemo<Part[]>(
    () =>
      [
        { f: num(values.f1, 1), a: num(values.a1, 1) },
        { f: num(values.f2, 3), a: num(values.a2, 0.6) },
        { f: num(values.f3, 5), a: num(values.a3, 0.4) },
      ].slice(0, Count),
    [values.f1, values.a1, values.f2, values.a2, values.f3, values.a3, Count]
  )

  const Steps = useSteps(Parts.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Parts.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  // 새로 더한 sine 이 자라는 진행도
  const P = easeOut(useSceneTime(k, Ms * 1.6, Reduced))

  const Fmax = Math.max(...Parts.map((p) => p.f)) + 1
  const Scale = peak(Parts)
  const Now: Part[] = Parts.slice(0, k + 1).map((p, i) => (i === k ? { ...p, a: p.a * P } : p))
  const Mid = Top + PlotH / 2
  const Base = Top + PlotH
  const Half = PlotH / 2 - 4

  const wave = (Ps: Part[]) =>
    Array.from({ length: 241 }, (_, j) => {
      const t = j / 240
      return `${j === 0 ? 'M' : 'L'}${(TimeX + t * TimeW).toFixed(1)} ${(Mid - (composite(Ps, t) / Scale) * Half).toFixed(1)}`
    }).join('')

  const NewPart = Now[k]
  const Lines = [k === 0 ? Lab.first : Lab.add.replace('{f}', String(Parts[k].f)), Lab.note]
  const H = Base + 22 + 24 + 18 + 12
  const barX = (f: number) => FreqX + (f / Fmax) * FreqW

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`시간 영역 파형과 주파수 영역 막대 : ${Lines[0]}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 시간 영역 */}
        <text x={TimeX} y={16} fill={Fg} fontSize={13} fontWeight={700}>
          {Lab.time}
        </text>
        <text x={TimeX} y={Top - 6} fill={Dim} fontSize={11}>
          {Lab.amp}
        </text>
        <line x1={TimeX} x2={TimeX + TimeW} y1={Mid} y2={Mid} stroke={Dim} strokeWidth={1} />
        <line x1={TimeX} x2={TimeX} y1={Top} y2={Base} stroke={Line} strokeWidth={1} />
        {k > 0 && <path d={wave([NewPart])} fill="none" stroke={Point} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.9} />}
        <path d={wave(Now)} fill="none" stroke={Primary} strokeWidth={2.5} strokeLinejoin="round" />
        <text x={TimeX} y={Base + 14} fill={Dim} fontSize={11} fontFamily={Mono}>
          0
        </text>
        <text x={TimeX + TimeW} y={Base + 14} fill={Dim} fontSize={11} fontFamily={Mono} textAnchor="end">
          1
        </text>
        <text x={TimeX + TimeW / 2} y={Base + 14} fill={Dim} fontSize={11} textAnchor="middle">
          {Lab.xtime}
        </text>

        {/* 주파수 영역 */}
        <text x={FreqX} y={16} fill={Fg} fontSize={13} fontWeight={700}>
          {Lab.freq}
        </text>
        <text x={FreqX} y={Top - 6} fill={Dim} fontSize={11}>
          {Lab.amp}
        </text>
        <line x1={FreqX} x2={FreqX + FreqW} y1={Base} y2={Base} stroke={Dim} strokeWidth={1} />
        <line x1={FreqX} x2={FreqX} y1={Top} y2={Base} stroke={Line} strokeWidth={1} />
        {Parts.map((p, i) => {
          const Grow = i < k ? 1 : i === k ? P : 0
          const Hh = Math.max(0, (p.a / Math.max(...Parts.map((q) => q.a), 1)) * (PlotH - 8) * Grow)
          const IsNew = i === k && k > 0
          return (
            <g key={i} style={{ opacity: i <= k ? 1 : 0, transition: T }}>
              <rect x={barX(p.f) - BarW / 2} y={Base - Hh} width={BarW} height={Hh} rx={2} style={{ fill: IsNew ? Point : Primary, transition: T }} />
              <text x={barX(p.f)} y={Base + 14} fill={i <= k ? Fg : Dim} fontSize={11} fontFamily={Mono} textAnchor="middle">
                {p.f}
              </text>
            </g>
          )
        })}
        <text x={FreqX + FreqW} y={Base + 28} fill={Dim} fontSize={11} textAnchor="end">
          {Lab.xfreq}
        </text>

        <text key={`ev${k}`} className={FadeInClass} fill={Fg} fontSize={13} textAnchor="middle">
          <tspan x={W / 2} y={Base + 50}>
            {Lines[0]}
          </tspan>
          <tspan x={W / 2} y={Base + 68} fill={Dim}>
            {Lines[1]}
          </tspan>
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
