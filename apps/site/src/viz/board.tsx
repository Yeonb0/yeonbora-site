// 손으로 쓴 계산 (덧셈 · 나눗셈) 을 장면마다 한 줄씩 보이는 단계형 판
// 글자 · 선 · 곡선 하나하나가 장면별 자리 · 색을 갖고, 장면이 바뀌면 그 자리로 미끄러지며 나타난다
// 베껴 쓰는 숫자는 원래 숫자 자리에서 (안 보이게) 기다리다가 제 장면에 새 자리로 내려온다
import { Role } from './palette'
import { SceneNotes } from './SceneNote'
import { StepControls } from './StepControls'
import { useSteps } from './steps'
import type { VizProps } from './types'
import { tween } from './motion'
import { useReducedMotion } from './useReducedMotion'

export type BoardTone = 'fg' | 'dim' | 'point' | 'navy' | 'primary'

const ToneColor: Record<BoardTone, string> = {
  fg: Role.fg,
  dim: Role.dim,
  point: Role.point,
  navy: Role.navyText,
  primary: Role.primary,
}

export const Mono = 'ui-monospace, SFMono-Regular, Menlo, monospace'

// k 장면부터 자리 · 색을 바꾼다 (k 순서대로)
export interface Mark {
  k: number
  x?: number
  y?: number
  tone?: BoardTone
}

// 글자 (t) · 가로선 (rule : 길이) · 곡선 (d : path) 중 하나
export interface Item {
  id: string
  t?: string
  rule?: number
  d?: string
  x: number
  y: number
  // from 장면부터 보이고, to 장면부터 사라진다
  from: number
  to?: number
  tone?: BoardTone
  size?: number
  mono?: boolean
  anchor?: 'start' | 'middle' | 'end'
  marks?: Mark[]
}

export interface Board {
  w: number
  h: number
  scenes: number
  items: Item[]
}

export function itemAt(it: Item, k: number) {
  let { x, y } = it
  let tone: BoardTone = it.tone ?? 'fg'
  for (const m of it.marks ?? []) {
    if (m.k > k) break
    x = m.x ?? x
    y = m.y ?? y
    tone = m.tone ?? tone
  }
  const shown = it.from <= k && (it.to === undefined || k < it.to)
  return { x, y, tone, shown }
}

// 지금 장면에 보이는 글자를 순서대로 : 화면 읽기 프로그램용
export const boardText = (b: Board, k: number) =>
  b.items
    .filter((i) => i.t && itemAt(i, k).shown)
    .map((i) => i.t)
    .join(' ')

export function BoardSvg({ b, k, ms, reduced }: { b: Board; k: number; ms: number; reduced: boolean }) {
  const Move = tween(reduced, ms, ['transform', 'opacity'])
  const Paint = tween(reduced, ms, ['fill', 'stroke'])
  return (
    <svg viewBox={`0 0 ${b.w} ${b.h}`} role="img" aria-label={boardText(b, k)} style={{ display: 'block', width: '100%', height: 'auto' }}>
      {b.items.map((it) => {
        const S = itemAt(it, k)
        const C = ToneColor[S.tone]
        return (
          <g key={it.id} style={{ transform: `translate(${S.x}px, ${S.y}px)`, opacity: S.shown ? 1 : 0, transition: Move }}>
            {it.rule !== undefined ? (
              <line x1={0} y1={0} x2={it.rule} y2={0} strokeWidth={1.8} strokeLinecap="round" style={{ stroke: C, transition: Paint }} />
            ) : it.d !== undefined ? (
              <path d={it.d} fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ stroke: C, transition: Paint }} />
            ) : (
              <text x={0} y={0} fontSize={it.size ?? 18} fontFamily={it.mono ? Mono : undefined} textAnchor={it.anchor ?? 'middle'} dominantBaseline="middle" style={{ fill: C, transition: Paint }}>
                {it.t}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

// 판 여러 개를 같은 장면으로 함께 넘긴다 (넓으면 나란히, 좁으면 위아래)
// notes : 장면마다 한 줄 설명
export function BoardViz({ boards, values, stepMs = 1500, notes }: { boards: Board[]; values: VizProps['values']; stepMs?: number; notes?: string[] }) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 460
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const N = Math.max(...boards.map((b) => b.scenes))
  const St = useSteps(N, { stepMs, holdMs: 3000, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(St.k, N - 1)
  // 숫자가 내려오는 움직임이 보이게 한 장면 시간의 절반쯤
  const Ms = Math.min(900, Math.max(240, Math.round((stepMs / Speed) * 0.5)))
  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Role.bg, borderRadius: 8, paddingBottom: 6 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, padding: '8px 8px 0', alignItems: 'flex-start' }}>
        {boards.map((b, i) => (
          <div key={i} style={{ flex: `1 1 ${Math.round(b.w * 0.62)}px`, minWidth: 0 }}>
            <BoardSvg b={b} k={k} ms={Ms} reduced={Reduced} />
          </div>
        ))}
      </div>
      {notes && <SceneNotes k={k} notes={notes} reduced={Reduced} />}
      <StepControls k={k} last={N - 1} playing={St.playing} dispatch={St.dispatch} accent={Role.primary} />
    </div>
  )
}
