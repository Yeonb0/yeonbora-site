// 일련 번호 오류 1 : 첫 frame(0) 이 중간에서 끊기고 다시 보낸 frame(0) 에 ACK(1) (원본 jk-0460)
import { Lane, Msg, Svg } from '../seq'

const [L, R] = [30, 275]

export default function NetSawSeqFrameLost() {
  return (
    <Svg w={310} h={365} max={19}>
      <Lane x={L} y0={15} y1={355} width={3.5} />
      <Lane x={R} y0={15} y1={355} width={3.5} />
      <Msg x0={L} y0={45} x1={200} y1={85} label="frame(0)" tilt={false} at={0.85} />
      <Msg x0={L} y0={200} x1={R} y1={250} label="frame(0)" tilt={false} at={0.72} />
      <Msg x0={R} y0={268} x1={L} y1={325} label="ACK(1)" tone="ack" tilt={false} at={0.66} />
    </Svg>
  )
}
