// Contention Window : A 5 / B 10 / C 15 window 가 idle 에서만 함께 줄고, 한 station 이 보내는 동안 나머지는 초기화 없이 멈췄다 이어간다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { schedule, type Round } from './schedule'

const W = 440
const Pad = 16
const X0 = 80
const RowH = 38
const BarH = 30
const ChanH = 24
const StepMs = 1100
const HoldMs = 2600

// 보내는 station 은 포인트 노랑, IFS 는 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { window: string; remain: string; done: string; send: string; pause: string; busy: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { window: L.window ?? '', remain: L.remain ?? '', done: L.done ?? '', send: L.send ?? '', pause: L.pause ?? '', busy: L.busy ?? '' }
}

const Names = ['A', 'B', 'C']
const Phases = 3

function captionOf(R: Round, p: number, ifsUs: number, Lab: Labels): string {
  const Who = R.winners.map((i) => Names[i]).join(' · ')
  if (p === 0) return `idle 이 되면 IFS ${ifsUs} μs 를 기다림`
  if (p === 1) return R.collision ? `idle 에서만 줄어듦 → ${Who} 가 함께 0` : `idle 에서만 줄어듦 → ${Who} 가 먼저 0`
  // 아직 안 보낸 station 이 남아 있을 때만 멈춤을 말한다
  const Rest = R.after.some((a, i) => a !== null && !R.winners.includes(i))
  if (R.collision) return Rest ? `${Who} 가 같이 ${Lab.send} → 충돌 · 나머지는 멈춤` : `${Who} 가 같이 ${Lab.send} → 충돌`
  return Rest ? `${Who} ${Lab.send} 시작 → busy : 나머지는 초기화 없이 멈춤` : `${Who} ${Lab.send} 시작`
}

