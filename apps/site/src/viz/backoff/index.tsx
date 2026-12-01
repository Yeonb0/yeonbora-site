// Binary Exponential Backoff : 충돌마다 K 가 하나 늘어 0 ~ 2^K-1 범위가 두 배가 되고, 그 안에서 뽑은 R 만큼 기다린다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { backoffScenes, KMax, type Round, backoffRounds } from './backoff'

const W = 440
const Pad = 16
const BarW = W - Pad * 2
const RowH = 44
const BarH = 16
const MaxRows = 5
const StepMs = 1100
const HoldMs = 2400
// 칸을 하나씩 그릴 수 있는 최대 칸 수
const MaxCells = 32

// 지금 뽑힌 R 칸은 포인트 노랑, 대기 막대는 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { range: string; wait: string; none: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { range: L.range ?? '', wait: L.wait ?? '', none: L.none ?? '' }
}

export default function Backoff({ values }: VizProps) {
  const Collisions = Math.round(Number(values.collisions) || 4)
  const Seed = Math.round(Number(values.seed) || 2)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo(() => backoffScenes(Collisions, Seed), [Collisions, Seed])
  const Rounds = useMemo<Round[]>(() => backoffRounds(Collisions, Seed).Rounds, [Collisions, Seed])
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Scenes.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)

  const S = Scenes[k]
  const Cur = S.round
  const First = Math.max(1, Cur - MaxRows + 1)
  const Shown = Rounds.filter((r) => r.k >= First && r.k <= Cur)
  const CurRound = Rounds[Cur - 1]
  const Drawn = S.kind === 'draw' || S.kind === 'success'
  const WaitTop = Pad + MaxRows * RowH + 6
  const CapY = WaitTop + 44
  const H = CapY + 22 + Pad
  const Mono = 'ui-monospace, monospace'

  const caption = (): string => {
    switch (S.kind) {
      case 'range':
        return `충돌 ${Cur} → K = ${Cur} · 범위 0 ~ ${CurRound.max}`
      case 'draw':
        return `R = ${CurRound.r} 을 뽑음 → ${CurRound.r === 0 ? Lab.none : `T × ${CurRound.r} 초 대기`}`
      case 'success':
        return '대기 후 다시 보냄 → 성공'
      case 'giveup':
        return `K > ${KMax} → 포기 · 상위 layer 에 위임`
    }
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Binary Exponential Backoff. ${caption()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {Shown.map((r) => {
          const Idx = r.k - First
          // 지금 줄은 가득, 앞 줄은 반씩 줄어든다
          const F = 2 ** (r.k - Cur)
          const IsCur = r.k === Cur
          const Cells = r.max + 1
          const ShowR = r.k < Cur || (IsCur && Drawn)
          const Fresh = IsCur && S.kind === 'range'
          const CellW = BarW / Cells
          return (
            <g key={r.k} className={Fresh ? FadeInClass : undefined} style={{ transform: `translate(0px, ${Pad + Idx * RowH}px)`, transition: T }}>
              <text x={Pad} y={10} fontSize={12} fontFamily={Mono} style={{ fill: IsCur ? Fg : Dim, transition: T }}>
                K = {r.k}
              </text>
              <text x={W - Pad} y={10} fontSize={12} fontFamily={Mono} textAnchor="end" style={{ fill: IsCur ? NavyText : Dim, transition: T }}>
                {Lab.range} 0 ~ 2^{r.k}-1 = {r.max}
              </text>
              <g transform={`translate(${Pad} 16)`}>
                <g style={{ transform: `scaleX(${F})`, transformOrigin: 'left center', transformBox: 'fill-box', transition: T }}>
                  <rect x={0} y={0} width={BarW} height={BarH} rx={3} fill="none" strokeWidth={IsCur ? 2 : 1} style={{ stroke: IsCur ? Navy : Line, transition: T }} />
                  {Cells <= MaxCells &&
                    Array.from({ length: Cells - 1 }, (_, i) => <line key={i} x1={(i + 1) * CellW} x2={(i + 1) * CellW} y1={0} y2={BarH} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: Line }} />)}
                  {ShowR && (
                    <rect className={IsCur ? FadeInClass : undefined} x={Math.min(r.r * CellW, BarW - Math.max(CellW, 3))} y={0} width={Math.max(CellW, 3)} height={BarH} rx={2} style={{ fill: IsCur ? Point : Dim, transition: T }} />
                  )}
                </g>
              </g>
              {ShowR && (
                <text x={Pad + 6} y={BarH + 29} fontSize={11} fontFamily={Mono} style={{ fill: IsCur ? Point : Dim, transition: T }}>
                  R = {r.r}
                </text>
              )}
            </g>
          )
        })}

        {/* 대기 : 뽑은 R 만큼의 길이 (현재 범위 대비) */}
        {CurRound && Drawn && (
          <g className={FadeInClass} key={`w${Cur}`} transform={`translate(${Pad} ${WaitTop})`}>
            <text x={0} y={10} fill={NavyText} fontSize={12}>
              {Lab.wait}
            </text>
            <rect x={0} y={16} width={BarW} height={14} rx={3} fill="none" stroke={Line} strokeWidth={1} />
            {CurRound.r > 0 && <rect x={0} y={16} width={(CurRound.r / (CurRound.max + 1)) * BarW} height={14} rx={3} fill={Navy} />}
            {CurRound.r === 0 && (
              <text x={6} y={27} fill={Dim} fontSize={11}>
                {Lab.none}
              </text>
            )}
          </g>
        )}

        {S.kind === 'giveup' && (
          <g className={FadeInClass} key="giveup">
            <rect x={Pad} y={WaitTop + 4} width={BarW} height={28} rx={6} fill={Point} />
            <text x={W / 2} y={WaitTop + 19} fill={OnPoint} fontSize={13} textAnchor="middle" dominantBaseline="middle">
              K &gt; K_max = {KMax}
            </text>
          </g>
        )}

        <text key={`c${k}`} className={FadeInClass} x={W / 2} y={CapY + 8} fill={S.kind === 'giveup' ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {caption()}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
