// Sliding Window : 번호 0 ~ 15 를 도는 고리 위에서 frame 을 보내고 ACK 를 받으면 send window 가 미끄러진다
import { useEffect, useState } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { ack, canAck, canSend, cellKind, initState, send, SeqMod, type CellKind, type SwState } from './sliding'

const Vw = 400
const Cx = Vw / 2
const Cy = 210
const Ring = 140
const CellR = 16
const Step = 360 / SeqMod
const MoveMs = 900

// 노트의 주황색 (outstanding) 자리는 포인트 노랑, window 테두리는 포인트 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = Record<'send' | 'ack' | 'reset' | 'windowSize' | 'outstanding' | 'legendOut' | 'legendReady' | 'legendOutside', string>
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { send: L.send ?? '', ack: L.ack ?? '', reset: L.reset ?? '', windowSize: L.windowSize ?? '', outstanding: L.outstanding ?? '', legendOut: L.legendOut ?? '', legendReady: L.legendReady ?? '', legendOutside: L.legendOutside ?? '' }
}

type Last = { kind: 'init' } | { kind: 'send'; n: number } | { kind: 'ack' }

// 번호 a (순서) 의 고리 위 각도 (위쪽 0 번, 시계 방향) 와 그 자리 좌표
const deg = (a: number) => -90 + a * Step
const at = (a: number, r: number) => ({ x: Cx + r * Math.cos((deg(a) * Math.PI) / 180), y: Cy + r * Math.sin((deg(a) * Math.PI) / 180) })

// size 칸을 덮는 호 (sf = 0 일 때의 모양, 돌려서 쓴다)
function arcPath(size: number): string {
  const A0 = deg(0) - Step / 2
  const A1 = deg(size - 1) + Step / 2
  const P0 = { x: Cx + Ring * Math.cos((A0 * Math.PI) / 180), y: Cy + Ring * Math.sin((A0 * Math.PI) / 180) }
  const P1 = { x: Cx + Ring * Math.cos((A1 * Math.PI) / 180), y: Cy + Ring * Math.sin((A1 * Math.PI) / 180) }
  const Large = A1 - A0 > 180 ? 1 : 0
  return `M ${P0.x} ${P0.y} A ${Ring} ${Ring} 0 ${Large} 1 ${P1.x} ${P1.y}`
}

const kindStyle = (K: CellKind) => {
  switch (K) {
    case 'outstanding':
      return { fill: Point, stroke: Point, text: OnPoint, dash: undefined, w: 2 }
    case 'ready':
      return { fill: 'transparent', stroke: Fg, text: Fg, dash: undefined, w: 2 }
    case 'outside':
      return { fill: 'transparent', stroke: Line, text: Dim, dash: '3 3', w: 1 }
  }
}

