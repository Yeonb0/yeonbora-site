// 디스크 I/O 한 번 : 요청 섹터를 누르면 암이 탐색하고, 원판이 돌아 섹터가 헤드 밑에 올 때까지 기다린 뒤 전송한다
import { useEffect, useMemo, useState } from 'react'
import { easeOut, tween, tweenMs, useSceneTime } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { PerTrack, plan, trackOf, Tracks, underHead } from './io'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: PrimaryDeep, navyPoint: NavyPoint, navyText: NavyText } = Role

const Cx = 190
const Cy = 172
// 트랙 경계 반지름 (바깥 → 안) 과 가운데 반지름
const Edge = [158, 126, 94, 62]
const Mid = [142, 110, 78]
const W = 380
const H = 420
const StepMs = 650
const HoldMs = 2000

type Labels = { seek: string; rotation: string; transfer: string; unit: string; total: string; request: string; spin: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { seek: L.seek ?? '', rotation: L.rotation ?? '', transfer: L.transfer ?? '', unit: L.unit ?? '', total: L.total ?? '', request: L.request ?? '', spin: L.spin ?? '' }
}

// 수학 좌표 (위가 +) 의 각도 (도) → SVG 좌표
const at = (r: number, deg: number) => ({ x: Cx + r * Math.cos((deg * Math.PI) / 180), y: Cy - r * Math.sin((deg * Math.PI) / 180) })

