// 격자 무대 + 범례 : 폭을 재서 그 폭 그대로 그린다 (문법 2.5)
import type { ReactNode } from 'react'
import { StateName, stateLook, type StateKey } from '../algoTheme'
import { useWidth } from './useWidth'

export function Stage(p: {
  // svg aria-label
  label: string
  // 이 장면에 나오는 상태만
  legend: StateKey[]
  // 폭 → 높이 · svg 안쪽
  render: (w: number) => { h: number; body: ReactNode }
}) {
  const [Ref, W] = useWidth<HTMLDivElement>()
  const { h, body } = p.render(W)
  return (
    <div className="vg-stage" ref={Ref}>
      <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label={p.label} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {body}
      </svg>
      <div className="vg-legend">
        {p.legend.map((s) => {
          const L = stateLook(s)
          return (
            <span key={s}>
              <i style={{ background: L.fill, borderColor: L.stroke, opacity: s === 'gone' ? 0.5 : 1 }} />
              {StateName[s]}
            </span>
          )
        })}
      </div>
    </div>
  )
}
