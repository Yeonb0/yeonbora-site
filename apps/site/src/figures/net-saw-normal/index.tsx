// Stop-and-Wait 정상 : Frame 과 ACK 이 네 번 오간다, 왼쪽 Time 화살표 (원본 jk-0454)
import { Lane, Msg, Svg, Txt, VSpan } from '../seq'

const [L, R] = [110, 320]
// 화살표 끝점 높이 : Frame 은 짝수 → 홀수, ACK 은 홀수 → 짝수
const Y = Array.from({ length: 9 }, (_, k) => 92 + k * 42)

export default function NetSawNormal() {
  return (
    <Svg w={380} h={450} max={24}>
      <Txt x={215} y={22} t="Stop-and-Wait" size={17} />
      <Lane x={L} y0={70} y1={440} label="Sender" />
      <Lane x={R} y0={70} y1={440} label="Receiver" />
      <VSpan x={50} y0={150} y1={360} both={false} tone="dim" />
      <Txt x={32} y={255} t="Time" rotate={-90} tone="dim" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Msg x0={L} y0={Y[2 * i]} x1={R} y1={Y[2 * i + 1]} label="Frame" />
          <Msg x0={R} y0={Y[2 * i + 1]} x1={L} y1={Y[2 * i + 2]} label="ACK" tone="ack" />
        </g>
      ))}
    </Svg>
  )
}
