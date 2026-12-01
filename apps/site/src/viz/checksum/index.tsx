// checksum : 숫자를 더하고, 넘친 bit 를 되돌려 더하고 (wrapped sum), 1's complement 로 checksum 을 만든다. 수신 측은 다 더해 0 인지 본다
import { useMemo } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { checksumScene, receiverScene, toBin, type Scene } from './checksum'

const Dp = 24
const Row = 26
const Pad = 16
const MinW = 360
const StepMs = 1100
const HoldMs = 2400
const Mono = 'ui-monospace, monospace'

// 넘친 bit 와 checksum 은 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = { sender: string; receiver: string; ok: string; bad: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', receiver: L.receiver ?? '', ok: L.ok ?? '', bad: L.bad ?? '' }
}

type Frame = { who: 'send' | 'recv'; kind: 'nums' | 'sum' | 'wrap' | 'comp'; r: number }

function framesOf(who: 'send' | 'recv', S: Scene): Frame[] {
  return [
    { who, kind: 'nums', r: -1 },
    { who, kind: 'sum', r: -1 },
    ...S.Rounds.map((_, r): Frame => ({ who, kind: 'wrap', r })),
    { who, kind: 'comp', r: -1 },
  ]
}

export default function Checksum({ values }: VizProps) {
  const Bits = Math.round(Number(values.bits) || 4)
  const Text = String(values.values ?? '')
  const Corrupt = values.corrupt === true
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo(() => {
    const Vals = Text.split(/[\s,]+/).filter(Boolean).map(Number)
    if (Vals.length < 2 || Vals.length > 8 || Vals.some((v) => !Number.isInteger(v) || v < 0 || v >= 2 ** Bits)) return null
    const Send = checksumScene(Vals, Bits)
    const Got = Corrupt ? [Vals[0] ^ 1, ...Vals.slice(1)] : Vals
    return { Send, Recv: receiverScene(Got, Send.complement, Bits) }
  }, [Text, Bits, Corrupt])

  const Frames = useMemo<Frame[]>(() => (Scenes ? [...framesOf('send', Scenes.Send), ...framesOf('recv', Scenes.Recv)] : []), [Scenes])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  // 넘친 bit 가 아래로 돌아오는 진행도
  const Prog = easeOut(useSceneTime(k, Ms * 1.6, Reduced))

  if (!Scenes) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const T = tween(Reduced, Ms)
  const F = Frames[k]
  const S = F.who === 'send' ? Scenes.Send : Scenes.Recv
  const Nmax = Scenes.Recv.Values.length
  const MaxR = Math.max(Scenes.Send.Rounds.length, Scenes.Recv.Rounds.length)
  const Wd = Math.max(Bits, Scenes.Send.sum.toString(2).length, Scenes.Recv.sum.toString(2).length)
  const SumRow = S.Values.length
  const roundRow = (r: number, n: number) => SumRow + 1 + 3 * r + n
  const CompRow = SumRow + 1 + 3 * MaxR
  const Top = 30
  const rowY = (i: number) => Top + i * Row
  const Content = 56 + Wd * Dp
  const W = Math.max(MinW, Content + Pad * 2)
  const X0 = (W - Content) / 2
  const DX = X0 + 40
  const BX = DX + 16
  const H = rowY(Nmax + 1 + 3 * MaxR + 1) + 38
  const Shown = F.kind === 'nums' ? 0 : 1
  const WrapShown = F.kind === 'wrap' ? F.r + 1 : F.kind === 'comp' ? S.Rounds.length : 0
  const CompShown = F.kind === 'comp'

  // 한 줄의 2 진수 : 오른쪽 맞춤, bits 를 넘는 자리는 노랑
  const bin = (Str: string, row: number, key: string, o: { color?: string; over?: boolean; bold?: boolean } = {}) =>
    Str.split('').map((c, j) => {
      const Col = Wd - Str.length + j
      const Over = o.over && Str.length - j > Bits
      return (
        <text key={`${key}-${j}`} x={BX + Col * Dp + Dp / 2} y={rowY(row) + Row / 2 + 1} fontSize={18} fontFamily={Mono} fontWeight={o.bold ? 700 : 400} textAnchor="middle" dominantBaseline="middle" style={{ fill: Over ? Point : (o.color ?? Fg), transition: T }}>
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

  const CompBin = toBin(S.complement, Bits)
  const Zero = S.complement === 0
  const Describe = (): string => {
    const Recv = F.who === 'recv'
    switch (F.kind) {
      case 'nums':
        return Recv ? `받은 값 ${Nmax - 1} 개 + checksum` : `보낼 값 ${S.Values.length} 개 (${Bits}-bit)`
      case 'sum':
        return `다 더하기 → ${S.sum}`
      case 'wrap': {
        const R = S.Rounds[F.r]
        return `${Bits} bit 를 넘은 ${R.hi.toString(2)} 를 되돌려 더함 → ${R.to}`
      }
      case 'comp':
        return Recv ? `${CompBin} → ${Zero ? Lab.ok : Lab.bad}` : `1's complement → checksum ${S.complement}`
    }
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`checksum, ${Bits}-bit 숫자 ${S.Values.length} 개. ${Describe()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <text x={Pad} y={16} fill={Dim} fontSize={12} dominantBaseline="middle">
          {F.who === 'send' ? Lab.sender : Lab.receiver}
        </text>

        {/* 더할 숫자 (받는 쪽은 맨 아래가 checksum) */}
        <g key={`${F.who}-nums`} className={FadeInClass}>
          {S.Values.map((v, i) => {
            const IsSum = F.who === 'recv' && i === S.Values.length - 1
            return (
              <g key={i}>
                {dec(v, i, `n${i}`, IsSum ? Point : Dim)}
                {bin(toBin(v, Bits), i, `b${i}`, { color: IsSum ? Point : Fg })}
              </g>
            )
          })}
        </g>

        {/* 합 : bits 를 넘은 위쪽 bit 는 노랑 */}
        {Shown > 0 && (
          <g key={`${F.who}-sum`} className={FadeInClass}>
            {lineAt(SumRow, 'ls')}
            {dec(S.sum, SumRow, 'sd', Fg)}
            {bin(toBin(S.sum, Bits), SumRow, 'sb', { over: true })}
          </g>
        )}

        {/* 넘친 bit 를 아래로 되돌려 더하기 : 아래 bits, 넘친 값, 더한 결과 */}
        {S.Rounds.slice(0, WrapShown).map((R, i) => {
          const Cur = F.kind === 'wrap' && F.r === i
          const Src = i === 0 ? SumRow : roundRow(i - 1, 2)
          const HiStr = R.hi.toString(2)
          const Dx = -Dp * Bits * (1 - (Cur ? Prog : 1))
          const Dy = -(roundRow(i, 1) - Src) * Row * (1 - (Cur ? Prog : 1))
          return (
            <g key={`${F.who}-w${i}`}>
              <g className={FadeInClass}>
                {dec(R.lo, roundRow(i, 0), `lo${i}`)}
                {bin(toBin(R.lo, Bits), roundRow(i, 0), `lb${i}`)}
                <text x={BX + (Wd - HiStr.length) * Dp - 2} y={rowY(roundRow(i, 1)) + Row / 2 + 1} fill={Dim} fontSize={16} textAnchor="end" dominantBaseline="middle">
                  +
                </text>
                {dec(R.hi, roundRow(i, 1), `hd${i}`)}
              </g>
              <g style={{ transform: `translate(${Dx}px, ${Dy}px)` }}>{bin(HiStr, roundRow(i, 1), `hb${i}`, { color: Point })}</g>
              <g className={FadeInClass}>
                {lineAt(roundRow(i, 2), `lr${i}`)}
                {dec(R.to, roundRow(i, 2), `rd${i}`, Fg)}
                {bin(toBin(R.to, Bits), roundRow(i, 2), `rb${i}`, { over: true })}
              </g>
            </g>
          )
        })}

        {/* 1's complement : 보내는 쪽은 checksum (노랑), 받는 쪽은 0000 이어야 오류 없음 */}
        {CompShown && (
          <g key={`${F.who}-comp`} className={FadeInClass}>
            <rect x={BX + (Wd - Bits) * Dp - 2} y={rowY(CompRow) + 1} width={Bits * Dp + 4} height={Row - 2} rx={6} fill={F.who === 'send' || !Zero ? Point : 'none'} stroke={F.who === 'send' || !Zero ? Point : NavyText} strokeWidth={2} />
            {dec(S.complement, CompRow, 'cd', Fg)}
            {bin(CompBin, CompRow, 'cb', { color: F.who === 'send' || !Zero ? OnPoint : NavyText, bold: true })}
          </g>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={H - 22} fill={F.kind === 'comp' && F.who === 'recv' && !Zero ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Describe()}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
