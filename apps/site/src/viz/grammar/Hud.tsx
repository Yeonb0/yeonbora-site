// HUD : 숫자 3 ~ 4개, 애니메이션 없이 바로 바뀐다 (문법 2.4)
import type { FrameText } from './frame'

export function Hud({ items }: { items: FrameText['hud'] }) {
  return (
    <div className={items.length === 3 ? 'vg-hud n3' : 'vg-hud'}>
      {items.map(([Label, Value]) => (
        <div key={Label} className="vg-metric">
          <small>{Label}</small>
          <strong>{Value}</strong>
        </div>
      ))}
    </div>
  )
}
