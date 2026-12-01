// Round Robin · Weighted Round Robin 이 함께 쓰는 장면 : queue 를 차례로 돌며 packet 을 꺼내 보낸 순서 칸으로 옮긴다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { Values } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { rrCaption, schedule } from './rr'

const Names = ['A', 'B', 'C']
const W = 480
const Pad = 16
const QueueX = 124
const RowY0 = 36
const RowGap = 56
const RowH = 40
const ChipW = 34
const ChipH = 30
const Gap = 4
const LaneW = W - QueueX - Pad
const StepMs = 800
const HoldMs = 2400

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sent: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sent: L.sent ?? '' }
}

const int = (v: unknown, lo: number, hi: number, d: number) => {
  const N = Math.round(Number(v))
  return Number.isFinite(N) ? Math.min(hi, Math.max(lo, N)) : d
}

export function RoundRobinView({ values, weighted }: { values: Values; weighted: boolean }) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  const Counts = Names.map((n, q) => int(values[`count${n}`], 0, 8, [4, 3, 4][q]))
  const Weights = Names.map((n) => (weighted ? int(values[`weight${n}`], 1, 5, 1) : 1))
  const Key = `${Counts.join()}|${Weights.join()}`

  const Turns = useMemo(() => schedule(Counts, Weights), [Key])
  // packet 이 몇 번째 차례에 나가는지
  const TurnOf = useMemo(() => new Map(Turns.map((t, j) => [`${t.queue}-${t.idx}`, j])), [Turns])
  // 보낸 순서 칸 배치 : 너비를 넘으면 다음 줄
  const Lane = useMemo(() => {
    const Per = Math.max(1, Math.floor((LaneW + Gap) / (ChipW + Gap)))
    return Turns.map((_, j) => ({ x: QueueX + (j % Per) * (ChipW + Gap), row: Math.floor(j / Per) }))
  }, [Turns])
  const LaneRows = Lane.length > 0 ? Lane[Lane.length - 1].row + 1 : 1

  const Count = Turns.length + 1
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Count - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Turns.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const move = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)`, transition: T })

  // 장면 k : 앞에서 k 번 꺼낸 상태
  const Now = k > 0 ? Turns[k - 1] : null
  const Next = k < Turns.length ? Turns[k] : null
  const rowY = (q: number) => RowY0 + q * RowGap
  const LaneY = RowY0 + (Names.length - 1) * RowGap + RowH + 28
  const laneY = (row: number) => LaneY + 12 + row * (ChipH + Gap)
  const CapY = laneY(LaneRows - 1) + ChipH + 26
  const H = CapY + 16
  const Mono = 'ui-monospace, monospace'
  const Caption = rrCaption(Now, weighted, Weights, Names)
  const Title = weighted ? 'Weighted Round Robin' : 'Round Robin'

  // 아직 queue 에 있는 packet 의 x : 앞에서부터 쌓는다
  const QueueXs = new Map<string, number>()
  Counts.forEach((n, q) => {
    let x = QueueX
    for (let i = 0; i < n; i++) {
      if ((TurnOf.get(`${q}-${i}`) ?? Infinity) < k) continue
      QueueXs.set(`${q}-${i}`, x)
      x += ChipW + Gap
    }
  })

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Title}. ${Caption}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 지금 차례인 queue 를 감싸는 띠 (처음에는 없음) */}
        <g style={move(Pad / 2, rowY(Now ? Now.queue : 0) - 5)}>
          <rect x={0} y={0} width={W - Pad} height={RowH} rx={8} fill="none" strokeWidth={1.5} style={{ stroke: Navy, opacity: Now ? 1 : 0, transition: T }} />
        </g>

        {Names.map((n, q) => (
          <g key={`row${q}`}>
            <text x={Pad + 6} y={rowY(q) + RowH / 2 - 5} fill={Fg} fontSize={16} fontFamily={Mono} dominantBaseline="middle">
              {n}
            </text>
            {weighted && (
              <text x={Pad + 34} y={rowY(q) + RowH / 2 - 5} fill={NavyText} fontSize={13} fontFamily={Mono} dominantBaseline="middle">
                weight {Weights[q]}
              </text>
            )}
          </g>
        ))}

        {/* packet : 같은 key 라 queue 에서 보낸 순서 칸으로 미끄러진다 */}
        {Counts.flatMap((n, q) =>
          Array.from({ length: n }, (_, i) => {
            const Id = `${q}-${i}`
            const J = TurnOf.get(Id) as number
            const Sent = J < k
            const Just = J === k - 1
            const Up = J === k
            const x = Sent ? Lane[J].x : (QueueXs.get(Id) ?? QueueX)
            const y = Sent ? laneY(Lane[J].row) : rowY(q) + (RowH - ChipH) / 2 - 5
            return (
              <g key={`p${Id}`} style={move(x, y)}>
                <rect x={0} y={0} width={ChipW} height={ChipH} rx={6} strokeWidth={Just || Up ? 2.5 : 1.5} style={{ fill: Sent ? Deep : 'transparent', stroke: Just ? Point : Up ? NavyText : Primary, transition: T }} />
                <text x={ChipW / 2} y={ChipH / 2 + 1} fill={Fg} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                  {Names[q]}{i + 1}
                </text>
              </g>
            )
          }),
        )}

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
