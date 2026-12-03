// 병합 정렬 : 반씩 쪼개 아래 줄로 내리고, 두 덩어리의 앞 칸끼리 비교하며 합쳐 위 줄로 올린다
import { useMemo } from 'react'
import { AlgoCell, cellCss } from '../AlgoCell'
import { AlgoPanel } from '../AlgoPanel'
import { Accent, color, CurStroke, Ease, HoldMs, StepMs, type CellKind } from '../algoTheme'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, Start, type Frame } from './merge'

const W = 680
const H = 360
const Cell = 52
const Gap = 4
const GroupGap = 14
const RowY = [52, 132, 212, 292]
const N = Start.length

// 줄 r 의 덩어리 크기는 N >> r, 줄 전체를 가운데에 맞춘다
function cellX(row: number, slot: number): number {
  const G = N >> row
  const Width = N * Cell + (N - 1) * Gap + (N / G - 1) * GroupGap
  return (W - Width) / 2 + slot * (Cell + Gap) + Math.floor(slot / G) * GroupGap
}

// 자리 이동 · 색 · 크기 · 파동 · 글자
const Css = `${cellCss('ms', ['ms-box'], false)}
.ms-cell{transition:transform .55s ${Ease.color}}
.ms-ring{animation:ms-ring 1.1s ease-out backwards infinite;transform-box:fill-box;transform-origin:center}
@keyframes ms-ring{0%{opacity:0;transform:scale(1)}15%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(1.12)}}
@media (prefers-reduced-motion:reduce){.ms-cell{transition:none}.ms-ring{animation:none;opacity:0}}
`

export default function MergeSort({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Current = color(values.current, Accent.current)
  const Done = color(values.done, Accent.done)
  const Loop = values.loop !== false
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => frames(Start), [])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Frames.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const F = Frames[k]

  const kindOf = (id: number): CellKind => {
    if (F.phase === 'end') return 'done'
    if (F.active.includes(id)) return 'current'
    return F.Merged[id] ? 'done' : 'idle'
  }

  // 합친 덩어리의 도착 줄과 좌우 끝
  const Dest = F.phase === 'merge' ? F.active.map((id) => F.Place[id]) : []
  const ringRow = Dest.length ? Dest[0][0] : 0
  const ringX0 = Dest.length ? cellX(ringRow, Math.min(...Dest.map((d) => d[1]))) : 0
  const ringX1 = Dest.length ? cellX(ringRow, Math.max(...Dest.map((d) => d[1]))) + Cell : 0

  return (
    <AlgoPanel
      label="병합 정렬 진행 그림"
      w={W}
      h={H}
      css={Css}
      caption={caption(F, k)}
      steps={{ k, last: LastIdx, playing: Steps.playing, dispatch: Steps.dispatch }}
      accent={Done}
    >
      {Start.map((V, id) => {
        const [Row, Slot] = F.Place[id]
        const Kind = kindOf(id)
        // 합치는 단계에서만 합친 뒤 순위마다 70ms 씩 늦춘다
        const Delay = F.phase === 'merge' && F.active.includes(id) ? (Slot % F.size) * 70 : 0
        return (
          <g key={id} className="ms-cell" style={{ transform: `translate(${cellX(Row, Slot)}px, ${RowY[Row]}px)`, transitionDelay: `${Delay}ms` }}>
            <AlgoCell x={0} y={0} size={Cell} kind={Kind} value={V} k={k} reduced={Reduced} current={Current} done={Done} className="ms-box" prefix="ms" delayMs={Delay} />
          </g>
        )
      })}
      {/* 합친 덩어리에 한 번 : 칸이 도착한 뒤 도착한 줄에서 덩어리 전체를 감싼다 */}
      {F.phase === 'merge' && !Reduced && (
        <rect
          key={`ring${k}`}
          className="ms-ring"
          x={ringX0 - 6}
          y={RowY[ringRow] - 6}
          width={ringX1 - ringX0 + 12}
          height={Cell + 12}
          rx={12}
          style={{ fill: 'none', stroke: CurStroke, strokeWidth: 2, animationDelay: `${550 + (F.size - 1) * 70}ms` }}
        />
      )}
    </AlgoPanel>
  )
}
