// Go-Back-N : send window 가 ACK 에 맞춰 밀리고, frame 하나가 사라지면 timeout 후 window 를 통째로 다시 보낸다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { gbnFrames, seq, type Frame } from './gbn'

const Cell = 30
const Gap = 4
const Pad = 16
const LabelW = 64
const StepMs = 900
const HoldMs = 2200

// window 테두리는 포인트 남색, 사라진 frame 은 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sender: string; channel: string; receiver: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', channel: L.channel ?? '', receiver: L.receiver ?? '' }
}

// 장면 설명 한 줄
function describe(F: Frame): string {
  const s = F.frame === undefined ? 0 : seq(F.frame)
  switch (F.kind) {
    case 'send':
      return `frame ${s} 보냄${F.resend ? ' (다시)' : ''}`
    case 'recv':
      return `frame ${s} 받음 → ACK ${seq(F.rn)} · window 이동`
    case 'lost':
      return `frame ${s} 사라짐`
    case 'drop':
      return `frame ${s} 순서가 아님 → 버림 (기다리는 번호 ${seq(F.rn)})`
    case 'timeout':
      return `timer 만료 → frame ${seq(F.sf)} 부터 window 다시 보냄`
  }
}

export default function GbnWindow({ values }: VizProps) {
  const Total = Math.round(Number(values.total) || 8)
  const N = Math.round(Number(values.window) || 4)
  const LostRaw = Math.round(Number(values.lost ?? 2))
  const Lost = LostRaw < Total ? LostRaw : -1
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 460
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => {
    try {
      return gbnFrames({ total: Total, window: N, lost: Lost })
    } catch {
      return []
    }
  }, [Total, N, Lost])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Frames.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  // 단계 사이 전환 : 위치는 transform, 색은 fill · stroke 로 잇는다
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const move = (x: number, y = 0) => ({ transform: `translate(${x}px, ${y}px)`, transition: T })

  const F = Frames[k]
  const W = Pad * 2 + LabelW + Total * (Cell + Gap)
  const cellX = (i: number) => Pad + LabelW + i * (Cell + Gap)
  const RowS = Pad + 18
  const RowMark = RowS + Cell + 14
  const RowC = RowMark + 22
  const RowR = RowC + Cell + 22
  const RowEv = RowR + Cell + 30
  const H = RowEv + 12 + Pad
  const WinEnd = Math.min(F.sf + N, Total) - 1
  const Mono = 'ui-monospace, monospace'
  const ChipW = 26
  // 이번 장면에 채널에서 빠진 frame (받음 · 사라짐 · 버림) : 맨 앞 칸에 한 번 더 보여 준다
  const Consumed = F.kind === 'recv' || F.kind === 'lost' || F.kind === 'drop' ? F.frame : undefined

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Go-Back-N, window ${N}. ${describe(F)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {[
          [Lab.sender, RowS],
          [Lab.channel, RowC],
          [Lab.receiver, RowR],
        ].map(([t, y]) => (
          <text key={String(y)} x={Pad} y={Number(y) + Cell / 2} fill={Dim} fontSize={12} dominantBaseline="middle">
            {t}
          </text>
        ))}

        {/* send window */}
        {F.sf < Total && (
          <g style={move(cellX(F.sf) - 3)}>
            <rect x={0} y={RowS - 4} width={(WinEnd - F.sf + 1) * (Cell + Gap) + 2} height={Cell + 8} rx={6} fill="none" stroke={Navy} strokeWidth={2} style={{ transition: Reduced ? 'none' : `width ${Ms}ms ease-in-out` }} />
            <text x={0} y={RowS - 10} fill={NavyText} fontSize={11}>
              window (N = {N})
            </text>
          </g>
        )}

        {/* 송신 칸 : ACK 받음 · 보내고 기다림 · 보낼 수 있음 · 아직 */}
        {Array.from({ length: Total }, (_, i) => {
          const Acked = i < F.sf
          const Waiting = i >= F.sf && i < F.sn
          const Ready = i >= F.sn && i <= WinEnd
          const Now = F.frame === i && F.kind === 'send'
          const LostNow = F.frame === i && F.kind === 'lost'
          return (
            <g key={`s${i}`}>
              <rect
                x={cellX(i)}
                y={RowS}
                width={Cell}
                height={Cell}
                rx={4}
                strokeWidth={Now ? 2.5 : Waiting ? 2 : 1}
                strokeDasharray={Ready ? '4 3' : undefined}
                style={{ fill: LostNow ? Point : Acked ? Line : 'transparent', stroke: LostNow ? Point : Now ? NavyText : Waiting || Ready ? Primary : Line, transition: T }}
              />
              <text x={cellX(i) + Cell / 2} y={RowS + Cell / 2 + 1} style={{ fill: LostNow ? OnPoint : Acked || (!Waiting && !Ready) ? Dim : Fg, transition: T }} fontSize={15} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {seq(i)}
              </text>
            </g>
          )
        })}

        {/* Sf · Sn 표시 */}
        {F.sf < Total && (
          <g style={move(cellX(F.sf) + Cell / 2)}>
            <text x={0} y={RowMark} fill={NavyText} fontSize={11} fontFamily={Mono} textAnchor="middle">
              Sf{F.sf < F.sn ? ' · timer' : ''}
            </text>
          </g>
        )}
        {F.sn < Total && F.sn !== F.sf && (
          <g style={move(cellX(F.sn) + Cell / 2)}>
            <text x={0} y={RowMark} fill={Dim} fontSize={11} fontFamily={Mono} textAnchor="middle">
              Sn
            </text>
          </g>
        )}

        {/* 전송 중 : 왼쪽이 먼저 도착, 칩은 frame 마다 같은 key 라 앞으로 미끄러진다 */}
        {[...(Consumed !== undefined ? [Consumed] : []), ...F.inflight].map((f, j) => {
          const Gone = j === 0 && Consumed !== undefined
          const IsLost = Gone && F.kind === 'lost'
          const IsDrop = Gone && F.kind === 'drop'
          const Newest = F.kind === 'send' && f === F.frame
          return (
            <g key={`c${f}`} style={move(cellX(j), RowC + 2)}>
              <g className={Newest ? FadeInClass : undefined}>
                <rect x={0} y={0} width={ChipW} height={Cell - 4} rx={13} strokeWidth={Newest ? 2 : 1} strokeDasharray={IsDrop ? '3 3' : undefined} style={{ fill: IsLost ? Point : 'transparent', stroke: IsLost ? Point : IsDrop ? Dim : Newest ? NavyText : Primary, transition: T }} />
                <text x={ChipW / 2} y={(Cell - 4) / 2 + 1} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: IsLost ? OnPoint : IsDrop ? Dim : Fg, transition: T }}>
                  {IsLost ? '×' : seq(f)}
                </text>
              </g>
            </g>
          )
        })}

        {/* 수신 : 받은 frame · 기다리는 번호 Rn */}
        {Array.from({ length: Total }, (_, i) => {
          const Got = i < F.rn
          const Next = i === F.rn
          const GotNow = F.kind === 'recv' && F.frame === i
          return (
            <g key={`r${i}`}>
              <rect x={cellX(i)} y={RowR} width={Cell} height={Cell} rx={4} strokeWidth={GotNow ? 2.5 : Next ? 2 : 1} style={{ fill: Got ? Deep : 'transparent', stroke: GotNow || Next ? NavyText : Line, transition: T }} />
              <text x={cellX(i) + Cell / 2} y={RowR + Cell / 2 + 1} style={{ fill: Got ? Fg : Dim, transition: T }} fontSize={15} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {seq(i)}
              </text>
            </g>
          )
        })}

        {F.rn < Total && (
          <g style={move(cellX(F.rn) + Cell / 2)}>
            <text x={0} y={RowR + Cell + 13} fill={NavyText} fontSize={11} fontFamily={Mono} textAnchor="middle">
              Rn
            </text>
          </g>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={F.kind === 'lost' || F.kind === 'timeout' ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(F)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
