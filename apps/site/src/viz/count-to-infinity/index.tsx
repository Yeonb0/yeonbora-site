// count-to-infinity : A - B 가 끊기면 B 와 C 가 번갈아 서로의 A 행 cost 를 올린다, split horizon 을 켜면 바로 멈춘다
import { useMemo } from 'react'
import type { Mode } from '../distance-vector/dv'
import { clamp01, easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { ctiFrames, CtiNodes, type CtiFrame } from './count'

const StepMs = 700
const HoldMs = 2600
const W = 520
const NodeR = 17
const GraphH = 150
const TabW = 158
const TabGap = 22
const TitleH = 22
const RowH = 20
const ColW = [58, 50, 50]
const ChartH = 112

// 바뀐 칸은 포인트 노랑, B 의 선은 남색, C 의 선은 주 색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const Pos: Record<string, [number, number]> = { A: [70, 45], B: [450, 45], C: [260, 125] }
const Mono = 'ui-monospace, monospace'
const ModeOf: Record<string, Mode> = { 끔: 'off', 'split horizon': 'split', 'poison reverse': 'poison' }

type Labels = Record<'table' | 'dest' | 'cost' | 'next' | 'start' | 'cut' | 'send' | 'omit' | 'poison' | 'row' | 'same' | 'chartB' | 'chartC' | 'direct', string>
const Default: Labels = { table: '의 table', dest: '대상', cost: 'cost', next: '다음', start: 'A - B 가 연결된 상태', cut: 'A - B 직접 통로 차단', send: '전송', omit: 'A 행을 빼고 전송', poison: 'A 행을 ∞ 로 전송', row: '행', same: '바뀌는 칸 없음', chartB: 'B 의 A 행', chartC: 'C 의 A 행', direct: 'A - C 직접' }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Record<string, string>
  return Object.fromEntries(Object.entries(Default).map(([k, d]) => [k, L[k] ?? d])) as Labels
}

const costText = (d: number) => (Number.isFinite(d) ? String(d) : '∞')

function describe(F: CtiFrame, Lab: Labels): string {
  if (F.kind === 'start') return Lab.start
  if (F.kind === 'cut') return Lab.cut
  const Adv = F.advertA === undefined ? Lab.omit : F.advertA === Infinity ? Lab.poison : `A ${Lab.send} (${F.advertA})`
  const Tail = F.Changed.length === 0 ? Lab.same : F.Changed.map((c) => `${F.to} 의 ${c.dest} ${Lab.row} ${costText(F.S.Tables[c.node][c.dest].dist)}`).join(', ')
  return `${F.from} → ${F.to} : ${Adv} → ${Tail}`
}

// 선분 위의 화살표 머리 (끝점 기준)
function arrowHead(x1: number, y1: number, x2: number, y2: number): string {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const L = 9
  const p = (da: number) => `${x2 - L * Math.cos(a + da)},${y2 - L * Math.sin(a + da)}`
  return `${x2},${y2} ${p(0.45)} ${p(-0.45)}`
}

