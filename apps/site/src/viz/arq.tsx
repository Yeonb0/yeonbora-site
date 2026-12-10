// 송수신 흐름 (ARQ) 단계형 시각화 공용 엔진 : 위에 송신 · 수신 창 칸, 아래에 시간축 (A · B 세로줄)
// 시계 T 가 일정한 빠르기로 흐르고 (장면 사이에서 멈추지 않음), Frame · ACK 화살표가 시간축 위에서 비스듬히 뻗어 나간다 ("보내는 도중")
// 지난 화살표 · 라벨은 흐리게 남아 시간 순서가 보인다. 자료는 viz 폴더마다 flow.ts 로 둔다 (원본 그림의 줄 · 라벨 그대로)
import { useEffect, useRef, useState } from 'react'
import { fadeInCss, FadeInClass, tween, tweenMs } from './motion'
import { Role } from './palette'
import { StepControls } from './StepControls'
import type { StepAction } from './steps'
import type { VizProps } from './types'
import { useReducedMotion } from './useReducedMotion'

export interface SendState {
  sf?: number
  sn?: number
  // 칠한 칸 (보냈지만 ACK 못 받음)
  out: number[]
}

export interface RecvState {
  rn: number
  // 칠한 칸 (R_n 자리 · 받아 둔 칸)
  marked: number[]
}

export interface Scene {
  // 이 장면 끝의 시각 · 시작 시각 (없으면 앞 장면 끝)
  t: number
  t0?: number
  send?: SendState
  recv?: RecvState
  // 위 오른쪽 한 줄 (timer 상태 등)
  status?: string
  // 그림 아래 글 (원본 목록 문장 등)
  caption?: string
}

export interface Label {
  t: number
  side: 'send' | 'recv'
  // 줄바꿈은 \n
  text: string
  tone?: 'point' | 'box'
}

export interface FlowMsg {
  label: string
  dir: 'frame' | 'ack'
  t0: number
  t1: number
  // 손실 : 두 줄 사이 몇 할에서 끊기는지
  lost?: number
  // 라벨 자리 (선 위 몇 할, 기본 0.5)
  at?: number
}

export interface TimerBar {
  col: number
  t0: number
  t1: number
  end: 'stop' | 'timeout'
  name?: string
  // 중간 Time-out · restart 표시
  marks?: { t: number; name?: string }[]
}

export interface StripSpec {
  seq: (number | string)[]
  // 창 띠 칸 수 (0 이면 띠 없음)
  win: number
  // 위 가리킴 : 송신 S_f · S_n, 수신 R_n
  ptr: ('f' | 'n' | 'r')[]
  // 칸 테두리 점선 (Stop-and-Wait 원본)
  dashed?: boolean
  // R_n 을 칸 왼쪽 경계에 (Selective Repeat 원본), 기본은 칸 가운데
  edge?: boolean
}

export interface Flow {
  send?: StripSpec
  recv?: StripSpec
  scenes: Scene[]
  labels: Label[]
  msgs: FlowMsg[]
  timers: TimerBar[]
  // 시간축 끝 시각 · 시각 1 의 높이 (기본 38)
  end: number
  rowH?: number
}

const StepMs = 1700
const HoldMs = 2800

const W = 440
const Cell = 30
const Gap = 3
const X0 = 40
const cellX = (i: number) => X0 + i * (Cell + Gap)
const StripH = 100
const RowH = 38
const XA = 150
const XB = 330

// Frame 보라 · ACK 남색 글자색 · 칠한 칸 · 손실 · Time-out 노랑 · 창 띠 · timer 남색
const { bg: Bg, fg: Fg, dim: Dim, primary: FrameC, navyText: AckC, navyPoint: Band, point: Point, onPoint: OnPoint } = Role
const Mono = 'ui-monospace, monospace'
const Halo = { paintOrder: 'stroke', stroke: Bg, strokeWidth: 4, strokeLinejoin: 'round' } as const

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

function Sub({ x, y, base, sub, anchor }: { x: number; y: number; base: string; sub: string; anchor: 'start' | 'end' }) {
  return (
    <text x={x} y={y} fill={Fg} fontSize={15} textAnchor={anchor}>
      {base}
      <tspan dy={4} fontSize={11}>
        {sub}
      </tspan>
    </text>
  )
}

function Pointer({ x, y, base, sub, side, ms, reduced }: { x: number; y: number; base: string; sub: string; side: 'left' | 'right'; ms: number; reduced: boolean }) {
  const Dx = side === 'left' ? -8 : 8
  return (
    <g style={{ transform: `translateX(${x}px)`, transition: tween(reduced, ms) }}>
      <path d={`M0 ${y + 18}V${y}H${Dx}`} fill="none" stroke={Fg} strokeWidth={1.3} />
      <Sub x={Dx + (side === 'left' ? -2 : 2)} y={y + 4} base={base} sub={sub} anchor={side === 'left' ? 'end' : 'start'} />
    </g>
  )
}

