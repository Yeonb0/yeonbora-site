// 하드 링크 : 이름이 같은 아이노드를 가리키고, rm 은 이름 하나를 지워 연결 횟수를 줄인다. 0 이 되면 아이노드가 해제된다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { frames, linkCount, parse, type State } from './links'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 440
const NameX = 24
const NameW = 120
const NameH = 32
const InoX = 262
const InoW = 154
const InoH = 78
const RowGap = 46
const Top = 62
const StepMs = 1100
const HoldMs = 2400

type Labels = { inode: string; links: string; freed: string; data: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { inode: L.inode ?? '', links: L.links ?? '', freed: L.freed ?? '', data: L.data ?? '' }
}

const DefaultScript = 'echo hello > file; ln file file2; ln file2 file3; rm file; rm file2; rm file3'

export default function HardLinkRefcount({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 440
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<State[]>(() => {
    try {
      return frames(parse(String(values.script ?? DefaultScript)))
    } catch {
      return []
    }
  }, [values.script])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const Last = Math.max(Frames.length - 1, 0)
  const k = Math.min(Steps.k, Last)
  if (Frames.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const F = Frames[k]
  // 장면 사이 전환 : 이름 · 아이노드는 나타나고, 연결선은 뻗어 나가거나 거꾸로 사라지고, 색은 서서히 바뀐다
  const Ms = tweenMs(StepMs, Speed)
  const Tr = tween(Reduced, Ms, ['stroke', 'opacity'])
  const TrLine = tween(Reduced, Ms, ['stroke-dashoffset', 'opacity'])
  // 지금까지 나온 이름 · 아이노드 (순서대로 자리를 잡는다)
  const Seen = Frames.slice(0, k + 1)
  const AllNames: string[] = []
  const AllInodes: number[] = []
  for (const s of Seen) {
    for (const n of Object.keys(s.names)) if (!AllNames.includes(n)) AllNames.push(n)
    for (const i of [...Object.values(s.names), ...Object.keys(s.inodes).map(Number)]) if (!AllInodes.includes(i)) AllInodes.push(i)
  }
  // 지운 뒤에도 선이 거꾸로 사라질 수 있게 이름이 마지막으로 가리킨 아이노드를 기억한다
  const LastIno: Record<string, number> = {}
  for (const sf of Seen) for (const [n, i] of Object.entries(sf.names)) LastIno[n] = i
  const Rows = Math.max(AllNames.length, 1)
  const H = Top + Rows * RowGap + 24
  const nameY = (i: number) => Top + i * RowGap
  const inoY = (i: number) => Top + i * (InoH + 14)
  const Content = (ino: number) => Seen.map((s) => s.inodes[ino]).find((c) => c !== undefined) ?? ''

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${Math.max(H, Top + AllInodes.length * (InoH + 14) + 24)}`} role="img" aria-label={`${F.cmd || '—'} : ${AllInodes.map((i) => `${Lab.inode} ${i} ${Lab.links} ${linkCount(F, i)}`).join(', ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{`${fadeInCss(Ms)}@keyframes viz-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.viz-draw{animation:viz-draw ${Ms}ms ease-out backwards}@media (prefers-reduced-motion: reduce){.viz-draw{animation:none}}`}</style>
        <text key={`cmd${k}`} className={FadeInClass} x={NameX} y={26} fill={NavyText} fontSize={14} fontFamily="ui-monospace, monospace">
          {F.cmd ? `$ ${F.cmd}` : '$'}
        </text>
        <text x={NameX} y={50} fill={Dim} fontSize={11}>
          {Lab.data}
        </text>

        {AllNames.map((n, i) => {
          const Live = n in F.names
          const To = AllInodes.indexOf(LastIno[n])
          return (
            <g key={n} className={FadeInClass}>
              <line className="viz-draw" x1={NameX + NameW} y1={nameY(i) + NameH / 2} x2={InoX} y2={inoY(To) + InoH / 2} pathLength={1} strokeWidth={2} style={{ stroke: Primary, strokeDasharray: 1, strokeDashoffset: Live ? 0 : 1, opacity: Live ? 1 : 0, transition: TrLine }} />
              <rect x={NameX} y={nameY(i)} width={NameW} height={NameH} rx={6} fill="none" strokeWidth={Live ? 1.5 : 1} strokeDasharray={Live ? undefined : '4 4'} style={{ stroke: Live ? Primary : Line, transition: Tr }} />
              <text x={NameX + NameW / 2} y={nameY(i) + NameH / 2 + 0.5} fontSize={14} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle" textDecoration={Live ? undefined : 'line-through'} style={{ fill: Live ? Fg : Dim, transition: Tr }}>
                {n}
              </text>
            </g>
          )
        })}

        {AllInodes.map((ino, i) => {
          const Count = linkCount(F, ino)
          const Gone = !(ino in F.inodes)
          const JustFreed = F.freed === ino
          return (
            <g key={ino} className={FadeInClass}>
              <rect x={InoX} y={inoY(i)} width={InoW} height={InoH} rx={8} fill="none" strokeWidth={2} strokeDasharray={Gone ? '5 4' : undefined} style={{ stroke: Gone ? Dim : NavyPoint, transition: Tr }} />
              <text x={InoX + InoW / 2} y={inoY(i) + 18} fill={Dim} fontSize={11} textAnchor="middle">
                {`${Lab.inode} ${ino}`}
              </text>
              <g key={`c${Count}${JustFreed}`} className={FadeInClass}>
                {JustFreed ? <rect x={InoX + 12} y={inoY(i) + 28} width={InoW - 24} height={24} rx={6} fill={Accent} /> : null}
                <text x={InoX + InoW / 2} y={inoY(i) + 41} fill={JustFreed ? OnAccent : Fg} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
                  {JustFreed ? Lab.freed : `${Lab.links} ${Count}`}
                </text>
              </g>
              <text x={InoX + InoW / 2} y={inoY(i) + 66} fill={Gone ? Dim : Fg} fontSize={12} fontFamily="ui-monospace, monospace" textAnchor="middle" opacity={Gone ? 0.5 : 1}>
                {Content(ino)}
              </text>
            </g>
          )
        })}
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
