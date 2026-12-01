// Dijkstra (link-state) : 단계마다 최소 거리 node 를 하나씩 SPT 에 넣고, D · P 표가 한 줄씩 채워진다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { DefaultEdges, DefaultNodes, dijkstraFrames, type DjFrame, type Tie } from './dijkstra'

const StepMs = 1300
const HoldMs = 2600
const W = 520
const GraphH = 222
const NodeR = 17
const RowH = 22
const ColStep = 34
const ColSpt = 92
const ColCell = 78

// 지금 SPT 에 넣은 선은 주 색 굵게, 이번에 갱신한 선은 남색, 다음에 고를 node 는 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const Pos: Record<string, [number, number]> = { A: [45, 129], B: [165, 72], C: [345, 72], D: [165, 194], E: [345, 194], F: [475, 129] }
// 간선 라벨은 중점에서 옮기는 거리
const EdgeShift: Record<string, [number, number]> = { 'A-B': [-12, -6], 'A-C': [0, 0], 'A-D': [-12, 8], 'B-C': [0, -11], 'B-D': [-12, 0], 'C-D': [14, 8], 'C-E': [12, 0], 'C-F': [12, -8], 'D-E': [0, 15], 'E-F': [12, 8] }
const Mono = 'ui-monospace, monospace'
const TieOf: Record<string, Tie> = { '이름 순': 'alpha' }

type Labels = Record<'step' | 'spt' | 'order' | 'pick' | 'start' | 'relax' | 'tie' | 'all', string>
const Default: Labels = { step: 'step', spt: 'SPT', order: '선택 순서', pick: '선택', start: '에서 시작 · 이웃 거리 적기', relax: '이웃 거리 갱신', tie: '같은 거리 → 임의 선택', all: '모두 선택됨' }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Record<string, string>
  return Object.fromEntries(Object.entries(Default).map(([k, d]) => [k, L[k] ?? d])) as Labels
}

const dp = (F: DjFrame, n: string) => (Number.isFinite(F.D[n]) ? `${F.D[n]}, ${F.P[n]}` : '~')

// 장면 설명 : 첫 줄은 이번 단계, 둘째 줄은 지금까지의 선택 순서
function describe(Frames: DjFrame[], k: number, Lab: Labels): [string, string] {
  const F = Frames[k]
  const Order = F.Spt.map((n, i) => (i === 0 ? n : `${n} (${F.D[n]})`)).join(' → ')
  if (k === 0) return [`${F.Added} ${Lab.start}`, `${Lab.order} ${Order}`]
  const Prev = Frames[k - 1]
  const Tail = F.Pick === null ? Lab.all : Prev.Tied.length > 1 ? `${Prev.Tied.join(' · ')} ${Lab.tie}` : Lab.relax
  return [`${F.Added} ${Lab.pick} (${F.D[F.Added]}) · ${Tail}`, `${Lab.order} ${Order}`]
}

