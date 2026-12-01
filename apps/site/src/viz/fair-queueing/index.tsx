// Fair Queueing : queue 마다 S 를 두고, 매번 S 가 가장 작은 queue 가 보낸 뒤 packet 크기를 S 에 더한다
// 한 step 은 두 장면 : S 를 비교해 queue 를 고르고, 보내면서 S 가 늘어난다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fairQueue, fqCaption, Names, parseQueues } from './fq'

const W = 480
const Pad = 16
const QueueX = 124
const RowY0 = 36
const RowGap = 56
const RowH = 40
const ChipH = 30
const Gap = 4
const LaneW = W - QueueX - Pad
const StepMs = 1000
const HoldMs = 2400

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sent: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sent: L.sent ?? '' }
}

// 크기에 비례한 칸 너비 (너무 좁으면 글자가 안 들어가므로 최소값)
const chipW = (size: number) => Math.max(26, Math.round(6 + 5.5 * size))

interface Pkt {
  q: number
  i: number
  size: number
  // 몇 번째로 보내는지 (0부터)
  s: number
}

export default function FairQueueing({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lift = values.lift === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  const QueuesKey = JSON.stringify(values.queues)

  const Queues = useMemo(() => parseQueues(values.queues), [QueuesKey])
  const Fq = useMemo(() => fairQueue(Queues, { lift: Lift }), [Queues, Lift])
  const Pkts = useMemo(() => {
    const Seen = Queues.map(() => 0)
    return Fq.map((f, s): Pkt => ({ q: f.serve, i: Seen[f.serve]++, size: f.size, s }))
  }, [Queues, Fq])

  // 보낸 순서 칸 배치 : 너비를 넘으면 다음 줄
  const Lane = useMemo(() => {
    let x = 0
    let Row = 0
    return Pkts.map((p) => {
      const w = chipW(p.size)
      if (x > 0 && x + w > LaneW) {
        x = 0
        Row++
      }
      const Pos = { x: QueueX + x, row: Row }
      x += w + Gap
      return Pos
    })
  }, [Pkts])
  const LaneRows = Lane.length > 0 ? Lane[Lane.length - 1].row + 1 : 1

  const Count = Fq.length * 2
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Count - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Fq.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const move = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)`, transition: T })

  const StepIdx = k >> 1
  const Phase = k % 2 === 0 ? 'pick' : 'send'
  const F = Fq[StepIdx]
  const S = Phase === 'pick' ? F.S : F.after
  const Sent = (p: Pkt) => p.s < StepIdx || (p.s === StepIdx && Phase === 'send')
  const rowY = (q: number) => RowY0 + q * RowGap
  const LaneY = RowY0 + (Names.length - 1) * RowGap + RowH + 28
  const laneY = (row: number) => LaneY + 12 + row * (ChipH + Gap)
  const CapY = laneY(LaneRows - 1) + ChipH + 26
  const H = CapY + 16
  const Mono = 'ui-monospace, monospace'
  const Caption = fqCaption(F, Phase)

  // 아직 queue 에 있는 packet 의 x : 앞에서부터 쌓는다
  const QueueXs = new Map<string, number>()
  Queues.forEach((_, q) => {
    let x = QueueX
    Pkts.filter((p) => p.q === q)
      .filter((p) => !Sent(p))
      .forEach((p) => {
        QueueXs.set(`${p.q}-${p.i}`, x)
        x += chipW(p.size) + Gap
      })
  })

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Fair Queueing. ${Caption}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 이번에 고른 queue 를 감싸는 띠 */}
        <g style={move(Pad / 2, rowY(F.serve) - 5)}>
          <rect x={0} y={0} width={W - Pad} height={RowH} rx={8} fill="none" strokeWidth={1.5} style={{ stroke: Phase === 'send' ? Point : Navy, transition: T }} />
        </g>

        {Queues.map((_, q) => {
          const Min = Phase === 'pick' && F.tied.includes(q)
          const Up = Phase === 'send' && q === F.serve
          return (
            <g key={`row${q}`}>
              <text x={Pad + 6} y={rowY(q) + RowH / 2 - 5} fill={Fg} fontSize={16} fontFamily={Mono} dominantBaseline="middle">
                {Names[q]}
              </text>
              <text x={Pad + 34} y={rowY(q) + RowH / 2 - 5} fontSize={14} fontFamily={Mono} dominantBaseline="middle" style={{ fill: Min || Up ? Point : Fg, transition: T }}>
                S = {S[q]}
              </text>
            </g>
          )
        })}

        {/* packet : 같은 key 라 queue 에서 보낸 순서 칸으로 미끄러진다 */}
        {Pkts.map((p) => {
          const IsSent = Sent(p)
          const Now = p.s === StepIdx && Phase === 'send'
          const Head = Phase === 'pick' && p.s === StepIdx
          const x = IsSent ? Lane[p.s].x : (QueueXs.get(`${p.q}-${p.i}`) ?? QueueX)
          const y = IsSent ? laneY(Lane[p.s].row) : rowY(p.q) + (RowH - ChipH) / 2 - 5
          const w = chipW(p.size)
          return (
            <g key={`p${p.q}-${p.i}`} style={move(x, y)}>
              <rect x={0} y={0} width={w} height={ChipH} rx={6} strokeWidth={Now || Head ? 2.5 : 1.5} style={{ fill: IsSent ? Deep : 'transparent', stroke: Now ? Point : Head ? NavyText : Primary, transition: T }} />
              <text x={w / 2} y={ChipH / 2 + 1} fill={Fg} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {IsSent ? `${Names[p.q]}:${p.size}` : p.size}
              </text>
            </g>
          )
        })}

        {/* 보낸 순서 */}
        <line x1={Pad} x2={W - Pad} y1={LaneY} y2={LaneY} stroke={Line} strokeWidth={1} />
        <text x={Pad + 6} y={laneY(0) + ChipH / 2} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.sent}
        </text>

        <text key={`cap${k}`} className={FadeInClass} x={W / 2} y={CapY} fill={Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Caption}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
