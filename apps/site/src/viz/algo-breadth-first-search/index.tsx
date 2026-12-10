// 너비 우선 탐색 : 큐에서 칸을 하나씩 꺼내며 처음 보는 이웃을 거리 + 1 로 큐 뒤에 넣는다 (시각화 문법 G2, 아이소메트릭 타일)
import { useMemo, type CSSProperties } from 'react'
import { Grammar, HoldMs, IsoSide, IsoWall, NumFont, StepMs, stateLook, type StateKey } from '../algoTheme'
import { Board } from '../grammar/Board'
import { boxFaces, drawOrder, points, type Pt } from '../grammar/iso'
import { ChipFont, ChipH } from '../grammar/PointerChip'
import { Stage } from '../grammar/Stage'
import { ManualMs, tweenMs } from '../motion'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { frames, key, parseGrid, short, tileState, type Frame, type Grid } from './bfs'
import { layout, Lift, TileH, WallH, type Layout } from './layout'

// S 출발 · G 도착 · # 벽 (2026-12-10 목업 승인 지도)
export const Field = ['S..#..', '.#.#..', '.#...#', '...#.G']
const G: Grid = parseGrid(Field)
const WallCount = G.wall.size
const Code = 'var(--font-code, ui-monospace, monospace)'
const Order = drawOrder(G.rows, G.cols)
const cellOf = (k: string) => k.split(',').map(Number) as [number, number]

// 둥근 칩 (그림자 + 테두리 + 글자), 칩 가운데가 (0, y)
function Chip({ text, y, w, stroke, color, dash }: { text: string; y: number; w: number; stroke: string; color: string; dash?: string }) {
  const S = Grammar.shadowOffset
  return (
    <>
      <rect x={-w / 2 + S} y={y - ChipH / 2 + S} width={w} height={ChipH} rx={ChipH / 2} style={{ fill: Grammar.shadow }} />
      <rect x={-w / 2} y={y - ChipH / 2} width={w} height={ChipH} rx={ChipH / 2} style={{ fill: Grammar.bg, stroke, strokeWidth: Grammar.outline, strokeDasharray: dash }} />
      <text x={0} y={y + 4.4} textAnchor="middle" style={{ fill: color, fontSize: ChipFont, fontWeight: 700, fontFamily: Code }}>
        {text}
      </text>
    </>
  )
}

// 면 하나 : 반투명 색 아래에 바탕색을 깔아 뒤 칸이 비치지 않게 한다
function Face({ pts, style }: { pts: Pt[]; style: CSSProperties }) {
  const P = points(pts)
  return (
    <>
      <polygon points={P} style={{ fill: Grammar.bg }} />
      <polygon points={P} style={{ strokeLinejoin: 'round', ...style }} />
    </>
  )
}

function Tile({ k, f, L }: { k: string; f: Frame; L: Layout }) {
  const [r, c] = cellOf(k)
  const F = boxFaces(L.P, c + 0.05, r + 0.05, 0, 0.9, 0.9, TileH)
  const Look = stateLook(tileState(f, k))
  const [Tx, Ty] = L.P(c + 0.5, r + 0.5, TileH)
  const D = f.dist[k]
  // 꺼낸 칸만 떠오른다 (한 장면에 하나만 크게 움직인다)
  const Up = f.cur === k && !f.end
  return (
    <g className="bfs-tile vg-mv" style={{ transform: `translateY(${Up ? -Lift * L.S : 0}px)` }}>
      <Face pts={F.left} style={{ fill: IsoSide.left, stroke: IsoSide.stroke, strokeWidth: 1 }} />
      <Face pts={F.right} style={{ fill: IsoSide.right, stroke: IsoSide.stroke, strokeWidth: 1 }} />
      <Face pts={F.top} style={{ fill: Look.fill, stroke: Look.stroke, strokeWidth: Look.strokeWidth, strokeDasharray: Look.dash }} />
      {/* 글자는 기울이지 않고 윗면 가운데에 (문법 2.3) */}
      <text className="vg-fd" x={Tx} y={Ty + L.font * 0.36} textAnchor="middle" style={{ fill: Look.text, fontSize: L.font, fontWeight: 700, fontFamily: NumFont, opacity: D === undefined ? 0 : 1 }}>
        {D ?? ''}
      </text>
    </g>
  )
}

function Wall({ k, L }: { k: string; L: Layout }) {
  const [r, c] = cellOf(k)
  const F = boxFaces(L.P, c + 0.06, r + 0.06, 0, 0.88, 0.88, WallH)
  return (
    <g className="bfs-wall">
      <Face pts={F.left} style={{ fill: IsoWall.left, stroke: IsoWall.stroke, strokeWidth: 1 }} />
      <Face pts={F.right} style={{ fill: IsoWall.right, stroke: IsoWall.stroke, strokeWidth: 1 }} />
      <Face pts={F.top} style={{ fill: IsoWall.top, stroke: IsoWall.stroke, strokeWidth: Grammar.outline }} />
    </g>
  )
}

