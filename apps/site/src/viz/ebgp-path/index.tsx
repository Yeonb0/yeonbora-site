// eBGP path vector : AS 번호가 붙어 가는 path, 전달받을 AS 번호가 이미 path 에 있으면 보내지 않는다
import { useMemo } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { pathText, pathVectorFrames, RingNodes, ringEdges, type Msg } from './pathvector'

const StepMs = 1400
const HoldMs = 2800
const W = 520
const Cx = 260
const Cy = 112
const Rx = 185
const Ry = 86
const NodeR = 19
const GraphH = 232
const RowH = 20

// 받는 쪽으로 가는 화살표는 남색, 막힌 것은 포인트 노랑 ×, 출발 AS 는 포인트 노랑 채움
const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const Mono = 'ui-monospace, monospace'

type Labels = Record<'start' | 'wave' | 'blocked' | 'known' | 'best' | 'none', string>
const Default: Labels = { start: '에서 출발 : path 는 비어 있다', wave: '전달', blocked: 'path 에 있음 → 전송 X', known: '의 path', best: 'best', none: '아직 없음' }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Record<string, string>
  return Object.fromEntries(Object.entries(Default).map(([k, d]) => [k, L[k] ?? d])) as Labels
}

// 고리 위의 자리 : 123 이 아래 가운데에 오도록 돌린다
const posOf = (n: number): [number, number] => {
  const i = RingNodes.indexOf(n)
  const a = ((90 + (i - 3) * (360 / RingNodes.length)) * Math.PI) / 180
  return [Cx + Rx * Math.cos(a), Cy + Ry * Math.sin(a)]
}

function arrowHead(x1: number, y1: number, x2: number, y2: number): string {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const L = 9
  const p = (da: number) => `${x2 - L * Math.cos(a + da)},${y2 - L * Math.sin(a + da)}`
  return `${x2},${y2} ${p(0.45)} ${p(-0.45)}`
}

