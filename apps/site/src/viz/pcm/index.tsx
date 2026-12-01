// PCM : analog signal 을 sampling → quantizing (level 계단 · 오차) → encoding (bit code) 순서로 보여 준다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { analog, bitsFor, pcmSamples } from './sampling'

const W = 440
const Left = 34
const PlotW = 394
const Top = 16
const PlotH = 170
const StepMs = 1100
const HoldMs = 2400
const Mono = 'ui-monospace, monospace'

// 오차는 포인트 노랑, 계단 · 양자화한 점은 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = Record<'signal' | 'sampling' | 'grid' | 'snap' | 'encode', string>
const Default: Labels = { signal: '', sampling: '', grid: '', snap: '', encode: '' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fill = (s: string, Vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(Vars[k] ?? ''))

export default function Pcm({ values }: VizProps) {
  const LRaw = Math.round(Number(values.levels) || 8)
  const L = [2, 4, 8, 16].includes(LRaw) ? LRaw : 8
  const Count = Math.min(12, Math.max(4, Math.round(Number(values.samples) || 10)))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Samples = useMemo(() => pcmSamples(L, Count), [L, Count])
  const Nb = bitsFor(L)
  const Last = 4
  const Steps = useSteps(Last + 1, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Last)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const show = (on: boolean, Extra: React.CSSProperties = {}) => ({ opacity: on ? 1 : 0, transition: T, ...Extra })

  const yOf = (v: number) => Top + PlotH * (1 - v / L)
  const Slot = PlotW / Count
  const xOf = (i: number) => Left + (i + 0.5) * Slot
  const BaseY = yOf(0)
  const CodeY = BaseY + 22

  const Curve = useMemo(() => {
    const N = 160
    return Array.from({ length: N + 1 }, (_, j) => {
      const t = j / N
      return `${j === 0 ? 'M' : 'L'}${(Left + t * PlotW).toFixed(1)} ${yOf(((analog(t) + 1) / 2) * L).toFixed(1)}`
    }).join('')
  }, [L])

  // 계단 : 각 sampling 구간 동안 양자화 값을 유지
  const Stair = Samples.map((s, i) => `${i === 0 ? 'M' : 'V'}${i === 0 ? `${Left} ` : ''}${yOf(s.value).toFixed(1)}H${(Left + (i + 1) * Slot).toFixed(1)}`).join('')

  const Snapped = k >= 3
  const Text = [Lab.signal, Lab.sampling, Lab.grid, Lab.snap, Lab.encode][k]
  const Lines = fill(Text, { L, nb: Nb, max: L - 1 }).split('|')
  // 설명은 늘 두 줄 자리를 잡아 장면이 바뀌어도 높이가 그대로
  const H = CodeY + 32 + 18 + 10
  const LabelStride = L > 8 ? 2 : 1

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`PCM : ${Lines.join(' ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* level 칸 (양자화 단계에서 나타남) */}
        <g style={show(k >= 2)}>
          {Array.from({ length: L + 1 }, (_, i) => (
            <line key={`g${i}`} x1={Left} x2={Left + PlotW} y1={yOf(i)} y2={yOf(i)} stroke={Line} strokeWidth={1} />
          ))}
          {Array.from({ length: L }, (_, i) =>
            i % LabelStride === 0 ? (
              <text key={`n${i}`} x={Left - 6} y={yOf(i + 0.5)} fill={Dim} fontSize={11} fontFamily={Mono} textAnchor="end" dominantBaseline="middle">
                {i}
              </text>
            ) : null
          )}
        </g>
        <line x1={Left} x2={Left + PlotW} y1={BaseY} y2={BaseY} stroke={Dim} strokeWidth={1} />

        {/* 점이 놓인 level 칸 */}
        {Samples.map((s, i) => (
          <rect key={`b${i}`} x={Left + i * Slot + 1} y={yOf(s.level + 1)} width={Slot - 2} height={yOf(s.level) - yOf(s.level + 1)} fill={Navy} style={{ opacity: Snapped ? 0.28 : 0, transition: T }} />
        ))}

        {/* 원래 신호 */}
        <path d={Curve} fill="none" strokeWidth={k === 0 ? 2.5 : 1.5} style={{ stroke: k === 0 ? Primary : Dim, transition: T }} />

        {/* 양자화 계단 */}
        <path d={Stair} fill="none" stroke={NavyText} strokeWidth={2} strokeLinejoin="round" style={{ opacity: Snapped ? 1 : 0, transition: T }} />

        {Samples.map((s, i) => {
          const x = xOf(i)
          return (
            <g key={`s${i}`}>
              {/* sampling 점의 막대 (PAM) */}
              <line x1={x} x2={x} y1={BaseY} y2={yOf(s.pam)} stroke={Primary} strokeWidth={1.5} style={{ opacity: k >= 1 && k <= 2 ? 1 : 0, transition: T }} />
              {/* 원래 높이 자리 */}
              <circle cx={x} cy={yOf(s.pam)} r={3} fill="none" stroke={Dim} strokeWidth={1} style={{ opacity: Snapped ? 1 : 0, transition: T }} />
              {/* 양자화 오차 */}
              <line x1={x} x2={x} y1={yOf(s.pam)} y2={yOf(s.value)} stroke={Point} strokeWidth={3} strokeLinecap="round" style={{ opacity: k === 3 ? 1 : k === 4 ? 0.4 : 0, transition: T }} />
              {/* 점 : 원래 높이에서 level 가운데로 미끄러진다 */}
              <g style={{ transform: `translate(${x}px, ${Snapped ? yOf(s.value) : yOf(s.pam)}px)`, transition: T }}>
                <circle r={4.5} style={{ fill: Snapped ? NavyText : Primary, opacity: k >= 1 ? 1 : 0, transition: T }} />
              </g>
              {/* bit code */}
              <line x1={x} x2={x} y1={yOf(s.value) + 7} y2={CodeY - 13} stroke={Line} strokeWidth={1} strokeDasharray="2 3" style={{ opacity: k >= 4 ? 1 : 0, transition: T }} />
              <text x={x} y={CodeY} fill={Fg} fontSize={11} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ opacity: k >= 4 ? 1 : 0, transition: T }}>
                {s.code}
              </text>
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} fill={Fg} fontSize={13} textAnchor="middle">
          {Lines.map((ln, j) => (
            <tspan key={j} x={W / 2} y={CodeY + 32 + j * 18}>
              {ln}
            </tspan>
          ))}
        </text>
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