export default function DiskIoTime({ values }: VizProps) {
  const Start = Math.round(Number(values.start ?? 30))
  const CfgTarget = Math.round(Number(values.target ?? 11))
  const PerTrackCost = Number(values.perTrack ?? 1)
  const Settle = Number(values.settle ?? 1)
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 440
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  // 사용자가 누른 섹터 (설정에서 목표를 바꾸면 초기화)
  const [Picked, setPicked] = useState<number | null>(null)
  useEffect(() => setPicked(null), [CfgTarget])
  const Target = Picked ?? CfgTarget

  const Plan = useMemo(() => plan(Start, Target, PerTrackCost, Settle), [Start, Target, PerTrackCost, Settle])
  const Steps = useSteps(Plan.frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const Last = Plan.frames.length - 1
  const k = Math.min(Steps.k, Last)
  const F = Plan.frames[k]
  const Prev = Plan.frames[Math.max(k - 1, 0)]
  // 장면 사이 전환 : 한 칸 앞으로 갈 때 원판 · 암 · 시간 커서가 이전 장면에서 이어서 움직인다
  const Ms = tweenMs(StepMs, Speed)
  const E = easeOut(useSceneTime(k, Ms, Reduced))
  const Tr = tween(Reduced, Ms, ['stroke', 'fill', 'opacity'])
  const mix = (a: number, b: number) => a + (b - a) * E

  // 헤드 : 왼쪽 (180도) 고정, 트랙 위치는 암이 정한다 (소수면 두 트랙 사이)
  const Arm = mix(Prev.arm, F.arm)
  const ArmR = Mid[0] + (Mid[Tracks - 1] - Mid[0]) * (Arm / (Tracks - 1))
  const Head = at(ArmR, 180)
  const HeadTrack = Math.round(F.arm)
  // 전송 장면은 목표 섹터가 헤드 밑에 있는 순간 (한 칸 전) 의 원판을 그린다
  const shownOf = (f: typeof F) => (f.phase === 'transfer' ? f.t - 1 : f.t)
  const Shown = shownOf(F)
  const ShownNow = mix(shownOf(Prev), Shown)
  const HeadIdx = underHead(Start, Shown)
  const Settled = Number.isInteger(F.arm) && E >= 1
  const Pivot = { x: 30, y: 318 }

  // 원판이 t 칸만큼 반시계로 돈 위치
  const angle = (idx: number) => -30 * idx + 30 * ShownNow

  const PhaseText = F.phase === 'seek' ? Lab.seek : F.phase === 'rotation' ? Lab.rotation : F.phase === 'transfer' ? Lab.transfer : ''
  // 시간 막대 : 탐색 · 회전 대기 · 전송 칸 수에 비례
  const BarX = 24
  const BarW = W - 48
  const BarY = 352
  const Unit = BarW / Plan.total
  const Segs = [
    { name: Lab.seek, n: Plan.seek, fill: PrimaryDeep },
    { name: Lab.rotation, n: Plan.wait, fill: NavyPoint },
    { name: Lab.transfer, n: Plan.transfer, fill: Accent },
  ]
  let X = BarX
  const Placed = Segs.map((s) => {
    const R = { ...s, x: X, w: s.n * Unit }
    X += s.n * Unit
    return R
  })
  // 지금까지 지난 칸 수 (장면 번호) 에 맞춘 커서
  const CursorX = BarX + Math.min(mix(Prev.t, F.t), Plan.total) * Unit

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.request} ${Target} : ${Lab.seek} ${Plan.seek} · ${Lab.rotation} ${Plan.wait} · ${Lab.transfer} ${Plan.transfer} ${Lab.unit}`} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'manipulation' }}>
        <text x={Cx} y={14} fill={Dim} fontSize={11} textAnchor="middle">
          {`← ${Lab.spin}`}
        </text>

        {Array.from({ length: Tracks + 1 }, (_, i) => (
          <circle key={`e${i}`} cx={Cx} cy={Cy} r={Edge[i]} fill="none" stroke={Line} strokeWidth={1} />
        ))}
        <circle cx={Cx} cy={Cy} r={6} fill={Dim} />

        {Array.from({ length: Tracks * PerTrack }, (_, s) => {
          const T = trackOf(s)
          const I = s % PerTrack
          const P = at(Mid[T], angle(I))
          const IsTarget = s === Target
          const UnderHead = Settled && T === HeadTrack && I === HeadIdx
          return (
            <g key={`s${s}`} onClick={() => { setPicked(s); Steps.dispatch({ type: 'replay' }) }} style={{ cursor: 'pointer' }}>
              <circle cx={P.x} cy={P.y} r={12} strokeWidth={UnderHead ? 2.5 : 1} style={{ fill: IsTarget ? Accent : Bg, stroke: UnderHead ? NavyText : IsTarget ? Accent : Line, transition: Tr }} />
              <text x={P.x} y={P.y + 0.5} fill={IsTarget ? OnAccent : Fg} fontSize={11} textAnchor="middle" dominantBaseline="middle">
                {s}
              </text>
            </g>
          )
        })}

        <line x1={Pivot.x} y1={Pivot.y} x2={Head.x - 12} y2={Head.y} stroke={Line} strokeWidth={9} strokeLinecap="round" />
        <circle cx={Pivot.x} cy={Pivot.y} r={9} fill={Bg} stroke={Line} strokeWidth={2} />
        <circle cx={Head.x - 12} cy={Head.y} r={6} fill={NavyPoint} stroke={NavyText} strokeWidth={1.5} />

        <text x={W - 24} y={22} fill={Fg} fontSize={13} textAnchor="end" fontWeight={600}>
          {PhaseText}
        </text>
        <text x={W - 24} y={40} fill={Dim} fontSize={11} textAnchor="end">
          {`${Lab.request} ${Target}`}
        </text>

        {Placed.map((p, i) =>
          p.n > 0 ? (
            <g key={`b${i}`}>
              <rect x={p.x} y={BarY} width={Math.max(p.w - 2, 1)} height={22} rx={4} style={{ fill: p.fill, opacity: F.t > 0 ? 1 : 0.55, transition: Tr }} />
              <text x={p.x + p.w / 2 - 1} y={BarY + 39} fill={Dim} fontSize={10} textAnchor="middle">
                {`${p.name} ${p.n}`}
              </text>
            </g>
          ) : null,
        )}
        <line x1={CursorX} y1={BarY - 6} x2={CursorX} y2={BarY + 28} stroke={Fg} strokeWidth={2} />
        <text x={W - 24} y={BarY - 10} fill={Dim} fontSize={11} textAnchor="end">
          {`${Lab.total} ${Plan.total} ${Lab.unit}`}
        </text>
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
