// Stop-and-Wait 오류 2 : Frame 은 닿았고 돌아오던 ACK 이 사라짐 (원본 jk-0456)
import { Cross, Lane, Msg, Svg } from '../seq'

export default function NetSawAckLost() {
  return (
    <Svg w={320} h={230} max={20}>
      <Lane x={60} y0={45} y1={225} label="Sender" />
      <Lane x={260} y0={45} y1={225} label="Receiver" />
      <Msg x0={60} y0={80} x1={260} y1={138} label="Frame" tilt={false} />
      <Msg x0={260} y0={142} x1={112} y1={184} label="ACK" tone="ack" tilt={false} side="below" at={0.62} />
      <Cross x={90} y={190} />
    </Svg>
  )
}
