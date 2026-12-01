// RED : 들쭉날쭉한 SampleLen 을 부드럽게 평균 낸 Avglen 이 따라가고, min ~ max 사이에서 drop 확률이 오른다
import { useMemo } from 'react'
import { easeOut, FadeInClass, fadeInCss, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import { niceMax } from '../token-bucket/panels'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { avgLens, dropProb, dropText, parseSamples, redCaption } from './red'

const W = 480
const PlotX = 64
const PlotW = 400
const TopY = 36
const TopH = 150
const BotY = 246
const BotH = 60
const StepMs = 1100
const HoldMs = 2400

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { queue: string; order: string; drop: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { queue: L.queue ?? '', order: L.order ?? '', drop: L.drop ?? '' }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export default function Red({ values }: VizProps) {
  const Wt = Math.min(1, Math.max(0.05, Number(values.w) || 0.1))
  const Min = Number(values.min) || 100
  const Max = Math.max(Min + 10, Number(values.max) || 150)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  const SamplesKey = String(values.samples)

  const Samples = useMemo(() => parseSamples(values.samples), [SamplesKey])
  const Avgs = useMemo(() => avgLens(Samples, Wt), [Samples, Wt])
  const N = Samples.length
  const Steps = useSteps(N, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, N - 1)
  const Ms = tweenMs(StepMs, Speed)
  const P = easeOut(useSceneTime(k, Ms * 2, Reduced))

  const YMax = niceMax(Math.max(Max, ...Samples) * 1.05)
  const x = (i: number) => PlotX + 20 + (i * (PlotW - 40)) / Math.max(N - 1, 1)
  const y = (v: number) => TopY + TopH - (v / YMax) * TopH
  const bx = (v: number) => PlotX + (v / YMax) * PlotW
  const by = (p: number) => BotY + BotH - p * BotH

  // 지금 장면의 끝점 : 앞 장면의 값에서 새 값으로 흘러간다 (처음 장면은 바로)
  const Prev = k > 0 ? Avgs[k - 1] : Avgs[0]
  const AvgNow = k > 0 ? lerp(Prev, Avgs[k], P) : Avgs[0]
  const XNow = k > 0 ? lerp(x(k - 1), x(k), P) : x(0)
  const AvgPts = [...Avgs.slice(0, k).map((a, i) => `${x(i)},${y(a)}`), `${XNow},${y(AvgNow)}`]
  const SamplePts = Samples.slice(0, k + 1).map((s, i) => `${x(i)},${y(s)}`)
  const Prob = dropProb(AvgNow, Min, Max)

  // drop 확률 곡선 : 0 → min → max (1) → 끝
  const Curve = [`${bx(0)},${by(0)}`, `${bx(Min)},${by(0)}`, `${bx(Max)},${by(1)}`, `${bx(YMax)},${by(1)}`].join(' ')
  const Mono = 'ui-monospace, monospace'
  const H = BotY + BotH + 90
  const CapY = BotY + BotH + 52

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`RED, w = ${Wt}. ${redCaption(k, Samples, Avgs, Wt)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 위 칸 : SampleLen 과 Avglen, 두 threshold */}
        <text x={PlotX} y={TopY - 12} fill={Dim} fontSize={12}>
          {Lab.queue}
        </text>
        <rect x={PlotX} y={y(Max)} width={PlotW} height={y(Min) - y(Max)} fill={Navy} opacity={0.18} />
        {[0, YMax / 2, YMax].map((v) => (
          <g key={v}>
            <line x1={PlotX} x2={PlotX + PlotW} y1={y(v)} y2={y(v)} stroke={Line} strokeWidth={1} />
            <text x={PlotX - 6} y={y(v)} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
              {v}
            </text>
          </g>
        ))}
        <line x1={PlotX} x2={PlotX} y1={TopY} y2={TopY + TopH} stroke={Dim} strokeWidth={1} />
        {[
          ['max', Max],
          ['min', Min],
        ].map(([n, v]) => (
          <g key={n}>
            <line x1={PlotX} x2={PlotX + PlotW} y1={y(Number(v))} y2={y(Number(v))} stroke={NavyText} strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={PlotX + PlotW - 2} y={y(Number(v)) + (n === 'min' ? 14 : -6)} fill={NavyText} fontSize={12} textAnchor="end">
              {n} {v}
            </text>
          </g>
        ))}
        {Samples.map((_, i) => (
          <text key={i} x={x(i)} y={TopY + TopH + 16} fill={i <= k ? Fg : Dim} fontSize={12} textAnchor="middle">
            {i + 1}
          </text>
        ))}
        <text x={PlotX + PlotW} y={TopY + TopH + 32} fill={Dim} fontSize={12} textAnchor="end">
          {Lab.order}
        </text>

        {SamplePts.length > 1 && <polyline points={SamplePts.join(' ')} fill="none" stroke={Dim} strokeWidth={1.2} />}
        {Samples.slice(0, k + 1).map((s, i) => (
          <circle key={`s${i}`} cx={x(i)} cy={y(s)} r={4} fill={Bg} stroke={Fg} strokeWidth={1.5} className={i === k ? FadeInClass : undefined} />
        ))}
        {AvgPts.length > 1 && <polyline points={AvgPts.join(' ')} fill="none" stroke={Point} strokeWidth={2.5} strokeLinejoin="round" />}
        <circle cx={XNow} cy={y(AvgNow)} r={5} fill={Point} />
        <g fontSize={12}>
          <circle cx={PlotX + 12} cy={TopY + 12} r={4} fill={Bg} stroke={Fg} strokeWidth={1.5} />
          <text x={PlotX + 22} y={TopY + 12} fill={Fg} dominantBaseline="middle">
            SampleLen
          </text>
          <line x1={PlotX + 96} x2={PlotX + 112} y1={TopY + 12} y2={TopY + 12} stroke={Point} strokeWidth={2.5} />
          <text x={PlotX + 118} y={TopY + 12} fill={Point} dominantBaseline="middle">
            Avglen
          </text>
        </g>

        {/* 아래 칸 : Avglen 에 따른 drop 확률 */}
        <text x={PlotX} y={BotY - 12} fill={Dim} fontSize={12}>
          {Lab.drop} (Avglen)
        </text>
        {[0, 1].map((p) => (
          <g key={p}>
            <line x1={PlotX} x2={PlotX + PlotW} y1={by(p)} y2={by(p)} stroke={Line} strokeWidth={1} />
            <text x={PlotX - 6} y={by(p)} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
              {p * 100}%
            </text>
          </g>
        ))}
        <polyline points={Curve} fill="none" stroke={Primary} strokeWidth={2.5} strokeLinejoin="round" />
        {[Min, Max].map((v, i) => (
          <text key={v} x={bx(v)} y={BotY + BotH + 16} fill={NavyText} fontSize={12} textAnchor="middle">
            {i === 0 ? 'min' : 'max'}
          </text>
        ))}
        <line x1={bx(AvgNow)} x2={bx(AvgNow)} y1={BotY} y2={BotY + BotH} stroke={Point} strokeWidth={1.5} strokeDasharray="3 3" />
        <circle cx={bx(AvgNow)} cy={by(Prob)} r={5} fill={Point} />
        <text x={bx(AvgNow) + (bx(AvgNow) > PlotX + PlotW - 60 ? -9 : 9)} y={by(Prob) + (Prob > 0.5 ? 14 : -8)} fill={Point} fontSize={12} fontFamily={Mono} textAnchor={bx(AvgNow) > PlotX + PlotW - 60 ? 'end' : 'start'}>
          {Math.round(Prob * 100)}%
        </text>

        <text key={`cap${k}`} className={FadeInClass} x={W / 2} y={CapY} fill={Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {redCaption(k, Samples, Avgs, Wt)}
        </text>
        <text key={`drop${k}`} className={FadeInClass} x={W / 2} y={CapY + 22} fill={Point} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          Avglen {Math.round(Avgs[k] * 100) / 100} → {dropText(Avgs[k], Min, Max)}
        </text>
      </svg>
      <StepControls k={k} last={N - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
