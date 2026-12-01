// Stop-and-Wait 의 1 bit sequence number : frame loss · ACK lost · 늦은 ACK 에서 번호가 바뀌는지 버리는지 본다
import { useEffect, useMemo, useState } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { CaseKinds, seqCase, type CaseKind, type Ev, type Msg } from './seqcases'

const Vw = 480
const Xs = 130
const Xr = 370
const Y0 = 78
const Unit = 38
const StepMs = 1000
const HoldMs = 2400

// 사라짐 · 버림은 포인트 노랑, ACK 는 남색 글자 색
const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, point: Point, navyText: NavyText } = Role

type Labels = { sender: string; receiver: string; frameLoss: string; ackLost: string; lateAck: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', receiver: L.receiver ?? '', frameLoss: L.frameLoss ?? '', ackLost: L.ackLost ?? '', lateAck: L.lateAck ?? '' }
}

const asCase = (v: unknown): CaseKind => (CaseKinds.includes(v as CaseKind) ? (v as CaseKind) : 'frame-loss')

// 장면 설명 한 줄
function describe(Evs: Ev[], j: number, Kind: CaseKind): string {
  const e = Evs[j]
  const Prev = j > 0 ? Evs[j - 1] : undefined
  switch (e.kind) {
    case 'send':
      return `frame ${e.frame} 보냄${e.msg?.lost ? ' → 사라짐' : ''}`
    case 'timeout':
      return `timeout → frame ${e.frame} 다시 보냄`
    case 'recv':
      return `frame ${e.frame} 받음 → ACK ${e.ack} 보냄${e.msg?.lost ? ' → 사라짐' : ''}`
    case 'discard':
      return `기다리는 번호는 ${e.rn} → frame ${e.frame} 버림, ACK ${e.ack} 보냄`
    case 'ackIn':
      if (Prev && Prev.sn !== e.sn) return Kind === 'late-ack' && j === 4 ? `ACK ${e.ack} 가 timeout 뒤에 도착 → Sn ${Prev.sn} → ${e.sn}` : `ACK ${e.ack} 도착 → Sn ${Prev.sn} → ${e.sn}`
      return `ACK ${e.ack} 또 도착 (frame ${e.sn} 의 ACK 는 ${(e.sn + 1) % 2})`
  }
}

// 화살표 머리 (끝점에서 방향 쪽으로 삼각형)
const head = (x1: number, y1: number, x2: number, y2: number) => {
  const A = Math.atan2(y2 - y1, x2 - x1)
  const L = 9
  const P = (d: number) => `${x2 - L * Math.cos(A + d)},${y2 - L * Math.sin(A + d)}`
  return `${x2},${y2} ${P(0.4)} ${P(-0.4)}`
}