function Strip({ top, title, spec, marked, band, ptrs, ms, reduced }: { top: number; title: string; spec: StripSpec; marked: number[]; band: number; ptrs: { at: number; name: 'f' | 'n' | 'r' }[]; ms: number; reduced: boolean }) {
  const Y = top + 56
  const On = new Set(marked)
  return (
    <g>
      <text x={X0} y={top + 18} fill={Dim} fontSize={14}>
        {title}
      </text>
      {spec.win > 0 && (
        <rect x={0} y={Y - 5} width={spec.win * (Cell + Gap) + 3} height={Cell + 10} rx={4} fill={Band} style={{ transform: `translateX(${cellX(band) - 3}px)`, transition: tween(reduced, ms) }} />
      )}
      {spec.seq.map((n, i) => (
        <g key={i}>
          <rect x={cellX(i)} y={Y} width={Cell} height={Cell} rx={3} fill={On.has(i) ? Point : Bg} stroke={On.has(i) ? Point : Dim} strokeWidth={1.2} strokeDasharray={spec.dashed && !On.has(i) ? '3 3' : undefined} style={{ transition: tween(reduced, ms, ['fill', 'stroke']) }} />
          <text x={cellX(i) + Cell / 2} y={Y + Cell / 2 + 1} fill={On.has(i) ? OnPoint : Fg} fontSize={16} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ transition: tween(reduced, ms, ['fill']) }}>
            {n}
          </text>
        </g>
      ))}
      {ptrs.map((p) => {
        if (p.name === 'f') return <Pointer key="f" x={cellX(p.at) - 2} y={Y - 26} base="S" sub="f" side="left" ms={ms} reduced={reduced} />
        if (p.name === 'n') return <Pointer key="n" x={cellX(p.at) + 2} y={Y - 26} base="S" sub="n" side="right" ms={ms} reduced={reduced} />
        return <Pointer key="r" x={cellX(p.at) + (spec.edge ? 0 : Cell / 2)} y={Y - 26} base="R" sub="n" side="right" ms={ms} reduced={reduced} />
      })}
    </g>
  )
}

function Lines({ x, y, text, fill, anchor, size = 14, weight, halo = true }: { x: number; y: number; text: string; fill: string; anchor: 'start' | 'middle' | 'end'; size?: number; weight?: number; halo?: boolean }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} fontWeight={weight} textAnchor={anchor} style={halo ? Halo : undefined}>
      {text.split('\n').map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size + 2}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

function Clock({ x, y, filled }: { x: number; y: number; filled?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={7} fill={filled ? Point : Bg} stroke={filled ? Point : Band} strokeWidth={2} />
      <path d={`M${x} ${y - 4.5}V${y}L${x + 3} ${y + 2}`} fill="none" stroke={filled ? OnPoint : AckC} strokeWidth={1.5} strokeLinecap="round" />
    </g>
  )
}

// 시계 빠르기 (시각 단위 / 초, 속도 1 기준)
const Rate = 0.6

// 일정한 빠르기로 흐르는 시계 : 재생 중에는 장면 사이에서 멈추거나 건너뛰지 않는다
// 이전 / 다음은 장면 끝 시각으로 옮기고 멈춘다. reduced-motion 이면 끝 시각에서 멈춘 채 시작
function useClock(Marks: number[], end: number, speed: number, loop: boolean, reduced: boolean) {
  const Start = Marks[0]
  const [T, setT] = useState(reduced ? end : Start)
  const [playing, setPlaying] = useState(!reduced)
  const Cur = useRef(T)
  Cur.current = T
  useEffect(() => {
    setT(reduced ? end : Start)
    setPlaying(!reduced)
  }, [reduced, Start, end])
  useEffect(() => {
    if (!playing) return
    let Raf = 0
    let Last = performance.now()
    let Held = 0
    const tick = (now: number) => {
      const Dt = Math.min(0.1, (now - Last) / 1000)
      Last = now
      if (Cur.current >= end) {
        Held += Dt * 1000
        if (Held >= HoldMs) {
          if (!loop) return setPlaying(false)
          Held = 0
          setT(Start)
        }
      } else setT(Math.min(end, Cur.current + Dt * Rate * speed))
      Raf = requestAnimationFrame(tick)
    }
    Raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(Raf)
  }, [playing, speed, loop, end, Start])
  const Eps = 1e-6
  const dispatch = (a: StepAction) => {
    if (a.type === 'next') {
      setPlaying(false)
      setT(Marks.find((m) => m > Cur.current + Eps) ?? end)
    } else if (a.type === 'prev') {
      setPlaying(false)
      setT([...Marks].reverse().find((m) => m < Cur.current - Eps) ?? Start)
    } else if (a.type === 'replay') {
      setT(Start)
      setPlaying(true)
    } else if (a.type === 'toggle') {
      if (playing) setPlaying(false)
      else {
        if (Cur.current >= end - Eps) setT(Start)
        setPlaying(true)
      }
    }
  }
  return { T, playing, dispatch }
}

