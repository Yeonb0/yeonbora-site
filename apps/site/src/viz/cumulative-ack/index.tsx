// Cumulative ACK : ACK 2 가 사라져도 ACK 3 이 도착하면 1, 2 를 받았다는 뜻이라 window 가 두 칸 움직인다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { cumulativeAckScenes, seq, type CumScene } from './cumack'

const Cell = 30
const Gap = 4
const Pad = 16
const LabelW = 64
const MinW = 340
const StepMs = 900
const HoldMs = 2200

// window 테두리는 포인트 남색, 사라진 ACK 는 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sender: string; channel: string; ack: string; receiver: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', channel: L.channel ?? '', ack: L.ack ?? '', receiver: L.receiver ?? '' }
}

// 장면 설명 한 줄
function describe(F: CumScene): string {
  switch (F.kind) {
    case 'send':
      return `frame ${seq(F.frame ?? 0)} 보냄`
    case 'recv':
      return `frame ${seq(F.frame ?? 0)} 받음 → ACK ${seq(F.rn)} 보냄`
    case 'ack': {
      const N = F.ack ?? 0
      if ((F.moved ?? 1) > 1) return `ACK ${seq(N)} 도착 (frame ${seq(N - 1)} 까지 받음) → window ${F.moved} 칸 이동`
      return `ACK ${seq(N)} 도착 → window 한 칸 이동`
    }
    case 'ackLost':
      return `ACK ${seq(F.ack ?? 0)} 사라짐 → window 그대로`
  }
}

