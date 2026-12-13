// Stop-and-Wait 성능 : ACK 이 올 때까지 기다리는 구간 (원본 jk-0464)
import { Lane, Msg, Svg, Txt, VSpan } from '../seq'

const [L, R] = [175, 415]

export default function NetSawWait() {
  return (
    <Svg w={440} h={340} max={28}>
      <Lane x={L} y0={25} y1={330} width={3.5} />
      <Lane x={R} y0={25} y1={330} width={3.5} />
      <VSpan x={140} y0={50} y1={165} />
      <VSpan x={140} y0={192} y1={305} />
      <Txt x={64} y={113} t="Wait…" />
      <Txt x={64} y={252} t="Wait again…" />
      <Msg x0={L} y0={50} x1={R} y1={95} label="frame(0)" tilt={false} at={0.72} />
      <Msg x0={R} y0={113} x1={L} y1={168} label="ACK(1)" tone="ack" tilt={false} at={0.6} />
      <Msg x0={L} y0={192} x1={R} y1={238} label="frame(1)" tilt={false} at={0.72} />
      <Msg x0={R} y0={255} x1={L} y1={310} label="ACK(0)" tone="ack" tilt={false} at={0.6} />
    </Svg>
  )
}
