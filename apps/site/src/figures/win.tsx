// 일련 번호 칸 줄 (sliding window) 의 공용 조각 : 칸 · 창 띠 · 위 가리킴 (S_f · S_n · R_n) · 아래 범위 화살표
// CSS 는 그림마다 style.css 에 같은 규칙을 둔다 (클래스는 fig-<id>- 로 시작). 기준 파일 : net-gbn-send-window/style.css
import type { ReactNode } from 'react'

// out : 창 밖 (점선) · plain : 창 안 빈 칸 · fill : 칠한 칸 (보냈지만 ACK 못 받음 · 이미 받음 등)
export type Cell = { n: string; k: 'out' | 'plain' | 'fill' }
// col 은 1 부터
export type Pointer = { col: number; label: ReactNode; text?: ReactNode }
// row 2 는 넓은 화면에서 아래 줄 (예 : 창 전체 크기)
// tone : 범위마다 글자 · 화살표 색을 달리해 옆 범위와 구분 (칸 색과 맞춤)
export type Span = { from: number; to: number; text: ReactNode; left?: boolean; right?: boolean; row?: 1 | 2; tone?: 'dim' | 'point' | 'primary' | 'navy' }

export const cells = (Ns: (string | number)[], k: Cell['k']): Cell[] => Ns.map((n) => ({ n: String(n), k }))

const Head = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 10 12" aria-hidden="true" style={{ width: '0.6em', height: '0.72em', flex: 'none', transform: flip ? 'scaleX(-1)' : undefined }}>
    <path d="M1 0V12M1 6L9 2.5M1 6L9 9.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

export function Win({ p, Cells, win, Pointers = [], Spans = [], sub }: { p: string; Cells: Cell[]; win: [number, number]; Pointers?: Pointer[]; Spans?: Span[]; sub?: ReactNode }) {
  return (
    <div className={`${p}-win`} style={{ gridTemplateColumns: `repeat(${Cells.length}, minmax(0, 1fr))` }}>
      {Pointers.map((q, i) => (
        <div key={`p${i}`} className={`${p}-ptr`} style={{ gridColumn: `${q.col} / ${Pointers[i + 1]?.col ?? Cells.length + 1}` }}>
          <span className={`${p}-ptr-mark`}>
            <span className={`${p}-ptr-label`}>{q.label}</span>
            <span className={`${p}-ptr-arrow`}>↓</span>
          </span>
          {q.text && <span className={`${p}-ptr-text`}>{q.text}</span>}
        </div>
      ))}
      <div className={`${p}-band`} style={{ gridColumn: `${win[0]} / ${win[1] + 1}` }} />
      {Cells.map((c, i) => (
        <div key={`c${i}`} className={`${p}-cell ${p}-${c.k}`} style={{ gridColumn: i + 1 }}>
          {c.n}
        </div>
      ))}
      {Spans.map((s, i) => (
        <div key={`s${i}`} className={`${p}-span ${p}-r${s.row ?? 1}${s.tone ? ` ${p}-t-${s.tone}` : ''}`} style={{ ['--from' as string]: s.from, ['--to' as string]: s.to + 1 }}>
          <span className={`${p}-span-text`}>{s.text}</span>
          <span className={`${p}-span-line`}>
            {s.left !== false && <Head />}
            <span className={`${p}-span-shaft`} />
            {s.right !== false && <Head flip />}
          </span>
        </div>
      ))}
      {sub && <div className={`${p}-sub`}>{sub}</div>}
    </div>
  )
}
