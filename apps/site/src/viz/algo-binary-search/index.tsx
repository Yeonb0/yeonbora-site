// 이분 탐색 : 정렬된 칸에서 가운데를 비교해 답이 없는 쪽 절반을 버린다
import { useMemo } from 'react'
import { AlgoCell, cellCss } from '../AlgoCell'
import { AlgoPanel } from '../AlgoPanel'
import { Accent, color, Ease, Fg, HoldMs, Muted, StepMs, type CellKind } from '../algoTheme'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, pointerCol, type Frame } from './search'

export const Sorted = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 91]

const W = 680
const H = 260
// 칸 크기 · 간격 · 왼쪽 여백 (12칸이 가운데에 오도록)
const Cell = 48
const Gap = 4
const X0 = (W - (Sorted.length * Cell + (Sorted.length - 1) * Gap)) / 2
const CellY = 110
const colX = (i: number) => X0 + i * (Cell + Gap)

// 색 · 크기 · 자리 이동 · 파동 · 글자 나타남
const Css = `${cellCss('bs')}
.bs-ptr{transition:transform .55s ${Ease.color},opacity .4s ${Ease.color}}
@media (prefers-reduced-motion:reduce){.bs-ptr{transition:none}}
`

type Labels = { lo: string; hi: string; mid: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { lo: L.lo ?? '', hi: L.hi ?? '', mid: L.mid ?? '' }
}

function Inner({ values, target }: VizProps & { target: number }) {
  const Speed = Number(values.speed) || 1
  const Current = color(values.current, Accent.current)
  const Done = color(values.done, Accent.done)
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => frames(Sorted, target), [target])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Frames.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const F = Frames[k]
  const Found = F.end && F.cmp === 'equal'

  const kindOf = (i: number): CellKind => {
    if (Found) return i === F.mid ? 'done' : 'out'
    if (F.end) return 'out'
    if (i === F.mid) return 'current'
    return i >= F.lo && i <= F.hi ? 'range' : 'out'
  }

  // lo · hi 가 칸 밖이면 (빈 범위) 숨긴다
  const Valid = F.lo <= F.hi && F.lo >= 0 && F.hi < Sorted.length
  const ptr = (name: 'lo' | 'hi' | 'mid', y: number, on: boolean, fill: string) => (
    <g className="bs-ptr" style={{ transform: `translateX(${colX(pointerCol(Frames, k, name)) + Cell / 2}px)`, opacity: on ? 1 : 0 }} aria-hidden={on ? undefined : true}>
      <text x={0} y={y} textAnchor="middle" style={{ fill, fontSize: 16, fontWeight: 800 }}>
        {Lab[name]}
      </text>
    </g>
  )

  return (
    <AlgoPanel
      label="이분 탐색 진행 그림"
      w={W}
      h={H}
      css={Css}
      caption={caption(F, k, Sorted, target)}
      steps={{ k, last: LastIdx, playing: Steps.playing, dispatch: Steps.dispatch }}
      accent={Done}
    >
      {ptr('mid', 44, F.mid >= 0, Current)}
      {ptr('hi', 70, Valid, Muted)}
      {ptr('lo', 96, Valid, Muted)}
      {Sorted.map((V, i) => {
        const Kind = kindOf(i)
        return (
          <g key={`c${i}`}>
            <AlgoCell x={colX(i)} y={CellY} size={Cell} kind={Kind} value={V} ring={Kind === 'current'} k={k} reduced={Reduced} current={Current} done={Done} className="bs-cell" prefix="bs">
              <text x={colX(i) + Cell / 2} y={CellY + Cell + 24} textAnchor="middle" style={{ fill: Found && i === F.mid ? Fg : Muted, fontSize: 14 }}>
                {i}
              </text>
            </AlgoCell>
          </g>
        )
      })}
    </AlgoPanel>
  )
}

export default function BinarySearch({ values }: VizProps) {
  const Target = Number(values.target) || 72
  // target 이 바뀌면 처음부터 다시 재생한다
  return <Inner key={Target} values={values} target={Target} />
}