export default function CountToInfinity({ values }: VizProps) {
  const Mode_ = ModeOf[String(values.mode)] ?? 'off'
  const LinkAC = Math.round(Number(values.linkAC) || 25)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo(() => ctiFrames({ linkAC: LinkAC, mode: Mode_ }), [LinkAC, Mode_])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = easeOut(useSceneTime(k, Ms, Reduced))
  const F = Frames[k]

  const Rows = CtiNodes.length - 1
  const TabH = TitleH + RowH + Rows * RowH
  const TabY = GraphH + 6
  const ChartY = TabY + TabH + 14
  const H = ChartY + ChartH + 30
  const Changed = new Set(F.Changed.map((c) => `${c.node}${c.dest}`))
  const ColX = [0, ColW[0], ColW[0] + ColW[1]]

  // 아래 그래프 : B · C 의 A 행 cost (∞ 는 맨 위 선)
  const Cost = (n: string, f: CtiFrame) => f.S.Tables[n].A.dist
  const Fin = Frames.flatMap((f) => [Cost('B', f), Cost('C', f)]).filter(Number.isFinite)
  const YMax = Math.max(...Fin, LinkAC) * 1.22
  const Cx0 = 40
  const Cx1 = W - 14
  const Cy0 = ChartY + 20
  const Cy1 = ChartY + ChartH - 6
  const cx = (i: number) => Cx0 + (LastIdx === 0 ? 0 : (i / LastIdx) * (Cx1 - Cx0))
  const cy = (v: number) => (Number.isFinite(v) ? Cy1 - (v / YMax) * (Cy1 - Cy0) : Cy0)
  const series = (n: string) => {
    const Pts: [number, number][] = []
    for (let i = 0; i <= k; i++) {
      const p = i === k && k > 0 ? clamp01(Prog) : 1
      const [x, y] = [cx(i), cy(Cost(n, Frames[i]))]
      if (i === k && k > 0 && p < 1) {
        const [px, py] = Pts[Pts.length - 1]
        Pts.push([px + (x - px) * p, py + (y - py) * p])
      } else Pts.push([x, y])
    }
    return Pts
  }
  const line = (P: [number, number][]) => P.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

  // 끊김 표시와 이번 장면의 화살표
  const [Ax, Ay] = Pos.A
  const [Bx, By] = Pos.B
  const CutOn = k >= 1
  let Arrow: { x1: number; y1: number; x2: number; y2: number } | null = null
  if (F.kind === 'send' && F.from && F.to) {
    const [fx, fy] = Pos[F.from]
    const [tx, ty] = Pos[F.to]
    const d = Math.hypot(tx - fx, ty - fy)
    const ux = (tx - fx) / d
    const uy = (ty - fy) / d
    // 같은 선 위에서 오가는 두 화살표가 겹치지 않게 옆으로 조금 민다
    const nx = -uy * 7
    const ny = ux * 7
    Arrow = { x1: fx + ux * (NodeR + 4) + nx, y1: fy + uy * (NodeR + 4) + ny, x2: tx - ux * (NodeR + 4) + nx, y2: ty - uy * (NodeR + 4) + ny }
  }
  const AdvText = F.kind === 'send' ? (F.advertA === undefined ? '' : `A = ${costText(F.advertA)}`) : ''

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Count-to-Infinity. ${describe(F, Lab)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* graph : A - B 는 끊기면 점선 + 표시 */}
        <line x1={Ax} y1={Ay} x2={Bx} y2={By} strokeWidth={1.5} strokeDasharray={CutOn ? '5 5' : undefined} style={{ stroke: CutOn ? Line : Primary, transition: T }} />
        <line x1={Ax} y1={Ay} x2={Pos.C[0]} y2={Pos.C[1]} stroke={Primary} strokeWidth={1.5} />
        <line x1={Bx} y1={By} x2={Pos.C[0]} y2={Pos.C[1]} stroke={Primary} strokeWidth={1.5} />
        {!CutOn && (
          <text x={(Ax + Bx) / 2} y={Ay - 12} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle">
            1
          </text>
        )}
        {CutOn && (
          <g className={F.kind === 'cut' ? FadeInClass : undefined}>
            <path d={`M${(Ax + Bx) / 2 - 9} ${Ay - 9}L${(Ax + Bx) / 2 + 9} ${Ay + 9}M${(Ax + Bx) / 2 + 9} ${Ay - 9}L${(Ax + Bx) / 2 - 9} ${Ay + 9}`} stroke={Point} strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        <text x={(Ax + Pos.C[0]) / 2 - 10} y={(Ay + Pos.C[1]) / 2 + 14} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle">
          {LinkAC}
        </text>
        <text x={(Bx + Pos.C[0]) / 2 - 22} y={(By + Pos.C[1]) / 2 + 24} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle">
          1
        </text>
        {CtiNodes.map((n) => (
          <g key={n}>
            <circle cx={Pos[n][0]} cy={Pos[n][1]} r={NodeR} strokeWidth={F.Changed.some((c) => c.node === n) ? 3 : 1.5} style={{ fill: Bg, stroke: F.Changed.some((c) => c.node === n) ? NavyText : Primary, transition: T }} />
            <text x={Pos[n][0]} y={Pos[n][1] + 1} fill={Fg} fontSize={15} textAnchor="middle" dominantBaseline="middle">
              {n}
            </text>
          </g>
        ))}
        {Arrow && (
          <g key={`ar${k}`} className={FadeInClass}>
            <line x1={Arrow.x1} y1={Arrow.y1} x2={Arrow.x2} y2={Arrow.y2} stroke={NavyText} strokeWidth={2.5} strokeDasharray={F.advertA === undefined ? '4 4' : undefined} />
            <polygon points={arrowHead(Arrow.x1, Arrow.y1, Arrow.x2, Arrow.y2)} fill={NavyText} />
            {AdvText && (
              <text x={(Arrow.x1 + Arrow.x2) / 2 + (F.from === 'B' ? 12 : 8)} y={(Arrow.y1 + Arrow.y2) / 2 + (F.from === 'B' ? -14 : 24)} fill={NavyText} fontSize={14} fontFamily={Mono} textAnchor="start">
                {AdvText}
              </text>
            )}
          </g>
        )}

        {/* table */}
        {CtiNodes.map((n, i) => {
          const x0 = 1 + i * (TabW + TabGap)
          const Others = CtiNodes.filter((d) => d !== n)
          return (
            <g key={n} transform={`translate(${x0}, ${TabY})`}>
              <rect x={0} y={0} width={TabW} height={TabH} rx={5} fill="none" stroke={Line} strokeWidth={1} />
              <text x={TabW / 2} y={TitleH / 2 + 1} fontSize={13} textAnchor="middle" dominantBaseline="middle" style={{ fill: F.Changed.some((c) => c.node === n) ? NavyText : Fg, transition: T }}>
                {n}
                {Lab.table}
              </text>
              {[Lab.dest, Lab.cost, Lab.next].map((t, c) => (
                <text key={c} x={ColX[c] + ColW[c] / 2} y={TitleH + RowH / 2 + 1} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
                  {t}
                </text>
              ))}
              {Others.map((d, r) => {
                const E = F.S.Tables[n][d]
                const On = Changed.has(`${n}${d}`)
                const y = TitleH + RowH + r * RowH
                const Cells = [d, costText(E.dist), E.next ?? '-']
                return (
                  <g key={d}>
                    <rect x={ColX[1] + 1} y={y + 1} width={ColW[1] + ColW[2] - 2} height={RowH - 2} rx={3} style={{ fill: On ? Point : 'transparent', transition: T }} />
                    {Cells.map((t, c) => (
                      <text
                        key={`${c}${t}`}
                        className={On && c > 0 ? FadeInClass : undefined}
                        x={ColX[c] + ColW[c] / 2}
                        y={y + RowH / 2 + 1}
                        fontSize={13}
                        fontFamily={Mono}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{ fill: c > 0 && On ? OnPoint : c === 0 || t === '-' ? Dim : Fg, transition: T }}
                      >
                        {t}
                      </text>
                    ))}
                  </g>
                )
              })}
            </g>
          )
        })}

        {/* 아래 그래프 : cost 가 번갈아 오르는 모양 */}
        <text x={Cx0} y={ChartY + 8} fill={NavyText} fontSize={13}>
          {Lab.chartB}
        </text>
        <text x={Cx0 + 110} y={ChartY + 8} fill={Primary} fontSize={13}>
          {Lab.chartC}
        </text>
        <line x1={Cx0} y1={Cy1} x2={Cx1} y2={Cy1} stroke={Line} strokeWidth={1} />
        <line x1={Cx0} y1={Cy0} x2={Cx1} y2={Cy0} stroke={Line} strokeWidth={1} strokeDasharray="3 4" />
        <text x={Cx0 - 6} y={Cy0 + 1} fill={Dim} fontSize={13} textAnchor="end" dominantBaseline="middle">
          ∞
        </text>
        <line x1={Cx0} y1={cy(LinkAC)} x2={Cx1} y2={cy(LinkAC)} stroke={Dim} strokeWidth={1} strokeDasharray="6 4" />
        <text x={Cx0 - 6} y={cy(LinkAC)} fill={Dim} fontSize={13} textAnchor="end" dominantBaseline="middle">
          {LinkAC}
        </text>
        <text x={Cx1} y={cy(LinkAC) - 6} fill={Dim} fontSize={13} textAnchor="end">
          {Lab.direct}
        </text>
        <path d={line(series('B'))} fill="none" stroke={NavyText} strokeWidth={2} strokeLinejoin="round" />
        <path d={line(series('C'))} fill="none" stroke={Primary} strokeWidth={2} strokeLinejoin="round" />
        {F.Changed.filter((c) => c.dest === 'A' && c.node !== 'A').map((c) => {
          const Last = series(c.node).at(-1)!
          return <circle key={c.node + k} cx={Last[0]} cy={Last[1]} r={4.5} fill={Point} />
        })}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={H - 12} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(F, Lab)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
