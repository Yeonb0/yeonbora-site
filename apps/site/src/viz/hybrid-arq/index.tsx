// HARQ : 오류 난 수신 신호를 버리지 않고 저장해 두었다가, 재전송된 신호와 합쳐 (soft combining) 오류 bit 를 줄인다
import { useMemo } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { hard, simulate } from './harq'

const Pitch = 38
const BarW = 22
const Unit = 14
const Clamp = 2
const Half = Unit * Clamp
const StripH = Half * 2 + 20
const StripGap = 10
const Pad = 16
const LabelW = 74
const StepMs = 1300
const HoldMs = 2400
const Mono = 'ui-monospace, monospace'

// 판정이 틀린 bit 는 포인트 노랑, 저장한 수신은 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyText: NavyText } = Role

type Labels = { sent: string; rx1: string; rx2: string; comb: string; errors: string; saved: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sent: L.sent ?? '', rx1: L.rx1 ?? '', rx2: L.rx2 ?? '', comb: L.comb ?? '', errors: L.errors ?? '', saved: L.saved ?? '' }
}

export default function HybridArq({ values }: VizProps) {
  const Text = String(values.bits ?? '')
  const Seed = Math.round(Number(values.seed) || 1)
  const Sigma = Number(values.noise ?? 1)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Sim = useMemo(() => (/^[01]{2,12}$/.test(Text) ? simulate(Text, Seed, Sigma) : null), [Text, Seed, Sigma])

  const Steps = useSteps(Sim ? 4 : 0, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = 3
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  // 새로 나타나는 줄의 막대가 자란다
  const Grow = easeOut(useSceneTime(k, Ms * 1.6, Reduced))

  if (!Sim) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const T = tween(Reduced, Ms)
  const N = Sim.Sent.length
  const Content = LabelW + N * Pitch
  const W = Pad * 2 + Content
  const X0 = Pad + LabelW
  const stripY = (s: number) => Pad + s * (StripH + StripGap)
  const H = stripY(4) + 16
  const Strips = [
    { name: Lab.sent, Ys: Sim.Sent, Err: [] as number[] },
    { name: Lab.rx1, Ys: Sim.Rx1, Err: Sim.Err1 },
    { name: Lab.rx2, Ys: Sim.Rx2, Err: Sim.Err2 },
    { name: Lab.comb, Ys: Sim.Comb, Err: Sim.ErrC },
  ]
  const Describe = (): string => {
    switch (k) {
      case 0:
        return `보낸 신호 ${Text}`
      case 1:
        return Sim.Err1.length ? `수신 1 : 오류 ${Sim.Err1.length} bit → 버리지 않고 저장` : '수신 1 : 오류 없음'
      case 2:
        return `재전송 → 수신 2 : 오류 ${Sim.Err2.length} bit`
      default:
        return `저장한 수신 1 + 수신 2 (soft combining) → 오류 ${Sim.ErrC.length} bit`
    }
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H + 36}`} role="img" aria-label={`HARQ soft combining. ${Describe()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {Strips.slice(0, k + 1).map((S, s) => {
          const Y0 = stripY(s)
          const Zero = Y0 + Half
          const Newest = s === k
          const E = Newest ? Grow : 1
          const Saved = s === 1 && k >= 2
          return (
            <g key={`s${s}`} className={FadeInClass}>
              <line x1={X0} y1={Zero} x2={X0 + N * Pitch} y2={Zero} stroke={Line} strokeWidth={1} />
              <text x={Pad} y={Zero - 8} fill={Dim} fontSize={12} dominantBaseline="middle">
                {S.name}
              </text>
              {s > 0 && (
                <text x={Pad} y={Zero + 10} fill={S.Err.length ? Point : NavyText} fontSize={12} dominantBaseline="middle">
                  {Lab.errors} {S.Err.length}
                </text>
              )}
              {Saved && (
                <text x={Pad} y={Zero + 26} fill={NavyText} fontSize={12} dominantBaseline="middle">
                  {Lab.saved}
                </text>
              )}
              {S.Ys.map((y, i) => {
                const V = Math.max(-Clamp, Math.min(Clamp, y)) * Unit * E
                const Bad = S.Err.includes(i)
                const X = X0 + i * Pitch + (Pitch - BarW) / 2
                return (
                  <g key={i}>
                    <rect x={X} y={V >= 0 ? Zero - V : Zero} width={BarW} height={Math.max(Math.abs(V), 1)} rx={3} style={{ fill: Bad ? Point : Primary, transition: T }} />
                    <text x={X0 + i * Pitch + Pitch / 2} y={Y0 + StripH - 4} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Bad ? Point : Fg }}>
                      {hard(y)}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={H + 14} fill={k === 3 ? NavyText : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Describe()}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
