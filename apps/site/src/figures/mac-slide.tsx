// 슬라이드 글 (문제 · 가정) 을 진짜 글자로 : 글머리 목록과 그 아래 – 목록 (medium-access-control 글의 문제 그림들)
// 클래스는 그림마다 fig-<id>- 로 시작해야 하므로 앞머리 (P) 를 받는다. CSS 는 그림 폴더마다 style.css
import type { ReactNode } from 'react'

export interface Item {
  t: ReactNode
  // 아래 – 목록
  sub?: ReactNode[]
  // 앞 항목과 띄우기
  gap?: boolean
}

export function Slide({ P, items, bullet = true }: { P: string; items: Item[]; bullet?: boolean }) {
  return (
    <div className={`${P}-slide`}>
      <ul className={`${P}-list${bullet ? '' : ` ${P}-plain`}`}>
        {items.map((it, i) => (
          <li key={i} className={it.gap ? `${P}-gap` : undefined}>
            {it.t}
            {it.sub && (
              <ul className={`${P}-sub`}>
                {it.sub.map((s, j) => (
                  <li key={j}>{s}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
