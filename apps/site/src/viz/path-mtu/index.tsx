// Path MTU Discovery : D = 1 로 보내다 막히면 ICMP 를 받아 size 를 줄여 다시 보낸다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { pathMtu, pmtuFrames, type PmtuFrame } from './pmtu'

const StepMs = 1200
const HoldMs = 2600
const W = 520
const Mono = 'ui-monospace, monospace'
const BoxW = 84
const BoxH = 44
const ChipH = 30
const DataW = 112
const IcmpW = 176

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const readText = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})
const num = (v: unknown, d: number) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.round(Number(v)) : d)

export default function PathMtu({ values }: VizProps) {
  const Start = num(values.start, 1480)
  const Mtus = [num(values.mtu1, 1500), num(values.mtu2, 1400), num(values.mtu3, 1300)]
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const L = readText(values.labels)
  const Reduced = useReducedMotion()

  const Key = Mtus.join(',')
  const Frames = useMemo<PmtuFrame[]>(() => pmtuFrames(Start, Mtus), [Start, Key])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Frames.length - 1)
  const F = Frames[k]

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Fast = Reduced ? 'none' : `opacity ${Math.round(Ms * 0.4)}ms ease-out`

  const N = Mtus.length + 1
  const Gap = 120
  const X0 = (W - (N - 1) * Gap) / 2
  const cx = (i: number) => X0 + i * Gap
  const NodeY = 14
  const MtuY = NodeY + BoxH + 26
  const ChipY = MtuY + 20
  const TextY = ChipY + ChipH + 30
  const H = TextY + 18
  const clampX = (i: number, w: number) => Math.min(W - 4 - w / 2, Math.max(4 + w / 2, cx(i))) - w / 2
  const name = (i: number) => (i === 0 ? (L.source ?? '출발') : i === N - 1 ? (L.dest ?? '목적지') : `${L.router ?? 'R'}${i}`)

  // 장면 설명 한 줄
  const Final = pathMtu(Mtus)
  const describe =
    F.kind === 'send'
      ? F.first
        ? `D = 1 설정 후 ${F.size} byte 전송`
        : `size 를 ${F.size} 로 줄여서 재확인`
      : F.kind === 'drop'
        ? `link MTU ${F.mtu} < ${F.size} → 못 지나가고 막힘`
        : F.kind === 'icmp'
          ? `ICMP "${L.icmp ?? 'Fragmentation Needed'}" 회신`
          : `모두 통과 → ${F.size} byte 로 잘라서 전송`

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Path MTU Discovery, 경로 MTU ${Final}. ${describe}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* link : 막은 link 는 노랑 */}
        {Mtus.map((m, i) => {
          const Block = F.kind === 'drop' && F.blockedAt === i
          return (
            <g key={`l${i}`}>
              <line x1={cx(i) + BoxW / 2} y1={NodeY + BoxH / 2} x2={cx(i + 1) - BoxW / 2} y2={NodeY + BoxH / 2} strokeWidth={2} style={{ stroke: Block ? Point : Line, transition: T }} />
              <text x={(cx(i) + cx(i + 1)) / 2} y={MtuY} fontSize={13} fontFamily={Mono} textAnchor="middle" style={{ fill: Block ? Point : Dim, transition: T }}>
                {L.mtu ?? 'MTU'} {m}
              </text>
            </g>
          )
        })}

        {Array.from({ length: N }, (_, i) => {
          const Here = F.data.show && F.data.at === i
          return (
            <g key={`n${i}`}>
              <rect x={cx(i) - BoxW / 2} y={NodeY} width={BoxW} height={BoxH} rx={8} strokeWidth={Here ? 2.5 : 1.5} style={{ fill: Bg, stroke: Here ? NavyText : Primary, transition: T }} />
              <text x={cx(i)} y={NodeY + BoxH / 2 + 1} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
                {name(i)}
              </text>
            </g>
          )
        })}

        {/* 보내는 packet : 막힌 장면에서만 노랑 */}
        <g style={{ transform: `translate(${clampX(F.data.at, DataW)}px, ${ChipY}px)`, transition: T }}>
          <g style={{ opacity: F.data.show ? 1 : 0, transition: Fast }}>
            <rect x={0} y={0} width={DataW} height={ChipH} rx={15} strokeWidth={1.5} style={{ fill: F.kind === 'drop' ? Point : Deep, stroke: F.kind === 'drop' ? Point : Primary, transition: T }} />
            <text key={`d${F.size}`} className={FadeInClass} x={DataW / 2} y={ChipH / 2 + 1} fill={F.kind === 'drop' ? OnPoint : Fg} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {F.size} · D=1
            </text>
          </g>
        </g>

        {/* 돌아오는 ICMP */}
        <g style={{ transform: `translate(${clampX(F.icmp.at, IcmpW)}px, ${ChipY}px)`, transition: T }}>
          <g style={{ opacity: F.icmp.show ? 1 : 0, transition: Fast }}>
            <rect x={0} y={0} width={IcmpW} height={ChipH} rx={15} strokeWidth={1.5} fill="none" stroke={NavyText} />
            <text x={IcmpW / 2} y={ChipH / 2 + 1} fill={NavyText} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {L.icmp ?? 'Fragmentation Needed'}
            </text>
          </g>
        </g>

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={TextY} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe}
        </text>
      </svg>
      <StepControls k={k} last={Frames.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
