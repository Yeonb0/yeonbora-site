// Stop-and-Wait 오류 3 : Timeout 이 RTT 보다 짧아 ACK 이 오기 전에 같은 Frame 을 또 보냄 (원본 jk-0457)
import { Brace, Lane, Msg, Svg, Txt, VSpan } from '../seq'

const [L, R] = [140, 345]

// Timeout 막대 : 남색 채움 + 세로 글자
const Bar = ({ y0, y1 }: { y0: number; y1: number }) => (
  <g>
    <rect x={100} y={y0} width={16} height={y1 - y0} style={{ fill: 'var(--fig-navy-point)' }} />
    <Txt x={88} y={(y0 + y1) / 2} t="Timeout" rotate={-90} size={17} />
  </g>
)

export default function NetSawTimeout() {
  return (
    <Svg w={440} h={450} max={28}>
      <Lane x={L} y0={55} y1={440} label="Sender" />
      <Lane x={R} y0={55} y1={440} label="Receiver" />
      <VSpan x={40} y0={90} y1={345} both={false} tone="dim" />
      <Txt x={24} y={200} t="Time" rotate={-90} tone="dim" size={17} />
      <Bar y0={88} y1={245} />
      <Bar y0={255} y1={410} />
      <Msg x0={L} y0={85} x1={R} y1={172} label="Frame" size={17} />
      <Msg x0={R} y0={172} x1={L} y1={255} label="ACK" tone="ack" size={17} />
      <Msg x0={L} y0={255} x1={R} y1={330} label="Frame" size={17} />
      <Msg x0={R} y0={330} x1={L} y1={415} label="ACK" tone="ack" size={17} />
      <Brace x={358} y0={90} y1={255} />
      <Txt x={405} y={178} t="RTT" tone="ack" size={17} />
    </Svg>
  )
}
