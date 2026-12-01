// BGP policy : Tier 그림 위에서 경로 광고가 customer · peer · provider 쪽으로 퍼지고, peer · provider 에게서 배운 경로는 위로 · 옆으로 나가지 않는다
import { useMemo } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { AllAS, PeerLinks, policyFrames, ProviderLinks, Tiers, type Learned, type PolicyMsg, type ToKind } from './policy'

const StepMs = 1400
const HoldMs = 2800
const W = 520
const NodeR = 17
const TierY = [50, 140, 230]

// customer 쪽은 주 색 실선, peer 쪽은 남색 점선, provider 쪽은 남색 실선, 막힌 곳은 포인트 노랑 ×
const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const Mono = 'ui-monospace, monospace'

type Labels = Record<'start' | 'wave' | 'sent' | 'blocked' | 'rule' | 'priority' | 'origin' | 'toCustomer' | 'toPeer' | 'toProvider' | 'tier', string>
const Default: Labels = { start: '에서 출발', wave: '전달', sent: '보냄', blocked: '막힘', rule: 'peer · provider 에게는 customer link 만 전송', priority: '우선순위 : customer > peer > provider', origin: '출발', toCustomer: 'to Customer', toPeer: 'to Peer', toProvider: 'to Provider', tier: 'Tier' }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Record<string, string>
  return Object.fromEntries(Object.entries(Default).map(([k, d]) => [k, L[k] ?? d])) as Labels
}

// Tier 그림 (Routing-05) 의 자리 : T2 와 T3 는 같은 칸에 세로로 놓인다
const XOf: Record<number, number> = { 100: 170, 200: 350, 10: 80, 11: 200, 12: 320, 13: 440, 1: 80, 2: 200, 3: 320, 4: 440 }
const posOf = (n: number): [number, number] => [XOf[n], TierY[Tiers.findIndex((t) => t.includes(n))]]

const ArrowStyle: Record<ToKind, { color: string; dash?: string }> = {
  customer: { color: Primary },
  peer: { color: NavyText, dash: '7 4' },
  provider: { color: NavyText },
}
const LearnedText: Record<Learned, keyof Labels | string> = { self: 'origin', customer: 'customer', peer: 'peer', provider: 'provider' }

function arrowHead(x1: number, y1: number, x2: number, y2: number): string {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const L = 9
  const p = (da: number) => `${x2 - L * Math.cos(a + da)},${y2 - L * Math.sin(a + da)}`
  return `${x2},${y2} ${p(0.45)} ${p(-0.45)}`
}

