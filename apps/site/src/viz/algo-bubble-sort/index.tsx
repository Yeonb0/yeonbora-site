// 버블 정렬 : 이웃한 두 막대를 비교해 틀리면 바꾸고, 한 바퀴마다 가장 큰 막대가 끝에 놓인다
import { useMemo } from 'react'
import { AlgoPanel } from '../AlgoPanel'
import { Accent, cellLook, color, Ease, Faint, Fg, HoldMs, QueueText, StepMs, type CellKind } from '../algoTheme'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, Start, type Frame } from './bubble'

const W = 680
const H = 300
// 막대 너비 · 자리 간격 · 값 1 당 높이 · 바닥선
const BarW = 64
const Pitch = 84
const Unit = 34
const Base = 250
const X0 = (W - ((Start.length - 1) * Pitch + BarW)) / 2
const slotX = (i: number) => X0 + i * Pitch

// 색 · 자리 이동 (값으로 key 를 잡아 transform 이 전환된다)
const Css = `
.bb-bar{transition:fill .5s ${Ease.color},stroke .5s ${Ease.color}}
.bb-item{transition:transform .55s ${Ease.color}}
.bb-num{transition:fill .5s ${Ease.color}}
@media (prefers-reduced-motion:reduce){.bb-bar,.bb-item,.bb-num{transition:none}}
`

export default function BubbleSort({ values }: VizProps) {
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

  const kindOf = (i: number): CellKind => {
    if (i >= F.sortedFrom) return 'done'
    return F.j >= 0 && (i === F.j || i === F.j + 1) ? 'current' : 'idle'
  }

  return (
    <AlgoPanel
      label="버블 정렬 진행 그림"
      w={W}
      h={H}
      css={Css}
      caption={caption(F, k)}
      steps={{ k, last: LastIdx, playing: Steps.playing, dispatch: Steps.dispatch }}
      accent={Done}
    >
      {Start.map((V) => {
        const i = F.Order.indexOf(V)
        const Kind = kindOf(i)
        const S = cellLook(Kind, Current, Done)
        // 막대 밖 (판 위) 글자라 칸 안 글자색 대신 어두운 판에서 보이는 색을 쓴다
        const Label = Kind === 'current' ? QueueText : Kind === 'done' ? Fg : Faint
        return (
          <g key={V} className="bb-item" style={{ transform: `translateX(${slotX(i)}px)` }}>
            <rect className="bb-bar" x={0} y={Base - V * Unit} width={BarW} height={V * Unit} rx={8} style={{ fill: S.fill, stroke: S.stroke, strokeWidth: 2 }} />
            <text className="bb-num" x={BarW / 2} y={Base + 28} textAnchor="middle" style={{ fill: Label, fontSize: 20, fontWeight: 800 }}>
              {V}
            </text>
          </g>
        )
      })}
    </AlgoPanel>
  )
}
