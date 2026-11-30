// Go-Back-N : send window 가 ACK 에 맞춰 밀리고, frame 하나가 사라지면 timeout 후 window 를 통째로 다시 보낸다
import { useMemo } from 'react'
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

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Go-Back-N, window ${N}. ${describe(F)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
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
          <g>
            <rect x={cellX(F.sf) - 3} y={RowS - 4} width={(WinEnd - F.sf + 1) * (Cell + Gap) + 2} height={Cell + 8} rx={6} fill="none" stroke={Navy} strokeWidth={2} />
            <text x={cellX(F.sf) - 3} y={RowS - 10} fill={NavyText} fontSize={11}>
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
                fill={LostNow ? Point : Acked ? Line : 'none'}
                stroke={LostNow ? Point : Now ? NavyText : Waiting ? Primary : Ready ? Primary : Line}
                strokeWidth={Now ? 2.5 : Waiting ? 2 : 1}
                strokeDasharray={Ready ? '4 3' : undefined}
              />
              <text x={cellX(i) + Cell / 2} y={RowS + Cell / 2 + 1} fill={LostNow ? OnPoint : Acked || (!Waiting && !Ready) ? Dim : Fg} fontSize={15} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {seq(i)}
              </text>
            </g>
          )
        })}

        {/* Sf · Sn 표시 */}
        {F.sf < Total && (
          <text x={cellX(F.sf) + Cell / 2} y={RowMark} fill={NavyText} fontSize={11} fontFamily={Mono} textAnchor="middle">
            Sf{F.sf < F.sn ? ' · timer' : ''}
          </text>
        )}
        {F.sn < Total && F.sn !== F.sf && (
          <text x={cellX(F.sn) + Cell / 2} y={RowMark} fill={Dim} fontSize={11} fontFamily={Mono} textAnchor="middle">
            Sn
          </text>
        )}

        {/* 전송 중 : 왼쪽이 먼저 도착 */}
        {(F.kind === 'lost' || F.kind === 'drop' || F.kind === 'recv') && F.frame !== undefined && (
          <g>
            <rect x={cellX(0)} y={RowC + 2} width={ChipW} height={Cell - 4} rx={13} fill={F.kind === 'lost' ? Point : 'none'} stroke={F.kind === 'lost' ? Point : F.kind === 'drop' ? Dim : Primary} strokeDasharray={F.kind === 'drop' ? '3 3' : undefined} />
            <text x={cellX(0) + ChipW / 2} y={RowC + Cell / 2 + 1} fill={F.kind === 'lost' ? OnPoint : F.kind === 'drop' ? Dim : Fg} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {F.kind === 'lost' ? '×' : seq(F.frame)}
            </text>
          </g>
        )}
        {F.inflight.map((f, j) => {
          const x = cellX(j + (F.kind === 'send' || F.kind === 'timeout' ? 0 : 1))
          const Newest = F.kind === 'send' && j === F.inflight.length - 1
          return (
            <g key={`c${f}-${j}`}>
              <rect x={x} y={RowC + 2} width={ChipW} height={Cell - 4} rx={13} fill="none" stroke={Newest ? NavyText : Primary} strokeWidth={Newest ? 2 : 1} />
              <text x={x + ChipW / 2} y={RowC + Cell / 2 + 1} fill={Fg} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {seq(f)}
              </text>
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
              <rect x={cellX(i)} y={RowR} width={Cell} height={Cell} rx={4} fill={Got ? Deep : 'none'} stroke={GotNow ? NavyText : Next ? NavyText : Line} strokeWidth={GotNow ? 2.5 : Next ? 2 : 1} />
              <text x={cellX(i) + Cell / 2} y={RowR + Cell / 2 + 1} fill={Got ? Fg : Dim} fontSize={15} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {seq(i)}
              </text>
              {Next && (
                <text x={cellX(i) + Cell / 2} y={RowR + Cell + 13} fill={NavyText} fontSize={11} fontFamily={Mono} textAnchor="middle">
                  Rn
                </text>
              )}
            </g>
          )
        })}

        <text x={W / 2} y={RowEv} fill={F.kind === 'lost' || F.kind === 'timeout' ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(F)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
