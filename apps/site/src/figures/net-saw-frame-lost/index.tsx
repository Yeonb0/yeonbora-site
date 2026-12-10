// Stop-and-Wait 오류 1 : Frame 이 Receiver 에 닿기 전에 사라짐 (원본 jk-0455)
import { Lane, Msg, Svg } from '../seq'

export default function NetSawFrameLost() {
  return (
    <Svg w={320} h={230} max={20}>
      <Lane x={60} y0={45} y1={225} label="Sender" />
      <Lane x={260} y0={45} y1={225} label="Receiver" />
      <Msg x0={60} y0={80} x1={225} y1={128} label="Frame" lost tilt={false} />
    </Svg>
  )
}
