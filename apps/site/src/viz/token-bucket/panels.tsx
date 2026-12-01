// Token Bucket · Leaky Bucket 가 함께 쓰는 그림 조각 : 같은 칸 배치 · 같은 시간축 · 같은 bucket 모양
// 위 칸은 전송률 (계단), 아래 칸은 bucket 안의 양, 왼쪽 아래는 bucket 그림
import { useMemo, type ReactNode } from 'react'
import { useSceneTime } from '../motion'
import { Role } from '../palette'
import { stepPoints, type Seg } from './bucket'

export const W = 480
export const PlotX = 128
export const PlotW = 336
export const RateY = 40
export const RateH = 100
export const LevelY = 196
export const LevelH = 100
// 시간 칸 아래 글자 · 장면 설명 줄 · 전체 높이
export const AxisY = LevelY + LevelH + 18
export const CapY = AxisY + 34
export const H = CapY + 18

const { dim: Dim, line: Line, primary: Primary, point: Point } = Role

// 시간 → x, 값 → y
export const tx = (t: number, end: number) => PlotX + (t / end) * PlotW
export const ry = (v: number, YMax: number) => RateY + RateH - (v / YMax) * RateH
export const ly = (v: number, YMax: number) => LevelY + LevelH - (v / YMax) * LevelH

const Steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]

// 눈금 최댓값 : 1, 1.2, 1.5, 2 ... × 10^n 중 값을 덮는 가장 작은 것
export function niceMax(v: number): number {
  if (!(v > 0)) return 1
  const P = 10 ** Math.floor(Math.log10(v))
  return (Steps.find((m) => v <= m * P + 1e-9) ?? 10) * P
}

const pts = (P: [number, number][], f: (p: [number, number]) => string) => P.map((p) => f(p)).join(' ')

interface AxisProps {
  end: number
  YMax: number
  y: (v: number) => number
  top: number
  height: number
  title: string
  // 시간 칸 눈금을 이 칸 아래에 그릴지
  timeLabel?: string
  tUnit?: string
}

// 칸 틀 : 가로 격자 (0 · 반 · 끝) 와 값 눈금, 칸 제목
function Frame({ end, YMax, y, top, height, title, timeLabel, tUnit }: AxisProps) {
  const Ys = [0, YMax / 2, YMax]
  const Ticks = Array.from({ length: 11 }, (_, i) => (end * i) / 10)
  return (
    <g>
      <text x={PlotX} y={top - 12} fill={Dim} fontSize={12}>
        {title}
      </text>
      {Ys.map((v) => (
        <g key={v}>
          <line x1={PlotX} x2={PlotX + PlotW} y1={y(v)} y2={y(v)} stroke={Line} strokeWidth={1} />
          <text x={PlotX - 6} y={y(v)} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
            {Math.round(v * 10) / 10}
          </text>
        </g>
      ))}
      <line x1={PlotX} x2={PlotX} y1={top} y2={top + height} stroke={Dim} strokeWidth={1} />
      {timeLabel !== undefined &&
        Ticks.map((t, i) => (
          <text key={i} x={tx(t, end)} y={top + height + 14} fill={Dim} fontSize={12} textAnchor="middle">
            {Math.round(t * 10) / 10}
          </text>
        ))}
      {timeLabel !== undefined && (
        <text x={PlotX + PlotW} y={top + height + 30} fill={Dim} fontSize={12} textAnchor="end">
          {timeLabel} ({tUnit})
        </text>
      )}
    </g>
  )
}

interface RateProps {
  Segs: Seg[]
  end: number
  YMax: number
  t: number
  title: string
  // 기준선 위 · 아래 덧그림 (예 : r 점선, 나가는 속도)
  children?: ReactNode
}

