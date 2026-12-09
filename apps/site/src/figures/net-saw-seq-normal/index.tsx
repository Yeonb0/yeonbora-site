// 일련 번호를 붙인 Stop-and-Wait : ACK 은 다음에 기다리는 번호 (원본 jk-0459)
import { Lane, Msg, Svg } from '../seq'

const [L, R] = [30, 280]

export default function NetSawSeqNormal() {
  return (
    <Svg w={310} h={360} max={19}>
      <Lane x={L} y0={15} y1={350} width={3.5} />
      <Lane x={R} y0={15} y1={350} width={3.5} />
      <Msg x0={L} y0={42} x1={R} y1={92} label="frame(0)" tilt={false} at={0.72} />
      <Msg x0={R} y0={110} x1={L} y1={168} label="ACK(1)" tone="ack" tilt={false} at={0.66} />
      <Msg x0={L} y0={195} x1={R} y1={243} label="frame(1)" tilt={false} at={0.72} />
      <Msg x0={R} y0={262} x1={L} y1={322} label="ACK(0)" tone="ack" tilt={false} at={0.66} />
    </Svg>
  )
}
