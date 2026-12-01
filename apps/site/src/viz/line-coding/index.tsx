// line coding : 같은 bit 열이 NRZ-L · NRZ-I · Manchester 파형으로 한 bit 씩 그려진다
import { useId, useMemo } from 'react'
import { tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { encode, SchemeName, Schemes, type Level, type Scheme } from './code'

const BitW = 40
const Pad = 16
const LabelW = 92
const RowH = 58
const Amp = 14
const StepMs = 700
const HoldMs = 2000

// 지금 그리는 bit 칸은 포인트 남색 띠, 강조할 방식 (config focus) 은 포인트 노랑 선
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

// 반 칸 level 열 → 계단 파형 path (y 는 가운데 선 기준, 위가 +V)
function wavePath(L: Level[], x0: number, mid: number, upto: number): string {
  const Half = BitW / 2
  const y = (l: Level) => mid - l * Amp
  let d = `M${x0} ${y(L[0])}`
  for (let i = 0; i < upto; i++) {
    if (i > 0 && L[i] !== L[i - 1]) d += `V${y(L[i])}`
    d += `H${x0 + (i + 1) * Half}`
  }
  return d
}

export default function LineCoding({ values }: VizProps) {
  const Raw = String(values.input ?? '')
  const Bits = /^[01]+$/.test(Raw) ? Raw.slice(0, 16) : ''
  const Focus = (Schemes.includes(values.focus as Scheme) ? values.focus : 'manchester') as Scheme
  const Shown = Schemes.filter((s) => s === Focus || values[`show-${s}`] !== false)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Reduced = useReducedMotion()

  const ClipId = `lc${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const Waves = useMemo(() => Shown.map((s) => ({ s, L: encode(s, Bits) })), [Shown.join(), Bits])

  // 장면 k : 앞의 k + 1 bit 를 그린 상태
  const Steps = useSteps(Bits.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Bits.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Bits.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const x0 = Pad + LabelW
  const W = x0 + Bits.length * BitW + Pad
  const HeadY = Pad + 12
  const Top = HeadY + 16
  const H = Top + Shown.length * RowH + Pad
  const Mono = 'ui-monospace, monospace'
  // 단계 사이 전환 : 띠는 옆으로 미끄러지고, 파형은 clip 이 넓어지며 앞으로 뻗는다
  const T = tween(Reduced, tweenMs(StepMs, Speed))
  const FullW = Bits.length * BitW
  const ShownW = (k + 1) * BitW

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`bit ${Bits} 의 ${Shown.map((s) => SchemeName[s]).join(' · ')} 파형`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <clipPath id={ClipId}>
            <rect x={x0 - FullW} y={0} width={FullW} height={H} style={{ transform: `translateX(${ShownW}px)`, transition: T }} />
          </clipPath>
        </defs>

        {/* 지금 bit 칸 */}
        <rect x={x0} y={HeadY - 12} width={BitW} height={H - HeadY + 12 - Pad + 6} fill={Navy} opacity={0.25} style={{ transform: `translateX(${k * BitW}px)`, transition: T }} />

        {/* bit 칸 경계 · 가운데 (Manchester 전이 자리) */}
        {Array.from({ length: Bits.length + 1 }, (_, i) => (
          <line key={`b${i}`} x1={x0 + i * BitW} x2={x0 + i * BitW} y1={Top - 4} y2={H - Pad} stroke={Line} strokeWidth={1} />
        ))}
        {Array.from({ length: Bits.length }, (_, i) => (
          <line key={`m${i}`} x1={x0 + i * BitW + BitW / 2} x2={x0 + i * BitW + BitW / 2} y1={Top - 4} y2={H - Pad} stroke={Line} strokeWidth={1} strokeDasharray="2 4" />
        ))}

        {Bits.split('').map((b, i) => (
          <text key={`t${i}`} x={x0 + i * BitW + BitW / 2} y={HeadY} style={{ fill: i === k ? NavyText : i < k ? Fg : Dim, transition: T }} fontSize={15} fontWeight={i === k ? 700 : 400} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
            {b}
          </text>
        ))}

        {Waves.map(({ s, L }, r) => {
          const Mid = Top + r * RowH + RowH / 2
          const IsFocus = s === Focus
          return (
            <g key={s}>
              <text x={Pad} y={Mid} fill={IsFocus ? Fg : Dim} fontSize={12} fontWeight={IsFocus ? 700 : 400} dominantBaseline="middle">
                {SchemeName[s]}
              </text>
              <line x1={x0} x2={x0 + Bits.length * BitW} y1={Mid} y2={Mid} stroke={Line} strokeWidth={1} strokeDasharray="1 3" />
              <text x={x0 - 6} y={Mid - Amp} fill={Dim} fontSize={9} textAnchor="end" dominantBaseline="middle">
                +V
              </text>
              <text x={x0 - 6} y={Mid + Amp} fill={Dim} fontSize={9} textAnchor="end" dominantBaseline="middle">
                -V
              </text>
              <path d={wavePath(L, x0, Mid, L.length)} clipPath={`url(#${ClipId})`} fill="none" stroke={IsFocus ? Point : Primary} strokeWidth={IsFocus ? 2.5 : 2} strokeLinejoin="round" />
            </g>
          )
        })}
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