export default function EbgpPath({ values }: VizProps) {
  const Origin = RingNodes.includes(Number(values.origin)) ? Number(values.origin) : 123
  const Watch = RingNodes.includes(Number(values.watch)) ? Number(values.watch) : 30
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo(() => pathVectorFrames(RingNodes, ringEdges(RingNodes), Origin), [Origin])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = easeOut(useSceneTime(k, Ms, Reduced))
  const F = Frames[k]

  const MaxMsgs = Math.max(...Frames.map((f) => f.Msgs.length), 1)
  const MaxPaths = Math.max(...Frames.map((f) => f.Rib[Watch].length), 1)
  const ListY = GraphH + 8
  const MsgY = ListY + 24
  const WatchY = MsgY + MaxMsgs * RowH + 14
  const H = WatchY + 26 + MaxPaths * RowH + 6

  const Sender = new Set(F.Msgs.map((m) => m.from))
  const Receivers = new Set(F.Msgs.filter((m) => m.status === 'sent').map((m) => m.to))

  const edge = (m: Msg) => {
    const [fx, fy] = posOf(m.from)
    const [tx, ty] = posOf(m.to)
    const d = Math.hypot(tx - fx, ty - fy)
    const ux = (tx - fx) / d
    const uy = (ty - fy) / d
    // 같은 선 위의 두 방향이 겹치지 않게 옆으로 민다
    const nx = -uy * 6
    const ny = ux * 6
    return { x1: fx + ux * (NodeR + 3) + nx, y1: fy + uy * (NodeR + 3) + ny, x2: tx - ux * (NodeR + 3) + nx, y2: ty - uy * (NodeR + 3) + ny }
  }

  const Known = F.Rib[Watch]
  const BestText = F.Best[Watch] ? pathText(F.Best[Watch]!) : ''

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`eBGP path vector. ${k === 0 ? `${Origin} ${Lab.start}` : `${Lab.wave} ${F.wave}`}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* AS 사이 연결 */}
        {ringEdges(RingNodes).map(([a, b]) => {
          const [x1, y1] = posOf(a)
          const [x2, y2] = posOf(b)
          return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={Dim} strokeWidth={1.2} />
        })}

        {/* 이번 전달 : 보낸 path 는 앞으로 뻗고, 막힌 것은 중간에서 × */}
        {F.Msgs.map((m) => {
          const E = edge(m)
          const Sent = m.status === 'sent'
          const Reach = Sent ? Prog : 0.5 * Prog
          const ex = E.x1 + (E.x2 - E.x1) * Reach
          const ey = E.y1 + (E.y2 - E.y1) * Reach
          return (
            <g key={`${k}-${m.from}-${m.to}`}>
              <line x1={E.x1} y1={E.y1} x2={ex} y2={ey} strokeWidth={Sent ? 3 : 2.5} strokeDasharray={Sent ? undefined : '4 4'} stroke={Sent ? NavyText : Dim} />
              {Sent && Prog > 0.02 && <polygon points={arrowHead(E.x1, E.y1, ex, ey)} fill={NavyText} />}
              {!Sent && Prog >= 0.98 && (
                <path className={FadeInClass} d={`M${ex - 6} ${ey - 6}L${ex + 6} ${ey + 6}M${ex + 6} ${ey - 6}L${ex - 6} ${ey + 6}`} stroke={Point} strokeWidth={3.5} strokeLinecap="round" />
              )}
            </g>
          )
        })}

        {/* AS : 출발은 노랑, path 를 가진 AS 는 보라 채움, 지금 받은 AS 는 남색 테두리 */}
        {RingNodes.map((n) => {
          const [x, y] = posOf(n)
          const Has = n === Origin || F.Best[n] !== null
          const Active = Receivers.has(n) || (k > 0 && Sender.has(n))
          return (
            <g key={n}>
              <circle cx={x} cy={y} r={NodeR} style={{ fill: n === Origin ? Point : Has ? Deep : Bg, stroke: Active ? NavyText : n === Watch ? Fg : Primary, strokeWidth: Active ? 3.5 : n === Watch ? 2.5 : 1.5, transition: T }} />
              <text x={x} y={y + 1} fontSize={14} textAnchor="middle" dominantBaseline="middle" style={{ fill: n === Origin ? OnPoint : Fg, transition: T }}>
                {n}
              </text>
            </g>
          )
        })}

        {/* 이번 전달의 목록 */}
        <text key={`h${k}`} className={FadeInClass} x={14} y={ListY + 8} fill={Fg} fontSize={14} dominantBaseline="middle">
          {k === 0 ? `${Origin} ${Lab.start}` : `${Lab.wave} ${F.wave}`}
        </text>
        {F.Msgs.map((m, i) => (
          <text key={`m${k}-${i}`} className={FadeInClass} x={14} y={MsgY + i * RowH + RowH / 2} fontSize={14} fontFamily={Mono} dominantBaseline="middle" fill={m.status === 'sent' ? Fg : Dim}>
            {m.from} <tspan fill={m.status === 'sent' ? NavyText : Point}>{m.status === 'sent' ? '→' : '×'}</tspan> {m.to}
            <tspan dx={16}>{pathText(m.path)}</tspan>
            {m.status === 'blocked' && (
              <tspan dx={16} fill={Point} fontFamily="inherit">
                {m.to} {Lab.blocked}
              </tspan>
            )}
          </text>
        ))}

        {/* 고른 AS 가 아는 path */}
        <text x={14} y={WatchY + 8} fill={NavyText} fontSize={14} dominantBaseline="middle">
          AS {Watch} {Lab.known}
        </text>
        {Known.length === 0 && (
          <text x={14} y={WatchY + 26 + RowH / 2} fill={Dim} fontSize={14} dominantBaseline="middle">
            {Lab.none}
          </text>
        )}
        {[...Known]
          .sort((a, b) => (pathText(a) === BestText ? -1 : pathText(b) === BestText ? 1 : 0))
          .map((p, i) => {
            const IsBest = pathText(p) === BestText
            return (
              <text key={pathText(p)} className={FadeInClass} x={14} y={WatchY + 26 + i * RowH + RowH / 2} fontSize={14} fontFamily={Mono} dominantBaseline="middle" fill={IsBest ? Fg : Dim}>
                {pathText(p)}
                {IsBest && (
                  <tspan dx={12} fill={NavyText} fontFamily="inherit">
                    ← {Lab.best}
                  </tspan>
                )}
              </text>
            )
          })}
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
