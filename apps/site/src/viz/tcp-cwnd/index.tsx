// TCP CWND : RTT 마다 CWND 가 slow start · congestion avoidance · 3 dup ACK (fast recovery) · timeout 을 따라 오르내린다
import { useMemo } from 'react'
import { FadeInClass, easeOut, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { niceStep, phaseRuns, simulate, type CwndPoint, type Phase } from './cwnd'

const W = 480
const ML = 48
const MR = 18
const PW = W - ML - MR
const PlotTop = 56
const PlotH = 170
const PlotBottom = PlotTop + PlotH
const StripY = PlotBottom + 32
const StripH = 18
const LegendY = StripY + StripH + 22
const H = LegendY + 78 + 20 + 18
const StepMs = 800
const HoldMs = 2600

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

// 단계별 색 : slow start 보라, congestion avoidance 남색, fast recovery 노랑, timeout 흰 글자색
const PhaseColor: Record<Phase, string> = { ss: Primary, ca: NavyText, fr: Point, to: Fg }
const PhaseTag: Record<Phase, string> = { ss: 'SS', ca: 'CA', fr: 'FR', to: 'TO' }

type Labels = Record<'cwnd' | 'ssthresh' | 'rtt' | 'ss' | 'ca' | 'fr' | 'to' | 'dup' | 'timeout', string>
const LabelDefaults: Labels = {
  cwnd: 'CWND',
  ssthresh: 'SSThresh',
  rtt: 'RTT',
  ss: 'slow start',
  ca: 'congestion avoidance',
  fr: 'fast recovery',
  to: 'timeout',
  dup: '3 dup ACK',
  timeout: 'timeout',
}

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { ...LabelDefaults, ...Object.fromEntries(Object.entries(L).filter(([, x]) => typeof x === 'string')) }
}

// 장면 설명 : 규칙은 노트 그대로 (slow start 2배 · congestion avoidance + 1 · fast recovery · timeout)
function describe(P: CwndPoint[], k: number): string[] {
  const p = P[k]
  if (k === 0) return ['slow start : 처음 CWND = 1 MSS']
  const Prev = P[k - 1].cwnd
  switch (p.phase) {
    case 'ss':
      return [`slow start : CWND ${Prev} → ${p.cwnd} (RTT 마다 2배)`, ...(p.cwnd === p.ssthresh ? ['SSThresh 도달 → 이후 congestion avoidance'] : [])]
    case 'ca':
      return [`congestion avoidance : CWND ${Prev} → ${p.cwnd} (RTT 마다 + 1 MSS)`]
    case 'fr':
      return [`3 dup ACK : SSThresh = ${p.from} / 2 = ${p.ssthresh}`, `CWND = SSThresh = ${p.cwnd} → slow start 건너뜀`]
    case 'to':
      return [`timeout : SSThresh = ${p.from} / 2 = ${p.ssthresh}`, 'CWND = 1 → slow start 부터 다시']
  }
}

