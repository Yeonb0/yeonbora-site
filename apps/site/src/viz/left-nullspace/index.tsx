// [A | I] → [R | E] : 행 연산을 한 단계씩 보여 주고, 끝에서 R 의 0 행과 E 의 마지막 (m - r) 행을 함께 강조
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { frames, NoteA, NoteSteps, rank, split } from './ops'

const Cell = 34
const Gap = 3
const Pad = 16
const Split = 14
const TopH = 58
const StepMs = 1600
const HoldMs = 2600

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { start: string; end: string; zero: string; left: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { start: L.start ?? '', end: L.end ?? '', zero: L.zero ?? '', left: L.left ?? '' }
}

export default function LeftNullspace({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 460
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo(() => frames(NoteA, NoteSteps), [])
  // 마지막 장면 하나를 더 두어 왼쪽 영공간을 강조
  const Count = Frames.length + 1
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Count - 1)
  const Final = k === Count - 1
  const F = Frames[Math.min(k, Frames.length - 1)]

  const m = NoteA.length
  const n = NoteA[0].length
  const { R } = split(Frames[Frames.length - 1].M, n)
  const r = rank(R)
  const Pivots = R.slice(0, r).map((row) => row.findIndex((v) => v !== 0))
  const IsRref = k >= Frames.length - 1

  const colX = (j: number) => Pad + j * (Cell + Gap) + (j >= n ? Split : 0)
  const rowY = (i: number) => TopH + i * (Cell + Gap)
  const W = colX(n + m - 1) + Cell + Pad
  const H = rowY(m - 1) + Cell + 60

  const T = tween(Reduced, tweenMs(StepMs, Speed))
  const Title = k === 0 ? Lab.start : Final ? Lab.end : F.ops.join(' , ')
  const LeftTitle = IsRref ? 'R' : 'A'
  const RightTitle = IsRref ? 'E' : 'I'

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.start} → ${Lab.end}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(tweenMs(StepMs, Speed))}</style>
        <text key={`t${k}`} className={FadeInClass} x={W / 2} y={18} fill={Fg} fontSize={14} textAnchor="middle" fontFamily="ui-monospace, monospace">
          {Title}
        </text>
        <text x={(colX(0) + colX(n - 1) + Cell) / 2} y={TopH - 22} fill={Dim} fontSize={13} textAnchor="middle">
          {LeftTitle}
        </text>
        <text x={(colX(n) + colX(n + m - 1) + Cell) / 2} y={TopH - 22} fill={Dim} fontSize={13} textAnchor="middle">
          {RightTitle}
        </text>
        {IsRref &&
          Array.from({ length: n }, (_, j) => (
            <text key={`pf${j}`} x={colX(j) + Cell / 2} y={TopH - 6} fill={Pivots.includes(j) ? Primary : Dim} fontSize={11} textAnchor="middle">
              {Pivots.includes(j) ? 'p' : 'f'}
            </text>
          ))}
        <line x1={colX(n) - Split / 2 - Gap / 2} y1={TopH - 4} x2={colX(n) - Split / 2 - Gap / 2} y2={rowY(m - 1) + Cell + 4} stroke={Line} />

        {F.M.map((row, i) => {
          const Changed = !Final && F.changed.includes(i)
          const Lit = Final && i >= r
          return row.map((v, j) => {
            const Left = j < n
            const Fill = Lit ? (Left ? 'none' : Accent) : 'none'
            const Stroke = Lit ? Accent : Changed ? Navy : IsRref && Left && Pivots[i] === j ? Primary : Line
            return (
              <g key={`c${i}-${j}`}>
                <rect x={colX(j)} y={rowY(i)} width={Cell} height={Cell} rx={4} strokeWidth={Changed || Lit ? 2 : 1} style={{ fill: Fill === 'none' ? 'transparent' : Fill, stroke: Stroke, transition: T }} />
                <text key={`v${v}`} className={FadeInClass} x={colX(j) + Cell / 2} y={rowY(i) + Cell / 2 + 1} style={{ fill: Lit && !Left ? OnAccent : Changed ? NavyText : Fg, transition: T }} fontSize={15} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
                  {v}
                </text>
              </g>
            )
          })
        })}

        {Final && (
          <g className={FadeInClass}>
            <text x={W / 2} y={rowY(m - 1) + Cell + 22} fill={Accent} fontSize={12} textAnchor="middle">
              {Lab.zero}
            </text>
            <text x={W / 2} y={rowY(m - 1) + Cell + 42} fill={Accent} fontSize={12} textAnchor="middle">
              {Lab.left}
            </text>
          </g>
        )}
      </svg>
      <StepControls k={k} last={Count - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
