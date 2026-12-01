// Polling : master 가 SEL · Poll 을 보내고 slave 는 data 나 NAK 로 답한다
import { useMemo } from 'react'
import { easeOut, FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { pollingScenes, type PollKind, type PollScene, type Station } from './polling'

const Vw = 440
const Xs: Record<Station, number> = { M: 70, A: 220, B: 370 }
const Y0 = 78
const Row = 34
const Slant = 22
const ChipW = 50
const ChipH = 22
const StepMs = 900
const HoldMs = 2200

// data 는 포인트 노랑, SEL · Poll 은 남색, NAK 는 흐리게
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = Record<'master' | 'a' | 'b' | 'sel' | 'poll' | 'data' | 'nak' | 'ack' | 'selNote' | 'pollNote' | 'nakNote', string>
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { master: L.master ?? '', a: L.a ?? '', b: L.b ?? '', sel: L.sel ?? '', poll: L.poll ?? '', data: L.data ?? '', nak: L.nak ?? '', ack: L.ack ?? '', selNote: L.selNote ?? '', pollNote: L.pollNote ?? '', nakNote: L.nakNote ?? '' }
}

const style = (K: PollKind) => {
  switch (K) {
    case 'sel':
    case 'poll':
      return { line: NavyText, fill: 'transparent', text: NavyText, dash: undefined }
    case 'data':
      return { line: Point, fill: Point, text: OnPoint, dash: undefined }
    case 'nak':
      return { line: Dim, fill: 'transparent', text: Dim, dash: '4 3' }
    case 'ack':
      return { line: Primary, fill: 'transparent', text: Fg, dash: undefined }
  }
}

// 화살표 머리
const head = (x1: number, y1: number, x2: number, y2: number) => {
  const A = Math.atan2(y2 - y1, x2 - x1)
  const L = 9
  const P = (d: number) => `${x2 - L * Math.cos(A + d)},${y2 - L * Math.sin(A + d)}`
  return `${x2},${y2} ${P(0.4)} ${P(-0.4)}`
}

export default function Polling({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo<PollScene[]>(() => pollingScenes({ master: values.master !== false, a: values.a === true, b: values.b !== false }), [values.master, values.a, values.b])
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Prog = easeOut(useSceneTime(k, Ms * 1.4, Reduced))

  const Names: Record<Station, string> = { M: Lab.master, A: Lab.a, B: Lab.b }
  const Cur = Scenes[k]
  const Name: Record<PollKind, string> = { sel: Lab.sel, poll: Lab.poll, data: Lab.data, nak: Lab.nak, ack: Lab.ack }
  const Note: Partial<Record<PollKind, string>> = { sel: Lab.selNote, poll: Lab.pollNote, nak: Lab.nakNote }
  const text = (s: PollScene) => `${Names[s.from]} → ${Names[s.to]} · ${Name[s.kind]}${Note[s.kind] ? ` : ${Note[s.kind]}` : ''}`

  const y = (r: number) => Y0 + r * Row
  const YEnd = y(Scenes.length - 1) + Slant + 14
  const RowEv = YEnd + 28
  const H = RowEv + 20

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${Vw} ${H}`} role="img" aria-label={`Polling. ${text(Cur)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {(['M', 'A', 'B'] as const).map((S) => {
          const On = Cur.from === S || Cur.to === S
          return (
            <g key={S}>
              <line x1={Xs[S]} y1={44} x2={Xs[S]} y2={YEnd} stroke={Fg} strokeWidth={3} />
              <rect x={Xs[S] - 40} y={12} width={80} height={28} rx={6} strokeWidth={On ? 2 : 1} style={{ fill: 'transparent', stroke: On ? NavyText : Line, transition: T }} />
              <text x={Xs[S]} y={27} fill={On ? Fg : Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
                {Names[S]}
              </text>
            </g>
          )
        })}

        {Scenes.map((s, j) => {
          if (j > k) return null
          const St = style(s.kind)
          const Grow = j === k ? Prog : 1
          const Ax = Xs[s.from]
          const Ay = y(s.row)
          const Bx = Ax + (Xs[s.to] - Ax) * Grow
          const By = Ay + Slant * Grow
          const Mx = (Ax + Xs[s.to]) / 2
          const My = Ay + Slant / 2
          return (
            <g key={`m${j}`}>
              <line x1={Ax} y1={Ay} x2={Bx} y2={By} stroke={St.line} strokeWidth={2} strokeDasharray={St.dash} strokeLinecap="round" />
              {Grow > 0.05 && <polygon points={head(Ax, Ay, Bx, By)} fill={St.line} />}
              <g className={j === k ? FadeInClass : undefined}>
                <rect x={Mx - ChipW / 2} y={My - ChipH / 2} width={ChipW} height={ChipH} rx={5} strokeWidth={1.5} strokeDasharray={St.dash} style={{ fill: St.fill === 'transparent' ? Bg : St.fill, stroke: St.line }} />
                <text x={Mx} y={My + 1} fill={St.text} fontSize={13} textAnchor="middle" dominantBaseline="middle">
                  {Name[s.kind]}
                </text>
              </g>
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={Vw / 2} y={RowEv} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {text(Cur)}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
