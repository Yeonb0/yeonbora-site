// CSMA/CD frame 최소 크기 : 두 station 사이 시간 - 거리 그림에서 frame 이 짧으면 충돌 신호가 돌아오기 전에 전송이 끝나 충돌을 못 알아챈다
import { useEffect, useState } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs, useSceneTime, easeOut } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { frameTimeUs, geometry, minFrameBits } from './minframe'

const W = 440
const Pad = 16
const XA = 120
const XB = 330
const Top = 64
const PlotH = 236
const StepMs = 1400
const HoldMs = 2600
const BarW = 10

// 충돌 지점은 포인트 노랑, 되돌아오는 신호는 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { a: string; b: string; collision: string; slider: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { a: L.a ?? '', b: L.b ?? '', collision: L.collision ?? '', slider: L.slider ?? '' }
}

const fmt = (x: number) => String(Math.round(x * 10) / 10)

export default function CsmaCdMinFrame({ values }: VizProps) {
  const Bits0 = Math.round(Number(values.frameBits) || 512)
  const Mbps = Number(values.bandwidth) || 10
  const Tp = Number(values.tp) || 25.6
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  // frame 크기는 화면에서도 끌어 바꿀 수 있다 (작업대 값이 바뀌면 그 값으로 돌아간다)
  const [Bits, setBits] = useState(Bits0)
  useEffect(() => setBits(Bits0), [Bits0])

  const TFr = frameTimeUs(Bits, Mbps)
  const G = geometry(Tp, TFr)
  const MinBits = minFrameBits(Mbps, Tp)

  const Steps = useSteps(4, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, 3)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = useSceneTime(k, Ms * 2, Reduced)

  // 시간 (us) → y 좌표
  const TMax = Math.max(TFr + Tp, 2 * Tp) * 1.04
  const y = (t: number) => Top + (t / TMax) * PlotH
  const Bottom = Top + PlotH
  const CapY = Bottom + 26
  const H = CapY + 22 + Pad
  const Mono = 'ui-monospace, monospace'

  const caption = (): string => {
    switch (k) {
      case 0:
        return 'A 가 frame 을 보내기 시작'
      case 1:
        return 'B 가 A 의 첫 bit 가 닿기 직전에 전송 → B 쪽에서 충돌'
      case 2:
        return '충돌 신호가 A 쪽으로 되돌아감'
      default:
        return G.detect ? 'A 가 아직 전송 중에 신호를 받음 → 충돌 감지' : 'A 는 이미 전송을 끝냄 → 충돌을 못 알아챔'
    }
  }

  // 왼쪽 시간 눈금 : 값이 같으면 이름을 합치고 (T=2Tp), 가까우면 글자를 위아래로 어긋나게 둔다
  const Raw = [
    { t: Tp, name: 'Tp', color: Dim },
    { t: 2 * Tp, name: '2Tp', color: NavyText },
    { t: TFr, name: 'T', color: Fg },
  ].sort((p, q) => p.t - q.t)
  const Merged: { t: number; name: string; color: string }[] = []
  for (const r of Raw) {
    const Last = Merged[Merged.length - 1]
    if (Last && Math.abs(Last.t - r.t) < 1e-9) Merged[Merged.length - 1] = { t: Last.t, name: `${r.name}=${Last.name}`, color: r.color === Fg ? Fg : Last.color }
    else Merged.push(r)
  }
  let PrevY = -Infinity
  const Ticks = Merged.map((m) => {
    const Ly = Math.max(y(m.t) - 4, PrevY + 14)
    PrevY = Ly
    return { ...m, ly: Ly, text: `${m.name} ${fmt(m.t)} μs` }
  })

  const Wave = k >= 2 ? (k === 2 ? easeOut(Prog) : 1) : 0
  const Verdict = k >= 3

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`CSMA/CD frame 최소 크기. frame ${Bits} bit, T = ${fmt(TFr)} μs, 2Tp = ${fmt(2 * Tp)} μs. ${caption()}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        <text x={XA} y={Pad + 8} fill={Fg} fontSize={13} fontWeight={700} textAnchor="middle">
          {Lab.a}
        </text>
        <text x={XB} y={Pad + 8} fill={Fg} fontSize={13} fontWeight={700} textAnchor="middle">
          {Lab.b}
        </text>
        <text x={Pad} y={Top - 8} fill={Dim} fontSize={12}>
          시간 ↓
        </text>
        <line x1={XA} x2={XA} y1={Top - 18} y2={Bottom} stroke={Line} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={XB} x2={XB} y1={Top - 18} y2={Bottom} stroke={Line} strokeWidth={1} strokeDasharray="3 3" />

        {/* 시간 눈금 */}
        {Ticks.map((t) => (
          <g key={t.name}>
            <line x1={Pad + 4} x2={XB + 20} y1={y(t.t)} y2={y(t.t)} stroke={Line} strokeWidth={1} strokeDasharray="2 4" />
            <text x={Pad} y={t.ly} fill={t.color} fontSize={12} fontFamily={Mono}>
              {t.text}
            </text>
          </g>
        ))}

        {/* A 의 frame : 퍼져 나가는 평행사변형과 A 쪽 전송 막대 */}
        <g className={FadeInClass}>
          <polygon points={`${XA},${y(0)} ${XB},${y(Tp)} ${XB},${y(TFr + Tp)} ${XA},${y(TFr)}`} fill={Primary} opacity={0.22} stroke={Primary} strokeWidth={1.5} strokeLinejoin="round" />
          <rect x={XA - BarW / 2} y={y(0)} width={BarW} height={Math.max(y(TFr) - y(0), 1)} rx={2} fill={Primary} />
        </g>

        {/* 충돌 : B 가 A 의 첫 bit 가 닿기 직전에 보냄 */}
        {k >= 1 && (
          <g key="col" className={FadeInClass}>
            <rect x={XB - BarW / 2} y={y(Tp)} width={BarW} height={16} rx={2} fill={NavyText} />
            <circle cx={XB} cy={y(Tp)} r={7} strokeWidth={2} style={{ fill: Verdict ? Navy : Point, stroke: Verdict ? NavyText : Point, transition: T }} />
            <text x={XB + 14} y={y(Tp) + 4} fill={Verdict ? NavyText : Point} fontSize={12} fontWeight={700}>
              {Lab.collision}
            </text>
          </g>
        )}

        {/* 충돌 신호가 A 로 되돌아간다 */}
        {k >= 2 && <path d={`M${XB} ${y(Tp)} L${XA} ${y(2 * Tp)}`} pathLength={1} fill="none" stroke={NavyText} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - Wave} />}

        {/* A 쪽 결과 */}
        {Verdict && (
          <g key={`v${G.detect}`} className={FadeInClass}>
            <circle cx={XA} cy={y(2 * Tp)} r={8} fill="none" stroke={Point} strokeWidth={2.5} />
            {!G.detect && (
              <text x={XA + 14} y={y(2 * Tp) + 4} fill={Point} fontSize={13} fontWeight={700}>
                ×
              </text>
            )}
            {G.detect && (
              <text x={XA + 14} y={y(2 * Tp) + 4} fill={Point} fontSize={13} fontWeight={700}>
                ○
              </text>
            )}
          </g>
        )}

        <text key={`c${k}${G.detect}`} className={FadeInClass} x={W / 2} y={CapY} fill={Verdict && !G.detect ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {caption()}
        </text>
        <text x={W / 2} y={CapY + 20} fill={Dim} fontSize={12} textAnchor="middle" dominantBaseline="middle" fontFamily={Mono}>
          T = {Bits}/{Mbps} = {fmt(TFr)} {TFr >= 2 * Tp - 1e-9 ? '≥' : '<'} 2Tp = {fmt(2 * Tp)}
        </text>
      </svg>

      <StepControls k={k} last={3} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />

      <label style={{ display: 'grid', gap: 2, padding: '4px 16px 8px', color: Fg, fontSize: 13 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span>
            {Lab.slider} {Bits} bit = {Bits / 8} byte
          </span>
          <span style={{ color: Dim }}>최소 {fmt(MinBits)} bit = {fmt(MinBits / 8)} byte</span>
        </span>
        <input type="range" min={64} max={1024} step={16} value={Bits} aria-label={Lab.slider} onChange={(e) => setBits(Number(e.target.value))} style={{ width: '100%', height: 40, margin: 0, accentColor: Primary, touchAction: 'manipulation' }} />
      </label>
    </div>
  )
}
