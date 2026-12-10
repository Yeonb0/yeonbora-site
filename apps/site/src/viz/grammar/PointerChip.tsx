// 포인터 칩 : 코드 변수 이름 그대로, 칩에서 대상까지 연결선 (문법 2.2)
import { Grammar } from '../algoTheme'

// 칩 높이 · 글자 크기 · 줄 간격 (px)
export const ChipH = 24
export const ChipFont = 12.5
export const RowGap = 32
export const chipWidth = (name: string) => name.length * 7.6 + 18

// 칩 중심 y : row -1 은 대상 위, 1 · 2 는 대상 아래 (인덱스 글자 아래로 한 줄 · 두 줄)
export const chipY = (row: -1 | 1 | 2, top: number, bottom: number) => (row < 0 ? top - 38 : bottom + 46 + (row - 1) * RowGap)

export function PointerChip(p: {
  name: string
  // 대상 가운데 x
  x: number
  row: -1 | 1 | 2
  // 대상 위 · 아래 끝 y
  top: number
  bottom: number
  // 이번 단계의 주인공이면 point 색
  lead: boolean
  shown: boolean
}) {
  const W = chipWidth(p.name)
  const Cy = chipY(p.row, p.top, p.bottom)
  const Above = p.row < 0
  const Col = p.lead ? Grammar.point : Grammar.primary
  const S = Grammar.shadowOffset
  return (
    <g className="vg-mv" style={{ transform: `translateX(${p.x}px)`, opacity: p.shown ? 1 : 0 }} aria-hidden={p.shown ? undefined : true}>
      <line x1={0} x2={0} y1={Above ? Cy + ChipH / 2 : p.bottom + 22} y2={Above ? p.top - 9 : Cy - ChipH / 2} style={{ stroke: Col, strokeWidth: Grammar.outline }} />
      <rect x={-W / 2 + S} y={Cy - ChipH / 2 + S} width={W} height={ChipH} rx={ChipH / 2} style={{ fill: Grammar.shadow }} />
      <rect x={-W / 2} y={Cy - ChipH / 2} width={W} height={ChipH} rx={ChipH / 2} style={{ fill: Grammar.bg, stroke: Col, strokeWidth: Grammar.outline }} />
      <text x={0} y={Cy + 4.4} textAnchor="middle" style={{ fill: Col, fontSize: ChipFont, fontWeight: 700, fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>
        {p.name}
      </text>
    </g>
  )
}
