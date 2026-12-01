// 디스크 스케줄링 : SSTF · SCAN · C-SCAN 이 요청을 처리하는 순서와 헤드 이동 거리
// "새 요청 도착" 을 켜면 처리가 끝날 때마다 헤드 바로 뒤에 요청이 도착해 SSTF 의 기아 현상이 보인다
import { useEffect, useMemo, useState } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { parseRequests, schedule, type Policy } from './sched'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 440
const PadX = 30
const RowH = 24
const Top = 62
const StepMs = 750
const HoldMs = 2200

type Labels = { sstf: string; scan: string; cscan: string; total: string; queue: string; arrive: string; arrival: string; jump: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sstf: L.sstf ?? '', scan: L.scan ?? '', cscan: L.cscan ?? '', total: L.total ?? '', queue: L.queue ?? '', arrive: L.arrive ?? '', arrival: L.arrival ?? '', jump: L.jump ?? '' }
}

const Policies: Policy[] = ['sstf', 'scan', 'cscan']

function Btn({ on, label, onClick, color }: { on: boolean; label: string; onClick: () => void; color: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      style={{ boxSizing: 'border-box', minHeight: 44, padding: '0 14px', background: on ? color : 'none', border: `1px solid ${on ? color : Line}`, borderRadius: 10, color: on ? Role.onPoint : Fg, fontSize: 13, cursor: 'pointer', touchAction: 'manipulation' }}
    >
      {label}
    </button>
  )
}