export default function SlidingWindow({ values }: VizProps) {
  const Size = Number(values.size) || 440
  const Win = Math.min(SeqMod - 1, Math.max(1, Math.round(Number(values.window) || 15)))
  const Sent = Math.round(Number(values.sent ?? 7))
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const [S, setS] = useState<SwState>(() => initState(Sent, Win))
  const [Last, setLast] = useState<Last>({ kind: 'init' })
  // 조절 값이 바뀌면 처음부터
  useEffect(() => {
    setS(initState(Sent, Win))
    setLast({ kind: 'init' })
  }, [Sent, Win])

  const T = tween(Reduced, tweenMs(MoveMs, 1))
  const Ms = tweenMs(MoveMs, 1)
  const move = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)`, transition: T })
  const Out = S.sn - S.sf
  const Same = Out === 0

  const text = () => {
    switch (Last.kind) {
      case 'init':
        return `Sf = ${S.sf % SeqMod} · Sn = ${S.sn % SeqMod}`
      case 'send':
        return `frame ${Last.n % SeqMod} 보냄 → Sn = ${S.sn % SeqMod}`
      case 'ack':
        return `ACK 받음 → window 한 칸 이동 (size ${Win} 그대로)`
    }
  }
  const Msg = text()

  const SfPos = at(S.sf, Ring + 36)
  const SnPos = at(S.sn, Ring + 36)
  const RowLegend = Cy + Ring + 50
  const H = RowLegend + 40

  const btn = (label: string, onClick: () => void, disabled: boolean, color: string) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{ boxSizing: 'border-box', minHeight: 44, padding: '0 16px', background: 'none', border: `1px solid ${color}`, borderRadius: 10, color: Fg, fontSize: 14, opacity: disabled ? 0.35 : 1, cursor: disabled ? 'default' : 'pointer', touchAction: 'manipulation' }}
    >
      {label}
    </button>
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${Vw} ${H}`} role="img" aria-label={`Sliding Window, window size ${Win}, 번호 0 ~ ${SeqMod - 1}. Sf ${S.sf % SeqMod}, Sn ${S.sn % SeqMod}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* send window : sf 만큼 돌려서 미끄러뜨린다 */}
        <g style={{ transform: `rotate(${S.sf * Step}deg)`, transformOrigin: `${Cx}px ${Cy}px`, transition: T }}>
          <path d={arcPath(Win)} fill="none" stroke={Navy} strokeWidth={CellR * 2 + 10} strokeLinecap="round" opacity={0.5} />
        </g>

        {Array.from({ length: SeqMod }, (_, i) => {
          const P = at(i, Ring)
          const K = kindStyle(cellKind(i, S, Win))
          return (
            <g key={i}>
              <circle cx={P.x} cy={P.y} r={CellR} strokeWidth={K.w} strokeDasharray={K.dash} style={{ fill: K.fill, stroke: K.stroke, transition: T }} />
              <text x={P.x} y={P.y + 1} style={{ fill: K.text, transition: T }} fontSize={14} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
                {i}
              </text>
            </g>
          )
        })}

        {/* Sf · Sn 표시 : 고리 바깥에서 돌아다닌다 */}
        <g style={move(SfPos.x, SfPos.y)}>
          <text x={0} y={0} fill={NavyText} fontSize={14} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
            {Same ? 'Sf = Sn' : 'Sf'}
          </text>
        </g>
        <g style={{ ...move(SnPos.x, SnPos.y), opacity: Same ? 0 : 1 }}>
          <text x={0} y={0} fill={Fg} fontSize={14} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
            Sn
          </text>
        </g>

        {/* 가운데 : window 크기 · outstanding 수 */}
        <text x={Cx} y={Cy - 12} fill={Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Lab.windowSize} {Win}
        </text>
        <text x={Cx} y={Cy + 12} fill={Out > 0 ? Point : Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Lab.outstanding} {Out}
        </text>

        {/* 칸 색 설명 */}
        {[
          [Lab.legendOut, 14, 'outstanding'],
          [Lab.legendReady, 150, 'ready'],
          [Lab.legendOutside, 262, 'outside'],
        ].map(([t, x, K]) => {
          const Ks = kindStyle(K as CellKind)
          return (
            <g key={String(K)}>
              <circle cx={Number(x) + 7} cy={RowLegend} r={7} strokeWidth={Ks.w} strokeDasharray={Ks.dash} fill={Ks.fill} stroke={Ks.stroke} />
              <text x={Number(x) + 20} y={RowLegend + 1} fill={Dim} fontSize={12} dominantBaseline="middle">
                {t}
              </text>
            </g>
          )
        })}
        <text key={Msg} className={FadeInClass} x={Cx} y={RowLegend + 28} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Msg}
        </text>
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 8px 4px' }}>
        {btn(Lab.send, () => {
          if (!canSend(S, Win)) return
          setS(send(S, Win))
          setLast({ kind: 'send', n: S.sn })
        }, !canSend(S, Win), Primary)}
        {btn(Lab.ack, () => {
          if (!canAck(S)) return
          setS(ack(S))
          setLast({ kind: 'ack' })
        }, !canAck(S), Navy)}
        {btn(Lab.reset, () => {
          setS(initState(Sent, Win))
          setLast({ kind: 'init' })
        }, false, Line)}
      </div>
    </div>
  )
}
