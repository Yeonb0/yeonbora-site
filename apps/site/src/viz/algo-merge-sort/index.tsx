// 병합 정렬 : 반씩 쪼개 아래 줄로 내리고, 두 덩어리의 앞 칸끼리 비교하며 합쳐 위 줄로 올린다
import { useMemo } from 'react'
import { AlgoPanel } from '../AlgoPanel'
import { Accent, cellLook, color, CurStroke, Ease, HoldMs, StepMs, type CellKind } from '../algoTheme'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, Start, type Frame } from './merge'

const W = 680
const H = 360
const Cell = 52
const GroupGap = 14
const RowY = [52, 132, 212, 292]
const N = Start.length

// 줄 r 의 덩어리 크기는 N >> r, 줄 전체를 가운데에 맞춘다
function cellX(row: number, slot: number): number {
  const G = N >> row
  const Width = N * Cell + (N / G - 1) * GroupGap
  return (W - Width) / 2 + slot * Cell + Math.floor(slot / G) * GroupGap
}

// 자리 이동 · 색 · 크기 · 파동 · 글자
const Css = `
.ms-cell{transition:transform .55s ${Ease.color}}
.ms-box{transition:fill .5s ${Ease.color},stroke .5s ${Ease.color},transform .55s ${Ease.pop};transform-box:fill-box;transform-origin:center}
.ms-num{transition:fill .5s ${Ease.color}}
.ms-ring{animation:ms-ring 1.1s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ms-ring{from{opacity:.7;transform:scale(1)}to{opacity:0;transform:scale(1.7)}}
@media (prefers-reduced-motion:reduce){.ms-cell,.ms-box,.ms-num{transition:none}.ms-ring{animation:none;opacity:0}}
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
        const S = cellLook(Kind, Current, Done)
        // 합치는 단계에서만 합친 뒤 순위마다 70ms 씩 늦춘다
        const Delay = F.phase === 'merge' && F.active.includes(id) ? (Slot % F.size) * 70 : 0
        return (
          <g key={id} className="ms-cell" style={{ transform: `translate(${cellX(Row, Slot)}px, ${RowY[Row]}px)`, transitionDelay: `${Delay}ms` }}>
            {Kind === 'current' && !Reduced && <rect key={`r${k}`} className="ms-ring" width={Cell} height={Cell} rx={8} style={{ fill: 'none', stroke: CurStroke, strokeWidth: 2 }} />}
            <rect className="ms-box" width={Cell} height={Cell} rx={8} style={{ fill: S.fill, stroke: S.stroke, strokeWidth: 2, transform: `scale(${S.scale})`, transitionDelay: `${Delay}ms` }} />
            <text className="ms-num" x={Cell / 2} y={Cell / 2 + 5} textAnchor="middle" style={{ fill: S.text, fontSize: 16, fontWeight: 800, pointerEvents: 'none', transitionDelay: `${Delay}ms` }}>
              {V}
            </text>
          </g>
        )
      })}
    </AlgoPanel>
  )
}
