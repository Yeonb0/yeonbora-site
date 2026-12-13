// Station 마다 한 줄인 ALOHA 시간 그림 (원본 medium-access-control img_5 · img_7) 의 공용 그리기
// 시계가 왼쪽에서 오른쪽으로 흐르며 Frame 막대가 자라고, 충돌 구간 (회색 띠) 은 겹침이 시작되면 자란다. 시각은 원본 그림의 가로 픽셀 그대로
import { Arrow, Panel, Shell, Txt, useClock } from './mac-time'
import { FadeInClass } from './motion'
import { Navy, Purple, PurpleTint, Role, Yellow } from './palette'
import type { VizProps } from './types'

const { fg: Fg, line: Line, onPoint: Ink, navyPoint: Now, navyText: SlotC } = Role
// Station 1 노랑 · 2 하늘 · 3 연두 · 4 분홍 (원본 색 구분) 을 팔레트에서
export const StationFill = [Yellow[2], Navy[3], PurpleTint[12], Purple.matteLilacRose]

export interface FrameBar {
  lane: number
  t0: number
  t1: number
  label: string
}

export interface LaneChart {
  // 원본 가로 픽셀 범위 (시간축 처음 · 끝)
  from: number
  to: number
  lanes: string[]
  frames: FrameBar[]
  shades: { t0: number; t1: number }[]
  // 회색 띠 글 : 아래 (img_5) · 위 (img_7)
  shadeText: 'below' | 'above'
  // slot 경계 (img_7) : 세로줄 + 아래 Slot 이름
  slots?: number[]
  // 줄 끝 화살표 + Time (img_7)
  arrow?: boolean
  marks: number[]
  aria: string
}

const W = 480
const LaneH = 66

// notes : 장면마다 한 줄 설명 (Shell 로 그대로 넘긴다)
export function LaneChartViz({ chart, values, notes }: { chart: LaneChart; notes?: string[] } & VizProps) {
  const Rate = (chart.to - chart.from) / 10
  const C = useClock(chart.marks, Rate, values)
  // img_7 은 원본처럼 Station 이름이 줄 왼쪽에 (가로 자리를 비운다), img_5 는 줄 위에
  const L = chart.arrow ? 66 : 8
  const x = (t: number) => L + ((t - chart.from) / (chart.to - chart.from)) * (W - 8 - L - (chart.arrow ? 26 : 0))
  const Top = chart.shadeText === 'above' ? 44 : 10
  const laneY = (i: number) => Top + 52 + i * LaneH
  const Bottom = laneY(chart.lanes.length - 1) + (chart.arrow ? 26 : 14)
  const H = Bottom + (chart.slots || chart.shadeText === 'below' ? 46 : 10)
  const BarH = 24
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={notes}>
      <Panel w={W} h={H} aria={chart.aria}>
        {/* 충돌 구간 : 겹침이 시작되면 자란다 */}
        {chart.shades.map((s, i) =>
          C.now(s.t0) ? (
            <g key={`s${i}`}>
              <rect x={x(s.t0)} y={Top + 6} width={x(C.upto(s.t0, s.t1)) - x(s.t0)} height={Bottom - Top - 6} fill={Line} />
              <Txt x={x((s.t0 + s.t1) / 2)} y={chart.shadeText === 'above' ? 14 : Bottom + 20} t={'Collision\nduration'} fade />
            </g>
          ) : null,
        )}
        {/* slot 경계 · 이름 */}
        {chart.slots?.map((t) => <line key={`l${t}`} x1={x(t)} y1={Top + 6} x2={x(t)} y2={Bottom} stroke={Fg} strokeWidth={1.6} />)}
        {chart.slots?.slice(1).map((t, i) => (
          <Txt key={`n${t}`} x={(x(t) + x(chart.slots![i])) / 2} y={Bottom + 24} t={`Slot ${i + 1}`} fill={SlotC} />
        ))}
        {/* Station 줄 : 이름은 줄 위 왼쪽, 점선 시간줄 */}
        {chart.lanes.map((n, i) => (
          <g key={n}>
            <Txt x={4} y={chart.arrow ? laneY(i) - 8 : laneY(i) - BarH - 8} t={n} anchor="start" />
            {chart.arrow ? (
              <>
                <Arrow x0={x(chart.from) - 4} y0={laneY(i)} x1={W - 6} y1={laneY(i)} dash="5 4" color={Fg} width={1.4} />
                <Txt x={W - 6} y={laneY(i) + 17} t="Time" anchor="end" size={12} />
              </>
            ) : (
              <line x1={x(chart.from)} y1={laneY(i)} x2={W - 4} y2={laneY(i)} stroke={Fg} strokeWidth={1.4} strokeDasharray="5 4" />
            )}
          </g>
        ))}
        {/* Frame : 보내기 시작하면 자란다 */}
        {chart.frames.map((f, i) => {
          if (!C.now(f.t0)) return null
          const Y = laneY(f.lane) - BarH
          return (
            <g key={`f${i}`}>
              <rect x={x(f.t0)} y={Y} width={x(C.upto(f.t0, f.t1)) - x(f.t0)} height={BarH} fill={StationFill[f.lane]} stroke={Ink} strokeWidth={1} />
              {C.now((f.t0 + f.t1) / 2) && (
                <text className={FadeInClass} x={(x(f.t0) + x(f.t1)) / 2} y={Y + BarH / 2 + 4.5} fill={Ink} fontSize={12.5} textAnchor="middle">
                  {f.label}
                </text>
              )}
            </g>
          )
        })}
        {/* 지금 시각 */}
        {C.T < chart.to && <line x1={x(C.T)} y1={Top + 6} x2={x(C.T)} y2={Bottom} stroke={Now} strokeWidth={1.4} strokeDasharray="2 3" />}
      </Panel>
    </Shell>
  )
}
