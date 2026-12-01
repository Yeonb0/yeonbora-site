// I/O 시간 흐름표 : 폴링 · 인터럽트 · PIO 복사 · DMA 에서 CPU 와 디스크가 시간마다 무엇을 하는지 (책 그림 39.4 ~ 39.7)
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { Length, Scenarios, upTo, type Cell } from './timeline'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: PrimaryDeep } = Role

const W = 440
const LabelW = 62
const X0 = 24 + LabelW
const CellW = 20
const CellH = 20
const GroupH = 84
const Top = 8
const StepMs = 520
const HoldMs = 2200

type Labels = { polling: string; interrupt: string; pio: string; dma: string; cpu: string; disk: string; p1: string; p2: string; poll: string; copy: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { polling: L.polling ?? '', interrupt: L.interrupt ?? '', pio: L.pio ?? '', dma: L.dma ?? '', cpu: L.cpu ?? '', disk: L.disk ?? '', p1: L.p1 ?? '', p2: L.p2 ?? '', poll: L.poll ?? '', copy: L.copy ?? '' }
}

export default function IoTimeline({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 460
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Steps = useSteps(Length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Length - 1)
  const H = Top + Scenarios.length * GroupH + 34
  // 장면 사이 전환 : 새 칸은 나타나고, 지금 시간 선은 옆으로 미끄러진다
  const Ms = tweenMs(StepMs, Speed)
  const Tr = tween(Reduced, Ms, ['transform'])

  // 칸 모양 : 프로세스 1 은 진한 보라, 2 는 보라, 폴링은 점선 틀, 복사는 포인트 색
  const look = (c: Cell) => {
    switch (c) {
      case '1':
        return { fill: PrimaryDeep, stroke: PrimaryDeep, ink: Fg }
      case '2':
        return { fill: Primary, stroke: Primary, ink: Role.onPoint }
      case 'p':
        return { fill: 'none', stroke: Dim, ink: Dim }
      case 'c':
        return { fill: Accent, stroke: Accent, ink: OnAccent }
      default:
        return { fill: 'none', stroke: Line, ink: Line }
    }
  }

  const Row = ({ cells, y, name }: { cells: Cell[]; y: number; name: string }) => (
    <g>
      <text x={24} y={y + CellH / 2 + 0.5} fill={Dim} fontSize={11} dominantBaseline="middle">
        {name}
      </text>
      {upTo(cells, k).map((c, i) => {
        const L = look(c)
        return (
          <g key={i} className={i === k && c !== '.' ? FadeInClass : undefined}>
            <rect x={X0 + i * CellW} y={y} width={CellW - 1} height={CellH} rx={3} fill={L.fill} stroke={L.stroke} strokeWidth={1} strokeDasharray={c === 'p' ? '3 2' : undefined} opacity={c === '.' ? 0.35 : 1} />
            {c !== '.' ? (
              <text x={X0 + i * CellW + (CellW - 1) / 2} y={y + CellH / 2 + 0.5} fill={L.ink} fontSize={11} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
                {c}
              </text>
            ) : null}
          </g>
        )
      })}
    </g>
  )

  const LegendY = Top + Scenarios.length * GroupH + 4
  const Legend: { c: Cell; text: string }[] = [
    { c: '1', text: Lab.p1 },
    { c: '2', text: Lab.p2 },
    { c: 'p', text: Lab.poll },
    { c: 'c', text: Lab.copy },
  ]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={Scenarios.map((s) => `${Lab[s.id]} : CPU ${s.cpu.join('')} / ${Lab.disk} ${s.disk.join('')}`).join(' ; ')} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {Scenarios.map((s, g) => {
          const Y = Top + g * GroupH
          return (
            <g key={s.id}>
              <text x={24} y={Y + 12} fill={Fg} fontSize={12} fontWeight={600}>
                {Lab[s.id]}
              </text>
              <Row cells={s.cpu} y={Y + 22} name={Lab.cpu} />
              <Row cells={s.disk} y={Y + 22 + CellH + 6} name={Lab.disk} />
              <line x1={X0 - 0.5} y1={Y + 20} x2={X0 - 0.5} y2={Y + 22 + CellH * 2 + 8} strokeWidth={1.5} style={{ stroke: Fg, opacity: 0.7, transform: `translateX(${(k + 1) * CellW}px)`, transition: Tr }} />
            </g>
          )
        })}
        {Legend.map((l, i) => {
          const L = look(l.c)
          const X = 24 + i * 100
          return (
            <g key={l.c}>
              <rect x={X} y={LegendY + 6} width={CellW - 1} height={CellH - 4} rx={3} fill={L.fill} stroke={L.stroke} strokeDasharray={l.c === 'p' ? '3 2' : undefined} />
              <text x={X + (CellW - 1) / 2} y={LegendY + 6 + (CellH - 4) / 2 + 0.5} fill={L.ink} fontSize={10} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
                {l.c}
              </text>
              <text x={X + CellW + 4} y={LegendY + 6 + (CellH - 4) / 2 + 0.5} fill={Dim} fontSize={11} dominantBaseline="middle">
                {l.text}
              </text>
            </g>
          )
        })}
      </svg>
      <StepControls k={k} last={Length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
