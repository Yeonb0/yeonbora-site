// Go-Back-N 창 크기 < 2^m (m = 2, 창 3) : ACK 이 모두 사라져 Time-out 뒤 다시 온 Frame 0 은 바르게 버려진다 (원본 jk-0467)
import { Box, Lane, Msg, Strip, Sup, Svg, Timer } from '../seq'

const [L, R] = [215, 330]
const Ns = ['0', '1', '2', '3']
// 줄마다 : 송신 줄 높이, S_n 칸, 보낸 Frame, 수신 줄 높이, R_n 칸
const Rows = [
  { y: 112, sn: 1, frame: 'Frame 0', ry: 150, rn: 0 },
  { y: 196, sn: 2, frame: 'Frame 1', ry: 235, rn: 1 },
  { y: 280, sn: 3, frame: 'Frame 2', ry: 320, rn: 2 },
  { y: 364, sn: 3, frame: 'Frame 0', ry: 405, rn: 3 },
]

// 사라지는 ACK : 수신 줄에서 나와 꺾여 송신 줄에 못 닿는다
const LostAck = ({ y }: { y: number }) => (
  <g>
    <path d={`M${R} ${y}L${R - 45} ${y + 12}L${R - 24} ${y + 34}`} fill="none" style={{ stroke: 'var(--fig-navy-text)', strokeWidth: 2 }} />
    <path d={`M${R - 33} ${y + 31}L${R - 24} ${y + 34}L${R - 27} ${y + 25}`} fill="none" style={{ stroke: 'var(--fig-navy-text)', strokeWidth: 2 }} />
  </g>
)

export default function NetGbnWinSmall() {
  return (
    <Svg w={470} h={600} max={28}>
      <Lane x={L} y0={62} y1={540} label="Sender" arrow />
      <Lane x={R} y0={62} y1={500} label="Receiver" arrow />
      <Timer x={52} y0={118} y1={392} label="Time-out" />
      {Rows.map((r, i) => (
        <g key={i}>
          <Strip x={110} y={r.y} Cells={Ns} band={[0, 2]} Fill={Array.from({ length: Math.min(i + 1, 3) }, (_, k) => k)} Ptrs={[{ i: 0, t: 'S', s: 'f' }, { i: r.sn, t: 'S', s: 'n' }]} />
          <Msg x0={L} y0={r.y + 4} x1={R} y1={r.ry - 4} label={r.frame} tone="frame" />
          <Strip x={344} y={r.ry} Cells={Ns} band={[r.rn, r.rn]} Fill={[r.rn]} Ptrs={[{ i: r.rn, t: 'R', s: 'n' }]} />
          {i < 3 && <LostAck y={r.ry + 8} />}
        </g>
      ))}
      <Box x={344} y={455} w={100} Lines={['Correctly', 'discarded']} />
      <Sup x={10} y={585} t="a. Window size < 2" sup="m" tone="dim" />
    </Svg>
  )
}
