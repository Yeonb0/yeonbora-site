// CSMA/CD 충돌 : A 가 t₁ 에, C 가 t₂ 에 보내기 시작하고 두 신호가 만나는 곳에서 Collision occurs (원본 medium-access-control img_10)
// C 는 t₃ 에 A 의 신호를 받아 멈추고, A 는 t₄ 에 C 의 신호를 받아 멈춘다. 시계가 흐르며 두 Frame 이 버스를 따라 퍼진다
import { SpaceTimeViz, type SpaceSpec } from '../mac-space'
import { Arrow, SubTxt, Txt } from '../mac-time'
import { FadeInClass } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'

const { bg: Bg, fg: Fg, point: Point, navyPoint: AColor } = Role
const [A, B, Cx, D] = [118, 178, 303, 362]
const [T1, T2, T3, T4] = [60, 105, 134, 179]
const Slope = 0.4
// 두 신호 앞머리가 만나는 곳
const HitX = (T2 - T1 + Slope * (Cx + A)) / (2 * Slope)
const HitY = T1 + (HitX - A) * Slope

// 세로 중괄호 (Transmission time) : dir -1 이면 왼쪽으로 튀어나온다
function VBrace({ x, y0, y1, dir }: { x: number; y0: number; y1: number; dir: 1 | -1 }) {
  const W = 6 * dir
  const M = (y0 + y1) / 2
  return <path d={`M${x} ${y0}H${x + W}V${M - 3}L${x + W * 2} ${M}L${x + W} ${M + 3}V${y1}H${x}`} fill="none" stroke={Fg} strokeWidth={1.2} />
}

// 멈춘 곳 (원본 검은 네모)
const Stop = ({ x, y }: { x: number; y: number }) => <rect className={FadeInClass} x={x - 6} y={y - 6} width={12} height={12} fill={Bg} stroke={Fg} strokeWidth={1.6} />

const Spec: SpaceSpec = {
  w: 486,
  h: 340,
  busY: 30,
  stations: [
    { name: 'A', x: A },
    { name: 'B', x: B },
    { name: 'C', x: Cx },
    { name: 'D', x: D },
  ],
  slope: Slope,
  signals: [
    { x: A, t0: T1, t1: T4, fill: AColor },
    { x: Cx, t0: T2, t1: T3, fill: Point },
  ],
  end: 306,
  timeAt: [A, D],
  // 시작 · A 보냄 · C 보냄 · 충돌 · C 멈춤 · A 멈춤 · 끝 (A 의 신호가 D 를 지남)
  marks: [44, T1, T2, Math.round(HitY), T3, T4, 278],
  aria: "CSMA/CD : A starts at t1, C starts at t2, collision occurs, C detects collision and aborts at t3, A detects collision and aborts at t4. Part of A's frame, part of C's frame",
  draw: (C) => (
    <g>
      {/* A 쪽 : t₁ · t₄ 와 Transmission time */}
      {C.now(T1) && <SubTxt x={A - 8} y={T1 + 4} parts={['t', ['1']]} anchor="end" />}
      {C.now(T4) && (
        <g className={FadeInClass}>
          <SubTxt x={A - 14} y={T4 + 4} parts={['t', ['4']]} anchor="end" />
          <VBrace x={A - 26} y0={T1} y1={T4} dir={-1} />
          <Txt x={42} y={T1 + 52} t={'Transmission\ntime'} size={12} />
        </g>
      )}
      {/* C 쪽 : 내려오는 점선, t₂ · t₃ 와 Transmission time */}
      <line x1={Cx} y1={41} x2={Cx} y2={T2} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
      {C.now(T2) && (
        <g className={FadeInClass}>
          <line x1={Cx} y1={T2} x2={D + 6} y2={T2} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
          <SubTxt x={D + 9} y={T2 + 4} parts={['t', ['2']]} anchor="start" />
        </g>
      )}
      {C.now(T3) && (
        <g className={FadeInClass}>
          <line x1={Cx} y1={T3} x2={D + 6} y2={T3} stroke={Fg} strokeWidth={1} strokeDasharray="3 3" />
          <SubTxt x={D + 9} y={T3 + 4} parts={['t', ['3']]} anchor="start" />
          <VBrace x={D + 26} y0={T2} y1={T3} dir={1} />
          <Txt x={D + 40} y={T2 + 12} t={'Transmission\ntime'} size={12} anchor="start" />
        </g>
      )}
      {/* Frame 이름 : 띠를 따라 */}
      {C.now(118) && <Txt x={170} y={110} t="Part of A's frame" size={12} rotate={12} halo={false} fade />}
      {C.now(150) && <Txt x={225} y={146} t="Part of C's frame" size={12} fill={Role.onPoint} halo={false} rotate={-21} fade />}
      {/* 충돌 */}
      {C.now(HitY) && (
        <g className={FadeInClass}>
          <circle cx={HitX} cy={HitY} r={6} fill={Point} stroke={Bg} strokeWidth={1.5} />
          <Txt x={HitX} y={HitY - 34} t={'Collision\noccurs'} size={12} />
          <Arrow x0={HitX} y0={HitY - 16} x1={HitX} y1={HitY - 8} color={Fg} width={1.1} />
        </g>
      )}
      {/* 멈춤 : C 는 t₃, A 는 t₄ */}
      {C.now(T3) && (
        <g>
          <Stop x={Cx} y={T3} />
          <g className={FadeInClass}>
            <Arrow x0={Cx} y0={252} x1={Cx} y1={T3 + 9} color={Fg} width={1.1} />
            <Txt x={Cx} y={266} t={'C detects\ncollision\nand aborts'} size={12} />
          </g>
        </g>
      )}
      {C.now(T4) && (
        <g>
          <Stop x={A} y={T4} />
          <g className={FadeInClass}>
            <Txt x={48} y={212} t={'A detects\ncollision and\naborts'} size={12} />
            <Arrow x0={76} y0={214} x1={A - 9} y1={T4 + 4} color={Fg} width={1.1} />
          </g>
        </g>
      )}
    </g>
  ),
}

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  '내 frame 전송 중 다른 frame 을 받으면 collision 으로 판단한다',
  'A 가 t₁ 에 보내기 시작한다',
  'A 의 신호가 닿기 전, C 가 t₂ 에 보내기 시작한다',
  '두 frame 이 만나 Collision occurs',
  'C 가 t₃ 에 A 의 신호를 받아 collision 을 감지하고 멈춘다',
  'A 가 t₄ 에 C 의 신호를 받아 collision 을 감지하고 멈춘다',
  '여전히 전송 중이어야 collision 을 detect 할 수 있다',
]

export default function CsmaCdCollision({ values }: VizProps) {
  return <SpaceTimeViz spec={Spec} values={values} notes={SceneNotes} />
}
