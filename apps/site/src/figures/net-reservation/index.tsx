// Reservation (원본 medium-access-control img_15) : reservation frame 의 1 인 칸 (Station 번호) 이 바로 앞 Data 칸으로 이어진다
// 넓으면 원본처럼 가로 한 줄 (화살표는 아래로 돌아 왼쪽 Data 로), 좁으면 위아래 한 줄 (화살표는 양옆으로 돈다)
import { Elbow, Rich } from '../mac-text'

const P = 'fig-net-reservation'
type Item = { res: number[] } | { data: string }
// 원본 왼쪽부터
const Items: Item[] = [{ res: [0, 0, 0, 0, 0] }, { data: '1' }, { res: [1, 0, 0, 0, 0] }, { data: '4' }, { data: '3' }, { data: '1' }, { res: [1, 0, 1, 1, 0] }]

const CellLine = { stroke: 'var(--fig-fg)', strokeWidth: 1.2 }

function Res({ x, y, bits, cw, ch, nums = true }: { x: number; y: number; bits: number[]; cw: number; ch: number; nums?: boolean }) {
  return (
    <g>
      {bits.map((b, i) => (
        <g key={i}>
          {nums && <Rich x={x + i * cw + cw / 2} y={y - 7} t={String(i + 1)} size={14} />}
          <rect x={x + i * cw} y={y} width={cw} height={ch} style={{ fill: b ? 'var(--fig-point)' : 'var(--fig-bg)', ...CellLine }} />
          <Rich x={x + i * cw + cw / 2} y={y + ch / 2 + 5} t={String(b)} size={14} fill={b ? 'on-point' : 'fg'} />
        </g>
      ))}
    </g>
  )
}

function Data({ x, y, w, h, n }: { x: number; y: number; w: number; h: number; n: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} style={{ fill: 'var(--fig-navy-text)', ...CellLine }} />
      <Rich x={x + w / 2} y={y + h / 2 + 5} t={`Data\nstation ${n}`} size={14} fill="on-point" />
    </g>
  )
}

// 가로 : 칸 하나 폭 20, 항목 사이 12
function Wide() {
  const Xs = Items.map((_, i) => 8 + i * 112)
  const cx = (k: number) => Xs[k] + 50
  const bit = (k: number, b: number) => Xs[k] + b * 20 + 10
  return (
    <svg className={`${P}-wide`} viewBox="0 0 792 154" aria-hidden="true" style={{ width: '100%', height: 'auto' }}>
      {Items.map((it, k) => ('res' in it ? <Res key={k} x={Xs[k]} y={34} bits={it.res} cw={20} ch={34} /> : <Data key={k} x={Xs[k]} y={30} w={100} h={42} n={it.data} />))}
      <Rich x={cx(0)} y={96} t={'Reservation\nframe'} size={14} />
      <Elbow pts={[[bit(2, 0), 68], [bit(2, 0), 92], [cx(1) + 20, 92], [cx(1) + 20, 74]]} />
      <Elbow pts={[[bit(6, 0), 68], [bit(6, 0), 92], [cx(5) + 20, 92], [cx(5) + 20, 74]]} />
      <Elbow pts={[[bit(6, 2), 68], [bit(6, 2), 114], [cx(4) + 20, 114], [cx(4) + 20, 74]]} />
      <Elbow pts={[[bit(6, 3), 68], [bit(6, 3), 136], [cx(3), 136], [cx(3), 74]]} />
    </svg>
  )
}

// 세로 : 위가 원본 왼쪽. reservation 칸 폭 24, Data 칸 폭 120
function Narrow() {
  const X = 90
  const Ys = [24, 70, 134, 180, 232, 284, 348]
  const bit = (b: number) => X + b * 24 + 12
  return (
    <svg className={`${P}-narrow`} viewBox="0 0 300 416" aria-hidden="true" style={{ width: '100%', maxWidth: '20em', height: 'auto' }}>
      {Items.map((it, k) => ('res' in it ? <Res key={k} x={X} y={Ys[k]} bits={it.res} cw={24} ch={30} /> : <Data key={k} x={X} y={Ys[k]} w={120} h={40} n={it.data} />))}
      <Rich x={218} y={36} t={'Reservation\nframe'} size={14} anchor="start" />
      {/* 1 번 칸 → 바로 위 Data station 1 : 왼쪽으로 돈다 */}
      <Elbow pts={[[X, Ys[2] + 15], [70, Ys[2] + 15], [70, Ys[1] + 20], [X - 1, Ys[1] + 20]]} />
      <Elbow pts={[[X, Ys[6] + 15], [70, Ys[6] + 15], [70, Ys[5] + 20], [X - 1, Ys[5] + 20]]} />
      {/* 3 번 칸 → Data station 3 : 아래로 나와 왼쪽으로 */}
      <Elbow pts={[[bit(2), Ys[6] + 30], [bit(2), 404], [54, 404], [54, Ys[4] + 20], [X - 1, Ys[4] + 20]]} />
      {/* 4 번 칸 → Data station 4 : 아래로 나와 오른쪽으로 */}
      <Elbow pts={[[bit(3), Ys[6] + 30], [bit(3), 394], [254, 394], [254, Ys[3] + 20], [X + 121, Ys[3] + 20]]} />
    </svg>
  )
}

export default function NetReservation() {
  return (
    <div className={`${P}-wrap`}>
      <Wide />
      <Narrow />
    </div>
  )
}
