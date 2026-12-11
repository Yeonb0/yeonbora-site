// 격자 무대 + 범례 : 폭을 재서 그 폭 그대로 그린다 (문법 2.5)
import type { ReactNode } from 'react'
import { StateName, stateLook, type StateKey } from '../algoTheme'
import { useWidth } from './useWidth'

export function Stage(p: {
  // svg aria-label
  label: string
  // 이 장면에 나오는 상태만
  legend: StateKey[]
  // 상태 이름을 이 시각화에 맞게 (예 : found → 도착)
  names?: Partial<Record<StateKey, string>>
  // 상태가 아닌 고정 요소 (예 : 벽)
  extra?: { name: string; fill: string; stroke: string }[]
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
              <i style={{ background: L.fill, borderColor: L.stroke, borderStyle: L.dash ? 'dashed' : undefined, opacity: s === 'gone' ? 0.5 : 1 }} />
              {p.names?.[s] ?? StateName[s]}
            </span>
          )
        })}
        {p.extra?.map((e) => (
          <span key={e.name}>
            <i style={{ background: e.fill, borderColor: e.stroke }} />
            {e.name}
          </span>
        ))}
      </div>
    </div>
  )
}
