// CRC : dataword 뒤에 0 을 붙여 divisor 로 modulo-2 나눗셈을 한 줄씩 하고, remainder 를 붙여 codeword 를 만든다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { crc, crcDivide } from './crc'

const Col = 30
const Row = 28
const Pad = 16
const LabelW = 92
const MinW = 340
const StepMs = 1000
const HoldMs = 2400
const Mono = 'ui-monospace, monospace'

// remainder 는 포인트 노랑, 붙인 0 은 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = { divisor: string; quotient: string; remainder: string; codeword: string; received: string; ok: string; bad: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { divisor: L.divisor ?? '', quotient: L.quotient ?? '', remainder: L.remainder ?? '', codeword: L.codeword ?? '', received: L.received ?? '', ok: L.ok ?? '', bad: L.bad ?? '' }
}

type Frame = { kind: 'data' } | { kind: 'pad' } | { kind: 'div'; i: number } | { kind: 'rem' } | { kind: 'code' }

export default function CrcDivision({ values }: VizProps) {
  const Data = String(values.data ?? '')
  const Gen = String(values.gen ?? '')
  const Receive = values.receive === true
  const FlipAt = Math.round(Number(values.flip ?? -1))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  // 보내는 쪽 : data + 0 을 나눔 / 받는 쪽 : codeword (바뀐 bit 가 있을 수 있음) 를 나눔
  const Calc = useMemo(() => {
    try {
      const Sent = crc(Data, Gen)
      const Pads = Gen.length - 1
      if (!Receive) return { Dividend: Sent.dividend, ...crcDivide(Sent.dividend, Gen), Sent, Pads, Flipped: -1 }
      const Flipped = FlipAt >= 0 && FlipAt < Sent.codeword.length ? FlipAt : -1
      const W = Sent.codeword.split('')
      if (Flipped >= 0) W[Flipped] = W[Flipped] === '1' ? '0' : '1'
      const Dividend = W.join('')
      return { Dividend, ...crcDivide(Dividend, Gen), Sent, Pads, Flipped }
    } catch {
      return null
    }
  }, [Data, Gen, Receive, FlipAt])

  const Frames = useMemo<Frame[]>(() => {
    if (!Calc) return []
    const Div: Frame[] = Calc.Steps.map((_, i) => ({ kind: 'div', i }))
    return Receive ? [{ kind: 'data' }, ...Div, { kind: 'rem' }] : [{ kind: 'data' }, { kind: 'pad' }, ...Div, { kind: 'rem' }, { kind: 'code' }]
  }, [Calc, Receive])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (!Calc || Frames.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const F = Frames[k]
  const L = Calc.Dividend.length
  const G = Gen.length
  const N = Calc.Steps.length
  const Content = LabelW + L * Col
  const W = Math.max(MinW, Pad * 2 + Content)
  const X0 = (W - Content) / 2 + LabelW
  const colX = (c: number) => X0 + c * Col + Col / 2
  const RowQ = Pad + 4
  const RowDiv = RowQ + Row + 8
  const rowY = (n: number) => RowDiv + n * Row
  const RowCode = rowY(1 + 2 * N) + 26
  const RowEv = RowCode + Row + 20
  const H = RowEv + 12 + Pad

  // 지금 장면까지 보이는 나눗셈 줄 수
  const Shown = F.kind === 'div' ? F.i + 1 : F.kind === 'rem' || F.kind === 'code' ? N : 0
  const PadShown = !Receive && F.kind !== 'data'
  const RemShown = F.kind === 'rem' || F.kind === 'code'
  const Remainder = Calc.remainder
  const Zero = /^0+$/.test(Remainder)

  const digit = (x: number, y: number, c: string, fill: string, key: string, bold = false) => (
    <text key={key} x={x} y={y} fill={fill} fontSize={18} fontFamily={Mono} fontWeight={bold ? 700 : 400} textAnchor="middle" dominantBaseline="middle" style={{ transition: T }}>
      {c}
    </text>
  )

  // 설명 한 줄
  const Describe = (): string => {
    switch (F.kind) {
      case 'data':
        return Receive ? `${Lab.received} ${Calc.Dividend}` : `dataword ${Data}`
      case 'pad':
        return `뒤에 ${'0'.repeat(Calc.Pads)} 부착`
      case 'div': {
        const S = Calc.Steps[F.i]
        return S.q ? `맨 앞이 1 → ${Gen} 와 XOR` : `맨 앞이 0 → ${S.divisor} 와 XOR`
      }
      case 'rem':
        return Receive ? `${Lab.remainder} ${Remainder} → ${Zero ? Lab.ok : Lab.bad}` : `${Lab.remainder} ${Remainder}`
      case 'code':
        return `${Lab.codeword} = ${Data} + ${Remainder}`
    }
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`CRC, dataword ${Data}, divisor ${Gen}. ${Describe()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 왼쪽 이름표 : divisor 와 몫 */}
        <text x={X0 - 10} y={RowQ + Row / 2} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
          {Lab.quotient}
        </text>
        <text x={X0 - 14} y={rowY(0) + Row / 2 - 1} fill={Primary} fontSize={18} fontFamily={Mono} textAnchor="end" dominantBaseline="middle">
          {Gen}
        </text>
        <text x={X0 - 14} y={rowY(0) + Row / 2 + 17} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
          {Lab.divisor}
        </text>

        {/* 긴 나눗셈 괄호 */}
        <path d={`M ${X0 - 6} ${RowQ + Row + 2} H ${X0 + L * Col} M ${X0 - 6} ${RowQ + Row + 2} V ${rowY(1) - 2}`} fill="none" stroke={Fg} strokeWidth={1.5} strokeLinecap="round" />

        {/* 몫 : 한 줄 나눌 때마다 한 bit */}
        {Calc.Steps.slice(0, Shown).map((s, i) => (
          <g key={`q${i}`} className={FadeInClass}>
            {digit(colX(i + G - 1), RowQ + Row / 2, String(s.q), s.q ? Fg : Dim, `qd${i}`)}
          </g>
        ))}

        {/* 나눠지는 수 : dataword, 붙인 0 (남색), 받는 쪽은 바뀐 bit 가 노랑 */}
        {Calc.Dividend.split('').map((c, i) => {
          const IsPad = !Receive && i >= Data.length
          if (IsPad && !PadShown) return null
          const IsFlip = i === Calc.Flipped
          return (
            <g key={`d${i}`} className={IsPad ? FadeInClass : undefined}>
              {digit(colX(i), rowY(0) + Row / 2, c, IsFlip ? Point : IsPad ? NavyText : Fg, `dd${i}`)}
            </g>
          )
        })}

        {/* 나눗셈 줄 : divisor 를 XOR 한 줄, 결과 줄 */}
        {Calc.Steps.slice(0, Shown).map((s, i) => {
          const Y1 = rowY(1 + 2 * i)
          const Y2 = rowY(2 + 2 * i)
          return (
            <g key={`s${i}`} className={FadeInClass}>
              {s.divisor.split('').map((c, j) => digit(colX(i + j), Y1 + Row / 2, c, s.q ? Primary : Dim, `sd${i}-${j}`))}
              <line x1={colX(i) - Col / 2 + 3} y1={Y1 + Row - 1} x2={colX(i + G - 1) + Col / 2 - 3} y2={Y1 + Row - 1} stroke={Line} strokeWidth={1.5} />
              {s.after
                .slice(i + 1)
                .split('')
                .map((c, j) => digit(colX(i + 1 + j), Y2 + Row / 2, c, Fg, `sr${i}-${j}`))}
            </g>
          )
        })}

        {/* remainder : 마지막 줄 오른쪽 G - 1 칸 */}
        {RemShown && (
          <g key="rem" className={FadeInClass}>
            <rect x={colX(L - G + 1) - Col / 2 + 1} y={rowY(2 + 2 * (N - 1)) + 2} width={(G - 1) * Col - 2} height={Row - 4} rx={6} fill="none" stroke={Point} strokeWidth={2} />
            <text x={colX(L - G + 1) + ((G - 2) * Col) / 2} y={rowY(2 + 2 * (N - 1)) + Row + 9} fill={Point} fontSize={12} textAnchor="middle" dominantBaseline="middle">
              {Lab.remainder}
            </text>
          </g>
        )}

        {/* codeword : dataword + remainder */}
        {F.kind === 'code' && (
          <g key="code" className={FadeInClass}>
            <text x={X0 - 14} y={RowCode + Row / 2} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
              {Lab.codeword}
            </text>
            <rect x={colX(Data.length) - Col / 2 + 1} y={RowCode + 2} width={(G - 1) * Col - 2} height={Row - 4} rx={6} style={{ fill: Point }} />
            {Calc.Sent.codeword.split('').map((c, i) => digit(colX(i), RowCode + Row / 2, c, i >= Data.length ? OnPoint : Fg, `cw${i}`, i >= Data.length))}
          </g>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={F.kind === 'rem' && Receive && !Zero ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Describe()}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