export default function SeqNumberCases({ values }: VizProps) {
  const Cfg = asCase(values.case)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  // 화면 안에서 고른 경우 : 조절 값이 바뀌면 조절 값을 따른다
  const [Pick, setPick] = useState<CaseKind | null>(null)
  useEffect(() => setPick(null), [Cfg])
  const Kind = Pick ?? Cfg
  const Evs = useMemo(() => seqCase(Kind), [Kind])

  const Steps = useSteps(Evs.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Evs.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = easeOut(useSceneTime(k, Ms * 1.6, Reduced))

  const E = Evs[k]
  const YMax = Math.max(...Evs.map((e) => e.msg?.y1 ?? 0))
  const y = (u: number) => Y0 + u * Unit
  const RowEv = y(YMax) + 34
  const H = RowEv + 20

  const msgs = Evs.map((e, j) => ({ e, j })).filter((o) => o.e.msg && o.j <= k)
  const names: Record<CaseKind, string> = { 'frame-loss': Lab.frameLoss, 'ack-lost': Lab.ackLost, 'late-ack': Lab.lateAck }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${Vw} ${H}`} role="img" aria-label={`Stop-and-Wait sequence number, ${names[Kind]}. ${describe(Evs, k, Kind)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {/* 시간 축 */}
        {[
          [Xs, Lab.sender, 'Sn', E.sn],
          [Xr, Lab.receiver, 'Rn', E.rn],
        ].map(([x, name, tag, v]) => (
          <g key={String(tag)}>
            <line x1={Number(x)} y1={Y0 - 14} x2={Number(x)} y2={y(YMax) + 8} stroke={Fg} strokeWidth={3} />
            <text x={Number(x)} y={20} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
              {name}
            </text>
            <text key={`${tag}${v}`} className={FadeInClass} x={Number(x)} y={44} fill={NavyText} fontSize={15} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
              {tag} = {v}
            </text>
          </g>
        ))}

        {/* timeout 표시 */}
        {Evs.map((e, j) =>
          e.timeoutY !== undefined && j <= k ? (
            <g key={`to${j}`} className={j === k ? FadeInClass : undefined}>
              <line x1={Xs - 10} y1={y(e.timeoutY)} x2={Xs} y2={y(e.timeoutY)} stroke={NavyText} strokeWidth={2.5} />
              <text x={Xs - 14} y={y(e.timeoutY)} fill={NavyText} fontSize={13} textAnchor="end" dominantBaseline="middle">
                timeout
              </text>
            </g>
          ) : null,
        )}

        {/* 메시지 : 가장 새것은 앞으로 뻗어 나간다 */}
        {msgs.map(({ e, j }) => {
          const M = e.msg as Msg
          const XA = M.dir === 'fwd' ? Xs : Xr
          const XB = M.dir === 'fwd' ? Xr : Xs
          const Grow = j === k ? Prog : 1
          // 사라지는 메시지는 가운데쯤에서 끊긴다
          const Reach = (M.lost ? 0.55 : 1) * Grow
          const Ax = XA
          const Ay = y(M.y0)
          const Bx = XA + (XB - XA) * Reach
          const By = y(M.y0) + (y(M.y1) - y(M.y0)) * Reach
          const Color = M.lost ? Point : M.dir === 'fwd' ? Primary : NavyText
          // 라벨은 보낸 쪽에서 선 위 30% 지점에 둔다 (frame 은 왼쪽, ACK 는 오른쪽이라 서로 겹치지 않는다)
          const Mx = XA + (XB - XA) * 0.3
          const My = y(M.y0) + (y(M.y1) - y(M.y0)) * 0.3
          return (
            <g key={`m${j}`}>
              <line x1={Ax} y1={Ay} x2={Bx} y2={By} stroke={Color} strokeWidth={2.5} strokeLinecap="round" />
              {!M.lost && Grow > 0.05 && <polygon points={head(Ax, Ay, Bx, By)} fill={Color} />}
              {M.lost && Grow >= 1 && (
                <text x={Bx} y={By} fill={Point} fontSize={20} textAnchor="middle" dominantBaseline="middle">
                  ×
                </text>
              )}
              <text className={j === k ? FadeInClass : undefined} x={Mx} y={My - 9} fill={Color} fontSize={14} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle" style={{ transition: T }}>
                {M.label}
              </text>
            </g>
          )
        })}

        {/* 버린 frame : 받는 쪽 끝에 표시 */}
        {Evs.map((e, j) => {
          const Fm = e.kind === 'discard' && j <= k ? Evs[j - 1]?.msg : undefined
          if (!Fm) return null
          return (
            <text key={`d${j}`} className={j === k ? FadeInClass : undefined} x={Xr + 12} y={y(Fm.y1)} fill={Point} fontSize={13} dominantBaseline="middle">
              버림
            </text>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={Vw / 2} y={RowEv} fill={E.kind === 'discard' || E.msg?.lost ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(Evs, k, Kind)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: '4px 8px' }}>
        {CaseKinds.map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => setPick(c)}
            aria-pressed={c === Kind}
            style={{ boxSizing: 'border-box', minHeight: 44, padding: '0 14px', background: 'none', border: `1px solid ${c === Kind ? Primary : Dim}`, borderRadius: 10, color: c === Kind ? Fg : Dim, fontSize: 14, cursor: 'pointer', touchAction: 'manipulation' }}
          >
            Case {i + 1} · {names[c]}
          </button>
        ))}
      </div>
    </div>
  )
}
