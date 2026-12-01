// byte stuffing : data 의 7E · 7D 가 7D 5E · 7D 5D 로 바뀌어 나가고, 수신 측이 원래대로 복원한다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { Esc, Flag, frames, parseBytes, type Frame } from './stuff'

const CellW = 34
const CellH = 30
const Gap = 4
const Pad = 16
const LabelW = 78
const StepMs = 700
const HoldMs = 2200
const Mono = 'ui-monospace, monospace'

// 읽는 자리는 포인트 남색, flag 는 남색 채움, 바꿔 쓴 byte 는 강조 색 (config accent)
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: Navy, navyText: Reading } = Role

type Labels = { input: string; output: string; restore: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { input: L.input ?? '', output: L.output ?? '', restore: L.restore ?? '' }
}

// 장면 설명 한 줄
function describe(F: Frame, Bytes: string[], last: boolean): string {
  const b = F.inPos >= 0 ? Bytes[F.inPos] : ''
  switch (F.kind) {
    case 'start':
      return `flag ${Flag} 가 frame 의 처음과 끝`
    case 'flag':
      return `frame 시작 : flag ${Flag}`
    case 'copy':
      return `${b} 는 그대로`
    case 'esc':
    case 'code':
      return `data 의 ${b} → ${Esc} ${b === Flag ? '5E' : '5D'}`
    case 'endflag':
      return `frame 끝 : flag ${Flag}`
    case 'restore': {
      const Out = F.out.slice(F.rxFrom, F.rxFrom + F.rxLen).map((o) => o.byte)
      return Out.length === 2 ? `${Out.join(' ')} → ${b}${last ? ' · 보낸 data 와 같음' : ''}` : `${b} 그대로${last ? ' · 보낸 data 와 같음' : ''}`
    }
  }
}

export default function ByteStuffing({ values }: VizProps) {
  const Text = String(values.input ?? '')
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Bytes = useMemo<string[]>(() => {
    try {
      return parseBytes(Text)
    } catch {
      return []
    }
  }, [Text])
  const Frames = useMemo<Frame[]>(() => (Bytes.length ? frames(Bytes) : []), [Bytes])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Frames.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const F = Frames[k]
  const Final = Frames[LastIdx]
  const Cols = Math.max(Bytes.length, Final.out.length)
  const W = Pad * 2 + LabelW + Cols * (CellW + Gap) - Gap
  const cellX = (i: number) => Pad + LabelW + i * (CellW + Gap)
  const RowIn = Pad
  const RowOut = RowIn + CellH + 26
  const RowRx = RowOut + CellH + 26
  const RowEv = RowRx + CellH + 24
  const H = RowEv + 14 + Pad
  const Restoring = F.kind === 'restore'
  const OutNewest = F.out.length - 1
  const ReadIn = F.kind === 'restore' || F.kind === 'start' || F.kind === 'flag' || F.kind === 'endflag' ? -1 : F.inPos
  const Done = F.kind === 'restore' ? -1 : F.inPos

  const cellText = (x: number, y: number, s: string, fill: string, size = 13) => (
    <text x={x} y={y} fill={fill} fontSize={size} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
      {s}
    </text>
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`byte stuffing. ${Lab.input} ${Bytes.join(' ')} → ${Lab.output} ${Final.out.map((o) => o.byte).join(' ')}. ${describe(F, Bytes, k === LastIdx)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {[
          [Lab.input, RowIn],
          [Lab.output, RowOut],
          [Lab.restore, RowRx],
        ].map(([t, y]) => (
          <text key={String(y)} x={Pad} y={Number(y) + CellH / 2} fill={Dim} fontSize={12} dominantBaseline="middle">
            {t}
          </text>
        ))}

        {/* 보낼 data : 읽는 byte 는 남색 테두리, 읽은 byte 는 흐리게 */}
        {Bytes.map((b, i) => {
          const Now = i === ReadIn
          const Past = Done >= 0 && i < Done
          return (
            <g key={`in${i}`} style={{ opacity: Past ? 0.45 : 1, transition: T }}>
              <rect x={cellX(i)} y={RowIn} width={CellW} height={CellH} rx={4} fill="none" strokeWidth={Now ? 2.5 : 1} style={{ stroke: Now ? Reading : Line, transition: T }} />
              {cellText(cellX(i) + CellW / 2, RowIn + CellH / 2 + 1, b, b === Flag || b === Esc ? Reading : Fg)}
            </g>
          )
        })}

        {/* 전송 : flag · data · 바꿔 쓴 byte, 새로 붙는 칸은 나타난다 */}
        {F.out.map((o, i) => {
          const Special = o.kind === 'esc' || o.kind === 'code'
          const Flagged = o.kind === 'flag'
          const Reads = Restoring && i >= F.rxFrom && i < F.rxFrom + F.rxLen
          const Newest = !Restoring && i === OutNewest
          return (
            <g key={`out${i}`} className={FadeInClass}>
              <rect x={cellX(i)} y={RowOut} width={CellW} height={CellH} rx={4} strokeWidth={Newest || Reads ? 2.5 : 1} style={{ fill: Special ? Accent : Flagged ? Navy : 'transparent', stroke: Reads ? Reading : Special ? Accent : Flagged ? Navy : Newest ? Primary : Line, transition: T }} />
              {cellText(cellX(i) + CellW / 2, RowOut + CellH / 2 + 1, o.byte, Special ? OnAccent : Fg)}
            </g>
          )
        })}

        {/* 수신 복원 : 7D 5E → 7E 처럼 두 칸이 한 칸으로 */}
        {F.rx.map((b, i) => {
          const FromPair = Bytes[i] === Flag || Bytes[i] === Esc
          const Newest = i === F.rx.length - 1
          return (
            <g key={`rx${i}`} className={FadeInClass}>
              <rect x={cellX(i)} y={RowRx} width={CellW} height={CellH} rx={4} strokeWidth={Newest ? 2.5 : 1} style={{ fill: 'transparent', stroke: FromPair ? Accent : Newest ? Primary : Line, transition: T }} />
              {cellText(cellX(i) + CellW / 2, RowRx + CellH / 2 + 1, b, Fg)}
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(F, Bytes, k === LastIdx)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
