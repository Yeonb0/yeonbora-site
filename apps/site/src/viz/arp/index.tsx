// ARP : LAN 위 host 들에게 broadcast 로 퍼지는 질문과, 해당 IP 를 가진 host 만 하는 응답
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { arpFrames, arpHosts, responders } from './arp'

const StepMs = 1300
const HoldMs = 2400
const W = 520
const Mono = 'ui-monospace, monospace'
const BoxW = 112
const BoxH = 52
const ReqW = 84
const ChipH = 28
const RepW = 156

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const readText = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function Arp({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const L = readText(values.labels)
  const A = readText(values.addr)
  const Ip = A.ip ?? '141.23.56.23'
  const Mac = A.mac ?? 'A4:6E:F4:59:83:AB'
  const Reduced = useReducedMotion()

  const Hosts = useMemo(() => arpHosts(Number(values.hosts) || 4, Number(values.target) || 2, Ip, Mac), [values.hosts, values.target, Ip, Mac])
  const Frames = useMemo(() => arpFrames(Hosts, Ip), [Hosts, Ip])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Frames.length - 1)
  const Kind = Frames[k].kind
  const Rep = responders(Hosts, Ip)[0]

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Fast = Reduced ? 'none' : `opacity ${Math.round(Ms * 0.4)}ms ease-out`

  const N = Hosts.length
  const Gap = 120
  const X0 = (W - (N - 1) * Gap) / 2
  const cx = (i: number) => X0 + i * Gap
  const BoxY = 10
  const BusY = BoxY + BoxH + 30
  const ReqY = BusY + 16
  const RepY = ReqY + ChipH + 16
  const TextY = RepY + ChipH + 30
  const H = TextY + 18
  const RepX = (i: number) => Math.min(W - 4 - RepW / 2, Math.max(4 + RepW / 2, cx(i))) - RepW / 2

  const Spread = Kind !== 'idle'
  const Filtered = Kind === 'filter' || Kind === 'reply'
  const Back = Kind === 'reply'
  const Caption =
    Kind === 'idle' ? (L.idle ?? '') : Kind === 'broadcast' ? `${L.request ?? 'Request'} : ${Ip} ${L.ask ?? '있나요?'}` : Kind === 'filter' ? (L.no ?? '') : (L.yes ?? '')

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`ARP. ${Caption}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* LAN 선 : 질문이 퍼지는 동안 남색 */}
        <line x1={12} y1={BusY} x2={W - 12} y2={BusY} strokeWidth={3} style={{ stroke: Kind === 'broadcast' ? NavyText : Line, transition: T }} />
        {Hosts.map((h, i) => (
          <line key={`s${i}`} x1={cx(i)} y1={BoxY + BoxH} x2={cx(i)} y2={BusY} stroke={Line} strokeWidth={2} />
        ))}

        {Hosts.map((h, i) => {
          const Hit = Filtered && h.role === 'target'
          const Miss = Filtered && i > 0 && h.role !== 'target'
          return (
            <g key={`h${i}`}>
              <rect x={cx(i) - BoxW / 2} y={BoxY} width={BoxW} height={BoxH} rx={8} strokeWidth={Hit ? 2.5 : 1.5} style={{ fill: Bg, stroke: Hit ? NavyText : Miss ? Line : Primary, transition: T }} />
              <text x={cx(i)} y={BoxY + 19} fontSize={13} textAnchor="middle" style={{ fill: Miss ? Dim : Fg, transition: T }}>
                {i === 0 ? (L.asker ?? '묻는 host') : (L.host ?? 'host')}
              </text>
              <text x={cx(i)} y={BoxY + 38} fontSize={13} fontFamily={Mono} textAnchor="middle" style={{ fill: Miss ? Dim : Fg, transition: T }}>
                {h.ip}
              </text>
            </g>
          )
        })}

        {/* Request : 묻는 host 에서 나머지 host 모두에게 */}
        {Hosts.map((h, i) =>
          i === 0 ? null : (
            <g key={`q${i}`} style={{ transform: `translate(${(Spread ? cx(i) : cx(0)) - ReqW / 2}px, ${ReqY}px)`, transition: T }}>
              <g style={{ opacity: Spread ? 1 : 0, transition: Fast }}>
                <rect x={0} y={0} width={ReqW} height={ChipH} rx={14} strokeWidth={1.5} style={{ fill: Filtered && h.role !== 'target' ? 'transparent' : Deep, stroke: Filtered && h.role !== 'target' ? Dim : Primary, transition: T }} strokeDasharray={Filtered && h.role !== 'target' ? '3 3' : undefined} />
                <text x={ReqW / 2} y={ChipH / 2 + 1} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Filtered && h.role !== 'target' ? Dim : Fg, transition: T }}>
                  {Filtered && h.role !== 'target' ? '×' : (L.request ?? 'Request')}
                </text>
              </g>
            </g>
          ),
        )}

        {/* Reply : 해당 host 에서 묻는 host 로 MAC 주소를 들고 */}
        {Rep !== undefined && (
          <g style={{ transform: `translate(${RepX(Back ? 0 : Rep)}px, ${RepY}px)`, transition: T }}>
            <g style={{ opacity: Filtered ? 1 : 0, transition: Fast }}>
              <rect x={0} y={0} width={RepW} height={ChipH} rx={14} style={{ fill: Point, stroke: Point }} strokeWidth={1.5} />
              <text x={RepW / 2} y={ChipH / 2 + 1} fill={OnPoint} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {Mac}
              </text>
            </g>
          </g>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={TextY} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Caption}
        </text>
      </svg>
      <StepControls k={k} last={Frames.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
