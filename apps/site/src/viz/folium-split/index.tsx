// 데카르트 엽선 x³ + y³ = 6xy 에서 y 를 x 의 함수로 정하는 조각 셋을 하나씩 떼어 보인다 (교재 Figure 3)
// 단계 사이 전환 : 새 조각은 앞으로 뻗어 나가며 그려지고, 함께 보이던 조각 · 글자는 나타난다
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { Pieces, point, sample, T0 } from './curve'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primarySoft: Soft, navyText: NavyText } = Role

const W = 360
const H = 320
const Pad = 14
const X0 = -4
const X1 = 5
const Y0 = -4
const Y1 = 5
const StepMs = 1800
const HoldMs = 2600

type Labels = { whole: string; f1: string; f2: string; f3: string; all: string }
const Default: Labels = { whole: 'x³ + y³ = 6xy', f1: 'y = f₁(x)', f2: 'y = f₂(x)', f3: 'y = f₃(x)', all: 'f₁ · f₂ · f₃' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const toX = (x: number) => Pad + ((x - X0) / (X1 - X0)) * (W - 2 * Pad)
const toY = (y: number) => Pad + ((Y1 - y) / (Y1 - Y0)) * (H - 2 * Pad)
const path = (P: [number, number][]) => P.map(([x, y], i) => `${i ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`).join(' ')
const piecePath = (k: keyof typeof Pieces) => Pieces[k].map(([a, b]) => path(sample(a, b))).join(' ')

const Whole = [path(sample(-0.72, -0.0001)), path(sample(0, 60)), path(sample(-60, -1.38))].join(' ')
const Keys = ['f1', 'f2', 'f3'] as const

export default function FoliumSplit({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  const Colors = { f1: Accent, f2: NavyText, f3: Soft }

  // 장면 : 0 엽선 전체 → 1 ~ 3 조각 하나씩 → 4 셋 함께
  const Steps = useSteps(5, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: false, reduced: Reduced })
  const k = Math.min(Steps.k, 4)
  const Show = (key: (typeof Keys)[number]) => k === 4 || Keys[k - 1] === key
  const Title = k === 0 ? Lab.whole : k === 4 ? Lab.all : Lab[Keys[k - 1]]
  const [Tx, Ty] = point(T0)
  const Ms = tweenMs(StepMs, Speed)
  const T = useSceneTime(k, Ms * 2, Reduced)
  // 1 ~ 3 장면은 그 조각을 그리고, 4 장면은 앞서 그린 조각을 뺀 둘이 나타난다
  const Draw = (key: (typeof Keys)[number]) => (k >= 1 && k <= 3 && Keys[k - 1] === key ? easeOut(T) : 1)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={Title} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <defs>
          <clipPath id="fs-plot">
            <rect x={Pad} y={Pad} width={W - 2 * Pad} height={H - 2 * Pad} />
          </clipPath>
        </defs>
        <rect x={Pad} y={Pad} width={W - 2 * Pad} height={H - 2 * Pad} fill="none" stroke={Line} />
        <line x1={Pad} y1={toY(0)} x2={W - Pad} y2={toY(0)} stroke={Dim} />
        <line x1={toX(0)} y1={Pad} x2={toX(0)} y2={H - Pad} stroke={Dim} />
        <g clipPath="url(#fs-plot)">
          <path d={Whole} fill="none" stroke={Dim} strokeWidth={1.5} strokeDasharray="4 4" />
          <path d={Whole} fill="none" stroke={Role.primary} strokeWidth={2.5} style={{ opacity: k === 0 ? 1 : 0, transition: tween(Reduced, Ms) }} />
          {Keys.map(
            (key) =>
              Show(key) && (
                <path key={`${key}-${k === 4 && Keys[2] !== key ? 'all' : 'one'}`} className={k === 4 && Keys[2] !== key ? FadeInClass : undefined} d={piecePath(key)} fill="none" stroke={Colors[key]} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Draw(key)} />
              ),
          )}
          {k > 0 && <line className={FadeInClass} x1={toX(Tx)} y1={Pad} x2={toX(Tx)} y2={H - Pad} stroke={Dim} strokeDasharray="2 4" />}
        </g>
        <text key={k} className={FadeInClass} x={W - Pad - 6} y={Pad + 18} fill={k === 0 ? Role.primary : k === 4 ? Fg : Colors[Keys[k - 1]]} fontSize={14} textAnchor="end">
          {Title}
        </text>
      </svg>

      {k === 4 && (
        <div className={FadeInClass} style={{ display: 'flex', gap: 14, justifyContent: 'center', fontSize: 13, padding: '6px 4px 0' }}>
          {Keys.map((key) => (
            <span key={key} style={{ color: Colors[key] }}>
              ━ {Lab[key]}
            </span>
          ))}
        </div>
      )}

      <StepControls k={k} last={4} playing={Steps.playing} dispatch={Steps.dispatch} accent={Role.primary} />
    </div>
  )
}
