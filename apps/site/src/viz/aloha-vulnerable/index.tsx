// Pure ALOHA 취약 시간 (원본 medium-access-control img_2) : 시계가 흐르며 B · A · C 막대가 자라고, 겹치는 곳에 회색 띠가 생긴다
// 끝에 t - T_fr ~ t + T_fr 의 Vulnerable time 화살표. 시각 단위는 T_fr (t = 0)
import { Arrow, Head, Panel, Shell, SubTxt, Txt, useClock } from '../mac-time'
import { FadeInClass } from '../motion'
import { Navy, PurpleTint, Role, Yellow } from '../palette'
import type { VizProps } from '../types'

const { fg: Fg, line: Line, onPoint: Ink, navyPoint: Now } = Role
const W = 480
const H = 300
const x = (t: number) => 188 + t * 140
const AxisY = 232
const Top = 96
const BarH = 34

// 원본 막대 : 이름 · 시작 · 끝 · 줄 · 색
const Bars: { name: string; t0: number; t1: number; y: number; fill: string }[] = [
  { name: 'B', t0: -0.81, t1: 0.19, y: 104, fill: Yellow[2] },
  { name: 'A', t0: 0, t1: 1, y: 146, fill: Navy[3] },
  { name: 'C', t0: 0.72, t1: 1.71, y: 188, fill: PurpleTint[12] },
]
// 겹치는 곳 (회색 띠) 과 위 글
const Shades: { t0: number; t1: number; text: string }[] = [
  { t0: 0, t1: 0.19, text: "B's end\ncollides with\nA's beginning" },
  { t0: 0.72, t1: 1, text: "A's end\ncollides with\nC's beginning" },
]
const Start = -1.2
const End = 1.75
const Marks = [Start, -0.81, 0, 0.19, 0.72, 1, End]

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'A 가 t 에 보내는 frame 이 취약한 시간을 본다',
  'B 가 t 보다 먼저 보내기 시작한다',
  'A 가 t 에 보내기 시작한다 (Begin)',
  "B's end collides with A's beginning : B 의 끝과 A 의 시작이 겹친다",
  'A 가 보내는 중에 C 가 보내기 시작한다',
  "A's end collides with C's beginning, A 는 t + Tfr 에 끝난다",
  'Vulnerable time = 2 × Tfr : 그 frame + 그 frame 이전 frame',
]

export default function AlohaVulnerable({ values }: VizProps) {
  const C = useClock(Marks, 0.3, values)
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={SceneNotes}>
      <Panel w={W} h={H} aria="Pure ALOHA vulnerable time : B's end collides with A's beginning, A's end collides with C's beginning, Vulnerable time = 2 × Tfr">
        {/* 회색 띠 : 겹침이 시작되면 자란다 */}
        {Shades.map((s, i) =>
          C.now(s.t0) ? (
            <g key={i}>
              <rect x={x(s.t0)} y={Top} width={x(C.upto(s.t0, s.t1)) - x(s.t0)} height={AxisY - Top} fill={Line} />
              <Txt x={x((s.t0 + s.t1) / 2)} y={22} t={s.text} fade />
              <g className={FadeInClass}>
                <line x1={x((s.t0 + s.t1) / 2)} y1={68} x2={x((s.t0 + s.t1) / 2)} y2={Top - 3} stroke={Fg} strokeWidth={1.3} />
                <Head x={x((s.t0 + s.t1) / 2)} y={Top - 2} dx={0} dy={1} />
              </g>
            </g>
          ) : null,
        )}
        {/* t - T_fr · t · t + T_fr 점선 */}
        {[-1, 0, 1].map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={Top - 6} x2={x(t)} y2={AxisY} stroke={Fg} strokeWidth={1.2} strokeDasharray="5 4" />
            {t !== 0 && <line x1={x(t)} y1={AxisY + 26} x2={x(t)} y2={290} stroke={Fg} strokeWidth={1.2} strokeDasharray="5 4" />}
          </g>
        ))}
        {/* 막대 : 시작 시각부터 지금까지 */}
        {Bars.map((b) => {
          if (!C.now(b.t0)) return null
          const X1 = x(C.upto(b.t0, b.t1))
          const Mid = b.y + BarH / 2
          return (
            <g key={b.name}>
              <rect x={x(b.t0)} y={b.y} width={X1 - x(b.t0)} height={BarH} fill={b.fill} stroke={Fg} strokeWidth={1} />
              <Txt x={x(b.t0) + 9} y={Mid} t="Begin" size={10} fill={Ink} halo={false} rotate={-90} fade />
              {C.now((b.t0 + b.t1) / 2) && <Txt x={x((b.t0 + b.t1) / 2)} y={Mid + 5} t={b.name} size={14} fill={Ink} halo={false} fade />}
              {C.now(b.t1) && <Txt x={x(b.t1) - 5} y={Mid} t="End" size={10} fill={Ink} halo={false} rotate={-90} fade />}
            </g>
          )
        })}
        {/* 지금 시각 */}
        {C.T < End && <line x1={x(C.T)} y1={Top} x2={x(C.T)} y2={AxisY} stroke={Now} strokeWidth={1.4} strokeDasharray="2 3" />}
        {/* 시간축 */}
        <Arrow x0={20} y0={AxisY} x1={x(1.72)} y1={AxisY} color={Fg} width={1.4} />
        <Txt x={x(1.72) + 4} y={AxisY + 18} t="Time" anchor="start" />
        <SubTxt x={x(-1)} y={AxisY + 18} parts={['t - T', ['fr']]} />
        <Txt x={x(0)} y={AxisY + 18} t="t" />
        <SubTxt x={x(1)} y={AxisY + 18} parts={['t + T', ['fr']]} />
        {/* Vulnerable time : A 가 끝나면 */}
        {C.now(1) && (
          <g className={FadeInClass}>
            <SubTxt x={x(0)} y={275} parts={['Vulnerable time = 2 × T', ['fr']]} />
            <Arrow x0={x(-1)} y0={284} x1={x(1)} y1={284} both color={Fg} width={1.2} />
          </g>
        )}
      </Panel>
    </Shell>
  )
}
