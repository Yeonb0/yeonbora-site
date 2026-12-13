// 일련 번호 오류 3 : A(1) 이 Timeout 뒤에 도착, 다시 보낸 F(0) 은 버림 (원본 jk-0462 손그림)
// 원본 색 : Frame 파랑 · ACK 노랑 · Timeout 과 discard 빨강 → Frame 보라 · ACK 남색 글자색 · 표시 노랑
import { Lane, Msg, Svg, ToneVar, Txt } from '../seq'

const [L, R] = [110, 310]

export default function NetSawLateAck() {
  return (
    <Svg w={440} h={360} max={28}>
      <Lane x={L} y0={10} y1={300} bottom="Send" />
      <Lane x={R} y0={10} y1={300} bottom="Receive" />
      {/* Timeout : 첫 F(0) 을 보낸 때부터 다시 보낸 때까지 */}
      <path d={`M${L - 4} 28Q${L - 50} 62 ${L - 4} 100`} fill="none" style={{ stroke: ToneVar.mark, strokeWidth: 2 }} />
      <line x1={L - 10} y1={100} x2={L + 6} y2={100} style={{ stroke: ToneVar.mark, strokeWidth: 2 }} />
      <Txt x={38} y={56} t="Timeout" tone="mark" />
      <Msg x0={L + 6} y0={28} x1={R - 6} y1={78} label="F(0)" at={0.62} />
      <Msg x0={R - 4} y0={84} x1={L + 6} y1={128} label="A(1)" tone="ack" at={0.7} />
      <Msg x0={L + 6} y0={100} x1={R - 6} y1={146} label="F(0)" at={0.84} />
      <Msg x0={L + 10} y0={135} x1={R - 6} y1={176} label="F(1)" at={0.45} />
      <Msg x0={R - 4} y0={158} x1={L + 6} y1={210} label="A(1)" tone="ack" at={0.7} />
      <Msg x0={R - 4} y0={190} x1={L + 6} y1={240} label="A(0)" tone="ack" at={0.7} />
      {/* 다시 온 F(0) 은 버림 */}
      <ellipse cx={272} cy={124} rx={22} ry={14} fill="none" style={{ stroke: ToneVar.mark, strokeWidth: 2 }} />
      <line x1={294} y1={124} x2={326} y2={124} style={{ stroke: ToneVar.mark, strokeWidth: 2 }} />
      <Txt x={330} y={129} t="discard" tone="mark" anchor="start" />
      <Txt x={210} y={262} t="⋮" size={18} />
    </Svg>
  )
}
