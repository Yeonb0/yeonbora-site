// 일련 번호 오류 2 : 첫 ACK(1) 이 중간에서 끊기고 다시 온 frame(0) 에 ACK(1) 을 또 보냄 (원본 jk-0461)
import { Lane, Msg, Svg } from '../seq'

const [L, R] = [30, 280]

export default function NetSawSeqAckLost() {
  return (
    <Svg w={315} h={370} max={19}>
      <Lane x={L} y0={18} y1={358} width={3.5} />
      <Lane x={R} y0={18} y1={358} width={3.5} />
      <Msg x0={L} y0={45} x1={R} y1={95} label="frame(0)" tilt={false} at={0.72} />
      <Msg x0={R} y0={112} x1={100} y1={155} label="ACK(1)" tone="ack" tilt={false} at={0.75} />
      <Msg x0={L} y0={208} x1={R} y1={258} label="frame(0)" tilt={false} at={0.72} />
      <Msg x0={R} y0={275} x1={L} y1={333} label="ACK(1)" tone="ack" tilt={false} at={0.66} />
    </Svg>
  )
}
