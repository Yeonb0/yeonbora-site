// traceroute : TTL 을 1, 2, 3 으로 키워 가며 보내 hop 마다 ICMP 를 받아 경로를 찾는다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { traceFrames, type TraceFrame } from './trace'

const StepMs = 1000
const HoldMs = 2400
const W = 520
const Mono = 'ui-monospace, monospace'
const ChipH = 30
const ChipW = 124

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const readText = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function Traceroute({ values }: VizProps) {
  const Routers = Math.min(4, Math.max(1, Math.round(Number(values.routers) || 2)))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const L = readText(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<TraceFrame[]>(() => traceFrames(Routers), [Routers])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Frames.length - 1)
  const F = Frames[k]

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Fast = Reduced ? 'none' : `opacity ${Math.round(Ms * 0.4)}ms ease-out`

  const N = Routers + 2
  const Dest = N - 1
  const Gap = (W - 100) / (N - 1)
  const BoxW = Math.min(68, Gap - 14)
  const BoxH = 44
  const NodeY = 22
  const ChipY = NodeY + BoxH + 26
  const TextY = ChipY + ChipH + 30
  const H = TextY + 18
  const cx = (i: number) => 50 + i * Gap
  const chipX = (i: number) => Math.min(W - 4 - ChipW / 2, Math.max(4 + ChipW / 2, cx(i))) - ChipW / 2

  const name = (i: number) => (i === 0 ? (L.source ?? '출발') : i === Dest ? (L.dest ?? '목적지') : `${L.router ?? 'R'}${i}`)

  // 장면 설명 한 줄
  const Router = F.data.at !== Dest
  const describe =
    F.kind === 'send'
      ? `TTL ${F.ttl} 으로 전송`
      : F.kind === 'expire'
        ? Router
          ? `TTL 0 → ${name(F.data.at)} 이 packet 을 버림`
          : '마지막 hop : port 를 몰라 drop'
        : F.response === 'exceeded'
          ? `ICMP time exceeded 수신 → ${name(F.data.at)} 파악`
          : 'ICMP destination unreachable 수신 → 경로 파악'

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`traceroute. ${describe}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {Array.from({ length: N - 1 }, (_, i) => (
          <line key={`l${i}`} x1={cx(i) + BoxW / 2} y1={NodeY + BoxH / 2} x2={cx(i + 1) - BoxW / 2} y2={NodeY + BoxH / 2} stroke={Line} strokeWidth={2} />
        ))}

        {/* 노드 : 알아낸 hop 은 실선과 이름, 아직은 점선과 ? */}
        {Array.from({ length: N }, (_, i) => {
          const Known = i < F.found
          const Here = F.data.show && F.data.at === i
          return (
            <g key={`n${i}`}>
              <rect x={cx(i) - BoxW / 2} y={NodeY} width={BoxW} height={BoxH} rx={8} strokeWidth={Here ? 2.5 : 1.5} strokeDasharray={Known ? undefined : '4 3'} style={{ fill: Bg, stroke: Here ? NavyText : Known ? Primary : Line, transition: T }} />
              <text x={cx(i)} y={NodeY + BoxH / 2 + 1} fontSize={14} textAnchor="middle" dominantBaseline="middle" style={{ fill: Known ? Fg : Dim, transition: T }}>
                {Known ? name(i) : (L.unknown ?? '?')}
              </text>
              {i > 0 && (
                <text x={cx(i)} y={NodeY - 6} fill={Dim} fontSize={13} fontFamily={Mono} textAnchor="middle">
                  {i}
                </text>
              )}
            </g>
          )
        })}

        {/* 보낸 packet : TTL 이 줄어 0 이 되면 노랑 */}
        <g style={{ transform: `translate(${chipX(F.data.at)}px, ${ChipY}px)`, transition: T }}>
          <g style={{ opacity: F.data.show ? 1 : 0, transition: Fast }}>
            <rect x={ChipW / 2 - 38} y={0} width={76} height={ChipH} rx={15} strokeWidth={1.5} style={{ fill: F.kind === 'expire' && F.data.left === 0 ? Point : Deep, stroke: F.kind === 'expire' && F.data.left === 0 ? Point : Primary, transition: T }} />
            <text key={`d${k}`} className={FadeInClass} x={ChipW / 2} y={ChipH / 2 + 1} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" fill={F.kind === 'expire' && F.data.left === 0 ? OnPoint : Fg}>
              TTL {F.kind === 'send' ? F.ttl : F.data.left}
            </text>
          </g>
        </g>

        {/* 돌아오는 ICMP */}
        <g style={{ transform: `translate(${chipX(F.icmp.at)}px, ${ChipY}px)`, transition: T }}>
          <g style={{ opacity: F.icmp.show ? 1 : 0, transition: Fast }}>
            <rect x={0} y={0} width={ChipW} height={ChipH} rx={15} strokeWidth={1.5} fill="none" stroke={NavyText} />
            <text x={ChipW / 2} y={ChipH / 2 + 1} fill={NavyText} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {F.response === 'exceeded' ? 'time exceeded' : 'unreachable'}
            </text>
          </g>
        </g>

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={TextY} fill={F.kind === 'expire' ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe}
        </text>
      </svg>
      <StepControls k={k} last={Frames.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
