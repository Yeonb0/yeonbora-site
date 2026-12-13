// Station 1 ~ 4 가 Common channel 상자 위아래에 붙은 그림 (원본 medium-access-control img_17 · img_19 · img_20) 의 공용 틀 (inline SVG)
// 1 · 2 는 위에서 아래로, 3 · 4 는 아래에서 위로 채널에 들어간다. 그림마다 Station 옆 그림 (side) 과 채널 안 그림 (inner) 을 넣는다
import type { ReactNode } from 'react'
import { Arrow, Rich } from './mac-text'

export const ChW = 440
export const ChH = 318
export const Ch = { x0: 8, x1: 432, y0: 112, y1: 200 }
// Station x · 위 (true) / 아래
export const St: { n: number; x: number; top: boolean }[] = [
  { n: 1, x: 52, top: true },
  { n: 2, x: 376, top: true },
  { n: 3, x: 52, top: false },
  { n: 4, x: 376, top: false },
]
const BoxY = (top: boolean) => (top ? 56 : 234)

export interface StationLabels {
  // 맨 끝 (위 · 아래 바깥) 글 · 색
  outer?: string
  outerFill?: string
  // Station → 채널 사이 화살표 옆 글, 바깥 화살표 옆 글
  near?: string
  far?: string
}

export function ChannelFrame({ labels, side, inner, aria }: { labels: StationLabels[]; side?: (s: (typeof St)[number]) => ReactNode; inner: ReactNode; aria?: string }) {
  return (
    <svg viewBox={`0 0 ${ChW} ${ChH}`} aria-hidden={aria ? undefined : 'true'} style={{ display: 'block', width: '100%', maxWidth: '30em', height: 'auto', margin: '0 auto' }}>
      <rect x={Ch.x0} y={Ch.y0} width={Ch.x1 - Ch.x0} height={Ch.y1 - Ch.y0} style={{ fill: 'var(--fig-bg)', stroke: 'var(--fig-fg)', strokeWidth: 1.6 }} />
      <Rich x={Ch.x1 - 10} y={(Ch.y0 + Ch.y1) / 2 + 4} t={'Common\nchannel'} anchor="end" size={16} />
      {inner}
      {St.map((s, i) => {
        const L = labels[i]
        const By = BoxY(s.top)
        return (
          <g key={s.n}>
            {/* 바깥 → Station → 채널 */}
            {s.top ? (
              <>
                {L.outer && <Rich x={s.x} y={14} t={L.outer} size={16} fill={L.outerFill ?? 'fg'} />}
                <Arrow x0={s.x} y0={18} x1={s.x} y1={By} />
                <Arrow x0={s.x} y0={By + 22} x1={s.x} y1={Ch.y0} />
              </>
            ) : (
              <>
                {L.outer && <Rich x={s.x} y={ChH - 6} t={L.outer} size={16} fill={L.outerFill ?? 'fg'} />}
                <Arrow x0={s.x} y0={ChH - 20} x1={s.x} y1={By + 22} />
                <Arrow x0={s.x} y0={By} x1={s.x} y1={Ch.y1} />
              </>
            )}
            {L.far && <Rich x={s.x + 8} y={s.top ? 40 : ChH - 40} t={L.far} size={16} anchor="start" />}
            {L.near && <Rich x={s.x + 8} y={s.top ? By + 40 : By - 16} t={L.near} size={16} anchor="start" />}
            <rect x={s.x - 13} y={By} width={26} height={22} rx={2} style={{ fill: 'var(--fig-line)', stroke: 'var(--fig-dim)', strokeWidth: 1.4 }} />
            <Rich x={s.x} y={By + 16} t={String(s.n)} size={16} />
            {side?.(s)}
          </g>
        )
      })}
    </svg>
  )
}

// f · t 축 (작은 그림) : 원점 (x, y), 폭 w, 높이 h
export function Axes({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <Arrow x0={x} y0={y} x1={x} y1={y - h} width={1.3} head={6} />
      <Arrow x0={x} y0={y} x1={x + w} y1={y} width={1.3} head={6} />
      <Rich x={x - 7} y={y - h + 6} t="f" size={13} anchor="end" />
      <Rich x={x + w - 2} y={y + 15} t="t" size={13} />
    </g>
  )
}
