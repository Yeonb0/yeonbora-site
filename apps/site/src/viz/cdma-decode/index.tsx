// CDMA 받기 (원본 medium-access-control img_23) : 채널의 값에 Station 2 의 code 를 칸마다 곱하고 (Inner product) 더해 간다
// 시계가 칸 네 개를 왼쪽부터 훑으며 네 줄이 함께 그려지고, 끝에 -4 → -4/4 → -1 → Bit 0
import { useId } from 'react'
import { Arrow, Panel, Shell, Txt, useClock } from '../mac-time'
import { FadeInClass } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'

const { bg: Bg, fg: Fg, dim: Dim, primary: Green, navyText: CodeC } = Role
const W = 496
const H = 316
const X0 = 170
const Chip = 44
const U = 13
const x = (t: number) => X0 + 6 + t * Chip
const AxisEnd = x(4) + 40
// 줄 : 이름 · 축 높이
const Rows = { data: 40, code: 122, prod: 176, sum: 244 }
const Data = [-1, -1, -3, 1]
const Code = [1, -1, 1, -1]
const Prod = Data.map((d, i) => d * Code[i])
const Sum = Prod.reduce<number[]>((a, v) => [...a, a[a.length - 1] + v], [0])
// -4 → -4/4 → -1 → Bit 0 이 차례로
const Tail = ['-4', '-4/4', '-1', 'Bit 0']
// 글 자리 (앞 글 끝 · 이 글 시작, 칸 4 끝에서부터)
const TailX: [number, number][] = [[0, 2], [14, 34], [58, 78], [90, 110]]
const Marks = [0, 1, 2, 3, 4, 4.5, 5, 5.5, 6]

const Bars = ({ v, y, fill }: { v: number[]; y: number; fill: string }) => (
  <g>
    {v.map((d, i) => (
      <rect key={i} x={x(i)} y={d > 0 ? y - d * U : y} width={Chip} height={Math.abs(d) * U} fill={fill} stroke={Fg} strokeWidth={1} />
    ))}
  </g>
)

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'Data on the channel 에 Station 2 의 code [+1 -1 +1 -1] 를 곱한다',
  '첫 칸 : -1 × (+1) = -1, 합 -1',
  '둘째 칸 : -1 × (-1) = +1, 합 0',
  '셋째 칸 : -3 × (+1) = -3, 합 -3',
  '넷째 칸 : +1 × (-1) = -1, 합 -4',
  '칸마다 곱한 값을 모두 더하면 -4',
  '4 로 나눈다 : -4/4',
  '-4/4 = -1',
  '-1 → Bit 0 : Station 2 는 Bit 0 을 보냈다',
]

export default function CdmaDecode({ values }: VizProps) {
  const Id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const C = useClock(Marks, 0.6, values)
  const Reach = x(Math.min(4, C.T))
  const Wave = Code.map((c, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${Rows.code - c * 11}H${x(i + 1)}`).join('')
  const Line = Sum.map((s, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${Rows.sum - s * U}`).join('')
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={SceneNotes}>
      <Panel w={W} h={H} aria="Station 2's code [+1 -1 +1 -1] 로 받기 : Data on the channel, Inner product result, Summing the values → -4 → -4/4 → -1 → Bit 0">
        <defs>
          <clipPath id={`${Id}c`}>
            <rect x={0} y={0} width={Reach} height={H} />
          </clipPath>
        </defs>
        {/* 줄 이름 · 시간축 */}
        <Txt x={36} y={Rows.data + 4} t="Data on the channel" anchor="start" />
        <rect x={4} y={Rows.code - 12} width={24} height={22} rx={2} fill={Bg} stroke={Dim} strokeWidth={1.4} />
        <Txt x={16} y={Rows.code + 4} t="3" halo={false} />
        <Txt x={36} y={Rows.code - 4} t={"Station 2's code\n[+1 -1 +1 -1]"} anchor="start" />
        <Txt x={36} y={Rows.prod + 4} t="Inner product result" anchor="start" />
        <Txt x={36} y={Rows.sum - 10} t="Summing the values" anchor="start" />
        {Object.values(Rows).map((y) => (
          <g key={y}>
            <Arrow x0={X0} y0={y} x1={AxisEnd} y1={y} color={Fg} width={1.3} />
            <Txt x={AxisEnd - 4} y={y + 17} t="Time" size={12} anchor="start" />
          </g>
        ))}
        {/* 칸마다 : 시계가 지난 곳까지 */}
        <g clipPath={`url(#${Id}c)`}>
          <Bars v={Data} y={Rows.data} fill={Dim} />
          <path d={Wave} fill="none" stroke={CodeC} strokeWidth={2} />
          <Bars v={Prod} y={Rows.prod} fill={Green} />
          <path d={Line} fill="none" stroke={Fg} strokeWidth={2} />
        </g>
        {C.T < 4 && <line x1={Reach} y1={Rows.data - 24} x2={Reach} y2={Rows.sum + 60} stroke={Role.navyPoint} strokeWidth={1.4} strokeDasharray="2 3" />}
        {/* 끝 : 더한 값 → 나누기 → bit */}
        {C.now(4) && <line className={FadeInClass} x1={x(4)} y1={Rows.sum} x2={x(4)} y2={Rows.sum + 4 * U} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />}
        {Tail.map((t, i) => {
          const T = 4.5 + i * 0.5
          if (!C.now(T - 0.5)) return null
          const [Prev, Tx] = [x(4) + TailX[i][0], x(4) + TailX[i][1]]
          return (
            <g key={t}>
              {i > 0 && <Arrow x0={Prev + 3} y0={Rows.sum + 4 * U + 2} x1={Tx - 3} y1={Rows.sum + 4 * U + 2} p={C.part(T - 0.5, T - 0.2)} color={CodeC} width={1.6} />}
              {C.now(T - 0.2) && <Txt x={Tx} y={Rows.sum + 4 * U + 6} t={t} size={11} anchor="start" fade />}
            </g>
          )
        })}
      </Panel>
    </Shell>
  )
}
