// 표 그림의 공용 조각 : 머리 줄 + 칸. code 열 (Codeword 등) 은 주 색 글자로 원본의 분홍 열을 옮긴다
// CSS 는 그림마다 style.css 에 같은 규칙을 둔다 (클래스는 fig-<id>- 로 시작). 기준 파일 : net-codeword-2bit/style.css
import type { ReactNode } from 'react'

export function WordTable({ p, head, rows, code = [] }: { p: string; head: ReactNode[]; rows: ReactNode[][]; code?: number[] }) {
  const cls = (i: number) => (code.includes(i) ? `${p}-code` : undefined)
  return (
    <table className={`${p}-t`}>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} className={cls(i)}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, j) => (
          <tr key={j}>
            {r.map((c, i) => (
              <td key={i} className={cls(i)}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
