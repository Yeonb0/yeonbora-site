// 알고리즘 시각화 : 글 본문 없이 알고리즘 이름과 시각화만 보인다
import type { ReactNode } from 'react'
import { Algorithms } from '../sections/algo/data'
import type { DraftViz } from '../../scripts/drafts/collect'

// slug → 알고리즘 이름 (목록에 없으면 slug 그대로)
export const algoName = (slug: string): string => Algorithms.find((r) => r[0] === slug)?.[1] ?? slug

// 목록 option 에 쓰는 이름 : 글 시각화는 글 제목, 알고리즘 시각화는 `알고리즘 : <이름>`
export const vizLabel = (v: DraftViz, Posts: Record<string, { title: string }>): string => {
  if (v.algo) return `알고리즘 : ${algoName(v.algo)}`
  return v.post ? (Posts[v.post]?.title ?? v.post) : ''
}

export function AlgoView({ algo, children }: { algo: string; children: ReactNode }) {
  return (
    <div className="panes panes-algo">
      <section className="pane pane-viz">
        <h1 className="algo-title">{algoName(algo)}</h1>
        {children}
      </section>
    </div>
  )
}
