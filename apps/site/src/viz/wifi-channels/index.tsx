// 2.4GHz Wi-Fi channel : 20MHz 폭 막대를 5MHz 씩 밀어 놓고 겹침 · 간섭을 보이고 1 · 6 · 11 을 고른다
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { channelRange, channelRelation, contact, nonOverlapping } from './channels'

const StepMs = 1500
const HoldMs = 2800
const Total = 13
const Count = 4

// 겹치는 곳은 포인트 노랑, 간섭을 일으키는 channel 은 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { channel: string; freq: string; interference: string; clear: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { channel: L.channel ?? '', freq: L.freq ?? '', interference: L.interference ?? '', clear: L.clear ?? '' }
}

const W = 440
const AxisLo = 2400
const AxisHi = 2484
const X0 = 40
const X1 = 424
const Scale = (X1 - X0) / (AxisHi - AxisLo)
const Top = 28
const RowH = 17
const BarH = 13
const fx = (mhz: number) => X0 + (mhz - AxisLo) * Scale

export default function WifiChannels({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Count - 1)

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])

  const Clear = nonOverlapping(Total)
  // 장면마다 보이는 channel
  const shown = (n: number) => (k === 0 ? n === 1 : k === 1 ? n === 1 || n === 6 : k === 2 ? n <= 6 : true)
  const Bottom = Top + Total * RowH

  const Desc = [
    `${Lab.channel} 1 → ${channelRange(1)[0]} ~ ${channelRange(1)[1]} MHz`,
    `${Lab.channel} 6 → ${channelRange(6)[0]} ~ ${channelRange(6)[1]} MHz`,
    `${Lab.channel} 2 ~ 5 : ${Lab.interference}`,
    `${Lab.clear} ${Clear.join(' · ')} 사용`,
  ][k]

  // 막대 색 : 기본 · 간섭 channel (2 ~ 5) · 고른 channel (1 · 6 · 11)
  const style = (n: number) => {
    const Picked = k === 3 && Clear.includes(n)
    const Hit = k === 2 && n >= 2 && n <= 5
    return {
      fill: Picked ? Point : Hit ? Navy : Deep,
      stroke: Picked ? Point : Hit ? NavyText : Primary,
      transition: T,
    }
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${Bottom + 70}`} role="img" aria-label={`2.4GHz Wi-Fi channel. ${Desc}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 주파수 눈금 */}
        {[2400, 2420, 2440, 2460, 2480].map((f) => (
          <g key={f}>
            <line x1={fx(f)} x2={fx(f)} y1={Top - 8} y2={Bottom} stroke={Line} strokeWidth={1} />
            <text x={fx(f)} y={Bottom + 16} fill={Dim} fontSize={12} textAnchor="middle">
              {f}
            </text>
          </g>
        ))}
        <text x={X1} y={Bottom + 32} fill={Dim} fontSize={12} textAnchor="end">
          {Lab.freq}
        </text>

        {Array.from({ length: Total }, (_, i) => i + 1).map((n) => {
          if (!shown(n)) return null
          const [Lo, Hi] = channelRange(n)
          const y = Top + (n - 1) * RowH
          const Picked = k === 3 && Clear.includes(n)
          const Dimmed = k === 3 && !Picked
          return (
            <g key={n} className={FadeInClass}>
              <g style={{ opacity: Dimmed ? 0.4 : 1, transition: T }}>
                <text x={X0 - 10} y={y + BarH / 2 + 1} fill={Picked ? Point : Fg} fontSize={12} textAnchor="end" dominantBaseline="middle">
                  {n}
                </text>
                <rect x={fx(Lo)} y={y} width={(Hi - Lo) * Scale} height={BarH} rx={4} strokeWidth={Picked ? 2 : 1.5} fillOpacity={Picked ? 1 : 0.85} style={style(n)} />
                {/* 한 번에 하나만 보일 때 범위를 적는다 */}
                {k <= 1 && (n === 1 || n === 6) && (
                  <text x={fx(Hi) + 8} y={y + BarH / 2 + 1} fill={NavyText} fontSize={12} dominantBaseline="middle">
                    {Lo} ~ {Hi}
                  </text>
                )}
                {Picked && (
                  <text x={fx(Lo) + (Hi - Lo) * Scale / 2} y={y + BarH / 2 + 1} fill={OnPoint} fontSize={11} fontWeight={700} textAnchor="middle" dominantBaseline="middle">
                    {Lo} ~ {Hi}
                  </text>
                )}
              </g>
            </g>
          )
        })}

        {/* 2 ~ 5 가 1 · 6 과 겹치는 구간 (노랑) 과 딱 붙는 지점 */}
        {k === 2 &&
          [2, 3, 4, 5].flatMap((n) =>
            [1, 6].map((o) => {
              const C = contact(n, o)
              if (!C || channelRelation(n, o) === 'clear') return null
              const y = Top + (n - 1) * RowH
              const Touch = C[0] === C[1]
              return (
                <rect key={`${n}-${o}`} className={FadeInClass} x={fx(C[0]) - (Touch ? 1.5 : 0)} y={y - 1} width={Touch ? 3 : (C[1] - C[0]) * Scale} height={BarH + 2} fill={Point} />
              )
            }),
          )}

        <text key={`d${k}`} className={FadeInClass} x={W / 2} y={Bottom + 56} fill={k === 3 ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Desc}
        </text>
      </svg>
      <StepControls k={k} last={Count - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
