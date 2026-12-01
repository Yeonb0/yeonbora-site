// Walsh table : 2 × 2 에서 시작해 블록을 세 칸에 복사하고 오른쪽 아래만 부호를 뒤집으며 4 × 4, 8 × 8 로 키운다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { growSteps, sceneMatrix, type GrowStep } from './walsh'

const W = 440
const Pad = 16
const Top = 24
const StepMs = 1300
const HoldMs = 2600

// 부호가 뒤집히는 블록은 포인트 노랑, 새로 복사된 블록은 포인트 남색 테두리
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyText: NavyText } = Role

type Labels = { code: string; copy: string; flip: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { code: L.code ?? '', copy: L.copy ?? '', flip: L.flip ?? '' }
}

const Minus = '−'
const sign = (v: number) => (v < 0 ? `${Minus}1` : '1')

function captionOf(S: GrowStep, Lab: Labels): string {
  if (S.phase === 'base') return `2 × 2 : ${Lab.code} (1, 1), (1, ${Minus}1)`
  const h = S.n / 2
  return S.phase === 'copy' ? `${S.n} × ${S.n} : ${h} × ${h} 를 ${Lab.copy}` : `${S.n} × ${S.n} : ${Lab.flip}`
}

export default function WalshTable({ values }: VizProps) {
  const MaxRaw = Number(values.maxN)
  const MaxN = MaxRaw === 4 || MaxRaw === 16 ? MaxRaw : 8
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo(() => growSteps(MaxN), [MaxN])
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)

  const S = Scenes[k]
  const PrevN = k > 0 ? Scenes[k - 1].n : 0
  const M = sceneMatrix(S)
  // 칸 크기 : 끝 크기 (MaxN) 가 화면에 꼭 맞게, 시작 위치는 끝 크기 기준 가운데
  const Cell = Math.min(44, Math.floor((W - Pad * 2) / MaxN))
  const Full = Cell * MaxN
  const X0 = Math.round((W - Full) / 2)
  const CapY = Top + Full + 26
  const H = CapY + 18 + Pad
  const Fs = Cell >= 30 ? 14 : 12
  const h = S.n / 2
  const Mono = 'ui-monospace, monospace'

  const block = (key: string, r: number, c: number, color: string, w = 2.5) => (
    <rect key={key} className={FadeInClass} x={X0 + c * Cell + 1} y={Top + r * Cell + 1} width={h * Cell - 2} height={h * Cell - 2} rx={4} fill="none" stroke={color} strokeWidth={w} />
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Walsh table ${S.n} × ${S.n}. ${captionOf(S, Lab)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {M.map((Row, r) =>
          Row.map((v, c) => {
            const Fresh = k > 0 && S.phase === 'copy' && (r >= PrevN || c >= PrevN)
            return (
              <g key={`${r}-${c}`} className={Fresh ? FadeInClass : undefined}>
                <rect x={X0 + c * Cell + 1} y={Top + r * Cell + 1} width={Cell - 2} height={Cell - 2} rx={3} strokeWidth={1} style={{ fill: v < 0 ? Deep : 'transparent', stroke: v < 0 ? Primary : Line, transition: T }} />
                <text x={X0 + c * Cell + Cell / 2} y={Top + r * Cell + Cell / 2 + 1} fontSize={Fs} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: v < 0 ? Fg : Dim, transition: T }}>
                  {sign(v)}
                </text>
              </g>
            )
          }),
        )}

        {/* 블록 테두리 : 복사된 세 블록은 남색, 뒤집히는 블록은 노랑 */}
        {S.phase === 'copy' && (
          <g key={`cp${k}`}>
            {block('tr', 0, h, NavyText)}
            {block('bl', h, 0, NavyText)}
            {block('br', h, h, NavyText)}
          </g>
        )}
        {S.phase === 'flip' && block(`fl${k}`, h, h, Point, 3)}
        {S.phase !== 'base' && block(`tl${k}`, 0, 0, Primary, 2)}

        {/* 2 × 2 : 행 하나가 code 하나 */}
        {S.phase === 'base' &&
          [0, 1].map((r) => (
            <text key={r} className={FadeInClass} x={X0 + 2 * Cell + 12} y={Top + r * Cell + Cell / 2 + 1} fill={NavyText} fontSize={12} fontFamily={Mono} dominantBaseline="middle">
              {Lab.code} : ({M[r].map(sign).join(', ')})
            </text>
          ))}

        <text key={`c${k}`} className={FadeInClass} x={W / 2} y={CapY} fill={S.phase === 'flip' ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {captionOf(S, Lab)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
