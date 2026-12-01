// Selective Repeat : window 가 2^(m-1) 보다 크면 옛 frame 0 과 새 frame 0 의 번호가 겹쳐 구분이 안 된다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { srCase, type SrCase, type SrScene } from './sr'

const Cell = 24
const Gap = 3
const Pad = 12
const LabelW = 44
const StepMs = 1100
const HoldMs = 2600

// window 테두리는 포인트 남색, 겹쳐서 헷갈리는 번호는 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sender: string; channel: string; receiver: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', channel: L.channel ?? '', receiver: L.receiver ?? '' }
}

// 장면 설명 한 줄
function describe(S: SrScene, W: number): string {
  switch (S.kind) {
    case 'start':
      return `window ${W} : frame 0 ~ ${W - 1} 을 보냄`
    case 'moved':
      return '모두 받음 → 수신 window 이동 · ACK 는 모두 사라짐'
    case 'resend':
      return 'timer 만료 → frame 0 을 다시 보냄'
    case 'result':
      return S.accepted ? 'frame 0 이 새 window 안 → 새 frame 으로 착각' : 'frame 0 은 window 밖 → 옛 frame 이라 버림'
  }
}

// window (이어진 번호 묶음) 를 칸 띠 한두 개로 쪼갠다 : 끝에서 0 으로 넘어가면 두 띠
function segments(Win: number[], Mod: number): { x: number; n: number }[] {
  const Start = Win[0] ?? 0
  const N = Win.length
  if (Start + N <= Mod) return [{ x: Start, n: N }, { x: 0, n: 0 }]
  return [{ x: Start, n: Mod - Start }, { x: 0, n: Start + N - Mod }]
}

export default function SrWindowSize({ values }: VizProps) {
  const M = Math.min(4, Math.max(2, Math.round(Number(values.m) || 4)))
  const Mod = 2 ** M
  const W = Math.min(Mod, Math.max(1, Math.round(Number(values.window) || 8)))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Case = useMemo<SrCase>(() => srCase(M, W), [M, W])
  const Steps = useSteps(Case.Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Case.Scenes.length - 1)
  const S = Case.Scenes[k]

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const move = (x: number, y = 0) => ({ transform: `translate(${x}px, ${y}px)`, transition: T })

  const Vw = Pad * 2 + LabelW + Mod * (Cell + Gap)
  const cellX = (i: number) => Pad + LabelW + i * (Cell + Gap)
  const RowRule = Pad + 8
  const RowS = RowRule + 30
  const RowC = RowS + Cell + 14
  const RowR = RowC + Cell + 14
  const RowEv = RowR + Cell + 30
  const H = RowEv + 12 + Pad
  const Mono = 'ui-monospace, monospace'
  const Over = S.kind === 'result' ? Case.Overlap : []
  const Bad = W > Case.Max
  const SendSeg = segments(S.sendWin, Mod)
  const RecvSeg = segments(S.recvWin, Mod)
  const winRects = (Seg: { x: number; n: number }[], y: number, id: string) =>
    Seg.map((g, j) => (
      <g key={`${id}${j}`} style={{ ...move(cellX(g.x) - 3), opacity: g.n > 0 ? 1 : 0 }}>
        <rect x={0} y={y - 4} width={Math.max(g.n, 0) * (Cell + Gap) + 2} height={Cell + 8} rx={6} fill="none" stroke={Navy} strokeWidth={2} style={{ transition: Reduced ? 'none' : `width ${Ms}ms ease-in-out` }} />
      </g>
    ))
  const ChipOk = S.kind === 'result' && S.accepted
  const ChipX = cellX(0)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${Vw} ${H}`} role="img" aria-label={`Selective Repeat, m = ${M}, window ${W}. ${describe(S, W)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <text x={Vw / 2} y={RowRule} fill={Bad ? Point : Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {`m = ${M} · 번호 0 ~ ${Mod - 1} · window ${W} ${Bad ? '>' : '≤'} 2^${M - 1} = ${Case.Max}`}
        </text>
        {[
          [Lab.sender, RowS],
          [Lab.channel, RowC],
          [Lab.receiver, RowR],
        ].map(([t, y]) => (
          <text key={String(y)} x={Pad} y={Number(y) + Cell / 2} fill={Dim} fontSize={12} dominantBaseline="middle">
            {t}
          </text>
        ))}

        {winRects(SendSeg, RowS, 's')}
        {winRects(RecvSeg, RowR, 'r')}

        {/* 송신 칸 : send window 안은 보라 테두리 */}
        {Array.from({ length: Mod }, (_, i) => {
          const In = S.sendWin.includes(i)
          return (
            <g key={`s${i}`}>
              <rect x={cellX(i)} y={RowS} width={Cell} height={Cell} rx={4} strokeWidth={In ? 2 : 1} style={{ fill: 'transparent', stroke: In ? Primary : Line, transition: T }} />
              <text x={cellX(i) + Cell / 2} y={RowS + Cell / 2 + 1} style={{ fill: In ? Fg : Dim, transition: T }} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {i}
              </text>
            </g>
          )
        })}

        {/* 다시 보낸 옛 frame 0 */}
        {S.chip !== undefined && (
          <g key="chip" className={S.kind === 'resend' ? FadeInClass : undefined} style={move(ChipX, RowC + 2)}>
            <rect x={0} y={0} width={Cell} height={Cell - 4} rx={11} strokeWidth={2} strokeDasharray={S.kind === 'result' && !ChipOk ? '3 3' : undefined} style={{ fill: ChipOk ? Point : 'transparent', stroke: ChipOk ? Point : S.kind === 'result' ? Dim : NavyText, transition: T }} />
            <text x={Cell / 2} y={(Cell - 4) / 2 + 1} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: ChipOk ? OnPoint : S.kind === 'result' ? Dim : Fg, transition: T }}>
              0
            </text>
          </g>
        )}

        {/* 수신 칸 : 받은 칸은 채우고, 수신 window 안은 남색 테두리, 겹치는 번호는 노랑 */}
        {Array.from({ length: Mod }, (_, i) => {
          const Got = k >= 1 && S.sendWin.includes(i)
          const In = S.recvWin.includes(i)
          const Clash = Over.includes(i)
          return (
            <g key={`r${i}`}>
              <rect x={cellX(i)} y={RowR} width={Cell} height={Cell} rx={4} strokeWidth={Clash ? 2.5 : In ? 2 : 1} strokeDasharray={Clash ? '4 3' : undefined} style={{ fill: Got ? Deep : 'transparent', stroke: Clash ? Point : In ? NavyText : Line, transition: T }} />
              <text x={cellX(i) + Cell / 2} y={RowR + Cell / 2 + 1} style={{ fill: Got || In ? Fg : Dim, transition: T }} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {i}
              </text>
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={Vw / 2} y={RowEv} fill={S.kind === 'result' && S.accepted ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(S, W)}
        </text>
      </svg>
      <StepControls k={k} last={Case.Scenes.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