// 출발은 뒤 꼭짓점 칸 위, 도착은 앞 꼭짓점 칸 아래 (다른 칸 숫자를 가리지 않게)
function Pin({ k, label, above, L }: { k: string; label: string; above: boolean; L: Layout }) {
  const [r, c] = cellOf(k)
  const [Tx, Ty] = L.P(c + 0.5, r + 0.5, TileH)
  const By = L.P(c + 1, r + 1, 0)[1]
  const W = label.length * 13 + 18
  const Y = above ? Ty - 34 : By + 26
  return (
    <g style={{ transform: `translateX(${Tx}px)` }}>
      <line x1={0} x2={0} y1={above ? Ty - L.S * 0.3 : By + 2} y2={above ? Y + ChipH / 2 : Y - ChipH / 2} style={{ stroke: Grammar.primary, strokeWidth: Grammar.outline }} />
      <Chip text={label} y={Y} w={W} stroke={Grammar.primary} color={Grammar.primary} />
    </g>
  )
}

function Scene({ f, w }: { f: Frame; w: number }) {
  const L = layout(w, G)
  const Q = stateLook('queue')
  const Lead = stateLook('lead')
  const Open = Order.map(([r, c]) => key(r, c)).filter((k) => !G.wall.has(k))
  return (
    <g>
      {Order.map(([r, c]) => {
        const k = key(r, c)
        return G.wall.has(k) ? <Wall key={k} k={k} L={L} /> : <Tile key={k} k={k} f={f} L={L} />
      })}
      <Pin k={G.start} label="출발" above L={L} />
      <Pin k={G.goal} label="도착" above={false} L={L} />
      {/* 큐 줄 : 왼쪽 cur 자리, 오른쪽 q (앞이 왼쪽). 칩은 칸마다 하나, 자리만 미끄러진다 */}
      <text x={L.curX - L.chipW / 2 - 6} y={L.qy + 4.4} textAnchor="end" style={{ fill: Grammar.dim, fontSize: 12, fontFamily: Code }}>
        cur
      </text>
      <text x={L.qx(0) - L.chipW / 2 - 6} y={L.qy + 4.4} textAnchor="end" style={{ fill: Grammar.dim, fontSize: 12, fontFamily: Code }}>
        q
      </text>
      <line x1={L.qx(0) - L.chipW / 2 - 2} x2={Math.min(w - 10, L.qx(5))} y1={L.qy + 18} y2={L.qy + 18} style={{ stroke: Grammar.line, strokeWidth: 1 }} />
      <rect x={L.curX - L.chipW / 2} y={L.qy - ChipH / 2} width={L.chipW} height={ChipH} rx={ChipH / 2} style={{ fill: 'none', stroke: Grammar.line, strokeDasharray: '2 3' }} />
      {Open.map((k) => {
        const At = f.queue.indexOf(k)
        const Cur = f.cur === k
        const Gone = f.done.includes(k)
        // 큐 안이면 제자리, 꺼냈으면 cur 자리 (그 전 cur 는 왼쪽으로 빠지며 사라짐), 아직이면 큐 끝 뒤에서 기다린다
        const X = Cur ? L.curX : At >= 0 ? L.qx(At) : Gone ? L.curX - 40 : L.qx(f.queue.length) + 24
        const On = Cur || At >= 0
        return (
          <g key={`q${k}`} className="vg-mv" style={{ transform: `translateX(${X}px)`, opacity: On ? 1 : 0 }} aria-hidden={On ? undefined : true}>
            <Chip text={short(k)} y={L.qy} w={L.chipW} stroke={Cur ? Lead.stroke : Q.stroke} color={Cur ? Grammar.fg : Grammar.navyText} dash={Cur ? undefined : Q.dash} />
          </g>
        )
      })}
    </g>
  )
}

const LegendOrder: StateKey[] = ['lead', 'found', 'queue', 'done', 'idle']

export default function BreadthFirstSearch({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Loop = values.loop !== false
  const Reduced = useReducedMotion()
  const Fs = useMemo(() => frames(G), [])
  const Steps = useSteps(Fs.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Fs.length - 1)
  const F = Fs[k]
  const Ms = Reduced ? 0 : Steps.playing ? tweenMs(StepMs, Speed) : ManualMs
  const Shown = new Set(Order.map(([r, c]) => key(r, c)).filter((x) => !G.wall.has(x)).map((x) => tileState(F, x)))
  return (
    <Board
      label="너비 우선 탐색"
      frames={Fs}
      k={k}
      playing={Steps.playing}
      dispatch={Steps.dispatch}
      ms={Ms}
      stage={
        <Stage
          label={`너비 우선 탐색 진행 그림, ${G.rows} x ${G.cols} 격자, 벽 ${WallCount}칸`}
          legend={LegendOrder.filter((s) => Shown.has(s))}
          names={{ found: '도착' }}
          extra={[{ name: '벽', fill: IsoWall.top, stroke: IsoWall.stroke }]}
          render={(w) => ({ h: layout(w, G).h, body: <Scene f={F} w={w} /> })}
        />
      }
    />
  )
}