export default function BgpPolicy({ values }: VizProps) {
  const Origin = AllAS.includes(Number(values.origin)) ? Number(values.origin) : 1
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo(() => policyFrames(Origin), [Origin])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = easeOut(useSceneTime(k, Ms, Reduced))
  const F = Frames[k]

  const LegendY = TierY[2] + 56
  const H = LegendY + 92
  const SentN = F.Msgs.filter((m) => m.status === 'sent').length
  const BlockedN = F.Msgs.length - SentN
  const Line1 = k === 0 ? `${Origin} ${Lab.start}` : `${Lab.wave} ${F.wave} : ${Lab.sent} ${SentN} · ${Lab.blocked} ${BlockedN}`
  const Line2 = BlockedN > 0 ? Lab.rule : ''

  // 화살표 : 이전 장면의 것은 흐리게 남기고 이번 것만 뻗어 나간다
  const edge = (m: PolicyMsg) => {
    const [fx, fy] = posOf(m.from)
    const [tx, ty] = posOf(m.to)
    const d = Math.hypot(tx - fx, ty - fy)
    const ux = (tx - fx) / d
    const uy = (ty - fy) / d
    const nx = -uy * 5
    const ny = ux * 5
    return { x1: fx + ux * (NodeR + 3) + nx, y1: fy + uy * (NodeR + 3) + ny, x2: tx - ux * (NodeR + 3) + nx, y2: ty - uy * (NodeR + 3) + ny }
  }
  const drawArrow = (m: PolicyMsg, key: string, Reach: number, Faded: boolean) => {
    const E = edge(m)
    const Sent = m.status === 'sent'
    const R = Sent ? Reach : 0.4 * Reach
    const ex = E.x1 + (E.x2 - E.x1) * R
    const ey = E.y1 + (E.y2 - E.y1) * R
    const S = ArrowStyle[m.kind]
    return (
      <g key={key} style={{ opacity: Faded ? 0.4 : 1 }}>
        <line x1={E.x1} y1={E.y1} x2={ex} y2={ey} strokeWidth={Sent ? 3 : 2.5} strokeDasharray={Sent ? S.dash : '3 4'} stroke={Sent ? S.color : Dim} />
        {Sent && Reach > 0.02 && <polygon points={arrowHead(E.x1, E.y1, ex, ey)} fill={S.color} />}
        {!Sent && Reach >= 0.98 && <path className={FadeInClass} d={`M${ex - 6} ${ey - 6}L${ex + 6} ${ey + 6}M${ex + 6} ${ey - 6}L${ex - 6} ${ey + 6}`} stroke={Point} strokeWidth={3.5} strokeLinecap="round" />}
      </g>
    )
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`BGP policy. ${Line1}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {Tiers.map((t, i) => (
          <text key={i} x={8} y={TierY[i]} fill={Dim} fontSize={13} dominantBaseline="middle">
            {Lab.tier} {i + 1}
          </text>
        ))}

        {/* 관계 : provider - customer 는 실선, peer 끼리는 점선 */}
        {ProviderLinks.map(([p, c]) => {
          const [x1, y1] = posOf(p)
          const [x2, y2] = posOf(c)
          return <line key={`${p}-${c}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={Dim} strokeWidth={1.2} />
        })}
        {PeerLinks.map(([a, b]) => {
          const [x1, y1] = posOf(a)
          const [x2, y2] = posOf(b)
          return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={Dim} strokeWidth={1.2} strokeDasharray="2 4" />
        })}

        {/* 지난 장면의 화살표는 흐리게, 이번 것은 뻗어 나간다 */}
        {Frames.slice(1, k).flatMap((f) => f.Msgs.map((m) => drawArrow(m, `p${f.wave}-${m.from}-${m.to}`, 1, true)))}
        {F.Msgs.map((m) => drawArrow(m, `c${k}-${m.from}-${m.to}`, Prog, false))}

        {AllAS.map((n) => {
          const [x, y] = posOf(n)
          const B = F.Best[n]
          const Now = F.Changed.includes(n)
          return (
            <g key={n}>
              <circle cx={x} cy={y} r={NodeR} style={{ fill: n === Origin ? Point : B ? Deep : Bg, stroke: Now && n !== Origin ? NavyText : Primary, strokeWidth: Now && n !== Origin ? 3.5 : 1.5, transition: T }} />
              <text x={x} y={y + 1} fontSize={14} textAnchor="middle" dominantBaseline="middle" style={{ fill: n === Origin ? OnPoint : Fg, transition: T }}>
                {n}
              </text>
            </g>
          )
        })}

        {/* 경로를 어디서 배웠나 : 선이 없는 쪽에 둔다 (Tier 1 은 위, Tier 2 는 오른쪽 아래, Tier 3 은 아래) */}
        {AllAS.map((n) => {
          const B = F.Best[n]
          if (!B || n === Origin) return null
          const [x, y] = posOf(n)
          const Tier = Tiers.findIndex((t) => t.includes(n))
          const Txt = String(LearnedText[B.learned])
          const Pos = Tier === 0 ? { x, y: y - NodeR - 11, a: 'middle' } : Tier === 1 ? { x: x + 11, y: y + NodeR + 12, a: 'start' } : { x, y: y + NodeR + 12, a: 'middle' }
          return (
            <text key={`${n}-${B.learned}`} className={FadeInClass} x={Pos.x} y={Pos.y} fill={F.Changed.includes(n) ? NavyText : Dim} fontSize={13} fontFamily={Mono} textAnchor={Pos.a as 'start' | 'middle'} dominantBaseline="middle" stroke={Bg} strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
              {Txt}
            </text>
          )
        })}

        {/* 범례 */}
        {([
          ['customer', Lab.toCustomer],
          ['peer', Lab.toPeer],
          ['provider', Lab.toProvider],
        ] as [ToKind, string][]).map(([kind, t], i) => {
          const x = 24 + i * 165
          const S = ArrowStyle[kind]
          return (
            <g key={kind}>
              <line x1={x} y1={LegendY} x2={x + 28} y2={LegendY} stroke={S.color} strokeWidth={3} strokeDasharray={S.dash} />
              <polygon points={arrowHead(x, LegendY, x + 30, LegendY)} fill={S.color} />
              <text x={x + 38} y={LegendY + 1} fill={Dim} fontSize={13} dominantBaseline="middle">
                {t}
              </text>
            </g>
          )
        })}

        <text key={`l1${k}`} className={FadeInClass} x={W / 2} y={LegendY + 28} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Line1}
        </text>
        <text key={`l2${k}`} className={FadeInClass} x={W / 2} y={LegendY + 50} fill={Point} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Line2}
        </text>
        <text x={W / 2} y={LegendY + 72} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Lab.priority}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
