// Delay : 시간이 아래로 흐르는 선 위에 transmission · propagation · queuing · processing 을 차례로 쌓아 총 delay 를 만든다
import { FadeInClass, fadeInCss, easeOut, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { delayParts, fmtMs } from './delay'

const StepMs = 1800
const HoldMs = 3000
const Count = 5
const GrowMs = 1100

// 이번 단계에서 소개하는 delay 는 포인트 노랑, 나머지는 제 색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sender: string; receiver: string; time: string; transmission: string; propagation: string; queuing: string; processing: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', receiver: L.receiver ?? '', time: L.time ?? '', transmission: L.transmission ?? '', propagation: L.propagation ?? '', queuing: L.queuing ?? '', processing: L.processing ?? '' }
}

const num = (n: number) => n.toLocaleString('en-US')

const W = 440
const Xs = 150
const Xr = 290
const Top = 56
const Span = 200
const BarW = 14

export default function DelayTypes({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const SizeKbit = Number(values.sizeKbit) || 12
  const Mbps = Number(values.bandwidthMbps) || 10
  const Km = Number(values.distanceKm) || 600
  const KmPerSec = Number(values.propSpeed) || 200000
  const D = delayParts({ sizeKbit: SizeKbit, bandwidthMbps: Mbps, distanceKm: Km, speedKmPerSec: KmPerSec, queuingMs: Number(values.queuingMs ?? 2), processingMs: Number(values.processingMs ?? 1) })

  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Count - 1)

  const Tw = tweenMs(StepMs, Speed)
  const Tr = tween(Reduced, Tw, ['transform', 'fill', 'stroke', 'opacity'])
  // 전파 선은 단계 1 에서 송신 쪽에서 수신 쪽으로 뻗어 나간다
  const Grow = useSceneTime(k, GrowMs / Speed, Reduced)
  const Pr = k === 1 ? easeOut(Grow) : 1

  // 시간 → 세로 길이 : 네 delay 를 모두 쌓은 길이가 Span 이 되도록 고정한다
  const S = Span / (D.total || 1)
  const ShowQ = k >= 2
  const ShowP = k >= 3
  const OffTrans = ((ShowQ ? D.queuing : 0) + (ShowP ? D.processing : 0)) * S
  const OffQueue = (ShowP ? D.processing : 0) * S
  const Tt = D.transmission * S
  const Tp = D.propagation * S
  const Bottom = Top + Span

  const Active = k <= 3 ? k : -1
  const Desc = [
    `transmission = ${num(SizeKbit * 1000)} bit ÷ ${Mbps} Mbps = ${fmtMs(D.transmission)} ms`,
    `propagation = ${num(Km)} km ÷ ${num(KmPerSec)} km/s = ${fmtMs(D.propagation)} ms`,
    `queuing = ${fmtMs(D.queuing)} ms`,
    `processing = ${fmtMs(D.processing)} ms`,
    `delay = ${[D.transmission, D.propagation, D.queuing, D.processing].map(fmtMs).join(' + ')} = ${fmtMs(D.total)} ms`,
  ][k]

  const barLabel = (text: string, ms: number, y: number, on: boolean) => (
    <text x={Xs - BarW / 2 - 8} y={y} fill={on ? Point : Fg} fontSize={12} textAnchor="end" dominantBaseline="middle">
      {text} {fmtMs(ms)} ms
    </text>
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${Bottom + 72}`} role="img" aria-label={`Delay. ${Desc}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Tw)}</style>

        {/* 송신 · 수신 선 */}
        {[
          [Xs, Lab.sender],
          [Xr, Lab.receiver],
        ].map(([x, t]) => (
          <g key={String(t)}>
            <line x1={Number(x)} x2={Number(x)} y1={Top - 4} y2={Bottom + 6} stroke={Line} strokeWidth={2} />
            <text x={Number(x)} y={Top - 14} fill={Dim} fontSize={12} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <text x={10} y={Top - 14} fill={Dim} fontSize={12}>
          {Lab.time} ↓
        </text>

        {/* processing : 가장 먼저 (단계 3 에서 나타나 나머지를 아래로 민다) */}
        {ShowP && D.processing > 0 && (
          <g className={FadeInClass}>
            <rect x={Xs - BarW / 2} y={Top} width={BarW} height={D.processing * S} rx={3} strokeWidth={1.5} style={{ fill: Active === 3 ? Point : Line, stroke: Active === 3 ? Point : Dim, transition: Tr }} />
            {barLabel(Lab.processing, D.processing, Top + (D.processing * S) / 2, Active === 3)}
          </g>
        )}

        {/* queuing : 단계 2 에서 나타나고, processing 이 생기면 아래로 밀린다 */}
        {ShowQ && D.queuing > 0 && (
          <g style={{ transform: `translate(0px, ${OffQueue}px)`, transition: Tr }}>
            <g className={FadeInClass}>
              <rect x={Xs - BarW / 2} y={Top} width={BarW} height={D.queuing * S} rx={3} strokeWidth={1.5} style={{ fill: Active === 2 ? Point : Line, stroke: Active === 2 ? Point : Dim, transition: Tr }} />
              {barLabel(Lab.queuing, D.queuing, Top + (D.queuing * S) / 2, Active === 2)}
            </g>
          </g>
        )}

        {/* transmission 과 packet 이 지나가는 평행사변형 : queuing · processing 만큼 아래로 밀린다 */}
        <g style={{ transform: `translate(0px, ${OffTrans}px)`, transition: Tr }}>
          {k >= 1 && (
            <polygon
              points={`${Xs},${Top} ${Xs + (Xr - Xs) * Pr},${Top + Tp * Pr} ${Xs + (Xr - Xs) * Pr},${Top + Tt + Tp * Pr} ${Xs},${Top + Tt}`}
              fill={Deep}
              fillOpacity={0.4}
              stroke="none"
            />
          )}
          {k >= 1 && (
            <g>
              <line x1={Xs} y1={Top} x2={Xs + (Xr - Xs) * Pr} y2={Top + Tp * Pr} stroke={NavyText} strokeWidth={1.5} />
              <line x1={Xs} y1={Top + Tt} x2={Xs + (Xr - Xs) * Pr} y2={Top + Tt + Tp * Pr} stroke={NavyText} strokeWidth={1.5} />
            </g>
          )}
          <rect x={Xs - BarW / 2} y={Top} width={BarW} height={Tt} rx={3} strokeWidth={1.5} style={{ fill: Active === 0 ? Point : Deep, stroke: Active === 0 ? Point : Primary, transition: Tr }} />
          {barLabel(Lab.transmission, D.transmission, Top + Tt / 2, Active === 0)}

          {/* propagation : 첫 bit 가 나가서 도착할 때까지 */}
          {k >= 1 && (
            <g className={FadeInClass}>
              <path d={`M${Xr + 8} ${Top}H${Xr + 14}V${Top + Tp}H${Xr + 8}`} fill="none" strokeWidth={2} style={{ stroke: Active === 1 ? Point : Navy, transition: Tr }} />
              <text x={Xr + 22} y={Top + Tp / 2} fill={Active === 1 ? Point : Fg} fontSize={12} dominantBaseline="middle">
                {Lab.propagation}
              </text>
              <text x={Xr + 22} y={Top + Tp / 2 + 15} fill={Active === 1 ? Point : Fg} fontSize={12} dominantBaseline="middle">
                {fmtMs(D.propagation)} ms
              </text>
              {/* 첫 bit · 마지막 bit 도착 */}
              <circle cx={Xr} cy={Top + Tp} r={4} fill={NavyText} />
              <circle cx={Xr} cy={Top + Tt + Tp} r={4} fill={NavyText} />
            </g>
          )}
        </g>

        {/* 전체 : 첫 출발부터 마지막 bit 도착까지 */}
        {k === 4 && (
          <g className={FadeInClass}>
            <path d={`M${W - 18} ${Top}H${W - 12}V${Top + Span}H${W - 18}`} fill="none" stroke={Point} strokeWidth={2.5} />
          </g>
        )}

        <text key={`d${k}`} className={FadeInClass} x={W / 2} y={Bottom + 42} fill={k === 4 ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Desc}
        </text>
      </svg>
      <StepControls k={k} last={Count - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
