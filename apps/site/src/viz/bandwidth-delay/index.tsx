// Bandwidth-Delay Product : pipe 의 굵기 (bandwidth) 와 길이 (delay) 가 담을 수 있는 bit 수를 정한다
import { FadeInClass, fadeInCss, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { filledCells, pipeGrid } from './bdp'

const StepMs = 1600
const HoldMs = 2800
const Count = 3
const FillMs = 1200

// 굵기와 길이는 포인트 남색, 가득 찬 bit 수는 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { sender: string; receiver: string; thick: string; long: string; unit: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { sender: L.sender ?? '', receiver: L.receiver ?? '', thick: L.thick ?? '', long: L.long ?? '', unit: L.unit ?? '' }
}

const num = (n: number) => n.toLocaleString('en-US')

const W = 440
const Cell = 28
const MaxRows = 8
const Y0 = 72

export default function BandwidthDelay({ values }: VizProps) {
  const Mbps = Math.min(MaxRows, Math.max(1, Math.round(Number(values.bandwidth) || 4)))
  const Ms = Math.min(12, Math.max(1, Math.round(Number(values.delay) || 8)))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const G = pipeGrid(Mbps, Ms)
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Count - 1)

  const Tw = tweenMs(StepMs, Speed)
  const Tr = tween(Reduced, Tw, ['fill', 'stroke', 'opacity'])
  // 가득 차는 칸은 마지막 장면에서 왼쪽부터 채워진다
  const Prog = useSceneTime(k, FillMs / Speed, Reduced)
  const Filled = k >= 2 ? filledCells(G.cells, Prog) : 0

  const PipeW = G.cols * Cell
  const PipeH = G.rows * Cell
  const X0 = (W - PipeW) / 2
  const Y = Y0 + ((MaxRows - G.rows) * Cell) / 2
  const Bottom = Y0 + MaxRows * Cell

  const Desc = [`bandwidth ${G.rows} Mbps → ${Lab.thick}`, `delay ${G.cols} ms → ${Lab.long}`, `${num(G.bits)} bit = ${G.rows} Mbps × ${G.cols} ms`][k]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${Bottom + 76}`} role="img" aria-label={`Bandwidth-Delay Product. ${Desc}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Tw)}</style>

        {/* pipe : 칸마다 1 Mbps 로 1 ms 동안 보내는 bit */}
        {Array.from({ length: G.cells }, (_, i) => {
          const c = Math.floor(i / G.rows)
          const r = i % G.rows
          const Full = i < Filled
          const Mark = (k === 0 && c === 0) || (k === 1 && r === 0)
          return (
            <rect
              key={i}
              x={X0 + c * Cell + 1}
              y={Y + r * Cell + 1}
              width={Cell - 2}
              height={Cell - 2}
              rx={3}
              strokeWidth={Mark ? 2 : 1}
              style={{ fill: Full ? Primary : Mark ? Navy : 'transparent', fillOpacity: Full ? 0.7 : Mark ? 0.55 : 1, stroke: Mark ? NavyText : Full ? Primary : Line, transition: Tr }}
            />
          )
        })}
        <rect x={X0} y={Y} width={PipeW} height={PipeH} rx={6} fill="none" stroke={Primary} strokeWidth={2.5} />

        {/* 굵기 = bandwidth */}
        {k === 0 && (
          <g className={FadeInClass}>
            <path d={`M${X0 - 6} ${Y}H${X0 - 12}V${Y + PipeH}H${X0 - 6}`} fill="none" stroke={NavyText} strokeWidth={2} />
            <text transform={`translate(${X0 - 20}, ${Y + PipeH / 2}) rotate(-90)`} fill={NavyText} fontSize={12} textAnchor="middle">
              bandwidth {G.rows} Mbps
            </text>
          </g>
        )}

        {/* 길이 = delay */}
        {k === 1 && (
          <g className={FadeInClass}>
            <path d={`M${X0} ${Y - 6}V${Y - 12}H${X0 + PipeW}V${Y - 6}`} fill="none" stroke={NavyText} strokeWidth={2} />
            <text x={X0 + PipeW / 2} y={Y - 20} fill={NavyText} fontSize={12} textAnchor="middle">
              delay {G.cols} ms
            </text>
          </g>
        )}

        {/* 보내는 쪽과 받는 쪽 */}
        <text x={10} y={Bottom + 18} fill={Dim} fontSize={12}>
          {Lab.sender} ▶
        </text>
        <text x={W - 10} y={Bottom + 18} fill={Dim} fontSize={12} textAnchor="end">
          ▶ {Lab.receiver}
        </text>
        {k === 2 && (
          <text className={FadeInClass} x={W / 2} y={Bottom + 18} fill={Dim} fontSize={12} textAnchor="middle">
            {Lab.unit}
          </text>
        )}

        <text key={`d${k}`} className={FadeInClass} x={W / 2} y={Bottom + 52} fill={k === 2 ? Point : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Desc}
        </text>
      </svg>
      <StepControls k={k} last={Count - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
