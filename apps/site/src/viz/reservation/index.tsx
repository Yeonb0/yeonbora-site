// Reservation : reservation 슬롯에서 보낼 station 이 1 을 표시하면, 1 인 station 에 data 슬롯이 차례로 배정된다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { reservationScenes, Stations, type ResScene } from './reservation'

const Vw = 460
const Cell = 34
const X0 = 24
const RowCell = 46
const RowData = 150
const BoxW = 76
const BoxH = 42
const BoxGap = 6
const BoxX0 = 28
const StepMs = 900
const HoldMs = 2200

// 1 표시는 포인트 노랑, 지금 보는 칸은 남색 테두리
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = { station: string; reservation: string; data: string; dataSlots: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { station: L.station ?? '', reservation: L.reservation ?? '', data: L.data ?? '', dataSlots: L.dataSlots ?? '' }
}

export default function Reservation({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Bits = [values.s1, values.s2, values.s3, values.s4, values.s5].map((v) => v === true)
  const Key = Bits.map((b) => (b ? 1 : 0)).join('')
  const Scenes = useMemo<ResScene[]>(() => reservationScenes(Key.split('').map((c) => c === '1')), [Key])
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const S = Scenes[k]

  // data 슬롯 자리는 1 을 표시할 station 순서대로 정해 둔다
  const Order = Bits.map((b, i) => (b ? i : -1)).filter((i) => i >= 0)
  const boxX = (st: number) => BoxX0 + Order.indexOf(st) * (BoxW + BoxGap)
  const cellX = (i: number) => X0 + i * (Cell + 2)
  const cellCx = (i: number) => cellX(i) + Cell / 2
  const Mono = 'ui-monospace, monospace'
  const Spend = (n: number) => `${Lab.station} ${n + 1}`

  const describe = (): string => {
    switch (S.kind) {
      case 'start':
        return `${Lab.reservation} : 보낼 ${Lab.station} 이 1 표시`
      case 'mark':
        return `${Spend(S.cur)} : 보낼 것 있음 → 1 표시`
      case 'skip':
        return `${Spend(S.cur)} : 보낼 것 없음 → 0 그대로`
      case 'data':
        return `1 인 ${Spend(S.cur)} 에 data 시간 할당`
      case 'back':
        return `보낼 ${Lab.station} 無 → 다시 ${Lab.reservation} 으로`
    }
  }
  const Msg = describe()
  const RowEv = RowData + BoxH + 34
  const H = RowEv + 20

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${Vw} ${H}`} role="img" aria-label={`Reservation. ${Msg}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* reservation 슬롯 : station 마다 한 칸 */}
        <text x={X0} y={14} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.reservation}
        </text>
        {Array.from({ length: Stations }, (_, i) => {
          const Marked = S.marks.includes(i)
          const Now = S.cur === i && (S.kind === 'mark' || S.kind === 'skip')
          return (
            <g key={`c${i}`}>
              <text x={cellCx(i)} y={RowCell - 8} fill={Now ? NavyText : Dim} fontSize={12} fontFamily={Mono} textAnchor="middle" style={{ transition: T }}>
                {i + 1}
              </text>
              <rect x={cellX(i)} y={RowCell} width={Cell} height={Cell} rx={4} strokeWidth={Now ? 2.5 : 1} style={{ fill: Marked ? Point : 'transparent', stroke: Now ? NavyText : Marked ? Point : Line, transition: T }} />
              <text x={cellCx(i)} y={RowCell + Cell / 2 + 1} fontSize={16} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Marked ? OnPoint : Fg, transition: T }}>
                {Marked ? 1 : 0}
              </text>
            </g>
          )
        })}

        <text x={BoxX0} y={RowData - 14} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.dataSlots}
        </text>

        {/* data 슬롯 : 1 인 station 마다 하나, 배정되면 나타나고 화살표가 reservation 칸을 가리킨다 */}
        {Order.map((st, r) => {
          const On = S.assigned.includes(st)
          const Now = S.kind === 'data' && S.cur === st
          const Bx = boxX(st) + BoxW / 2
          const Ym = RowCell + Cell + 10 + r * 9
          return (
            <g key={`d${st}`} style={{ opacity: On ? 1 : 0, transition: T }}>
              <path d={`M ${cellCx(st)} ${RowCell + Cell} V ${Ym} H ${Bx} V ${RowData - 6}`} fill="none" strokeWidth={1.5} style={{ stroke: Now ? Point : Primary, transition: T }} />
              <polygon points={`${Bx},${RowData - 1} ${Bx - 4},${RowData - 9} ${Bx + 4},${RowData - 9}`} style={{ fill: Now ? Point : Primary, transition: T }} />
              <rect x={boxX(st)} y={RowData} width={BoxW} height={BoxH} rx={6} strokeWidth={Now ? 2.5 : 1.5} style={{ fill: Deep, stroke: Now ? Point : Primary, transition: T }} />
              <text x={boxX(st) + BoxW / 2} y={RowData + 15} fill={Fg} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                {Lab.data}
              </text>
              <text x={boxX(st) + BoxW / 2} y={RowData + 31} fill={Fg} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                {Spend(st)}
              </text>
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={Vw / 2} y={RowEv} fill={S.kind === 'back' ? NavyText : Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Msg}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