export default function CumulativeAck({ values }: VizProps) {
  const Total = Math.round(Number(values.total) || 4)
  const N = Math.round(Number(values.window) || 4)
  const LostAck = Math.round(Number(values.lostAck ?? 2))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo<CumScene[]>(() => {
    try {
      return cumulativeAckScenes({ total: Total, window: N, lostAck: LostAck })
    } catch {
      return []
    }
  }, [Total, N, LostAck])

  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Scenes.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Scenes.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const move = (x: number, y = 0) => ({ transform: `translate(${x}px, ${y}px)`, transition: T })

  const F = Scenes[k]
  const W = Math.max(MinW, Pad * 2 + LabelW + Total * (Cell + Gap))
  const Left = (W - (LabelW + Total * (Cell + Gap))) / 2
  const cellX = (i: number) => Left + LabelW + i * (Cell + Gap)
  const RowS = Pad + 18
  const RowMark = RowS + Cell + 14
  const RowC = RowMark + 22
  const RowA = RowC + Cell + 12
  const RowR = RowA + Cell + 12
  const RowEv = RowR + Cell + 30
  // 설명 줄은 화살표 앞뒤로 나눠 두 줄까지
  const EvLines = describe(F).split(' → ')
  const H = RowEv + 12 + Pad + (EvLines.length - 1) * 16
  // 360px 에서도 글자가 9px 이상 되도록 viewBox 가 넓어지면 글자도 키운다
  const Fs = Math.max(12, Math.ceil((9.2 * W) / 336))
  const WinEnd = Math.min(F.sf + N, Total) - 1
  const Mono = 'ui-monospace, monospace'
  const ChipW = 26
  const AckW = 56
  // 이번 장면에 채널에서 빠진 frame (받음) : 맨 앞 칸에 한 번 더 보여 준다
  const Consumed = F.kind === 'recv' ? F.frame : undefined
  const AckChip = F.kind === 'ack' || F.kind === 'ackLost'
  const AckLost = F.kind === 'ackLost'

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cumulative ACK, window ${N}. ${describe(F)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {[
          [Lab.sender, RowS],
          [Lab.channel, RowC],
          [Lab.ack, RowA],
          [Lab.receiver, RowR],
        ].map(([t, y]) => (
          <text key={String(y)} x={Left} y={Number(y) + Cell / 2} fill={Dim} fontSize={Fs} dominantBaseline="middle">
            {t}
          </text>
        ))}

        {/* send window */}
        {F.sf < Total && (
          <g style={move(cellX(F.sf) - 3)}>
            <rect x={0} y={RowS - 4} width={(WinEnd - F.sf + 1) * (Cell + Gap) + 2} height={Cell + 8} rx={6} fill="none" stroke={Navy} strokeWidth={2} style={{ transition: Reduced ? 'none' : `width ${Ms}ms ease-in-out` }} />
            <text x={0} y={RowS - 10} fill={NavyText} fontSize={Fs}>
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
          return (
            <g key={`s${i}`}>
              <rect x={cellX(i)} y={RowS} width={Cell} height={Cell} rx={4} strokeWidth={Now ? 2.5 : Waiting ? 2 : 1} strokeDasharray={Ready ? '4 3' : undefined} style={{ fill: Acked ? Line : 'transparent', stroke: Now ? NavyText : Waiting || Ready ? Primary : Line, transition: T }} />
              <text x={cellX(i) + Cell / 2} y={RowS + Cell / 2 + 1} style={{ fill: Acked || (!Waiting && !Ready) ? Dim : Fg, transition: T }} fontSize={15} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {seq(i)}
              </text>
            </g>
          )
        })}

        {/* Sf · Sn 표시 */}
        {F.sf < Total && (
          <g style={move(cellX(F.sf) + Cell / 2)}>
            <text x={0} y={RowMark} fill={NavyText} fontSize={Fs} fontFamily={Mono} textAnchor="middle">
              Sf
            </text>
          </g>
        )}
        {F.sn < Total && F.sn !== F.sf && (
          <g style={move(cellX(F.sn) + Cell / 2)}>
            <text x={0} y={RowMark} fill={Dim} fontSize={Fs} fontFamily={Mono} textAnchor="middle">
              Sn
            </text>
          </g>
        )}

        {/* 전송 중 frame : 칩은 frame 마다 같은 key 라 앞으로 미끄러진다 */}
        {[...(Consumed !== undefined ? [Consumed] : []), ...F.inflight].map((f, j) => {
          const Gone = j === 0 && Consumed !== undefined
          const Newest = F.kind === 'send' && f === F.frame
          return (
            <g key={`c${f}`} style={move(cellX(j), RowC + 2)}>
              <g className={Newest ? FadeInClass : undefined}>
                <rect x={0} y={0} width={ChipW} height={Cell - 4} rx={13} strokeWidth={Newest ? 2 : 1} style={{ fill: 'transparent', stroke: Newest ? NavyText : Gone ? Dim : Primary, transition: T }} />
                <text x={ChipW / 2} y={(Cell - 4) / 2 + 1} fontSize={Math.max(13, Fs)} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Gone ? Dim : Fg, transition: T }}>
                  {seq(f)}
                </text>
              </g>
            </g>
          )
        })}

        {/* 돌아오는 ACK : 사라지면 노랑 */}
        {AckChip && (
          <g key={`ack${k}`} className={FadeInClass} style={{ transform: `translate(${cellX(0)}px, ${RowA + 2}px)` }}>
            <rect x={0} y={0} width={AckW} height={Cell - 4} rx={13} strokeWidth={2} style={{ fill: AckLost ? Point : 'transparent', stroke: AckLost ? Point : NavyText }} />
            <text x={AckW / 2} y={(Cell - 4) / 2 + 1} fontSize={Fs} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: AckLost ? OnPoint : Fg }}>
              {AckLost ? `${seq(F.ack ?? 0)} ×` : `ACK ${seq(F.ack ?? 0)}`}
            </text>
          </g>
        )}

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
            <text x={0} y={RowR + Cell + 13} fill={NavyText} fontSize={Fs} fontFamily={Mono} textAnchor="middle">
              Rn
            </text>
          </g>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={AckLost ? Point : Fg} fontSize={Math.max(13, Fs)} textAnchor="middle" dominantBaseline="middle">
          {EvLines.map((t, i) => (
            <tspan key={i} x={W / 2} dy={i === 0 ? 0 : 16}>
              {i === 0 && EvLines.length > 1 ? `${t} →` : t}
            </tspan>
          ))}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
