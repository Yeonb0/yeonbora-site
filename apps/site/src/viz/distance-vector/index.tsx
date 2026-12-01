// distance vector : 모든 node 가 table 을 이웃에게 주고받으며 라운드마다 바뀌는 칸이 강조되고, 더 바뀌지 않을 때까지 재생한다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { distText, dvFrames, type DvFrame, type Link } from './dv'

const StepMs = 1100
const HoldMs = 2400
const W = 520
const GraphH = 196
const TabW = 100
const TabGap = 4
const TitleH = 22
const RowH = 20
const ColW = [36, 32, 32]
const NodeR = 17

// 바뀐 칸은 포인트 노랑, 바뀐 table 의 제목과 node 는 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const Nodes = ['A', 'B', 'C', 'D', 'E']
// 노트 Routing-12 의 배치 : 간선 라벨은 중점에서 (dx, dy) 만큼 옮긴다
const Pos: Record<string, [number, number]> = { A: [110, 100], B: [215, 40], C: [395, 40], D: [395, 160], E: [215, 160] }
const EdgeLabel: Record<string, [number, number]> = { 'A-B': [-13, -9], 'A-E': [-13, 11], 'B-C': [0, -11], 'B-E': [-13, 0], 'C-D': [13, 0], 'D-E': [0, 15] }

type Labels = Record<'table' | 'dest' | 'dist' | 'next' | 'init' | 'round' | 'created' | 'reduced' | 'done', string>
const Default: Labels = { table: '의 table', dest: '대상', dist: '거리', next: '다음', init: '처음 : 직접 연결된 정보만', round: '라운드', created: '새 항목', reduced: '거리 감소', done: '바뀌는 칸 없음 → 수렴' }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return Object.fromEntries(Object.entries(Default).map(([k, d]) => [k, (L as Record<string, string>)[k] ?? d])) as Labels
}

const Mono = 'ui-monospace, monospace'

// 장면 설명 한 줄 : 새 항목 (기존 정보 X) 과 거리 감소 (기존 정보 O) 를 나눠 센다
function describe(Frames: DvFrame[], k: number, Lab: Labels): string {
  if (k === 0) return Lab.init
  const F = Frames[k]
  if (F.Changed.length === 0) return `${Lab.round} ${F.round} : ${Lab.done}`
  const Old = Frames[k - 1].S
  const Created = F.Changed.filter((c) => !Number.isFinite(Old.Tables[c.node][c.dest].dist)).length
  return `${Lab.round} ${F.round} : ${Lab.created} ${Created} · ${Lab.reduced} ${F.Changed.length - Created}`
}

export default function DistanceVector({ values }: VizProps) {
  const Ab = Math.round(Number(values.ab) || 7)
  const Be = Math.round(Number(values.be) || 8)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Links = useMemo<Link[]>(
    () => [
      { a: 'A', b: 'B', cost: Ab },
      { a: 'A', b: 'E', cost: 1 },
      { a: 'B', b: 'C', cost: 1 },
      { a: 'B', b: 'E', cost: Be },
      { a: 'C', b: 'D', cost: 2 },
      { a: 'D', b: 'E', cost: 2 },
    ],
    [Ab, Be],
  )
  const Frames = useMemo(() => dvFrames(Nodes, Links, 'off'), [Links])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const F = Frames[k]
  const TabH = TitleH + RowH + Nodes.length * RowH
  const H = GraphH + 10 + TabH + 34
  const Changed = new Set(F.Changed.map((c) => `${c.node}${c.dest}`))
  const ChangedNodes = new Set(F.Changed.map((c) => c.node))
  const ColX = [0, ColW[0], ColW[0] + ColW[1]]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Distance Vector routing. ${describe(Frames, k, Lab)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* graph */}
        {Links.map((l) => {
          const [x1, y1] = Pos[l.a]
          const [x2, y2] = Pos[l.b]
          const [dx, dy] = EdgeLabel[`${l.a}-${l.b}`] ?? [0, 0]
          return (
            <g key={`${l.a}${l.b}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={Primary} strokeWidth={1.5} />
              <text x={(x1 + x2) / 2 + dx} y={(y1 + y2) / 2 + dy} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {l.cost}
              </text>
            </g>
          )
        })}
        {Nodes.map((n) => (
          <g key={n}>
            <circle cx={Pos[n][0]} cy={Pos[n][1]} r={NodeR} strokeWidth={ChangedNodes.has(n) ? 3 : 1.5} style={{ fill: Bg, stroke: ChangedNodes.has(n) ? NavyText : Primary, transition: T }} />
            <text x={Pos[n][0]} y={Pos[n][1] + 1} fill={Fg} fontSize={15} textAnchor="middle" dominantBaseline="middle">
              {n}
            </text>
          </g>
        ))}

        {/* table : 바뀐 칸은 노랑으로 켜졌다 서서히 돌아온다 */}
        {Nodes.map((n, i) => {
          const x0 = 2 + i * (TabW + TabGap)
          const y0 = GraphH + 10
          return (
            <g key={n} transform={`translate(${x0}, ${y0})`}>
              <rect x={0} y={0} width={TabW} height={TabH} rx={5} fill="none" stroke={Line} strokeWidth={1} />
              <text x={TabW / 2} y={TitleH / 2 + 1} fontSize={14} textAnchor="middle" dominantBaseline="middle" style={{ fill: ChangedNodes.has(n) ? NavyText : Fg, transition: T }}>
                {n}
                {Lab.table}
              </text>
              {[Lab.dest, Lab.dist, Lab.next].map((t, c) => (
                <text key={c} x={ColX[c] + ColW[c] / 2} y={TitleH + RowH / 2 + 1} fill={Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
                  {t}
                </text>
              ))}
              {Nodes.map((d, r) => {
                const E = F.S.Tables[n][d]
                const On = Changed.has(`${n}${d}`)
                const y = TitleH + RowH + r * RowH
                const Cells = [d, distText(E.dist), E.next ?? '-']
                return (
                  <g key={d}>
                    <rect x={ColX[1] + 1} y={y + 1} width={ColW[1] + ColW[2] - 2} height={RowH - 2} rx={3} style={{ fill: On ? Point : 'transparent', transition: T }} />
                    {Cells.map((t, c) => {
                      const Fresh = On && c > 0
                      return (
                        <text
                          key={`${c}${t}`}
                          className={Fresh ? FadeInClass : undefined}
                          x={ColX[c] + ColW[c] / 2}
                          y={y + RowH / 2 + 1}
                          fontSize={14}
                          fontFamily={Mono}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          style={{ fill: c > 0 && On ? OnPoint : c === 0 || t === '-' ? Dim : Fg, transition: T }}
                        >
                          {t}
                        </text>
                      )
                    })}
                  </g>
                )
              })}
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={H - 14} fill={F.Changed.length === 0 && k > 0 ? NavyText : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(Frames, k, Lab)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
