// Go-Back-N timeout case : 장면마다 송신 창 · 수신 R_n 이 옮겨지고 Frame · ACK 이 오간다 (원본 framing-error-control img_18)
import { easeOut, fadeInCss, FadeInClass, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { Msgs, RecvSeq, Scenes, SendSeq, travel, WinSize, type Msg, type Timer } from './gbn'

// 한 장면 시간 (ms, 속도 1 기준) · 끝 장면을 보여 주는 시간 (ms)
const StepMs = 1600
const HoldMs = 2600

const W = 424
const Cell = 30
const Gap = 3
const X0 = (W - (SendSeq.length * (Cell + Gap) - Gap)) / 2
const cellX = (i: number) => X0 + i * (Cell + Gap)

// 세로 자리
const SendHead = 22
const SendStrip = 66
const SendLabel = SendStrip + Cell + 22
const ChanTop = SendLabel + 14
const ChanBottom = ChanTop + 156
const RecvHead = ChanBottom + 28
const RecvStrip = RecvHead + 44
const RecvLabel = RecvStrip + Cell + 22
const H = RecvLabel + 12

// Frame 은 왼쪽 길로 내려가고 ACK 은 오른쪽 길로 올라온다
const LaneX = { frame: W * 0.3, ack: W * 0.72 }
const ChipW = 138
const ChipH = 26

// Frame 보라 · ACK 남색 글자색 · 보냈지만 ACK 못 받은 칸 · R_n · 손실 노랑 · 창 띠 남색
const { bg: Bg, fg: Fg, dim: Dim, primary: Frame, navyText: Ack, navyPoint: Band, point: Point, onPoint: OnPoint } = Role
const Mono = 'ui-monospace, monospace'

function Sub({ x, y, base, sub, anchor }: { x: number; y: number; base: string; sub: string; anchor: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fill={Fg} fontSize={15} textAnchor={anchor}>
      {base}
      <tspan dy={4} fontSize={11}>
        {sub}
      </tspan>
    </text>
  )
}

// 원본 포인터 모양 : 칸 왼쪽 경계에서 올라가 옆으로 꺾인 선 + 이름
function Pointer({ x, y, base, sub, side, ms, reduced }: { x: number; y: number; base: string; sub: string; side: 'left' | 'right'; ms: number; reduced: boolean }) {
  const Dx = side === 'left' ? -8 : 8
  return (
    <g style={{ transform: `translateX(${x}px)`, transition: tween(reduced, ms) }}>
      <path d={`M0 ${y + 18}V${y}H${Dx}`} fill="none" stroke={Fg} strokeWidth={1.3} />
      <Sub x={Dx + (side === 'left' ? -2 : 2)} y={y + 4} base={base} sub={sub} anchor={side === 'left' ? 'end' : 'start'} />
    </g>
  )
}

function Strip({ y, Seq, Marked, ms, reduced }: { y: number; Seq: number[]; Marked: Set<number>; ms: number; reduced: boolean }) {
  return (
    <g>
      {Seq.map((n, i) => {
        const On = Marked.has(i)
        return (
          <g key={i}>
            <rect x={cellX(i)} y={y} width={Cell} height={Cell} rx={3} fill={On ? Point : Bg} stroke={On ? Point : Dim} strokeWidth={1.2} style={{ transition: tween(reduced, ms, ['fill', 'stroke']) }} />
            <text x={cellX(i) + Cell / 2} y={y + Cell / 2 + 1} fill={On ? OnPoint : Fg} fontSize={16} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ transition: tween(reduced, ms, ['fill']) }}>
              {n}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Clock({ x, y, timer }: { x: number; y: number; timer: Timer | 'run' }) {
  if (timer === 'stop') {
    return (
      <g>
        <circle cx={x} cy={y - 5} r={5} fill={Point} />
        <text x={x - 12} y={y} fill={Fg} fontSize={14} textAnchor="end">
          Stop timer
        </text>
      </g>
    )
  }
  const Text = timer === 'start' ? 'Start timer' : timer === 'timeout' ? 'Time-out · Restart' : ''
  return (
    <g>
      <circle cx={x} cy={y - 5} r={9} fill={timer === 'timeout' ? Point : 'none'} stroke={timer === 'timeout' ? Point : Band} strokeWidth={2} />
      <path d={`M${x} ${y - 11}V${y - 5}L${x + 4} ${y - 2}`} fill="none" stroke={timer === 'timeout' ? OnPoint : Ack} strokeWidth={1.6} strokeLinecap="round" />
      {Text && (
        <text key={Text} className={FadeInClass} x={x - 16} y={y} fill={timer === 'timeout' ? Point : Fg} fontSize={14} textAnchor="end">
          {Text}
        </text>
      )}
    </g>
  )
}

function Chip({ m, p }: { m: Msg; p: number }) {
  const IsFrame = m.dir === 'frame'
  const Color = IsFrame ? Frame : Ack
  const X = LaneX[m.dir]
  // Frame 은 위 (송신) 에서 아래로, ACK 은 아래 (수신) 에서 위로
  const Top = ChanTop + 4
  const Span = ChanBottom - ChanTop - ChipH - 8
  const Y = IsFrame ? Top + Span * p : Top + Span * (1 - p)
  const Tip = IsFrame ? `M${-6} ${ChipH}L0 ${ChipH + 7}L6 ${ChipH}z` : `M${-6} 0L0 -7L6 0z`
  return (
    <g style={{ transform: `translate(${X}px, ${Y}px)` }}>
      <rect x={-ChipW / 2} y={0} width={ChipW} height={ChipH} rx={6} fill={Bg} stroke={Color} strokeWidth={1.8} />
      <path d={Tip} fill={Color} />
      <text x={0} y={ChipH / 2 + 1} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
        {m.label}
      </text>
    </g>
  )
}

export default function GbnTimeout({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 440
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Steps.k
  const Ms = tweenMs(StepMs, Speed)
  // 메시지가 가는 시간은 장면 전환보다 길게 (한 장면의 6할)
  const T = easeOut(useSceneTime(k, Math.round((StepMs / Speed) * 0.6), Reduced))
  const S = Scenes[k]

  const Flying = Msgs.map((m) => ({ m, p: travel(m, k, T) })).filter((x): x is { m: Msg; p: number } => x.p !== null)
  const Lost = Flying.find((x) => x.m.lost)
  const Timer: Timer | 'run' = S.timer ?? 'run'
  const Aria = [S.send && `Sender ${S.send}`, ...Flying.map((x) => x.m.label + (x.m.lost ? ' Lost' : '')), S.recv && `Receiver ${S.recv}`, S.noAction && 'No action'].filter(Boolean).join(', ')

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={Aria} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 송신 A */}
        <text x={X0} y={SendHead} fill={Dim} fontSize={14}>
          Sender A
        </text>
        <Clock x={W - X0 - 9} y={SendHead} timer={Timer} />
        <rect
          x={0}
          y={SendStrip - 5}
          width={WinSize * (Cell + Gap) + 3}
          height={Cell + 10}
          rx={4}
          fill={Band}
          style={{ transform: `translateX(${cellX(S.sf) - 3}px)`, transition: tween(Reduced, Ms) }}
        />
        <Strip y={SendStrip} Seq={SendSeq} Marked={new Set(S.out)} ms={Ms} reduced={Reduced} />
        <Pointer x={cellX(S.sf) - 2} y={SendStrip - 26} base="S" sub="f" side="left" ms={Ms} reduced={Reduced} />
        <Pointer x={cellX(S.sn) + 2} y={SendStrip - 26} base="S" sub="n" side="right" ms={Ms} reduced={Reduced} />
        {S.send && (
          <text key={`s${k}`} className={FadeInClass} x={X0} y={SendLabel} fill={Fg} fontSize={15} fontWeight={600}>
            {S.send}
          </text>
        )}

        {/* 오가는 Frame · ACK */}
        {[LaneX.frame, LaneX.ack].map((x) => (
          <line key={x} x1={x} y1={ChanTop} x2={x} y2={ChanBottom} stroke={Dim} strokeWidth={1} strokeDasharray="3 5" opacity={0.6} />
        ))}
        {Flying.map((x) => (
          <Chip key={x.m.label} m={x.m} p={x.p} />
        ))}
        {Lost && T > 0.9 && (
          <g className={FadeInClass}>
            <path d={`M${LaneX.frame + ChipW / 2 + 8} ${ChanTop + 62}l12 12m0 -12l-12 12`} stroke={Point} strokeWidth={3} strokeLinecap="round" />
            <text x={LaneX.frame + ChipW / 2 + 28} y={ChanTop + 73} fill={Point} fontSize={15} fontWeight={600}>
              Lost
            </text>
          </g>
        )}

        {/* 수신 B */}
        <text x={X0} y={RecvHead} fill={Dim} fontSize={14}>
          Receiver B
        </text>
        <rect x={0} y={RecvStrip - 5} width={Cell + 6} height={Cell + 10} rx={4} fill={Band} style={{ transform: `translateX(${cellX(S.rn) - 3}px)`, transition: tween(Reduced, Ms) }} />
        <Strip y={RecvStrip} Seq={RecvSeq} Marked={new Set([S.rn])} ms={Ms} reduced={Reduced} />
        <Pointer x={cellX(S.rn) + Cell / 2} y={RecvStrip - 26} base="R" sub="n" side="right" ms={Ms} reduced={Reduced} />
        {S.recv && (
          <text key={`r${k}`} className={FadeInClass} x={X0} y={RecvLabel} fill={Fg} fontSize={15} fontWeight={600}>
            {S.recv}
            {S.noAction && (
              <tspan dx={12} fill={Point}>
                No action
              </tspan>
            )}
          </text>
        )}
      </svg>
      <StepControls k={k} last={Scenes.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Frame} />
    </div>
  )
}
