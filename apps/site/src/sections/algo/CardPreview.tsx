// 목록 카드 호버 미리보기 : 문제 3개 (티어 점 + 번호 + 이름) 와 나머지 수
// 카드 칸의 overflow 에 잘리지 않게 화면 기준 (position: fixed) 으로 카드 아래에 띄운다
import { Tiers } from './data'
import type { Preview } from './solved'

export interface PreviewAt {
  slug: string
  // above : 카드 위로 띄울 때 화면 아래 끝에서 카드 윗변까지 거리
  rect: { left: number; bottom: number; above?: number }
}

interface Props {
  at: PreviewAt | null
  previews: Record<string, Preview>
}

const tierColor = (name: string): string => Tiers.find((t) => t.name === name)?.color ?? '#8f8f87'

export function CardPreview({ at, previews }: Props) {
  const P = at ? previews[at.slug] : undefined
  if (!at || !P) return null
  return (
    // slug 마다 새로 그려 등장 애니메이션을 다시 한다
    <div key={at.slug} className="card-preview" aria-hidden="true" style={at.rect.above === undefined ? { left: at.rect.left, top: at.rect.bottom + 6 } : { left: at.rect.left, bottom: at.rect.above + 6 }}>
      <ul>
        {P.top.map((s) => (
          <li key={s.id}>
            <i style={{ background: tierColor(s.tier) }} />
            {s.num !== null && <span className="num">{s.num}</span>}
            <span className="name">{s.name}</span>
          </li>
        ))}
      </ul>
      {P.more > 0 && <p className="more">외 {P.more}문제</p>}
    </div>
  )
}
