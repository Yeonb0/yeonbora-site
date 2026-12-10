// 이분 탐색 : 정렬된 칸에서 가운데를 비교해 답이 없는 쪽 절반을 버린다 (시각화 문법 G1)
import { useMemo } from 'react'
import { Grammar, HoldMs, rgba, StepMs, stateLook } from '../algoTheme'
import { Board } from '../grammar/Board'
import { PointerChip } from '../grammar/PointerChip'
import { Stage } from '../grammar/Stage'
import { ManualMs, tweenMs } from '../motion'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { layout } from './layout'
import { cellState, frames, midCol, type Frame } from './search'

export const Sorted = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 91]
const N = Sorted.length
const clampI = (i: number) => Math.min(N - 1, Math.max(0, i))

function Scene({ Fs, k, w }: { Fs: Frame[]; k: number; w: number }) {
  const L = layout(w, N)
  const F = Fs[k]
  const Bottom = L.top + L.c
  const Live = F.lo <= F.hi && !F.end
  // 범위 띠 : 선 없는 면은 scaleX, 괄호는 translateX
  const BandL = L.left(clampI(F.lo)) - 5
  const BandR = L.left(clampI(F.hi)) + L.c + 5
  const BandX = Live ? BandL : (BandL + BandR) / 2
  const BandW = Live ? BandR - BandL : 1
  const Bracket = (x: number, d: string) => (
    <path className="vg-mv" d={d} style={{ fill: 'none', stroke: Grammar.primary, strokeWidth: 1.6, transform: `translateX(${x}px)`, opacity: Live ? 1 : 0 }} />
  )
  const Mid = midCol(Fs, k)
  return (
    <g>
      <rect className="vg-mv vg-band" x={0} y={L.top - 8} width={1} height={L.c + 16} style={{ fill: rgba(Grammar.primary, 0.1), transform: `translateX(${BandX}px) scaleX(${BandW})`, opacity: Live ? 1 : 0 }} />
      {Bracket(BandL, `M7 ${L.top - 8}H0V${Bottom + 8}H7`)}
      {Bracket(BandR, `M-7 ${L.top - 8}H0V${Bottom + 8}H-7`)}
      {Sorted.map((V, i) => {
        const S = stateLook(cellState(F, i))
        return (
          <g key={i}>
            <g className="vg-fd" style={{ opacity: S.opacity }}>
              <rect className="bs-cell" x={L.left(i)} y={L.top} width={L.c} height={L.c} rx={8} style={{ fill: S.fill, stroke: S.stroke, strokeWidth: S.strokeWidth }} />
              <text x={L.cx(i)} y={L.top + L.c / 2 + L.font * 0.36} textAnchor="middle" style={{ fill: S.text, fontSize: L.font, fontWeight: 800 }}>
                {V}
              </text>
            </g>
            <text x={L.cx(i)} y={Bottom + 15} textAnchor="middle" style={{ fill: Grammar.dim, fontSize: L.idxFont, fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>
              {i}
            </text>
          </g>
        )
      })}
      {/* 줄 고정 : mid 위, lo 한 줄 아래, hi 두 줄 아래. hi 선이 lo 칩 뒤로 가게 hi 를 먼저 */}
      <PointerChip name="hi" x={L.cx(clampI(F.hi))} row={2} top={L.top} bottom={Bottom} lead={F.lead === 'hi'} shown />
      <PointerChip name="lo" x={L.cx(clampI(F.lo))} row={1} top={L.top} bottom={Bottom} lead={F.lead === 'lo'} shown />
      <PointerChip name="mid" x={L.cx(Mid)} row={-1} top={L.top} bottom={Bottom} lead={F.lead === 'cell'} shown={F.mid >= 0} />
    </g>
  )
}

function Inner({ values, target }: VizProps & { target: number }) {
  const Speed = Number(values.speed) || 1
  const Loop = values.loop !== false
  const Reduced = useReducedMotion()
  const Fs = useMemo(() => frames(Sorted, target), [target])
  const Steps = useSteps(Fs.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Fs.length - 1)
  const F = Fs[k]
  const Ms = Reduced ? 0 : Steps.playing ? tweenMs(StepMs, Speed) : ManualMs
  const Legend = (['lead', 'found', 'cand', 'gone'] as const).filter((s) => Sorted.some((_, i) => cellState(F, i) === s))
  return (
    <Board
      label="이분 탐색"
      frames={Fs}
      k={k}
      playing={Steps.playing}
      dispatch={Steps.dispatch}
      ms={Ms}
      stage={<Stage label="이분 탐색 진행 그림" legend={Legend} render={(w) => ({ h: layout(w, N).h, body: <Scene Fs={Fs} k={k} w={w} /> })} />}
    />
  )
}

export default function BinarySearch({ values }: VizProps) {
  const Target = Number(values.target) || 72
  // target 이 바뀌면 처음부터 다시 재생한다
  return <Inner key={Target} values={values} target={Target} />
}