export default function DiskScheduling({ values }: VizProps) {
  const Max = Math.round(Number(values.max ?? 199))
  const Start = Math.round(Number(values.start ?? 53))
  const Reqs = useMemo(() => parseRequests(String(values.requests ?? ''), Max), [values.requests, Max])
  const CfgPolicy: Policy = values.policy === 'SCAN' ? 'scan' : values.policy === 'C-SCAN' ? 'cscan' : 'sstf'
  const CfgArrivals = values.arrivals === true
  const ArrivalCount = Math.round(Number(values.arrivalCount ?? 4))
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 480
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const [Pol, setPol] = useState<Policy | null>(null)
  const [Arr, setArr] = useState<boolean | null>(null)
  useEffect(() => setPol(null), [CfgPolicy])
  useEffect(() => setArr(null), [CfgArrivals])
  const Policy_ = Pol ?? CfgPolicy
  const Arrive = Arr ?? CfgArrivals

  const Result = useMemo(() => schedule(Start, Reqs, Policy_, { max: Max, dir: 1, arrivals: Arrive ? ArrivalCount : 0 }), [Start, Reqs, Policy_, Max, Arrive, ArrivalCount])
  const Steps = useSteps(Result.steps.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const Last = Math.max(Result.steps.length - 1, 0)
  const k = Math.min(Steps.k, Last)
  const Shown = Result.steps.slice(0, k + 1)
  // 장면 사이 전환 : 새 구간은 앞으로 뻗어 나가고, 새 점 · 도착 표시는 나타나고, 이동 거리는 숫자가 이어서 오른다
  const Ms = tweenMs(StepMs, Speed)
  const E = easeOut(useSceneTime(k, Ms, Reduced))
  const Tr = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])

  const X = (track: number) => PadX + (track / Max) * (W - PadX * 2)
  const Y = (i: number) => Top + i * RowH
  const H = Y(Result.steps.length - 1) + 40

  // 지금까지 움직인 거리 (복귀 점프는 세지 않음)
  let Moved = 0
  let Before = 0
  for (let i = 1; i < Shown.length; i++) {
    if (Shown[i].jump) continue
    const D = Math.abs(Shown[i].pos - Shown[i - 1].pos)
    Moved += D
    if (i < Shown.length - 1) Before += D
  }
  const MovedNow = Math.round(Before + (Moved - Before) * E)

  // 지금까지 도착한 요청 (위쪽 줄에 표시) 과 처리된 요청
  const Served = new Set(Shown.filter((s) => s.served !== null).map((s) => `${s.served}`))
  const Arrived = Shown.filter((s) => s.arrived !== undefined).map((s) => s.arrived as number)
  const Cur = Shown[Shown.length - 1]

  const set = (p: Policy) => {
    setPol(p)
    Steps.dispatch({ type: 'replay' })
  }
  const toggle = () => {
    setArr(!Arrive)
    Steps.dispatch({ type: 'replay' })
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', padding: '10px 8px 4px' }}>
        {Policies.map((p) => (
          <Btn key={p} on={Policy_ === p} label={Lab[p]} color={Primary} onClick={() => set(p)} />
        ))}
        <Btn on={Arrive} label={Lab.arrival} color={Accent} onClick={toggle} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab[Policy_]} : ${Result.order.join(' → ')} (${Lab.total} ${Result.total})`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <text x={PadX} y={16} fill={Dim} fontSize={11}>
          {Lab.queue}
        </text>
        <text x={W - PadX} y={16} fill={Fg} fontSize={13} textAnchor="end" fontWeight={600}>
          {`${Lab.total} ${MovedNow}`}
        </text>

        {/* 트랙 축 : 처음 요청은 위쪽 줄, 도착한 요청은 같은 줄에 포인트 색 */}
        <line x1={X(0)} y1={40} x2={X(Max)} y2={40} stroke={Line} strokeWidth={1} />
        <text x={X(0)} y={32} fill={Dim} fontSize={10} textAnchor="middle">
          0
        </text>
        <text x={X(Max)} y={32} fill={Dim} fontSize={10} textAnchor="middle">
          {Max}
        </text>
        {Reqs.map((r, i) => {
          const Done = Served.has(String(r))
          return (
            <circle key={`q${i}`} cx={X(r)} cy={40} r={5} strokeWidth={1.5} style={{ fill: Done ? Primary : 'transparent', stroke: Primary, opacity: Done ? 0.5 : 1, transition: Tr }} />
          )
        })}
        {Arrived.map((r, i) => (
          <circle key={`a${i}`} className={i === Arrived.length - 1 ? FadeInClass : undefined} cx={X(r)} cy={40} r={5} fill={Accent} stroke={Accent} strokeWidth={1.5} />
        ))}

        {/* 헤드가 지나간 길 : 한 장면 = 한 줄 */}
        {Shown.map((s, i) => {
          if (i === 0) return null
          const Prev = Shown[i - 1]
          // 마지막 구간만 지나온 점에서 새 점까지 뻗어 나간다
          const F = i === Shown.length - 1 ? E : 1
          return <line key={`l${i}`} x1={X(Prev.pos)} y1={Y(i - 1)} x2={X(Prev.pos) + (X(s.pos) - X(Prev.pos)) * F} y2={Y(i - 1) + (Y(i) - Y(i - 1)) * F} stroke={s.jump ? Dim : Primary} strokeWidth={2} strokeDasharray={s.jump ? '4 4' : undefined} />
        })}
        {Shown.map((s, i) => {
          const IsCur = i === Shown.length - 1
          const IsArrival = s.arrived !== undefined
          return (
            <g key={`p${i}`} className={IsCur && i > 0 ? FadeInClass : undefined}>
              {s.served !== null || i === 0 ? (
                <circle cx={X(s.pos)} cy={Y(i)} r={IsCur ? 7 : 5} fill={IsCur ? NavyPoint : Primary} stroke={IsCur ? NavyText : Primary} strokeWidth={IsCur ? 2 : 1} />
              ) : (
                <circle cx={X(s.pos)} cy={Y(i)} r={3} fill={Bg} stroke={Dim} strokeWidth={1.5} />
              )}
              <text x={X(s.pos)} y={Y(i) - 10} fill={IsCur ? NavyText : Dim} fontSize={10} textAnchor="middle">
                {s.pos}
              </text>
              {IsArrival ? (
                <g>
                  <rect x={X(s.pos) + 10} y={Y(i) - 8} width={38} height={16} rx={4} fill={Accent} />
                  <text x={X(s.pos) + 29} y={Y(i) + 0.5} fill={OnAccent} fontSize={10} textAnchor="middle" dominantBaseline="middle">
                    {`${Lab.arrive} ${s.arrived}`}
                  </text>
                </g>
              ) : null}
            </g>
          )
        })}
        {Cur.jump ? (
          <text x={X(Cur.pos)} y={Y(Shown.length - 1) + 22} fill={Dim} fontSize={10} textAnchor="middle">
            {Lab.jump}
          </text>
        ) : null}
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
