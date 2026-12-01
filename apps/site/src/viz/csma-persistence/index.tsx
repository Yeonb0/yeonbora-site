// CSMA persistence : 같은 busy 구간에서 1-persistent · non-persistent · p-persistent 가 언제 sensing 하고 언제 보내는지 시간축 세 줄로 비교한다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { Methods, persistencePlan, type Method, type Plan } from './persistence'

const W = 440
const Pad = 16
const LabelH = 18
const LaneH = 62
const ChanH = 26
const FrameLen = 2
const StepMs = 650
const HoldMs = 2400

// 지금 시각 띠는 포인트 남색, 전송 frame 은 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

const Name: Record<Method, string> = { one: '1-persistent', non: 'non-persistent', p: 'p-persistent' }

type Labels = { busy: string; idle: string; sensing: string; send: string; wait: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { busy: L.busy ?? '', idle: L.idle ?? '', sensing: L.sensing ?? '', send: L.send ?? '', wait: L.wait ?? '' }
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

// 이 시각 (tick) 에 일어난 일 한 줄씩
function eventsAt(t: number, Busy: number, Plans: Record<Method, Plan>): string[] {
  const Out: string[] = []
  if (t === 0) Out.push('보낼 frame 이 생겼는데 channel 이 busy')
  if (t === Busy) Out.push('channel 이 idle 로 바뀜')
  for (const m of Methods) {
    const P = Plans[m]
    if (P.sendAt === t) Out.push(`${Name[m]} : 전송 시작`)
    else if (m === 'non' && P.senses.includes(t) && t < Busy) Out.push(`${Name[m]} : sensing → busy → 대기`)
    else if (m === 'p' && P.draws.some((d) => d.t === t && !d.send)) Out.push(`${Name[m]} : 확률에서 빠짐 → 한 칸 대기`)
  }
  return Out
}

export default function CsmaPersistence({ values }: VizProps) {
  const Busy = Math.round(Number(values.busy) || 6)
  const Pr = Number(values.p) || 0.3
  const RetryMax = Math.round(Number(values.retryMax) || 3)
  const Seed = Math.round(Number(values.seed) || 8)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Plans = useMemo(() => {
    const Params = { busy: Busy, p: Pr, seed: Seed, retryMax: RetryMax }
    return { one: persistencePlan('one', Params), non: persistencePlan('non', Params), p: persistencePlan('p', Params) } as Record<Method, Plan>
  }, [Busy, Pr, Seed, RetryMax])

  const TEnd = Math.max(...Methods.map((m) => Plans[m].sendAt)) + FrameLen
  const Steps = useSteps(TEnd + 1, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, TEnd)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  // 선 · 막대가 자라는 전환은 한 칸 시간 전체에 걸쳐 고르게
  const Grow = Reduced ? 'none' : `transform ${Math.round(StepMs / Speed)}ms linear`

  const x0 = Pad
  const Unit = Math.min(30, (W - Pad * 2) / (TEnd + 1))
  const X = (t: number) => x0 + t * Unit
  const TopY = Pad
  const ChanY = TopY + 2
  const LaneY = (i: number) => ChanY + ChanH + 8 + i * LaneH
  const AxisY = LaneY(3) + 4
  const Lines = eventsAt(k, Busy, Plans)
  const CapY = AxisY + 30
  const H = CapY + 3 * 17 + Pad - 8
  const grow = (from: number, len: number) => clamp01((k - from) / len)
  const bar = (from: number, len: number, y: number, h: number, extra: object) => (
    <rect x={X(from)} y={y} width={len * Unit} height={h} rx={2} style={{ transform: `scaleX(${grow(from, len)})`, transformOrigin: 'left center', transformBox: 'fill-box', transition: Grow, ...extra }} />
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`CSMA persistence 세 방식 비교, busy ${Busy} 칸. ${Lines.join(', ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* channel : busy → idle */}
        <rect x={X(0)} y={ChanY} width={Busy * Unit} height={ChanH} rx={3} fill={Line} />
        <text x={X(0) + 6} y={ChanY + ChanH / 2 + 1} fill={Fg} fontSize={12} dominantBaseline="middle">
          {Lab.busy}
        </text>
        <rect x={X(Busy)} y={ChanY} width={(TEnd + 1 - Busy) * Unit} height={ChanH} rx={3} fill="none" stroke={Line} strokeDasharray="3 3" />
        <text x={X(Busy) + 6} y={ChanY + ChanH / 2 + 1} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.idle}
        </text>

        {Methods.map((m, i) => {
          const P = Plans[m]
          const Y = LaneY(i)
          const Mid = Y + LabelH + 16
          return (
            <g key={m}>
              <text x={x0} y={Y + 11} fill={Fg} fontSize={12} fontWeight={700}>
                {Name[m]}
              </text>
              <line x1={X(0)} x2={X(TEnd + 1)} y1={Mid} y2={Mid} stroke={Line} strokeWidth={1} strokeDasharray="1 3" />

              {/* 계속 sensing */}
              {P.listen && (
                <>
                  {bar(P.listen[0], P.listen[1] - P.listen[0], Mid - 3, 6, { fill: Navy })}
                  {k >= 1 && (
                    <text x={x0 + 4} y={Mid - 8} fill={NavyText} fontSize={11}>
                      {Lab.sensing}
                    </text>
                  )}
                </>
              )}

              {/* 한 번씩 sensing : busy 면 속 빈 점, idle 이면 채운 점 */}
              {P.senses.map((t) =>
                t <= k ? (
                  <circle key={`s${t}`} className={FadeInClass} cx={X(t)} cy={Mid} r={5} strokeWidth={2} style={{ fill: t >= Busy ? Navy : Bg, stroke: t >= Busy ? NavyText : Primary }} />
                ) : null,
              )}

              {/* 대기 */}
              {P.waits.map(([a, b]) =>
                a <= k ? (
                  <g key={`w${a}`}>
                    {bar(a, b - a, Mid - 1, 2, { fill: Primary })}
                    {b - a >= 2 && k > a && (
                      <text x={X(a) + 6} y={Mid + 16} fill={Dim} fontSize={11}>
                        {Lab.wait}
                      </text>
                    )}
                  </g>
                ) : null,
              )}

              {/* p-persistent : idle 칸마다 뽑은 결과 (못 보내면 ×) */}
              {m === 'p' &&
                P.draws.map((d) =>
                  !d.send && d.t <= k ? (
                    <text key={`d${d.t}`} className={FadeInClass} x={X(d.t) + Unit / 2} y={Mid + 17} fill={Dim} fontSize={12} textAnchor="middle">
                      ×
                    </text>
                  ) : null,
                )}

              {/* 전송 frame */}
              {k >= P.sendAt && (
                <g>
                  {bar(P.sendAt, FrameLen, Y + LabelH + 2, 28, { fill: Point })}
                  <text className={FadeInClass} x={X(P.sendAt) + (FrameLen * Unit) / 2} y={Y + LabelH + 17} fill={OnPoint} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                    {Lab.send}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {/* 시간축 · 지금 시각 */}
        <line x1={X(0)} x2={X(TEnd + 1)} y1={AxisY} y2={AxisY} stroke={Line} strokeWidth={1} />
        {Array.from({ length: TEnd + 2 }, (_, t) => (
          <line key={t} x1={X(t)} x2={X(t)} y1={AxisY} y2={AxisY + (t === Busy ? 8 : 4)} stroke={t === Busy ? NavyText : Line} strokeWidth={1} />
        ))}
        <text x={X(Busy)} y={AxisY + 20} fill={NavyText} fontSize={11} textAnchor="middle">
          t = {Busy}
        </text>
        <g style={{ transform: `translate(${X(k)}px, 0px)`, transition: T }}>
          <line x1={0} x2={0} y1={ChanY} y2={AxisY} stroke={NavyText} strokeWidth={1.5} opacity={0.8} />
        </g>

        {(Lines.length ? Lines : [`t = ${k}`]).slice(0, 3).map((s, i) => (
          <text key={`${k}-${i}`} className={FadeInClass} x={W / 2} y={CapY + i * 17} fill={s.includes('전송') ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
            {s}
          </text>
        ))}
      </svg>
      <StepControls k={k} last={TEnd} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
