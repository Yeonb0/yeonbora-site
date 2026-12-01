// Hamming distance : 두 codeword 를 위아래로 두고 자리마다 비교해, 다른 칸 (XOR 이 1) 의 수를 센다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { frames, type Frame } from './distance'

const Cell = 36
const Gap = 4
const Pad = 16
const LabelW = 92
const MinW = 340
const StepMs = 800
const HoldMs = 2200
const Mono = 'ui-monospace, monospace'

// 다른 칸은 포인트 노랑, 지금 비교하는 자리는 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: Reading } = Role

type Labels = { a: string; b: string; xor: string; dist: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { a: L.a ?? '', b: L.b ?? '', xor: L.xor ?? '', dist: L.dist ?? '' }
}

export default function HammingDistance({ values }: VizProps) {
  const A = String(values.a ?? '')
  const B = String(values.b ?? '')
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 440
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => {
    try {
      return frames(A, B)
    } catch {
      return []
    }
  }, [A, B])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Frames.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const F = Frames[k]
  const N = A.length
  const Content = LabelW + N * (Cell + Gap) - Gap
  const W = Math.max(MinW, Content + Pad * 2)
  const X0 = (W - Content) / 2 + LabelW
  const cellX = (i: number) => X0 + i * (Cell + Gap)
  const RowA = Pad + 6
  const RowB = RowA + Cell + 10
  const RowX = RowB + Cell + 18
  const RowEv = RowX + Cell + 30
  const H = RowEv + 14 + Pad
  const Scanning = F.kind === 'scan'
  const Done = F.kind === 'done'
  // 마커는 한 칸씩 미끄러진다 (시작 · 끝에서는 숨김)
  const MarkX = cellX(Math.max(F.pos, 0)) - 3
  const Describe = (): string => {
    if (F.kind === 'start') return '두 codeword 사이 다른 bit 의 수'
    if (F.kind === 'scan') return F.xor[F.pos] === '1' ? `${F.pos + 1} 번째 다름 → d = ${F.count}` : `${F.pos + 1} 번째 같음`
    return `XOR 의 1 → ${Lab.dist} ${F.count} 개 : d = ${F.count}`
  }

  const bitCell = (s: string, row: number, i: number, key: string) => {
    const Diff = i <= F.pos && A[i] !== B[i]
    return (
      <g key={`${key}${i}`}>
        <rect x={cellX(i)} y={row} width={Cell} height={Cell} rx={4} fill="none" strokeWidth={Diff ? 2.5 : 1} style={{ stroke: Diff ? Point : Line, transition: T }} />
        <text x={cellX(i) + Cell / 2} y={row + Cell / 2 + 1} fill={Fg} fontSize={17} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
          {s[i]}
        </text>
      </g>
    )
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hamming distance ${A} ${B}. ${Describe()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {[
          [Lab.a, RowA],
          [Lab.b, RowB],
          [Lab.xor, RowX],
        ].map(([t, y]) => (
          <text key={String(y)} x={X0 - 12} y={Number(y) + Cell / 2} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
            {t}
          </text>
        ))}

        {A.split('').map((_, i) => bitCell(A, RowA, i, 'a'))}
        {B.split('').map((_, i) => bitCell(B, RowB, i, 'b'))}

        {/* 지금 비교하는 자리 */}
        {Scanning && (
          <g style={{ transform: `translate(${MarkX}px, 0px)`, transition: T }}>
            <rect x={0} y={RowA - 4} width={Cell + 6} height={RowB + Cell - RowA + 8} rx={8} fill="none" stroke={Reading} strokeWidth={2} />
          </g>
        )}

        {/* XOR : 비교를 마친 자리부터 나타난다, 1 은 노랑 */}
        {F.xor.split('').map((c, i) => (
          <g key={`x${i}`} className={FadeInClass}>
            <rect x={cellX(i)} y={RowX} width={Cell} height={Cell} rx={4} strokeWidth={1} style={{ fill: c === '1' ? Point : 'transparent', stroke: c === '1' ? Point : Line }} />
            <text x={cellX(i) + Cell / 2} y={RowX + Cell / 2 + 1} fontSize={17} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: c === '1' ? OnPoint : Dim }}>
              {c}
            </text>
          </g>
        ))}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={Done ? Point : Fg} fontSize={Done ? 16 : 14} fontWeight={Done ? 700 : 400} textAnchor="middle" dominantBaseline="middle">
          {Describe()}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