export default function ContentionWindow({ values }: VizProps) {
  const Windows = [values.windowA, values.windowB, values.windowC].map((v) => Math.max(1, Math.round(Number(v) || 1)))
  const SlotUs = Number(values.slotUs) || 20
  const IfsUs = Number(values.ifsUs) || 50
  const FrameUs = Number(values.frameUs) || 100
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Key = Windows.join()
  const Rounds = useMemo<Round[]>(() => schedule({ windows: Windows, slotUs: SlotUs, ifsUs: IfsUs, frameUs: FrameUs }), [Key, SlotUs, IfsUs, FrameUs])
  const Count = Rounds.length * Phases
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Count - 1, 0)
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = useSceneTime(k, Ms * 2, Reduced)

  const Round_ = Math.floor(k / Phases)
  const Phase = k % Phases
  const Cur = Rounds[Round_]

  const Total = Rounds[Rounds.length - 1].send[1]
  const S = (W - Pad - X0) / Total
  const x = (t: number) => X0 + t * S
  const ChanY = Pad
  const RowY = (i: number) => ChanY + ChanH + 10 + i * RowH
  const AxisY = RowY(Names.length) - 2
  const CapY = AxisY + 34
  const H = CapY + 14 + Pad

  // 장면 번호 (round, phase) 의 자라는 정도 : 지난 장면은 1, 지금 장면은 진행도, 앞 장면은 안 그림
  const prog = (r: number, p: number): number | null => {
    const Idx = r * Phases + p
    return Idx < k ? 1 : Idx === k ? Prog : null
  }
  const grow = (f: number) => ({ transform: `scaleX(${f})`, transformOrigin: 'left center', transformBox: 'fill-box' as const })

  // 지금 시점의 남은 칸 수
  const Remain = Cur.before.map((b, i) => (Phase >= 2 ? Cur.after[i] : b))
  const Sent = Cur.before.map((b, i) => Phase >= 2 && Cur.winners.includes(i))

  // 시간 눈금 : 끝난 장면의 경계, 가까우면 건너뜀
  const Bounds: number[] = [0]
  Rounds.forEach((R, r) => {
    const Ends = [R.ifs[1], R.count[1], R.send[1]]
    Ends.forEach((t, p) => {
      if (r * Phases + p <= k) Bounds.push(t)
    })
  })
  const TickLabels: number[] = []
  for (const t of Bounds) if (TickLabels.every((u) => Math.abs(x(u) - x(t)) >= 30)) TickLabels.push(t)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Contention Window, window ${Windows.map((w, i) => `${Names[i]} ${w}`).join(' / ')}. ${captionOf(Cur, Phase, IfsUs, Lab)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* channel : 보내는 동안 busy */}
        <text x={Pad} y={ChanY + ChanH / 2 + 1} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.busy}
        </text>
        <line x1={X0} x2={W - Pad} y1={ChanY + ChanH / 2} y2={ChanY + ChanH / 2} stroke={Line} strokeWidth={1} strokeDasharray="1 3" />
        {Rounds.map((R, r) => {
          const P = prog(r, 2)
          if (P === null) return null
          return (
            <g key={`ch${r}`}>
              <rect x={x(R.send[0])} y={ChanY} width={(R.send[1] - R.send[0]) * S} height={ChanH} rx={3} fill={Line} style={{ ...grow(P), transition: 'none' }} />
              <text className={FadeInClass} x={x(R.send[0]) + ((R.send[1] - R.send[0]) * S) / 2} y={ChanY + ChanH / 2 + 1} fill={Fg} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                {R.winners.map((i) => Names[i]).join('·')} {Lab.send}
              </text>
            </g>
          )
        })}

        {/* station 줄 */}
        {Names.map((n, i) => {
          const Y = RowY(i)
          const Left = Remain[i]
          const Done = Left === null || Sent[i]
          const Label = Done ? Lab.done : Round_ === 0 && Phase === 0 ? `${Lab.window} ${Left}` : `${Lab.remain} ${Left}`
          return (
            <g key={n}>
              <text x={Pad} y={Y + 11} fill={Fg} fontSize={14} fontWeight={700} fontFamily="ui-monospace, monospace">
                {n}
              </text>
              <text x={Pad} y={Y + 26} fill={Done ? NavyText : Dim} fontSize={12} style={{ transition: T }}>
                {Label}
              </text>
              <line x1={X0} x2={W - Pad} y1={Y + BarH + 3} y2={Y + BarH + 3} stroke={Line} strokeWidth={1} strokeDasharray="1 3" />
            </g>
          )
        })}

        {Rounds.map((R, r) => {
          const Pi = prog(r, 0)
          const Pc = prog(r, 1)
          const Ps = prog(r, 2)
          return (
            <g key={r}>
              {/* IFS : 모든 station 이 같이 기다린다 */}
              {Pi !== null && (
                <g>
                  <rect x={x(R.ifs[0])} y={RowY(0) - 3} width={(R.ifs[1] - R.ifs[0]) * S} height={RowY(Names.length - 1) + BarH + 6 - RowY(0)} rx={3} fill={Navy} opacity={0.6} style={{ ...grow(Pi), transition: 'none' }} />
                  <text className={FadeInClass} x={x(R.ifs[0]) + ((R.ifs[1] - R.ifs[0]) * S) / 2} y={RowY(1) + BarH / 2} fill={NavyText} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                    IFS
                  </text>
                </g>
              )}

              {/* countdown : 아직 안 보낸 station 만 줄어든다 */}
              {Pc !== null &&
                R.before.map((b, i) => {
                  if (b === null) return null
                  const Win = R.winners.includes(i)
                  const Wd = (R.count[1] - R.count[0]) * S
                  const m = b - (R.after[i] ?? 0)
                  return (
                    <g key={`c${i}`}>
                      <rect x={x(R.count[0])} y={RowY(i)} width={Wd} height={BarH} rx={4} style={{ ...grow(Pc), fill: Win ? Primary : Deep, transition: 'none' }} />
                      <text className={FadeInClass} x={x(R.count[0]) + Wd / 2} y={RowY(i) + BarH / 2 + 1} fill={Fg} fontSize={12} textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace, monospace">
                        {Wd >= 44 ? `${b}→${b - m}` : `-${m}`}
                      </text>
                    </g>
                  )
                })}

              {/* 전송 : 보낸 station 은 노랑, 나머지는 점선으로 멈춤 */}
              {Ps !== null &&
                R.before.map((b, i) => {
                  if (b === null) return null
                  const Win = R.winners.includes(i)
                  const Wd = (R.send[1] - R.send[0]) * S
                  const Mx = x(R.send[0]) + Wd / 2
                  return (
                    <g key={`s${i}`}>
                      {Win ? (
                        <rect x={x(R.send[0])} y={RowY(i)} width={Wd} height={BarH} rx={4} style={{ ...grow(Ps), fill: Point, transition: 'none' }} />
                      ) : (
                        <rect x={x(R.send[0])} y={RowY(i)} width={Wd} height={BarH} rx={4} fill="none" stroke={Dim} strokeWidth={1.5} strokeDasharray="4 3" style={{ ...grow(Ps), transition: 'none' }} />
                      )}
                      <text className={FadeInClass} x={Mx} y={RowY(i) + BarH / 2 + 1} fill={Win ? OnPoint : Dim} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                        {Win ? Lab.send : `${Lab.pause} ${R.after[i]}`}
                      </text>
                    </g>
                  )
                })}
            </g>
          )
        })}

        {/* 시간축 */}
        <line x1={X0} x2={W - Pad} y1={AxisY} y2={AxisY} stroke={Line} strokeWidth={1} />
        {TickLabels.map((t) => (
          <g key={t} className={FadeInClass}>
            <line x1={x(t)} x2={x(t)} y1={AxisY} y2={AxisY + 5} stroke={Dim} strokeWidth={1} />
            <text x={x(t)} y={AxisY + 17} fill={Dim} fontSize={12} textAnchor="middle" fontFamily="ui-monospace, monospace">
              {t}
            </text>
          </g>
        ))}
        <text x={W - Pad} y={AxisY + 30} fill={Dim} fontSize={12} textAnchor="end">
          μs
        </text>

        <text key={`cap${k}`} className={FadeInClass} x={W / 2} y={CapY + 4} fill={Phase === 2 && Cur.collision ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {captionOf(Cur, Phase, IfsUs, Lab)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