export default function TcpCwnd({ values }: VizProps) {
  const Rtts = Math.round(Number(values.rtts) || 14)
  const Thresh0 = Math.round(Number(values.ssthresh) || 8)
  const Dup = Math.round(Number(values.dupAckAt ?? 5))
  const Tmo = Math.round(Number(values.timeoutAt ?? 9))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const P = useMemo(() => simulate({ ssthresh: Thresh0, rtts: Rtts, dupAckAt: Dup, timeoutAt: Tmo }), [Thresh0, Rtts, Dup, Tmo])
  const Runs = useMemo(() => phaseRuns(P), [P])

  const Steps = useSteps(P.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = P.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = easeOut(useSceneTime(k, Ms * 1.4, Reduced))
  const Tr = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])

  // 축 : y 는 CWND 와 SSThresh 의 최댓값을 눈금 간격으로 올림
  const Peak = Math.max(...P.map((p) => Math.max(p.cwnd, p.ssthresh)))
  const Step = niceStep(Peak)
  const YMax = Math.max(Step, Math.ceil(Peak / Step) * Step)
  const X = (t: number) => ML + (t / Rtts) * PW
  const Y = (v: number) => PlotBottom - (v / YMax) * PlotH
  const XEvery = Rtts > 16 ? 2 : 1

  // 지금 선 끝 : 이전 점에서 이번 점으로 T 만큼 갔다
  const Tip = k === 0 ? 0 : k - 1 + T
  const At = (Pt: CwndPoint, Pr: CwndPoint | undefined, f: number) => (Pr ? { t: Pr.t + (Pt.t - Pr.t) * f, v: Pr.cwnd + (Pt.cwnd - Pr.cwnd) * f } : { t: Pt.t, v: Pt.cwnd })
  const Now = At(P[k], P[k - 1], T)
  const Cur = P[k]
  const Caption = describe(P, k)

  const Ticks = Array.from({ length: YMax / Step + 1 }, (_, i) => i * Step)
  const LegendRows: [Phase, Phase][] = [['ss', 'ca'], ['fr', 'to']]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`TCP ${Lab.cwnd}. ${Caption.join(' ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 지금 값 */}
        <text x={ML} y={18} fill={Fg} fontSize={14} fontFamily="ui-monospace, monospace">
          {Lab.rtt} {Cur.t} · {Lab.cwnd} {Cur.cwnd} MSS · {Lab.ssthresh} {Cur.ssthresh}
        </text>

        {/* 눈금 */}
        {Ticks.map((v) => (
          <g key={v}>
            <line x1={ML} y1={Y(v)} x2={W - MR} y2={Y(v)} stroke={Line} strokeWidth={v === 0 ? 2 : 1} />
            <text x={ML - 6} y={Y(v)} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
              {v}
            </text>
          </g>
        ))}
        <text x={ML - 6} y={PlotTop - 14} fill={Dim} fontSize={12} textAnchor="end">
          MSS
        </text>
        <text x={ML - 6} y={PlotBottom + 17} fill={Dim} fontSize={12} textAnchor="end">
          {Lab.rtt}
        </text>
        {P.map((p) =>
          p.t % XEvery === 0 ? (
            <text key={p.t} x={X(p.t)} y={PlotBottom + 17} fill={Dim} fontSize={12} textAnchor="middle">
              {p.t}
            </text>
          ) : null,
        )}

        {/* SSThresh : 구간마다 그때 값의 점선, 값이 바뀔 때 세로로 잇는다 */}
        {P.slice(1, k + 1).map((p, j) => {
          const i = j + 1
          const Full = i < k
          const x1 = X(i - 1)
          const x2 = X(Full ? i : Tip)
          const Changed = P[i - 1].ssthresh !== p.ssthresh
          return (
            <g key={`s${i}`}>
              {Changed && <line x1={x1} y1={Y(P[i - 1].ssthresh)} x2={x1} y2={Y(p.ssthresh)} stroke={Dim} strokeWidth={1.5} strokeDasharray="4 3" />}
              <line x1={x1} y1={Y(p.ssthresh)} x2={x2} y2={Y(p.ssthresh)} stroke={Dim} strokeWidth={1.5} strokeDasharray="4 3" />
            </g>
          )
        })}
        <text x={ML + 4} y={Y(P[0].ssthresh) - 5} fill={Dim} fontSize={12}>
          {Lab.ssthresh}
        </text>

        {/* CWND 선 : 구간마다 그 단계의 색 */}
        {P.slice(1, k + 1).map((p, j) => {
          const i = j + 1
          const End = i < k ? { t: p.t, v: p.cwnd } : Now
          return (
            <line
              key={`c${i}`}
              x1={X(i - 1)}
              y1={Y(P[i - 1].cwnd)}
              x2={X(End.t)}
              y2={Y(End.v)}
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray={p.phase === 'to' ? '6 4' : undefined}
              style={{ stroke: PhaseColor[p.phase], transition: Tr }}
            />
          )
        })}
        {P.slice(0, k).map((p) => (
          <circle key={`d${p.t}`} cx={X(p.t)} cy={Y(p.cwnd)} r={3.5} style={{ fill: PhaseColor[p.phase], transition: Tr }} />
        ))}

        {/* 3 dup ACK · timeout 이 난 자리 */}
        {P.slice(1, k + 1)
          .filter((p) => p.cause)
          .map((p) => (
            <text key={`e${p.t}`} className={FadeInClass} x={Math.min(Math.max(X(p.t - 1), ML + 30), W - MR - 30)} y={Y(p.from ?? 0) - 8} fontSize={12} textAnchor="middle" fill={p.cause === 'dup' ? Point : Fg}>
              {p.cause === 'dup' ? Lab.dup : Lab.timeout}
            </text>
          ))}

        {/* 지금 점 */}
        <g style={{ transform: `translate(${X(Now.t)}px, ${Y(Now.v)}px)` }}>
          <circle r={6} fill={Bg} stroke={Fg} strokeWidth={2} />
        </g>

        {/* 단계 띠 : 구간마다 SS · CA · FR · TO */}
        {Runs.map((r, i) => {
          if (Tip <= r.from) return null
          const x1 = X(r.from)
          const x2 = X(Math.min(r.to, Tip))
          const Grown = Tip >= r.to
          return (
            <g key={`r${i}`}>
              <rect x={x1 + 1} y={StripY} width={Math.max(0, x2 - x1 - 2)} height={StripH} rx={4} fill={PhaseColor[r.phase]} />
              {Grown && x2 - x1 >= 26 && (
                <text x={(x1 + x2) / 2} y={StripY + StripH / 2 + 1} fill={OnPoint} fontSize={12} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
                  {PhaseTag[r.phase]}
                </text>
              )}
            </g>
          )
        })}

        {/* 범례 : 지금 구간의 단계는 밝게 */}
        {LegendRows.map((Row, ri) =>
          Row.map((ph, ci) => {
            const x = ML + ci * (PW / 2)
            const y = LegendY + ri * 22
            const On = Cur.phase === ph
            return (
              <g key={ph}>
                <rect x={x} y={y - 9} width={26} height={18} rx={4} fill={PhaseColor[ph]} />
                <text x={x + 13} y={y + 1} fill={OnPoint} fontSize={12} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
                  {PhaseTag[ph]}
                </text>
                <text x={x + 34} y={y + 1} fontSize={13} dominantBaseline="middle" style={{ fill: On ? Fg : Dim, transition: Tr }}>
                  {Lab[ph]}
                </text>
              </g>
            )
          }),
        )}
        <g>
          <line x1={ML} y1={LegendY + 44} x2={ML + 26} y2={LegendY + 44} stroke={Dim} strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={ML + 34} y={LegendY + 45} fill={Dim} fontSize={13} dominantBaseline="middle">
            {Lab.ssthresh}
          </text>
        </g>

        {/* 장면 설명 */}
        <text key={`cap${k}`} className={FadeInClass} fill={Fg} fontSize={14} textAnchor="middle">
          {Caption.map((t, j) => (
            <tspan key={j} x={W / 2} y={LegendY + 78 + j * 20}>
              {t}
            </tspan>
          ))}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