export default function DijkstraLinkState({ values }: VizProps) {
  const Source = DefaultNodes.includes(String(values.source)) ? String(values.source) : 'A'
  const Tie_ = TieOf[String(values.tie)] ?? 'newest'
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo(() => dijkstraFrames(DefaultNodes, DefaultEdges, Source, Tie_), [Source, Tie_])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['transform', 'fill', 'stroke', 'stroke-width', 'opacity'])
  const F = Frames[k]
  const Targets = DefaultNodes.filter((n) => n !== Source)
  const TabY = GraphH + 6
  const TabH = RowH * (Frames.length + 1)
  const H = TabY + TabH + 58
  const X0 = (W - (ColStep + ColSpt + ColCell * Targets.length)) / 2
  const ColX = (i: number) => X0 + ColStep + ColSpt + i * ColCell
  const [Line1, Line2] = describe(Frames, k, Lab)

  // SPT 에 들어간 node 의 parent 간선
  const Tree = new Set(F.Spt.filter((n) => F.P[n]).map((n) => [F.P[n], n].sort().join('-')))
  const Relaxed = new Set(F.Changed.map((n) => [F.Added, n].sort().join('-')))
  const Final = F.Pick === null

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Dijkstra, 출발 ${Source}. ${Line1}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* graph */}
        {DefaultEdges.map((e) => {
          const Id = `${e.a}-${e.b}`
          const [x1, y1] = Pos[e.a]
          const [x2, y2] = Pos[e.b]
          const Curve = Id === 'A-C'
          const Mid: [number, number] = Curve ? [222, 27] : [(x1 + x2) / 2, (y1 + y2) / 2]
          const [dx, dy] = EdgeShift[Id]
          const InTree = Tree.has(Id)
          const IsRelax = Relaxed.has(Id) && !InTree
          return (
            <g key={Id}>
              <path d={Curve ? `M${x1} ${y1}Q110 -18 ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`} fill="none" strokeLinecap="round" style={{ stroke: InTree ? Primary : IsRelax ? NavyText : Dim, strokeWidth: InTree ? 4.5 : IsRelax ? 2.5 : 1.2, transition: T }} />
              <text x={Mid[0] + dx} y={Mid[1] + dy} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {e.w}
              </text>
            </g>
          )
        })}
        {DefaultNodes.map((n) => {
          const In = F.Spt.includes(n)
          const IsPick = F.Pick === n
          return (
            <g key={n}>
              <circle cx={Pos[n][0]} cy={Pos[n][1]} r={NodeR} style={{ fill: In ? Deep : Bg, stroke: IsPick ? Point : n === F.Added ? NavyText : Primary, strokeWidth: IsPick || n === F.Added ? 3.5 : 1.5, transition: T }} />
              <text x={Pos[n][0]} y={Pos[n][1] + 1} fill={Fg} fontSize={15} textAnchor="middle" dominantBaseline="middle">
                {n}
              </text>
            </g>
          )
        })}

        {/* D · P 표 : 줄마다 한 단계 */}
        <g transform={`translate(0, ${TabY})`}>
          {[[0, Lab.step, ColStep], [ColStep, Lab.spt, ColSpt]].map(([x, t, w]) => (
            <text key={String(t)} x={X0 + Number(x) + Number(w) / 2} y={RowH / 2 + 1} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
              {t}
            </text>
          ))}
          {Targets.map((n, i) => (
            <text key={n} x={ColX(i) + ColCell / 2} y={RowH / 2 + 1} fill={Dim} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {`D(${n.toLowerCase()}),P(${n.toLowerCase()})`}
            </text>
          ))}
          <line x1={X0} y1={RowH} x2={W - X0} y2={RowH} stroke={Line} strokeWidth={1} />
          {Frames.slice(0, k + 1).map((R, s) => {
            const Cur = s === k
            const y = RowH * (s + 1)
            const RowFinal = R.Pick === null
            return (
              <g key={s} className={Cur ? FadeInClass : undefined}>
                <text x={X0 + ColStep / 2} y={y + RowH / 2 + 1} fill={Cur ? Fg : Dim} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                  {s}
                </text>
                <text x={X0 + ColStep + ColSpt / 2} y={y + RowH / 2 + 1} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Cur ? Fg : Dim, transition: T }}>
                  {R.Spt.join('')}
                </text>
                {Targets.map((n, i) => {
                  const Settled = R.Spt.includes(n)
                  // 이미 고른 node 는 비우고, 끝 장면에서만 완성된 값을 보여 준다
                  if (Settled && !RowFinal) return null
                  const IsPick = R.Pick === n
                  const IsNew = Cur && R.Changed.includes(n)
                  return (
                    <g key={n}>
                      <rect x={ColX(i) + 2} y={y + 2} width={ColCell - 4} height={RowH - 4} rx={4} style={{ fill: Cur && IsPick ? Point : 'transparent', transition: T }} />
                      <text
                        x={ColX(i) + ColCell / 2}
                        y={y + RowH / 2 + 1}
                        fontSize={13}
                        fontFamily={Mono}
                        fontWeight={IsPick ? 700 : 400}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{ fill: RowFinal && Cur ? NavyText : Cur && IsPick ? OnPoint : IsNew ? NavyText : Cur ? Fg : Dim, transition: T }}
                      >
                        {dp(R, n)}
                      </text>
                    </g>
                  )
                })}
              </g>
            )
          })}
        </g>

        <text key={`l1${k}`} className={FadeInClass} x={W / 2} y={TabY + TabH + 18} fill={Final ? NavyText : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Line1}
        </text>
        <text x={W / 2} y={TabY + TabH + 40} fill={Dim} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
          {Line2}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
