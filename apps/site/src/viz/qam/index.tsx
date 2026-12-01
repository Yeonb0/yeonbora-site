// n-QAM : n 을 4 → 16 → 64 로 키우면 constellation 점이 늘고, 한 Signal Element 가 나르는 bit (log2 n) 도 는다
import { useMemo } from 'react'
import { tween, tweenMs, FadeInClass, fadeInCss } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { bitsPerElement, pointScale, qamPoints, sideOf } from './qam'

const W = 440
const Cx = 220
const Cy = 140
const R = 105
const AxisR = 126
const StepMs = 1600
const HoldMs = 3000
const BoxW = 20
const BoxGap = 4

// 새로 생긴 점은 포인트 노랑, 점 둘레의 점선 원은 포인트 남색 (noise 가 버틸 수 있는 거리)
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyText: NavyText } = Role

type Labels = Record<'bits' | 'count' | 'tradeoff' | 'margin', string>
const Default: Labels = { bits: '', count: '', tradeoff: '', margin: '' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })
const fill = (s: string, Vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(Vars[k] ?? ''))

export default function Qam({ values }: VizProps) {
  const Max = Number(values.max) === 16 ? 16 : 64
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Ns = useMemo(() => [4, 16, 64].filter((n) => n <= Max), [Max])
  const All = useMemo(() => qamPoints(Max), [Max])
  const Last = Ns.length - 1
  const Steps = useSteps(Ns.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Last)
  const N = Ns[k]
  const Prev = k > 0 ? Ns[k - 1] : 0
  const B = bitsPerElement(N)
  const MaxB = bitsPerElement(Max)
  const U = pointScale(N, R)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)

  const BoxX0 = Cx - (MaxB * (BoxW + BoxGap) - BoxGap) / 2
  const BoxY = Cy + AxisR + 14
  const CapY = BoxY + 20 + 28
  const H = CapY + 18 + 12

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${N}-QAM : ${fill(Lab.count, { n: N, b: B })}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* I · Q 축 */}
        <line x1={Cx - AxisR} x2={Cx + AxisR} y1={Cy} y2={Cy} stroke={Line} strokeWidth={1} />
        <line x1={Cx} x2={Cx} y1={Cy - AxisR} y2={Cy + AxisR} stroke={Line} strokeWidth={1} />
        <text x={Cx + AxisR + 4} y={Cy + 14} fill={Dim} fontSize={12} textAnchor="end">
          I
        </text>
        <text x={Cx + 8} y={Cy - AxisR + 8} fill={Dim} fontSize={12}>
          Q
        </text>

        {/* 점 : 가장 큰 n 의 격자를 다 깔아 두고, 지금 n 에 없는 점은 투명 */}
        {All.map((p) => {
          const On = Math.max(Math.abs(p.i), Math.abs(p.q)) <= sideOf(N) - 1
          const IsNew = On && Prev > 0 && Math.max(Math.abs(p.i), Math.abs(p.q)) > sideOf(Prev) - 1
          return (
            <g key={`${p.i},${p.q}`} style={{ transform: `translate(${p.i * U}px, ${-p.q * U}px)`, transition: T }}>
              <g style={{ transform: `translate(${Cx}px, ${Cy}px)` }}>
                <circle r={5} style={{ fill: IsNew ? Point : Primary, opacity: On ? 1 : 0, transition: T }} />
              </g>
            </g>
          )
        })}

        {/* noise 여유 : 한 점 둘레에서 이웃 점과 이어지기 전까지의 거리 (간격의 절반)
            n = 4 는 반지름이 svg 밖으로 나가므로 숨기고, 점이 늘어 원이 들어오는 장면부터 보인다 */}
        <g style={{ opacity: N >= 16 ? 1 : 0, transition: T }}>
          <g style={{ transform: `translate(${Cx + U}px, ${Cy - U}px)`, transition: T }}>
            <circle r={1} fill="none" stroke={NavyText} strokeWidth={1.5} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" style={{ transform: `scale(${U})`, transition: T }} />
          </g>
          <circle cx={W - 92} cy={16} r={6} fill="none" stroke={NavyText} strokeWidth={1.5} strokeDasharray="3 2" />
          <text x={W - 82} y={16} fill={NavyText} fontSize={12} dominantBaseline="middle">
            {Lab.margin}
          </text>
        </g>

        {/* 한 Signal Element 가 나르는 bit 수 */}
        <text x={BoxX0 - 10} y={BoxY + 10} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
          {Lab.bits}
        </text>
        {Array.from({ length: MaxB }, (_, j) => (
          <rect key={j} x={BoxX0 + j * (BoxW + BoxGap)} y={BoxY} width={BoxW} height={20} rx={4} strokeWidth={1.5} style={{ fill: j < B ? Deep : 'transparent', stroke: j < B ? Primary : Line, transition: T }} />
        ))}

        <text key={`ev${k}`} className={FadeInClass} fill={Fg} fontSize={13} textAnchor="middle">
          <tspan x={W / 2} y={CapY}>
            {fill(Lab.count, { n: N, b: B })}
          </tspan>
          <tspan x={W / 2} y={CapY + 18} fill={Dim}>
            {Lab.tradeoff}
          </tspan>
        </text>
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
