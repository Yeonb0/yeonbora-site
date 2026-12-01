// Nyquist : sampling rate 를 신호 주파수의 2배 위 · 2배 · 2배 아래로 바꿔 가며 점과 복원 파형을 비교한다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { aliasFreq, nyquistSamples, original, reconstruction } from '../pcm/sampling'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'

const W = 440
const Left = 16
const PlotW = 408
const Mid = 100
const Amp = 62
const Cycles = 4
const StepMs = 1500
const HoldMs = 3000

// 틀리게 복원된 파형은 포인트 노랑, 제대로 복원되면 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyText: NavyText } = Role

type Labels = Record<'original' | 'recon' | 'over' | 'nyquist' | 'under' | 'time', string>
const Default: Labels = { original: '', recon: '', over: '', nyquist: '', under: '', time: '' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

// 0.75 → 3/4 처럼 분수로 (4 분의 1 단위)
function frac(x: number): string {
  const Q = Math.round(x * 4)
  if (Math.abs(Q / 4 - x) > 1e-9 || Q % 4 === 0) return String(x)
  const G = Q % 2 === 0 ? 2 : 1
  return `${Q / G}/${4 / G}`
}
const fill = (s: string, Vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => Vars[k] ?? '')

const xOf = (t: number) => Left + (t / Cycles) * PlotW
const yOf = (v: number) => Mid - v * Amp

const pathOf = (f: (t: number) => number) =>
  Array.from({ length: 241 }, (_, j) => {
    const t = (j / 240) * Cycles
    return `${j === 0 ? 'M' : 'L'}${xOf(t).toFixed(1)} ${yOf(f(t)).toFixed(1)}`
  }).join('')

export default function Nyquist({ values }: VizProps) {
  const Over = Number(values.over) || 4
  const Under = Number(values.under) || 0.75
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo(() => {
    const Kinds = [
      { ratio: Over, key: 'over' as const },
      { ratio: 2, key: 'nyquist' as const },
      { ratio: Under, key: 'under' as const },
    ]
    return Kinds.map(({ ratio, key }) => ({ ratio, key, Samples: nyquistSamples(ratio, Cycles), Recon: pathOf(reconstruction(ratio)), Fa: Math.abs(aliasFreq(1, ratio)), Ok: ratio >= 2 }))
  }, [Over, Under])
  const Orig = useMemo(() => pathOf(original), [])

  const Last = Scenes.length - 1
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Last)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)

  const S = Scenes[k]
  const Lines = fill(Lab[S.key], { fs: frac(S.ratio), fa: frac(S.Fa) }).split('|')
  const ReconColor = S.Ok ? NavyText : Point
  const H = Mid + Amp + 40 + 18 + 10

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Nyquist : ${Lines.join(' ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 범례 */}
        <line x1={Left} x2={Left + 22} y1={14} y2={14} stroke={Primary} strokeWidth={2} />
        <text x={Left + 28} y={14} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.original}
        </text>
        <line x1={Left + 100} x2={Left + 122} y1={14} y2={14} style={{ stroke: ReconColor, transition: T }} strokeWidth={2.5} />
        <text x={Left + 128} y={14} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.recon}
        </text>

        <line x1={Left} x2={Left + PlotW} y1={Mid} y2={Mid} stroke={Line} strokeWidth={1} />
        <text x={Left + PlotW} y={Mid + Amp + 14} fill={Dim} fontSize={11} textAnchor="end">
          {Lab.time} →
        </text>

        <path d={Orig} fill="none" stroke={Primary} strokeWidth={1.5} />

        {/* 장면마다 새로 나타나는 점과 복원 파형 */}
        <g key={`sc${k}`} className={FadeInClass}>
          <path d={S.Recon} fill="none" strokeWidth={2.5} strokeLinejoin="round" strokeDasharray={S.Ok ? '5 4' : undefined} style={{ stroke: ReconColor }} />
          {S.Samples.map((s, i) => (
            <g key={i}>
              <line x1={xOf(s.t)} x2={xOf(s.t)} y1={Mid} y2={yOf(s.v)} stroke={Dim} strokeWidth={1} />
              <circle cx={xOf(s.t)} cy={yOf(s.v)} r={4} fill={Fg} />
            </g>
          ))}
        </g>

        <text key={`ev${k}`} className={FadeInClass} fill={S.Ok ? Fg : Point} fontSize={13} textAnchor="middle">
          {Lines.map((ln, j) => (
            <tspan key={j} x={W / 2} y={Mid + Amp + 40 + j * 18}>
              {ln}
            </tspan>
          ))}
        </text>
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
