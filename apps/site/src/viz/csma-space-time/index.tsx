// CSMA 의 Vulnerable time : B 가 t₁ 에 보내기 시작하고, B 의 신호가 C 에 닿기 전 t₂ 에 C 도 보낸다 (원본 medium-access-control img_8)
// 시계가 흐르며 두 신호가 버스를 따라 퍼지고, 겹친 곳 (Area where both signals exist) 이 생긴다
import { SpaceTimeViz, type SpaceSpec } from '../mac-space'
import { Arrow, SubTxt, Txt } from '../mac-time'
import { FadeInClass } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'

const { fg: Fg, point: BColor, navyPoint: CColor, dim: Both } = Role
const [A, B, Cx, D] = [145, 215, 360, 420]
const [T1, T2] = [82, 105]

const Spec: SpaceSpec = {
  w: 460,
  h: 362,
  busY: 52,
  stations: [
    { name: 'A', x: A },
    { name: 'B', x: B },
    { name: 'C', x: Cx },
    { name: 'D', x: D },
  ],
  slope: 0.246,
  signals: [
    { x: B, t0: T1, t1: 232, fill: BColor },
    { x: Cx, t0: T2, t1: 255, fill: CColor },
  ],
  both: Both,
  end: 334,
  timeAt: [A, D],
  // 시작 · B 보냄 · C 보냄 · C 신호가 A 에 닿음 · B 끝 · C 끝 (A 에 닿음)
  marks: [60, T1, T2, 158, 232, 308],
  aria: "CSMA vulnerable time : B starts at time t1, C starts at time t2. Area where B's signal exists, area where both signals exist, area where C's signal exists",
  draw: (C) => (
    <g>
      {/* 시작 시각 점선 */}
      <line x1={B} y1={63} x2={B} y2={T1} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
      {C.now(T1) && (
        <g className={FadeInClass}>
          <line x1={A - 14} y1={T1} x2={B} y2={T1} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
          <SubTxt x={A - 16} y={T1 + 4} parts={['t', ['1']]} anchor="end" />
        </g>
      )}
      <line x1={Cx} y1={63} x2={Cx} y2={T2} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
      {C.now(T2) && (
        <g className={FadeInClass}>
          <line x1={Cx} y1={T2} x2={D + 14} y2={T2} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
          <SubTxt x={D + 16} y={T2 + 4} parts={['t', ['2']]} anchor="start" />
        </g>
      )}
      {/* 위 글 : 처음부터 */}
      <Txt x={B} y={14} t="B starts" />
      <SubTxt x={B} y={30} parts={['at time t', ['1']]} />
      <Txt x={Cx} y={14} t="C starts" />
      <SubTxt x={Cx} y={30} parts={['at time t', ['2']]} />
      {/* 영역 이름 : 그 영역이 생기면 */}
      {C.now(115) && (
        <g className={FadeInClass}>
          <Txt x={72} y={112} t={"Area where\nB's signal exists"} size={12} />
          <Arrow x0={112} y0={120} x1={A + 22} y1={124} color={Fg} width={1.1} />
        </g>
      )}
      {C.now(200) && (
        <g className={FadeInClass}>
          <Txt x={72} y={196} t={'Area where\nboth signals exist'} size={12} />
          <Arrow x0={120} y0={203} x1={A + 20} y1={206} color={Fg} width={1.1} />
        </g>
      )}
      {C.now(275) && (
        <g className={FadeInClass}>
          <Arrow x0={262} y0={306} x1={240} y1={268} color={Fg} width={1.1} />
          <Txt x={286} y={320} t={"Area where\nC's signal exists"} size={12} />
        </g>
      )}
    </g>
  ),
}

export default function CsmaSpaceTime({ values }: VizProps) {
  return <SpaceTimeViz spec={Spec} values={values} />
}
