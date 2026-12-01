// IP fragmentation : payload 가 MTU 에 맞춰 조각나고, 조각마다 header 가 붙으며 offset (start / 8) 과 M flag 가 정해진다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fragmentPlan, HeaderLen, type Fragment } from './fragment'

const StepMs = 800
const HoldMs = 2600
const W = 440
const Pad = 12
const BarW = W - Pad * 2
const BarH = 30
const RowH = 20
// 표의 열 x 위치
const Col = { idx: 20, range: 52, total: 178, offset: 290, m: 372 }

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy } = Role

const rec = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function Fragmentation({ values }: VizProps) {
  const Payload = Math.round(Number(values.payload) || 1000)
  const Mtu = Math.round(Number(values.mtu) || 100)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = rec(values.labels)
  const Reduced = useReducedMotion()

  const Frags = useMemo<Fragment[]>(() => {
    try {
      return fragmentPlan({ payload: Payload, mtu: Mtu })
    } catch {
      return []
    }
  }, [Payload, Mtu])

  // 장면 0 : 원본, 1 ~ n : 조각 하나씩, n + 1 : 조립
  const Scenes = Frags.length + 2
  const Steps = useSteps(Scenes, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Scenes - 1)

  if (Frags.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])
  const n = Frags.length
  const Cut = Math.min(k, n)
  const Assembled = k === n + 1
  const Now = k >= 1 && k <= n ? k - 1 : -1
  const Mono = 'ui-monospace, monospace'

  const BarY = Pad + 22
  const HeadY = BarY + BarH + 36
  const RowsY = HeadY + 10
  const EvY = RowsY + n * RowH + 22
  const H = EvY + 14
  const xOf = (b: number) => Pad + (b / Payload) * BarW

  const Single = n === 1
  const F = Now >= 0 ? Frags[Now] : undefined
  const Desc =
    k === 0
      ? `payload ${Payload} byte · MTU ${Mtu} → ${Single ? '나눌 필요 없음' : `조각마다 data 최대 ${Math.floor((Mtu - HeaderLen) / 8) * 8} byte`}`
      : Assembled
        ? '최종 destination 에서 조립'
        : `${F!.start} ~ ${F!.end} byte → offset ${F!.start} / 8 = ${F!.offset}, M = ${F!.more ? 1 : 0}`

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`payload ${Payload} byte 를 MTU ${Mtu} 로 ${n} 조각. ${Desc}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <text x={Pad} y={Pad + 8} fill={Dim} fontSize={12}>
          {Lab.payload} {Payload} byte
        </text>
        <rect x={Pad} y={BarY} width={BarW} height={BarH} rx={4} fill="none" stroke={Line} strokeWidth={1} />
        {Frags.map((f, j) => {
          const Done = j < Cut
          const Latest = j === Now
          const W1 = xOf(f.end + 1) - xOf(f.start)
          const Fill = Latest ? Point : Assembled ? Deep : Done ? (j % 2 === 0 ? Deep : Navy) : 'transparent'
          return (
            <g key={j}>
              <rect x={xOf(f.start) + 0.5} y={BarY + 0.5} width={Math.max(W1 - 1, 1)} height={BarH - 1} rx={3} strokeWidth={Latest ? 2 : 1} style={{ fill: Fill, stroke: Latest ? Point : Done ? Primary : Line, transition: T }} />
              {Done && !Assembled && W1 >= 16 && (
                <text x={xOf(f.start) + W1 / 2} y={BarY + BarH / 2 + 1} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Latest ? OnPoint : Fg, transition: T }}>
                  {j + 1}
                </text>
              )}
            </g>
          )
        })}
        {/* 눈금 : 처음 · 끝 byte */}
        <text x={Pad} y={BarY + BarH + 13} fill={Dim} fontSize={12} fontFamily={Mono}>
          0
        </text>
        <text x={Pad + BarW} y={BarY + BarH + 13} fill={Dim} fontSize={12} fontFamily={Mono} textAnchor="end">
          {Payload - 1}
        </text>

        {/* 조각 표 */}
        <g fill={Dim} fontSize={12}>
          <text x={Col.idx} y={HeadY}>
            #
          </text>
          <text x={Col.range} y={HeadY}>
            {Lab.colRange}
          </text>
          <text x={Col.total} y={HeadY}>
            {Lab.colTotal}
          </text>
          <text x={Col.offset} y={HeadY}>
            {Lab.colOffset}
          </text>
          <text x={Col.m} y={HeadY}>
            {Lab.colM}
          </text>
        </g>
        {Frags.slice(0, Cut).map((f, j) => {
          const Latest = j === Now
          const y = RowsY + j * RowH + RowH / 2 + 1
          const fill = Latest ? Point : Fg
          return (
            <g key={j} className={Latest ? FadeInClass : undefined} fontSize={12} fontFamily={Mono} dominantBaseline="middle" fill={fill}>
              <text x={Col.idx} y={y}>
                {j + 1}
              </text>
              <text x={Col.range} y={y}>
                {f.start} ~ {f.end}
              </text>
              <text x={Col.total} y={y}>
                {HeaderLen} + {f.len} = {f.total}
              </text>
              <text x={Col.offset} y={y}>
                {f.offset}
              </text>
              <text x={Col.m} y={y}>
                {f.more ? 1 : 0}
              </text>
            </g>
          )
        })}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={EvY} fill={Assembled ? Primary : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Desc}
        </text>
      </svg>
      <StepControls k={k} last={Scenes - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
