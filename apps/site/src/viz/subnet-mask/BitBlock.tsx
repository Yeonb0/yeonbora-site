// 주소 32 bit 를 octet 4 묶음으로 그리는 공용 조각 (svg 안에 넣는 <g>) : 16 bit 씩 두 줄이라 휴대폰 폭에서도 읽힌다
// subnet-mask · longest-prefix · route-aggregation · prefix-routing 이 함께 쓴다
import { Role } from '../palette'

const { fg: Fg, dim: Dim, line: Line, point: Point, primary: Primary, primaryDeep: Deep, navyText: NavyText } = Role

export const BitSize = {
  cell: 20,
  cellH: 22,
  pitch: 22,
  octetGap: 14,
  rowH: 26,
  capH: 16,
  // 비트 두 줄의 너비 · 캡션을 뺀 높이 · 캡션까지 더한 높이
  width: 16 * 22 + 14 - 2,
  rowsH: 26 + 22,
  height: 16 + 26 + 22,
} as const

// i 번째 bit (0 ~ 31) 의 왼쪽 위 (블록 안 좌표)
export function bitPos(i: number): { x: number; y: number } {
  const Row = i < 16 ? 0 : 1
  const Col = i % 16
  return { x: Col * BitSize.pitch + (Col >> 3) * BitSize.octetGap, y: BitSize.capH + Row * BitSize.rowH }
}

export interface BitLook {
  fill: string
  stroke: string
  text: string
  sw?: number
}

// 의미가 같은 색 : network 쪽 · host 쪽 · 바뀐 bit (포인트) · 마스크의 1
export const Looks = {
  net: { fill: Deep, stroke: Primary, text: Fg } as BitLook,
  host: { fill: 'transparent', stroke: Line, text: Fg } as BitLook,
  hostDim: { fill: 'transparent', stroke: Line, text: Dim } as BitLook,
  changed: { fill: Point, stroke: Point, text: Role.onPoint } as BitLook,
  maskOne: { fill: Role.navyPoint, stroke: NavyText, text: Fg } as BitLook,
  unknown: { fill: 'transparent', stroke: Line, text: Dim } as BitLook,
}

interface Props {
  x: number
  y: number
  Bits: string
  // i 번째 bit 의 모양
  look: (i: number) => BitLook
  caption?: string
  captionFill?: string
  label?: string
  labelFill?: string
  // 앞 n bit 와 나머지 사이에 세로 선 (0 · 16 · 32 는 그리지 않는다)
  boundary?: number
  // 이 번호부터는 글자를 숨긴다 (prefix 밖의 bit)
  hideFrom?: number
  // CSS transition 값
  T?: string
}

export function BitBlock({ x, y, Bits, look, caption, captionFill, label, labelFill, boundary, hideFrom = 32, T }: Props) {
  const Mono = 'ui-monospace, monospace'
  const Edge = boundary !== undefined && boundary > 0 && boundary < 32 && boundary % 16 !== 0 ? boundary : null
  let Bx = 0
  let By = 0
  if (Edge !== null) {
    const P = bitPos(Edge)
    Bx = Edge % 8 === 0 ? P.x - BitSize.octetGap / 2 : P.x - (BitSize.pitch - BitSize.cell) / 2
    By = bitPos(Edge - 1).y
  }
  return (
    <g transform={`translate(${x}, ${y})`}>
      {caption !== undefined && (
        <text x={0} y={11} fill={captionFill ?? Fg} fontSize={12} fontFamily={Mono}>
          {caption}
        </text>
      )}
      {label !== undefined && (
        <text x={-10} y={BitSize.capH + BitSize.rowsH / 2} fill={labelFill ?? Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
          {label}
        </text>
      )}
      {Array.from({ length: 32 }, (_, i) => {
        const P = bitPos(i)
        const L = i >= hideFrom ? Looks.unknown : look(i)
        return (
          <g key={i}>
            <rect x={P.x} y={P.y} width={BitSize.cell} height={BitSize.cellH} rx={3} strokeWidth={L.sw ?? 1} style={{ fill: L.fill, stroke: L.stroke, transition: T }} />
            {i < hideFrom && (
              <text x={P.x + BitSize.cell / 2} y={P.y + BitSize.cellH / 2 + 1} fontSize={13} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: L.text, transition: T }}>
                {Bits[i]}
              </text>
            )}
          </g>
        )
      })}
      {Edge !== null && <line x1={Bx} x2={Bx} y1={By - 3} y2={By + BitSize.cellH + 3} stroke={NavyText} strokeWidth={2} />}
    </g>
  )
}
