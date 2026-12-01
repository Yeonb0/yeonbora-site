// DHCP DORA : client · server 사이 DISCOVER → OFFER → REQUEST → ACK 네 메시지
import { useMemo } from 'react'
import { clamp01, easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { doraFrames, DoraMsgs } from './dora'

const StepMs = 1300
const HoldMs = 2400
const W = 520
const Mono = 'ui-monospace, monospace'
const ChipW = 30
const ChipH = 24
const BoxW = 130
const BoxH = 40
const CxClient = 110
const CxServer = 410

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

const readText = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function DhcpDora({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Cast = values.cast !== false
  const L = readText(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo(() => doraFrames(), [])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Frames.length - 1)
  const F = Frames[k]

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Fast = Reduced ? 'none' : `opacity ${Math.round(Ms * 0.4)}ms ease-out`
  // 지금 가는 메시지의 화살표가 자라는 진행도
  const Grow = easeOut(useSceneTime(k, Ms, Reduced))

  const BoxY = 10
  const RowY = (i: number) => BoxY + BoxH + 52 + i * 52
  const LifeEnd = RowY(3) + 26
  const TextY = LifeEnd + 28
  const H = TextY + 18
  const sx = (s: 'client' | 'server') => (s === 'client' ? CxClient : CxServer)
  const Captions = [L.intro, L.discover, L.offer, L.request, L.ack]
  const Caption = Captions[k] ?? ''

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`DHCP DORA. ${Caption}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* client · server 상자와 생명선 */}
        {[
          [CxClient, L.client ?? 'client'],
          [CxServer, L.server ?? 'DHCP server'],
        ].map(([x, t]) => (
          <g key={String(t)}>
            <rect x={Number(x) - BoxW / 2} y={BoxY} width={BoxW} height={BoxH} rx={8} fill="none" stroke={Primary} strokeWidth={1.5} />
            <text x={Number(x)} y={BoxY + BoxH / 2 + 1} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
              {t}
            </text>
            <line x1={Number(x)} y1={BoxY + BoxH} x2={Number(x)} y2={LifeEnd} stroke={Line} strokeWidth={1.5} strokeDasharray="4 4" />
          </g>
        ))}

        {/* 메시지 네 개 : 보낸 것은 화살표로 남고, 지금 것은 앞으로 자란다 */}
        {DoraMsgs.map((m, i) => {
          const Sent = F.shown > i
          const Now = F.shown === i + 1
          const y = RowY(i)
          const Fx = sx(m.from)
          const Tx = sx(m.to)
          const Dir = Tx > Fx ? 1 : -1
          const Head = Fx + (Tx - Fx) * (Now ? Grow : 1)
          return (
            <g key={m.name}>
              {Sent && (
                <g>
                  <line x1={Fx} y1={y} x2={Head - Dir * 6} y2={y} stroke={Now ? NavyText : Primary} strokeWidth={2} />
                  {(!Now || clamp01(Grow) >= 1) && <path d={`M${Tx} ${y} l${-Dir * 9} -5 l0 10 z`} fill={Now ? NavyText : Primary} />}
                </g>
              )}
              {Sent && (
                <g key={`t${m.name}`} className={Now ? FadeInClass : undefined}>
                  <text x={W / 2} y={y - 10} fill={Now ? Fg : Dim} fontSize={13} fontFamily={Mono} textAnchor="middle">
                    {i + 1}. {m.name}
                    {Cast ? ` · ${m.cast}` : ''}
                  </text>
                </g>
              )}
              {/* 칩 : 보내기 전에는 보내는 쪽에 숨어 있다가 앞으로 미끄러진다 */}
              <g style={{ transform: `translate(${(Sent ? Tx : Fx) - ChipW / 2}px, ${y - ChipH / 2}px)`, transition: T }}>
                <g style={{ opacity: Now ? 1 : 0, transition: Fast }}>
                  <rect x={0} y={0} width={ChipW} height={ChipH} rx={12} style={{ fill: m.cast === 'broadcast' && Cast ? Point : Deep, stroke: m.cast === 'broadcast' && Cast ? Point : Primary }} strokeWidth={1.5} />
                  <text x={ChipW / 2} y={ChipH / 2 + 1} fill={m.cast === 'broadcast' && Cast ? OnPoint : Fg} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                    {m.name[0]}
                  </text>
                </g>
              </g>
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={TextY} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {F.current ? `${F.current.name} : ${Caption}` : Caption}
        </text>
      </svg>
      <StepControls k={k} last={Frames.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
