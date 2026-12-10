// Selective Repeat 에서 timer 를 하나만 쓸 때 : 원본 번호 목록 (framing-error-control img_21) 열 줄을 장면으로
// Frame 마다 세로 칸 하나 (위 Sender, 아래 Receiver). Frame 은 제 칸을 따라 내려가고 ACK 은 올라온다
// 아래 목록은 원본 문장 그대로, 지금 장면 줄을 강조한다. timer 표시는 지금 timer 가 걸린 Frame 위로 옮겨 간다
import { clamp01, easeOut, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { Chips, RecvCells, SendCells, Steps, TimerAt, WinFrom, type Chip } from './steps'

const StepMs = 2400
const HoldMs = 3000

const W = 440
const Cols = 5
const ColW = 76
const X0 = (W - Cols * ColW) / 2
const colX = (c: number) => X0 + c * ColW + ColW / 2
const CellW = 56
const SendY = 64
const RecvY = 300
const CellH = 34
// 칩이 다니는 길 : Sender 칸 아래 ~ Receiver 칸 위
const PathTop = SendY + CellH + 6
const PathBottom = RecvY - 6
const ChipH = 24
const H = RecvY + CellH + 50

const { bg: Bg, fg: Fg, dim: Dim, primary: FrameC, navyText: AckC, navyPoint: Band, point: Point, onPoint: OnPoint } = Role

function ChipView({ c, p }: { c: Chip; p: number }) {
  const Down = c.dir === 'down'
  const Span = PathBottom - PathTop - ChipH
  const Y = Down ? PathTop + Span * p : PathTop + Span * (1 - p)
  const Color = Down ? FrameC : AckC
  // 다 오면 받은 칸 색이 이어받고 칩은 사라진다
  const Fade = c.lostAt !== undefined ? 1 : clamp01((1 - p) * 8)
  const X = colX(c.col)
  return (
    <g style={{ transform: `translate(${X}px, ${Y}px)`, opacity: Fade }}>
      <rect x={-31} y={0} width={62} height={ChipH} rx={6} fill={Bg} stroke={Color} strokeWidth={1.8} />
      <path d={Down ? `M-5 ${ChipH}L0 ${ChipH + 6}L5 ${ChipH}z` : 'M-5 0L0 -6L5 0z'} fill={Color} />
      <text x={0} y={ChipH / 2 + 1} fill={Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
        {c.label}
      </text>
    </g>
  )
}

export default function SrTimerSteps({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 460
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const St = useSteps(Steps.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(St.k, Steps.length - 1)
  const Ms = tweenMs(StepMs, Speed)
  const T = useSceneTime(k, Math.round((StepMs / Speed) * 0.7), Reduced)
  const Send = SendCells[k]
  const Recv = RecvCells[k]
  const Tm = TimerAt[k]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${k + 1}. ${Steps[k]}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <text x={X0} y={20} fill={Dim} fontSize={14}>
          Sender
        </text>
        {/* window : 원본 7 번째 줄에서 한 칸 옮겨진다 */}
        <rect x={0} y={SendY - 6} width={4 * ColW - (ColW - CellW) + 12} height={CellH + 12} rx={6} fill={Band} style={{ transform: `translateX(${colX(WinFrom[k]) - CellW / 2 - 6}px)`, transition: tween(Reduced, Ms) }} />
        {/* timer : 지금 걸린 Frame 위 */}
        <g style={{ transform: `translateX(${colX(Tm.col)}px)`, transition: tween(Reduced, Ms) }}>
          <circle cx={0} cy={SendY - 22} r={9} fill={Tm.timeout ? Point : Bg} stroke={Tm.timeout ? Point : AckC} strokeWidth={2} style={{ transition: tween(Reduced, Ms, ['fill', 'stroke']) }} />
          <path d={`M0 ${SendY - 28}V${SendY - 22}L4 ${SendY - 19}`} fill="none" stroke={Tm.timeout ? OnPoint : AckC} strokeWidth={1.6} strokeLinecap="round" />
          <text x={14} y={SendY - 18} fill={Tm.timeout ? Point : Fg} fontSize={13}>
            {Tm.timeout ? 'timeout' : 'Timer'}
          </text>
        </g>
        {[0, 1, 2, 3, 4].map((c) => {
          const S = Send[c]
          return (
            <g key={`s${c}`}>
              <rect x={colX(c) - CellW / 2} y={SendY} width={CellW} height={CellH} rx={4} fill={S === 'sent' ? FrameC : Bg} stroke={S === 'none' ? Dim : FrameC} strokeWidth={1.4} strokeDasharray={S === 'none' ? '3 3' : undefined} opacity={S === 'acked' ? 0.5 : 1} style={{ transition: tween(Reduced, Ms, ['fill', 'stroke', 'opacity']) }} />
              <text x={colX(c)} y={SendY + CellH / 2 + 1} fill={S === 'sent' ? OnPoint : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
                Frame {c}
              </text>
            </g>
          )
        })}

        {[0, 1, 2, 3, 4].map((c) => (
          <line key={`p${c}`} x1={colX(c)} y1={PathTop} x2={colX(c)} y2={PathBottom} stroke={Dim} strokeDasharray="2 5" opacity={0.5} />
        ))}
        {Chips.map((c, i) => {
          const From = c.pos[k - 1]
          const To = c.pos[k]
          if (To === undefined) return null
          const [A, B] = c.win?.[k] ?? [0, 1]
          const Local = clamp01((T - A) / (B - A))
          const P = From === undefined ? To * easeOut(Local) : From + (To - From) * easeOut(Local)
          if (From === undefined && Local <= 0) return null
          // 끊긴 자리에 닿으면 ✕ 와 lost
          const Lost = c.lostAt !== undefined && Math.abs(P - c.lostAt) < 1e-6
          const Ly = PathTop + (PathBottom - PathTop - ChipH) * (c.lostAt ?? 0)
          return (
            <g key={i}>
              <ChipView c={c} p={P} />
              {Lost && (
                <g>
                  <path d={`M${colX(c.col) + 34} ${Ly + 6}l12 12m0 -12l-12 12`} stroke={Point} strokeWidth={3} strokeLinecap="round" />
                  <text x={colX(c.col)} y={Ly + ChipH + 18} fill={Point} fontSize={13} fontWeight={600} textAnchor="middle">
                    lost
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {[0, 1, 2, 3, 4].map((c) => {
          const R = Recv[c]
          const Fill = R === 'ok' ? Band : R === 'buf' ? Point : Bg
          return (
            <g key={`r${c}`}>
              <rect x={colX(c) - CellW / 2} y={RecvY} width={CellW} height={CellH} rx={4} fill={Fill} stroke={R === 'none' ? Dim : Fill} strokeWidth={1.4} strokeDasharray={R === 'none' ? '3 3' : undefined} style={{ transition: tween(Reduced, Ms, ['fill', 'stroke']) }} />
              <text x={colX(c)} y={RecvY + CellH / 2 + 1} fill={R === 'buf' ? OnPoint : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
                Frame {c}
              </text>
              {R !== 'none' && (
                <text x={colX(c)} y={RecvY + CellH + 18} fill={R === 'buf' ? Point : AckC} fontSize={12} textAnchor="middle">
                  {R === 'buf' ? '버퍼에 저장' : '정상 수신'}
                </text>
              )}
            </g>
          )
        })}
        <text x={X0} y={H - 6} fill={Dim} fontSize={14}>
          Receiver
        </text>
      </svg>
      <ol style={{ margin: '6px 16px 0', paddingLeft: '1.6em', fontSize: 14, lineHeight: 1.6 }}>
        {Steps.map((s, i) => (
          <li key={i} aria-current={i === k ? 'step' : undefined} style={{ color: i === k ? Fg : Dim, fontWeight: i === k ? 600 : 400, transition: Reduced ? 'none' : `color ${Ms}ms` }}>
            {s}
          </li>
        ))}
      </ol>
      <StepControls k={k} last={Steps.length - 1} playing={St.playing} dispatch={St.dispatch} accent={FrameC} />
    </div>
  )
}
