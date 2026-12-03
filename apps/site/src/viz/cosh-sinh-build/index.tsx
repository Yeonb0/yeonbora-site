// 3.11 쌍곡선 함수 : e^x 와 e^(−x) 를 그리고, 두 값의 평균으로 cosh, 차의 절반으로 sinh 를 쌓는다
// 단계 사이 전환 : 새 곡선은 앞으로 뻗어 나가고, e⁻ˣ 는 x 축에 대해 뒤집히며 (transform), 점 · 글자는 나타난다
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { cosh, Marks, sinh } from './fns'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyText: NavyText } = Role

const W = 360
const H = 300
const Pad = 14
const X0 = -2.5
const X1 = 2.5
const Y0 = -4.5
const Y1 = 6
const StepMs = 1800
const HoldMs = 2600

type Labels = { exp: string; expNeg: string; cosh: string; sinh: string }
const Default: Labels = { exp: 'eˣ', expNeg: 'e⁻ˣ', cosh: 'cosh x = (eˣ + e⁻ˣ) / 2', sinh: 'sinh x = (eˣ − e⁻ˣ) / 2' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const toX = (x: number) => Pad + ((x - X0) / (X1 - X0)) * (W - 2 * Pad)
const toY = (y: number) => Pad + ((Y1 - y) / (Y1 - Y0)) * (H - 2 * Pad)
function plot(g: (x: number) => number) {
  const P: string[] = []
  for (let i = 0; i <= 160; i++) {
    const x = X0 + ((X1 - X0) * i) / 160
    P.push(`${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(Math.max(Y0 - 2, Math.min(Y1 + 2, g(x)))).toFixed(1)}`)
  }
  return P.join(' ')
}
const Exp = plot(Math.exp)
const ExpNeg = plot((x) => Math.exp(-x))
const Cosh = plot(cosh)
const Sinh = plot(sinh)

export default function CoshSinhBuild({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  // 장면 : 0 eˣ · e⁻ˣ → 1 평균 = cosh → 2 −e⁻ˣ 를 더해 sinh → 3 cosh · sinh 함께
  const Steps = useSteps(4, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: false, reduced: Reduced })
  const k = Math.min(Steps.k, 3)
  const Ms = tweenMs(StepMs, Speed)
  const T = useSceneTime(k, Ms * 2, Reduced)
  const Tr = tween(Reduced, Ms)
  // 그 장면에서 새로 생긴 곡선만 그려 나가고, 나머지는 다 그려진 채로 둔다
  const draw = (scene: number) => (k === scene ? easeOut(T) : 1)
  // −e⁻ˣ : y = 0 축 (toY(0)) 에 대해 뒤집는다
  const Flip = `translateY(${2 * toY(0)}px) scaleY(-1)`

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={[Lab.exp, Lab.expNeg, k >= 1 ? Lab.cosh : '', k >= 2 ? Lab.sinh : ''].filter(Boolean).join(', ')} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <defs>
          <clipPath id="cs-plot">
            <rect x={Pad} y={Pad} width={W - 2 * Pad} height={H - 2 * Pad} />
          </clipPath>
        </defs>
        <rect x={Pad} y={Pad} width={W - 2 * Pad} height={H - 2 * Pad} fill="none" stroke={Line} />
        <line x1={Pad} y1={toY(0)} x2={W - Pad} y2={toY(0)} stroke={Dim} />
        <line x1={toX(0)} y1={Pad} x2={toX(0)} y2={H - Pad} stroke={Dim} />
        <g clipPath="url(#cs-plot)">
          <path d={Exp} fill="none" stroke={k === 0 ? Fg : Dim} strokeWidth={1.5} strokeDasharray={k === 0 ? undefined : '4 4'} style={{ transition: Tr }} />
          <path d={ExpNeg} fill="none" stroke={k === 0 ? Fg : Dim} strokeWidth={1.5} strokeDasharray={k === 0 ? undefined : '4 4'} style={{ transform: k === 2 ? Flip : 'none', transition: Tr }} />
          {k === 1 &&
            Marks.map((x) => (
              <g key={`c${x}`} className={FadeInClass}>
                <line x1={toX(x)} y1={toY(Math.exp(x))} x2={toX(x)} y2={toY(Math.exp(-x))} stroke={Dim} />
                <circle cx={toX(x)} cy={toY(cosh(x))} r={4} fill={Accent} />
              </g>
            ))}
          {k === 2 &&
            Marks.map((x) => (
              <g key={`s${x}`} className={FadeInClass}>
                <line x1={toX(x)} y1={toY(Math.exp(x))} x2={toX(x)} y2={toY(-Math.exp(-x))} stroke={Dim} />
                <circle cx={toX(x)} cy={toY(sinh(x))} r={4} fill={NavyText} />
              </g>
            ))}
          <path d={Cosh} fill="none" stroke={Accent} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw(1)} style={{ opacity: k === 1 || k === 3 ? 1 : 0, transition: tween(Reduced, Ms, ['opacity']) }} />
          {k >= 2 && <path d={Sinh} fill="none" stroke={NavyText} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw(2)} />}
        </g>
        <text x={toX(Math.log(5)) - 6} y={toY(5) + 4} fill={Fg} fontSize={13} textAnchor="end">{Lab.exp}</text>
        <text key={k === 2 ? 'neg' : 'pos'} className={FadeInClass} x={toX(-Math.log(k === 2 ? 4 : 5)) + 6} y={toY(k === 2 ? -4 : 5) + 4} fill={Fg} fontSize={13} textAnchor="start">{k === 2 ? `−${Lab.expNeg}` : Lab.expNeg}</text>
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 14, padding: '6px 4px 0', minHeight: 44 }}>
        {k >= 1 && k !== 2 && <span key={`c${k}`} className={FadeInClass} style={{ color: Accent }}>━ {Lab.cosh}</span>}
        {k >= 2 && <span className={FadeInClass} style={{ color: NavyText }}>━ {Lab.sinh}</span>}
      </div>

      <StepControls k={k} last={3} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
