// CDMA 보내기 (원본 medium-access-control img_22) : Station 1 ~ 4 의 bit 가 -1 · 0 · +1 이 되고, 제 code 를 곱해 (d · c)
// Common channel 에서 모두 더해진다 ([-1 -1 -3 +1]). 시계가 흐르며 bit → 곱 → 합 순서로 내려가고 곱 네 개가 Data 칸으로 모인다
import { Arrow, lerp, Mono, Panel, Shell, SubTxt, Txt, useClock } from '../mac-time'
import { FadeInClass } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'

const { bg: Bg, fg: Fg, dim: Dim, onPoint: Ink, point: Yellow, navyText: CodeC } = Role
const W = 480
const H = 322
const Ch = { x0: 50, x1: 430, y0: 118, y1: 198 }
const DataBox = { x: 230, y: 155 }

interface St {
  n: number
  x: number
  top: boolean
  bit: string
  d: string
  code: string
  prod: string
}
const Stations: St[] = [
  { n: 1, x: 110, top: true, bit: 'Bit 0', d: '-1', code: '[+1 +1 +1 +1]', prod: '[-1 -1 -1 -1]' },
  { n: 2, x: 372, top: true, bit: 'Bit 0', d: '-1', code: '[+1 -1 +1 -1]', prod: '[-1 +1 -1 +1]' },
  { n: 3, x: 110, top: false, bit: 'Silent', d: '0', code: '[+1 +1 -1 -1]', prod: '[0  0  0  0]' },
  { n: 4, x: 372, top: false, bit: 'Bit 1', d: '+1', code: '[+1 -1 -1 +1]', prod: '[+1 -1 -1 +1]' },
]
// bit → 값 · 곱 → 채널 · 합
const Marks = [0, 1, 2, 3, 3.5]

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'Station 1 · 2 는 Bit 0, 3 은 Silent, 4 는 Bit 1',
  '0 → -1, 1 → +1, 전송 X → 0 으로 바꾼다',
  '각자 제 code 를 곱해 (d · c) Common channel 로 보낸다',
  'Common channel 에서 다 더해진다 → [-1 -1 -3 +1]',
  '다 더한 값이 전송되고, 이게 각 채널에 전파된다',
]

export default function CdmaEncode({ values }: VizProps) {
  const C = useClock(Marks, 0.45, values)
  const Gather = C.part(2, 3)
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={SceneNotes}>
      <Panel w={W} h={H} aria="CDMA : Station 1 Bit 0 → -1, Station 2 Bit 0 → -1, Station 3 Silent → 0, Station 4 Bit 1 → +1. 각자 code 를 곱해 Common channel 에서 더하면 Data [-1 -1 -3 +1]">
        {/* Common channel */}
        <rect x={Ch.x0} y={Ch.y0} width={Ch.x1 - Ch.x0} height={Ch.y1 - Ch.y0} fill={Bg} stroke={Fg} strokeWidth={1.4} />
        <Txt x={Ch.x1 - 8} y={Ch.y0 + 32} t={'Common\nchannel'} size={12.5} anchor="end" />
        <rect x={DataBox.x - 66} y={DataBox.y - 16} width={132} height={30} fill={C.now(3) ? Yellow : 'none'} stroke={C.now(3) ? Yellow : Dim} strokeWidth={1.2} strokeDasharray={C.now(3) ? undefined : '3 3'} />
        <Txt x={DataBox.x} y={DataBox.y + 30} t="Data" size={12} />
        {C.now(3) && <Txt x={DataBox.x} y={DataBox.y + 4} t="[-1 -1 -3 +1]" size={13} fill={Ink} halo={false} mono fade />}
        {Stations.map((s) => {
          const Dir = s.top ? 1 : -1
          // 상자 위아래 : bit 쪽 끝 · 상자 · 채널 쪽 끝
          const BoxY = s.top ? 58 : 238
          const Far = s.top ? 20 : 300
          const BoxFar = s.top ? BoxY : BoxY + 22
          const BoxNear = s.top ? BoxY + 22 : BoxY
          const Near = s.top ? Ch.y0 : Ch.y1
          const Left = s.n % 2 === 1
          const ProdY = s.top ? [96, 110] : [212, 226]
          const ProdX = Left ? s.x + 8 : s.x - 8
          const Anchor = Left ? 'start' : 'end'
          // 곱 벡터가 Data 칸으로 모이는 자리
          const VecX = Left ? ProdX + 43 : ProdX - 43
          const Px = lerp(VecX, DataBox.x, Gather)
          const Py = lerp(s.top ? ProdY[1] : ProdY[0], DataBox.y + 4, Gather)
          return (
            <g key={s.n}>
              {/* bit · code */}
              <Txt x={s.x} y={s.top ? 12 : 316} t={s.bit} size={12} fill={s.bit === 'Silent' ? CodeC : Fg} />
              <SubTxt x={Left ? s.x - 16 : s.x + 16} y={s.top ? 52 : 246} parts={['C', [String(s.n)]]} fill={CodeC} size={13} anchor={Left ? 'end' : 'start'} />
              <text x={Left ? s.x - 16 : s.x + 16} y={s.top ? 66 : 260} fill={CodeC} fontSize={11} fontFamily={Mono} textAnchor={Left ? 'end' : 'start'}>
                {s.code}
              </text>
              <rect x={s.x - 11} y={BoxY} width={22} height={22} rx={2} fill={Bg} stroke={Dim} strokeWidth={1.4} />
              <Txt x={s.x} y={BoxY + 15.5} t={String(s.n)} size={13} halo={false} />
              {/* bit → 값 */}
              <Arrow x0={s.x} y0={Far} x1={s.x} y1={BoxFar - Dir * 2} p={C.part(0, 1)} color={Fg} width={1.6} />
              {C.now(0.7) && <Txt x={s.x + 8} y={s.top ? 38 : 292} t={s.d} size={12} anchor="start" fill={s.bit === 'Silent' ? CodeC : Fg} fade />}
              {/* 곱 → 채널 */}
              <Arrow x0={s.x} y0={BoxNear} x1={s.x} y1={Near - Dir * 1} p={C.part(1, 2)} color={Fg} width={1.6} />
              {C.now(1.5) && (
                <g className={FadeInClass}>
                  {s.top ? (
                    <>
                      <SubTxt x={ProdX} y={ProdY[0]} parts={['d', [String(s.n)], ' · c', [String(s.n)]]} size={12} anchor={Anchor} />
                      <text x={VecX} y={ProdY[1]} fill={Fg} fontSize={11} fontFamily={Mono} textAnchor="middle">
                        {s.prod}
                      </text>
                    </>
                  ) : (
                    <>
                      <text x={VecX} y={ProdY[0]} fill={Fg} fontSize={11} fontFamily={Mono} textAnchor="middle">
                        {s.prod}
                      </text>
                      <SubTxt x={ProdX} y={ProdY[1]} parts={['d', [String(s.n)], ' · c', [String(s.n)]]} size={12} anchor={Anchor} />
                    </>
                  )}
                </g>
              )}
              {/* 모이는 곱 (사본) */}
              {C.T > 2 && !C.now(3) && (
                <text x={Px} y={Py} fill={Yellow} fontSize={11} fontFamily={Mono} textAnchor="middle" opacity={1 - Gather * 0.6}>
                  {s.prod}
                </text>
              )}
            </g>
          )
        })}
      </Panel>
    </Shell>
  )
}
