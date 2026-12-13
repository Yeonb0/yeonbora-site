// 공유 버스 위 신호가 퍼지는 공간 · 시간 그림 (원본 medium-access-control img_8 · img_10) 의 공용 그리기
// 위에 Station 상자가 놓인 버스, 아래로 갈수록 나중. 한 Station 이 t0 ~ t1 동안 보내면 신호는 양쪽으로 일정한 빠르기로 퍼져
// 띠 (육각형) 가 된다. 시계가 흐르면 지금 시각까지만 보인다 (신호가 버스를 따라 번져 나가는 모습)
import { useId, type ReactNode } from 'react'
import { Arrow, Panel, Shell, Txt, useClock, type Clock } from './mac-time'
import { Role } from './palette'
import type { VizProps } from './types'

const { bg: Bg, fg: Fg, dim: Dim, navyPoint: Now } = Role

export interface Station {
  name: string
  x: number
}

export interface Signal {
  // 보내는 Station 의 x · 시작 · 끝 시각 (시각 = 세로 자리)
  x: number
  t0: number
  t1: number
  fill: string
}

export interface SpaceSpec {
  w: number
  h: number
  busY: number
  stations: Station[]
  // 1 만큼 떨어진 곳에 닿는 데 걸리는 시각
  slope: number
  signals: Signal[]
  // 두 신호가 겹친 곳을 따로 칠할 때 (img_8)
  both?: string
  // 아래 끝 (Time 화살표)
  end: number
  // 맨 왼쪽 · 오른쪽 Station 에서 아래로 Time 화살표
  timeAt: number[]
  marks: number[]
  aria: string
  draw: (C: Clock) => ReactNode
}

// 신호 띠 : 보내는 곳에서 꼭짓점, 버스 끝까지 퍼진 육각형
const band = (s: Signal, x0: number, x1: number, p: number) =>
  [
    [x0, s.t0 + (s.x - x0) * p],
    [s.x, s.t0],
    [x1, s.t0 + (x1 - s.x) * p],
    [x1, s.t1 + (x1 - s.x) * p],
    [s.x, s.t1],
    [x0, s.t1 + (s.x - x0) * p],
  ]
    .map(([a, b]) => `${a},${b}`)
    .join(' ')

// notes : 장면마다 한 줄 설명 (Shell 로 그대로 넘긴다)
export function SpaceTimeViz({ spec, values, notes }: { spec: SpaceSpec; notes?: string[] } & VizProps) {
  const Id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const C = useClock(spec.marks, (spec.marks[spec.marks.length - 1] - spec.marks[0]) / 9, values)
  const Xs = spec.stations.map((s) => s.x)
  const [X0, X1] = [Math.min(...Xs), Math.max(...Xs)]
  const Polys = spec.signals.map((s) => band(s, X0, X1, spec.slope))
  const Box = 11
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={notes}>
      <Panel w={spec.w} h={spec.h} aria={spec.aria}>
        <defs>
          <clipPath id={`${Id}t`}>
            <rect x={0} y={0} width={spec.w} height={C.T} />
          </clipPath>
          {spec.both && (
            <clipPath id={`${Id}b`}>
              <polygon points={Polys[0]} />
            </clipPath>
          )}
        </defs>
        {/* 신호 : 지금 시각까지만 */}
        <g clipPath={`url(#${Id}t)`}>
          {Polys.map((p, i) => (
            <polygon key={i} points={p} fill={spec.signals[i].fill} />
          ))}
          {spec.both && (
            <g clipPath={`url(#${Id}b)`}>
              <polygon points={Polys[1]} fill={spec.both} />
            </g>
          )}
        </g>
        {/* Time 화살표 */}
        {spec.timeAt.map((x) => (
          <g key={x}>
            <Arrow x0={x} y0={spec.busY} x1={x} y1={spec.end} color={Fg} width={1.4} />
            <Txt x={x} y={spec.end + 17} t="Time" />
          </g>
        ))}
        {/* 지금 시각 */}
        {C.T < spec.marks[spec.marks.length - 1] && <line x1={X0} y1={C.T} x2={X1} y2={C.T} stroke={Now} strokeWidth={1.4} strokeDasharray="2 3" />}
        {spec.draw(C)}
        {/* 버스 · Station 상자 */}
        <line x1={X0} y1={spec.busY} x2={X1} y2={spec.busY} stroke={Fg} strokeWidth={2.4} />
        {spec.stations.map((s) => (
          <g key={s.name}>
            <rect x={s.x - Box} y={spec.busY - Box} width={Box * 2} height={Box * 2} rx={2} fill={Bg} stroke={Dim} strokeWidth={1.4} />
            <Txt x={s.x} y={spec.busY + 4.5} t={s.name} size={13} halo={false} />
          </g>
        ))}
      </Panel>
    </Shell>
  )
}
