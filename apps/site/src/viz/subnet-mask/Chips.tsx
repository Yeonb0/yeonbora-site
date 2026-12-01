// 고르는 칩 한 줄 (html 버튼) : 누르는 영역 44px
import { Role } from '../palette'

const { fg: Fg, line: Line, primary: Primary, bg: Bg } = Role

interface Props {
  Items: { key: string; label: string }[]
  value: string
  onChange: (key: string) => void
  ariaLabel: string
}

export function Chips({ Items, value, onChange, ariaLabel }: Props) {
  return (
    <div role="group" aria-label={ariaLabel} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', padding: '8px 8px 2px' }}>
      {Items.map((it) => {
        const On = it.key === value
        return (
          <button
            key={it.key}
            type="button"
            aria-pressed={On}
            onClick={() => onChange(it.key)}
            style={{ boxSizing: 'border-box', minHeight: 44, padding: '0 14px', background: On ? Primary : Bg, color: On ? Bg : Fg, border: `1px solid ${On ? Primary : Line}`, borderRadius: 22, fontFamily: 'ui-monospace, monospace', fontSize: 14, cursor: 'pointer', touchAction: 'manipulation' }}
          >
            {it.label}
          </button>
        )
      })}
    </div>
  )
}
