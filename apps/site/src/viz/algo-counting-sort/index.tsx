// 계수 정렬 : 값별로 세고 누적합으로 바꾼 뒤 뒤에서부터 제자리에 놓는다
import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { AlgoCell, cellCss } from '../AlgoCell'
import { AlgoPanel } from '../AlgoPanel'
import { Accent, color, CurStroke, Ease, HoldMs, Ink, Muted, StepMs, type CellKind } from '../algoTheme'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, MaxValue, Start, type Frame } from './counting'

const W = 680
const H = 340
const Cell = 48
const Gap = 4
const rowX0 = (n: number) => (W - (n * Cell + (n - 1) * Gap)) / 2
const AX0 = rowX0(Start.length)
const CX0 = rowX0(MaxValue + 1)
const AY = 60
const CY = 170
const BY = 280
const Chip = 32
const aX = (i: number) => AX0 + i * (Cell + Gap)
const cX = (v: number) => CX0 + v * (Cell + Gap)

// 색 · 크기 · 날아가는 칩 · 도착 때 숫자 pop · 파동
const Css = `${cellCss('cs', ['cs-in', 'cs-count', 'cs-out'])}
@keyframes cs-fly{from{opacity:1;transform:translate(var(--fx),var(--fy))}to{opacity:1;transform:translate(var(--tx),var(--ty))}}
.cs-pop{animation:cs-pop .5s ${Ease.pop} .6s backwards;transform-box:fill-box;transform-origin:center}
@keyframes cs-pop{0%{transform:scale(1)}50%{transform:scale(1.45)}100%{transform:scale(1)}}
.cs-land{animation:cs-land .4s ${Ease.color} .6s backwards}
@keyframes cs-land{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.cs-pop,.cs-land{animation:none}}
`

type Labels = { input: string; count: string; output: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { input: L.input ?? '', count: L.count ?? '', output: L.output ?? '' }
}

export default function CountingSort({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Current = color(values.current, Accent.current)
  const Done = color(values.done, Accent.done)
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => frames(Start, MaxValue), [])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Frames.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const F = Frames[k]
  const Moving = F.phase === 'count' || F.phase === 'place'
  const V = Moving ? Start[F.i] : -1

  const inKind = (i: number): CellKind => {
    if (F.phase === 'prefix' || F.phase === 'end') return 'out'
    if (F.phase === 'count') return i === F.i ? 'current' : i < F.i ? 'out' : 'idle'
    if (F.phase === 'place') return i === F.i ? 'current' : i > F.i ? 'out' : 'idle'
    return 'idle'
  }

  // 날아가는 칩 : 출발은 A 칸, 도착은 C[v] (세기) 또는 B[to] (놓기)
  const chipStyle = (): CSSProperties => {
    const Tx = F.phase === 'count' ? cX(V) : aX(F.to)
    const Ty = F.phase === 'count' ? CY : BY
    const p = (n: number) => `${n}px`
    return {
      opacity: 0,
      animation: `cs-fly .6s ${Ease.color}`,
      '--fx': p(aX(F.i) + (Cell - Chip) / 2),
      '--fy': p(AY + (Cell - Chip) / 2),
      '--tx': p(Tx + (Cell - Chip) / 2),
      '--ty': p(Ty + (Cell - Chip) / 2),
    } as CSSProperties
  }

  const rowLabel = (text: string, y: number) => (
    <text x={AX0 - 20} y={y + Cell / 2 + 6} textAnchor="end" style={{ fill: Muted, fontSize: 18, fontWeight: 800 }}>
      {text}
    </text>
  )

  return (
    <AlgoPanel
      label="계수 정렬 진행 그림"
      w={W}
      h={H}
      css={Css}
      caption={caption(F, k, Start)}
      steps={{ k, last: LastIdx, playing: Steps.playing, dispatch: Steps.dispatch }}
      accent={Done}
    >
      {rowLabel(Lab.input, AY)}
      {rowLabel(Lab.count, CY)}
      {rowLabel(Lab.output, BY)}
      {Start.map((Val, i) => {
        const Kind = inKind(i)
        return (
          <g key={`a${i}`}>
            <AlgoCell x={aX(i)} y={AY} size={Cell} kind={Kind} value={Val} ring={Kind === 'current'} k={k} reduced={Reduced} current={Current} done={Done} className="cs-in" prefix="cs">
              <text x={aX(i) + Cell / 2} y={AY - 8} textAnchor="middle" style={{ fill: Muted, fontSize: 14 }}>
                {i}
              </text>
            </AlgoCell>
          </g>
        )
      })}
      {F.Count.map((N, v) => {
        // 이번 단계에 칩이 닿는 C 칸의 숫자만 단계마다 다시 그려 pop 을 한 번 돌린다
        const Pop = Moving && !Reduced && v === V
        return (
          <g key={`c${v}`}>
            <AlgoCell
              x={cX(v)}
              y={CY}
              size={Cell}
              kind={F.phase === 'prefix' ? 'range' : 'idle'}
              value={N}
              k={k}
              reduced={Reduced}
              current={Current}
              done={Done}
              className="cs-count"
              prefix="cs"
              numKey={Pop ? `n${v}-${k}` : `n${v}`}
              numClass={Pop ? 'cs-pop' : undefined}
              numOpacity={1}
            >
              <text x={cX(v) + Cell / 2} y={CY + Cell + 20} textAnchor="middle" style={{ fill: Muted, fontSize: 14 }}>
                {v}
              </text>
            </AlgoCell>
          </g>
        )
      })}
      {F.Out.map((Val, j) => {
        // 이번 단계에 새로 채워진 B 칸 : 칩이 닿은 뒤 값과 색이 나타난다
        const Fresh = Val !== null && !Reduced && F.phase === 'place' && F.to === j
        return (
          <g key={`b${j}`}>
            <AlgoCell
              x={aX(j)}
              y={BY}
              size={Cell}
              kind={Val === null ? 'idle' : 'done'}
              value={Val ?? ''}
              k={k}
              reduced={Reduced}
              current={Current}
              done={Done}
              className="cs-out"
              prefix="cs"
              delayMs={Fresh ? 600 : 0}
              numKey={Fresh ? `b${j}-${k}` : `b${j}`}
              numClass={Fresh ? 'cs-land' : undefined}
              numOpacity={Val === null ? 0 : 1}
            >
              <text x={aX(j) + Cell / 2} y={BY - 8} textAnchor="middle" style={{ fill: Muted, fontSize: 14 }}>
                {j}
              </text>
            </AlgoCell>
          </g>
        )
      })}
      {Moving && !Reduced && (
        <g key={`chip${k}`} className="cs-chip" style={chipStyle()} aria-hidden>
          <rect width={Chip} height={Chip} rx={8} style={{ fill: Current, stroke: CurStroke, strokeWidth: 2 }} />
          <text x={Chip / 2} y={Chip / 2 + 6} textAnchor="middle" style={{ fill: Ink, fontSize: 18, fontWeight: 800 }}>
            {V}
          </text>
        </g>
      )}
    </AlgoPanel>
  )
}