export function ArqFlow({ flow, values }: { flow: Flow } & VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 460
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const Sc = flow.scenes
  const Clk = useClock(Sc.map((s) => s.t), Sc[Sc.length - 1].t, Speed, Loop, Reduced)
  const T = Clk.T
  // 장면 i 는 시작 시각 (t0, 없으면 앞 장면 끝) 을 지나면 시작된다
  const startOf = (i: number) => (i === 0 ? -Infinity : Sc[i].t0 ?? Sc[i - 1].t)
  let k = 0
  for (let i = 1; i < Sc.length; i++) if (startOf(i) < T - 1e-6) k = i
  const Ms = tweenMs(StepMs, Speed)
  const S = Sc[k]
  const From = k === 0 ? Sc[0].t : startOf(k)
  const Now = (t: number) => T >= t - 1e-6
  const Fresh = (t: number) => t > From + 1e-6

  // 세로 자리 : 창 칸 줄 → 시간축
  const Strips = (flow.send ? 1 : 0) + (flow.recv ? 1 : 0)
  const Head = Strips === 0 ? 30 : 8
  const LaneTop = Head + Strips * StripH + 30
  const y = (t: number) => LaneTop + 22 + t * (flow.rowH ?? RowH)
  const LaneEnd = y(flow.end) + 26
  const H = LaneEnd + 22

  const Send = S.send
  const Recv = S.recv
  const Active = flow.msgs.filter((m) => Now(m.t0) && m.t1 > From - 1e-6)
  const Aria = [S.caption, S.status, ...flow.labels.filter((l) => Now(l.t) && Fresh(l.t)).map((l) => l.text.replace('\n', ' ')), ...Active.map((m) => m.label + (m.lost !== undefined && Now(m.t1) ? ' Lost' : ''))].filter(Boolean).join(', ')

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={Aria} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {S.status && (
          <text key={`st${k}`} className={FadeInClass} x={W - 16} y={26} fill={/time-?out/i.test(S.status) ? Point : Fg} fontSize={14} textAnchor="end">
            {S.status}
          </text>
        )}
        {flow.send && Send && (
          <Strip top={Head} title="Sender A" spec={flow.send} marked={Send.out} band={Send.sf ?? Send.sn ?? 0} ptrs={flow.send.ptr.map((n) => ({ name: n, at: n === 'f' ? Send.sf ?? 0 : Send.sn ?? 0 }))} ms={Ms} reduced={Reduced} />
        )}
        {flow.recv && Recv && (
          <Strip top={Head + (flow.send ? StripH : 0)} title="Receiver B" spec={flow.recv} marked={Recv.marked} band={Recv.rn} ptrs={[{ name: 'r', at: Recv.rn }]} ms={Ms} reduced={Reduced} />
        )}

        {/* 시간축 : A · B 세로줄, 아래로 갈수록 나중 */}
        {[
          [XA, 'A'],
          [XB, 'B'],
        ].map(([x, n]) => (
          <g key={n}>
            <text x={x} y={LaneTop} fill={Fg} fontSize={14} fontWeight={600} textAnchor="middle">
              {n}
            </text>
            <line x1={x} y1={LaneTop + 8} x2={x} y2={LaneEnd} stroke={Dim} strokeWidth={1.4} strokeDasharray="5 4" />
            <path d={`M${Number(x) - 5} ${LaneEnd - 6}L${x} ${LaneEnd + 2}L${Number(x) + 5} ${LaneEnd - 6}`} fill="none" stroke={Dim} strokeWidth={1.4} />
            <text x={x} y={LaneEnd + 17} fill={Dim} fontSize={12} textAnchor="middle">
              Time
            </text>
          </g>
        ))}
        {/* 지금 시각 */}
        <line x1={XA - 6} y1={y(T)} x2={XB + 6} y2={y(T)} stroke={Band} strokeWidth={1.2} strokeDasharray="2 4" />

        {/* timer */}
        {flow.timers.map((b, i) => {
          if (!Now(b.t0)) return null
          const X = 16 + b.col * 17
          const End = Math.min(T, b.t1)
          return (
            <g key={`tm${i}`}>
              <line x1={X} y1={y(b.t0)} x2={X} y2={y(End)} stroke={Fg} strokeWidth={2} />
              <Clock x={X} y={y(b.t0)} />
              {b.name && (
                <text x={X} y={y(b.t0) - 11} fill={Fg} fontSize={11} textAnchor="middle">
                  {b.name}
                </text>
              )}
              {(b.marks ?? []).filter((m) => Now(m.t)).map((m, j) => (
                <g key={j}>
                  <Clock x={X} y={y(m.t)} filled />
                  {m.name && (
                    <text x={X} y={y(m.t) - 11} fill={Fg} fontSize={11} textAnchor="middle">
                      {m.name}
                    </text>
                  )}
                </g>
              ))}
              {Now(b.t1) && (b.end === 'stop' ? <circle cx={X} cy={y(b.t1)} r={4} fill={Point} /> : <Clock x={X} y={y(b.t1)} filled />)}
            </g>
          )
        })}

        {/* Frame · ACK : 보낸 때 (t0) 에서 받은 때 (t1) 로 비스듬히 뻗는다 */}
        {flow.msgs.map((m, i) => {
          if (!Now(m.t0)) return null
          const IsFrame = m.dir === 'frame'
          const Color = IsFrame ? FrameC : AckC
          const Reach = m.lost ?? 1
          const X1 = IsFrame ? XA : XB
          const X2 = IsFrame ? lerp(XA, XB, Reach) : lerp(XB, XA, Reach)
          const Y1 = y(m.t0)
          const Y2 = y(m.t1)
          const P = clamp01((T - m.t0) / (m.t1 - m.t0))
          const Tx = lerp(X1, X2, P)
          const Ty = lerp(Y1, Y2, P)
          const Live = m.t1 > From - 1e-6
          const Ang = Math.atan2(Y2 - Y1, X2 - X1)
          const Lost = m.lost !== undefined && P >= 1
          const At = m.at ?? 0.5
          const Lx = lerp(X1, X2, At)
          const Ly = lerp(Y1, Y2, At)
          return (
            <g key={`m${i}`} opacity={Live ? 1 : 0.45}>
              <line x1={X1} y1={Y1} x2={Tx} y2={Ty} stroke={Color} strokeWidth={Live ? 2.6 : 1.8} strokeLinecap="round" />
              {!Lost && <path d="M0 0L-10 -5L-10 5z" fill={Color} transform={`translate(${Tx} ${Ty}) rotate(${(Ang * 180) / Math.PI})`} />}
              {Lost && (
                <g>
                  {/* 라벨 없는 손실 (원본 분홍 꺾인 화살표) 은 표시만 */}
                  <path d={`M${Tx - 6} ${Ty - 6}l12 12m0 -12l-12 12`} stroke={Point} strokeWidth={3} strokeLinecap="round" />
                  {m.label && <text x={Tx + 10} y={Ty + 16} fill={Point} fontSize={13} fontWeight={600} style={Halo}>
                    Lost
                  </text>}
                </g>
              )}
              {m.label && P >= At && (
                <text x={Lx} y={Ly - 7} fill={Fg} fontSize={13} textAnchor="middle" style={Halo}>
                  {m.label}
                </text>
              )}
            </g>
          )
        })}

        {/* 줄 라벨 : 송신 쪽은 A 왼쪽, 수신 쪽은 B 오른쪽 */}
        {flow.labels.filter((l) => Now(l.t)).map((l, i) => {
          const Send = l.side === 'send'
          const X = Send ? XA - 10 : XB + 10
          const Y = y(l.t) + 5
          if (l.tone === 'box') {
            const Rows = l.text.split('\n')
            const Bw = 96
            return (
              <g key={`l${i}`} className={Fresh(l.t) ? FadeInClass : undefined}>
                <rect x={Send ? X - Bw : X} y={Y - 16} width={Bw} height={Rows.length * 16 + 10} rx={4} fill={Point} />
                <Lines x={Send ? X - Bw / 2 : X + Bw / 2} y={Y} text={l.text} fill={OnPoint} anchor="middle" size={13} weight={600} halo={false} />
              </g>
            )
          }
          return (
            <g key={`l${i}`} className={Fresh(l.t) ? FadeInClass : undefined}>
              <Lines x={X} y={Y} text={l.text} fill={l.tone === 'point' ? Point : Fresh(l.t) ? Fg : Dim} anchor={Send ? 'end' : 'start'} weight={Fresh(l.t) ? 600 : undefined} />
            </g>
          )
        })}
      </svg>
      {S.caption && (
        <p key={`c${k}`} className={FadeInClass} style={{ margin: '4px 16px 0', color: Fg, fontSize: 15, lineHeight: 1.5, minHeight: '3em' }}>
          {S.caption}
        </p>
      )}
      <StepControls k={k} last={Sc.length - 1} playing={Clk.playing} dispatch={Clk.dispatch} accent={FrameC} />
    </div>
  )
}