// 위 칸 : 입력 traffic 계단 (전체는 흐리게, 지금까지는 진하게)
export function RatePanel({ Segs, end, YMax, t, title, children }: RateProps) {
  const y = (v: number) => ry(v, YMax)
  const Full = useMemo(() => stepPoints(Segs, end, end), [Segs, end])
  const Done = stepPoints(Segs, end, t)
  const f = (p: [number, number]) => `${tx(p[0], end)},${y(p[1])}`
  return (
    <g>
      <Frame end={end} YMax={YMax} y={y} top={RateY} height={RateH} title={title} />
      <polyline points={pts(Full, f)} fill="none" stroke={Line} strokeWidth={2} />
      {Done.length > 0 && <polyline points={pts(Done, f)} fill="none" stroke={Primary} strokeWidth={2.5} strokeLinejoin="round" />}
      {children}
      <line x1={tx(t, end)} x2={tx(t, end)} y1={RateY} y2={RateY + RateH} stroke={Point} strokeWidth={1.5} />
    </g>
  )
}

interface LevelProps {
  // (시각, 값) 점들
  Points: [number, number][]
  end: number
  YMax: number
  t: number
  // 지금 값
  now: number
  title: string
  timeLabel: string
  tUnit: string
  stroke: string
  children?: ReactNode
}

// 아래 칸 : bucket 안의 양이 시간에 따라 변하는 선
export function LevelPanel({ Points, end, YMax, t, now, title, timeLabel, tUnit, stroke, children }: LevelProps) {
  const y = (v: number) => ly(v, YMax)
  const f = (p: [number, number]) => `${tx(p[0], end)},${y(Math.min(p[1], YMax))}`
  const Done = Points.filter((p) => p[0] <= t)
  return (
    <g>
      <Frame end={end} YMax={YMax} y={y} top={LevelY} height={LevelH} title={title} timeLabel={timeLabel} tUnit={tUnit} />
      <polyline points={pts(Points, f)} fill="none" stroke={Line} strokeWidth={2} />
      {children}
      {Done.length > 0 && <polyline points={`${pts(Done, f)} ${tx(t, end)},${y(Math.min(now, YMax))}`} fill="none" stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" />}
      <line x1={tx(t, end)} x2={tx(t, end)} y1={LevelY} y2={LevelY + LevelH} stroke={Point} strokeWidth={1.5} />
      <circle cx={tx(t, end)} cy={y(Math.min(now, YMax))} r={4} fill={Point} />
    </g>
  )
}

interface BucketProps {
  x: number
  y: number
  w: number
  h: number
  // 찬 정도 0 ~ 1
  ratio: number
  clipId: string
  fill: string
  // 아래에 구멍과 나가는 물줄기를 그릴지 (Leaky Bucket)
  hole?: boolean
}

// 양동이 : 아래가 좁은 사다리꼴, 안은 ratio 만큼 차오른다
export function BucketGlyph({ x, y, w, h, ratio, clipId, fill, hole }: BucketProps) {
  const In = w * 0.14
  const Shape = `M${x} ${y} L${x + w} ${y} L${x + w - In} ${y + h} L${x + In} ${y + h} Z`
  const R = Math.max(0, Math.min(1, ratio))
  return (
    <g>
      <clipPath id={clipId}>
        <path d={Shape} />
      </clipPath>
      <rect x={x} y={y + h * (1 - R)} width={w} height={h * R} fill={fill} clipPath={`url(#${clipId})`} />
      <path d={Shape} fill="none" stroke={Primary} strokeWidth={2} strokeLinejoin="round" />
      {hole && <line x1={x + w / 2} x2={x + w / 2} y1={y + h} y2={y + h + 12} stroke={Point} strokeWidth={3} strokeLinecap="round" />}
    </g>
  )
}

// 장면 k 의 시각 : 한 칸 앞으로 갈 때는 이전 장면의 시각에서 이어서 흐른다
export function useCursor(Ts: number[], k: number, ms: number, reduced: boolean): number {
  const P = useSceneTime(k, ms, reduced)
  const Cur = Ts[Math.min(k, Ts.length - 1)] ?? 0
  const Prev = Ts[Math.max(0, Math.min(k - 1, Ts.length - 1))] ?? 0
  return Prev + (Cur - Prev) * P
}
