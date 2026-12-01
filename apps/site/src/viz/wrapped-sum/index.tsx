// wrapped sum : 정해진 bit 수를 넘은 위쪽 bit 가 아래로 돌아와 더해진다 (넘치면 또)
import { useMemo } from 'react'
import { complement as complementOf, toBin, wrapRounds } from '../checksum/checksum'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { wrapFrames, type WrapFrame } from './frames'

const Dp = 26
const Row = 28
const Pad = 16
const MinW = 340
const StepMs = 1200
const HoldMs = 2400
const Mono = 'ui-monospace, monospace'

// 넘친 bit 는 포인트 노랑, bit 수 안쪽은 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = { over: string; low: string; result: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { over: L.over ?? '', low: L.low ?? '', result: L.result ?? '' }
}

export default function WrappedSum({ values }: VizProps) {
  const Bits = Math.round(Number(values.bits) || 4)
  const Value = Math.max(0, Math.round(Number(values.value ?? 36)))
  const WithComp = values.complement !== false
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<WrapFrame[]>(() => wrapFrames(Value, Bits, WithComp), [Value, Bits, WithComp])
  const Wrap = useMemo(() => wrapRounds(Value, Bits), [Value, Bits])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const Prog = easeOut(useSceneTime(k, Ms * 1.6, Reduced))

  const T = tween(Reduced, Ms)
  const F = Frames[k]
  const Rounds = Wrap.Rounds
  const Wd = Math.max(Bits, Value.toString(2).length)
  // 0 행 : 값, 1 행 : 구분 이름, 이어서 한 번 되돌릴 때마다 3 행, 마지막에 complement
  const roundRow = (r: number, n: number) => 2 + 3 * r + n
  const CompRow = 2 + 3 * Rounds.length
  const Last = WithComp ? CompRow : 2 + 3 * Rounds.length - 1
  const Top = 20
  const rowY = (i: number) => Top + i * Row
  const Content = 52 + Wd * Dp
  const W = Math.max(MinW, Content + Pad * 2)
  const X0 = (W - Content) / 2
  const DX = X0 + 36
  const BX = DX + 16
  const H = rowY(Last + 1) + 40
  const Split = F.kind !== 'value'
  const WrapShown = F.kind === 'wrap' ? F.round + 1 : F.kind === 'done' || F.kind === 'complement' ? Rounds.length : 0
  const ValueStr = toBin(Value, Bits)

  const bin = (Str: string, row: number, key: string, o: { color?: string; over?: boolean; bold?: boolean } = {}) =>
    Str.split('').map((c, j) => {
      const Col = Wd - Str.length + j
      const Over = o.over && Split && Str.length - j > Bits
      return (
        <text key={`${key}-${j}`} x={BX + Col * Dp + Dp / 2} y={rowY(row) + Row / 2 + 1} fontSize={20} fontFamily={Mono} fontWeight={o.bold ? 700 : 400} textAnchor="middle" dominantBaseline="middle" style={{ fill: Over ? Point : (o.color ?? Fg), transition: T }}>
          {c}
        </text>
      )
    })
  const dec = (n: number, row: number, key: string, fill: string = Dim) => (
    <text key={key} x={DX} y={rowY(row) + Row / 2 + 1} fill={fill} fontSize={14} textAnchor="end" dominantBaseline="middle">
      {n}
    </text>
  )
  const lineAt = (row: number, key: string) => <line key={key} x1={X0 + 8} y1={rowY(row) + 1} x2={BX + Wd * Dp} y2={rowY(row) + 1} stroke={Line} strokeWidth={1.5} />

  const Describe = (): string => {
    switch (F.kind) {
      case 'value':
        return `${Value} → ${ValueStr}`
      case 'split':
        return `${Bits} bit 를 넘은 ${Rounds[0].hi.toString(2)} : ${Lab.over}`
      case 'wrap': {
        const R = Rounds[F.round]
        return `${Lab.over} ${R.hi.toString(2)} 를 아래 ${Bits} bit 에 더함 → ${R.to}`
      }
      case 'done':
        return Rounds.length ? `${Lab.result} = ${F.result}` : `${Bits} bit 안이라 그대로`
      case 'complement':
        return `1's complement → ${toBin(F.complement, Bits)}`
    }
  }

  // 마지막 결과를 짚는 칸 : 마지막으로 더한 줄 (되돌릴 게 없으면 값 줄)
  const ResRow = Rounds.length ? roundRow(Rounds.length - 1, 2) : 0
  const Finished = F.kind === 'done' || F.kind === 'complement'

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`wrapped sum, ${Value}, ${Bits}-bit. ${Describe()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {dec(Value, 0, 'v', Fg)}
        {bin(ValueStr, 0, 'vb', { over: true })}

        {/* bit 수 안쪽과 넘친 쪽을 가르는 이름 줄 */}
        {Split && Rounds.length > 0 && (
          <g key="names" className={FadeInClass}>
            <line x1={BX + (Wd - Bits) * Dp + 3} y1={rowY(1) - 4} x2={BX + Wd * Dp - 3} y2={rowY(1) - 4} stroke={NavyText} strokeWidth={2} strokeLinecap="round" />
            <text x={BX + (Wd - Bits / 2) * Dp} y={rowY(1) + 8} fill={NavyText} fontSize={12} textAnchor="middle" dominantBaseline="middle">
              {Bits} {Lab.low}
            </text>
            <line x1={BX + 3} y1={rowY(1) - 4} x2={BX + (Wd - Bits) * Dp - 3} y2={rowY(1) - 4} stroke={Point} strokeWidth={2} strokeLinecap="round" />
            <text x={BX + ((Wd - Bits) * Dp) / 2} y={rowY(1) + 8} fill={Point} fontSize={12} textAnchor="middle" dominantBaseline="middle">
              {Lab.over}
            </text>
          </g>
        )}

        {Rounds.slice(0, WrapShown).map((R, i) => {
          const Cur = F.kind === 'wrap' && F.round === i
          const Src = i === 0 ? 0 : roundRow(i - 1, 2)
          const HiStr = R.hi.toString(2)
          const E = Cur ? Prog : 1
          return (
            <g key={`w${i}`}>
              <g className={FadeInClass}>
                {dec(R.lo, roundRow(i, 0), `lo${i}`)}
                {bin(toBin(R.lo, Bits), roundRow(i, 0), `lb${i}`)}
                <text x={BX + (Wd - HiStr.length) * Dp - 2} y={rowY(roundRow(i, 1)) + Row / 2 + 1} fill={Dim} fontSize={16} textAnchor="end" dominantBaseline="middle">
                  +
                </text>
                {dec(R.hi, roundRow(i, 1), `hd${i}`)}
              </g>
              <g style={{ transform: `translate(${-Dp * Bits * (1 - E)}px, ${-(roundRow(i, 1) - Src) * Row * (1 - E)}px)` }}>{bin(HiStr, roundRow(i, 1), `hb${i}`, { color: Point })}</g>
              <g className={FadeInClass}>
                {lineAt(roundRow(i, 2), `lr${i}`)}
                {dec(R.to, roundRow(i, 2), `rd${i}`, Fg)}
                {bin(toBin(R.to, Bits), roundRow(i, 2), `rb${i}`, { over: true })}
              </g>
            </g>
          )
        })}

        {/* 결과 : 마지막 줄의 bit 수 안쪽을 남색 테두리로 */}
        {Finished && (
          <rect key="res" className={FadeInClass} x={BX + (Wd - Bits) * Dp - 2} y={rowY(ResRow) + 1} width={Bits * Dp + 4} height={Row - 2} rx={6} fill="none" stroke={NavyText} strokeWidth={2} />
        )}

        {F.kind === 'complement' && (
          <g key="comp" className={FadeInClass}>
            <rect x={BX + (Wd - Bits) * Dp - 2} y={rowY(CompRow) + 1} width={Bits * Dp + 4} height={Row - 2} rx={6} style={{ fill: Point }} />
            {dec(F.complement, CompRow, 'cd', Fg)}
            {bin(toBin(complementOf(F.result, Bits), Bits), CompRow, 'cb', { color: OnPoint, bold: true })}
          </g>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={H - 22} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Describe()}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
