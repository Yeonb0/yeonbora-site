// 알고리즘별 BOJ 풀이 목록 계산 (순수 함수)
import { formatDate } from '../../lib/content/format-date'
import { Tiers } from './data'

export type TierName = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Ruby'

export interface Solved {
  id: string
  num: number | null
  name: string
  tier: TierName
  date: string // YYYY.MM.DD
}

export interface PostLite {
  id: string
  title: string
  tier?: TierName
  date: Date
  algos: string[]
  draft: boolean
}

// posts 항목 (astro:content) → PostLite : 목록 · 상세 화면이 같이 쓴다
export const toPostLite = (p: { id: string; data: { title: string; tier?: TierName; date: Date; algos: string[]; draft: boolean } }): PostLite => ({
  id: p.id,
  title: p.data.title,
  tier: p.data.tier,
  date: p.data.date,
  algos: p.data.algos,
  draft: p.data.draft,
})

export interface Preview {
  count: number
  top: Solved[]
  more: number
}

const PreviewSize = 3
const TierNames = Tiers.map((t) => t.name)
const tierRank = (t: TierName): number => TierNames.indexOf(t)

// "[Silver / 1260] 이름" → 번호와 이름, 이 형식이 아니면 제목 전체가 이름
export const parseBojTitle = (title: string): { num: number | null; name: string } => {
  const m = /^\[[^\]/]*\/\s*(\d+)\s*\]\s*(.*)$/.exec(title)
  return m ? { num: Number(m[1]), name: m[2] } : { num: null, name: title }
}

const compare = (a: Solved, b: Solved): number => {
  if (a.tier !== b.tier) return tierRank(a.tier) - tierRank(b.tier)
  if (a.num !== b.num) {
    if (a.num === null) return 1
    if (b.num === null) return -1
    return a.num - b.num
  }
  return a.name.localeCompare(b.name)
}

// draft 와 티어 없는 글은 뺀다
export const solvedByAlgo = (Posts: PostLite[]): Record<string, Solved[]> => {
  const Result: Record<string, Solved[]> = {}
  for (const p of Posts) {
    if (p.draft || !p.tier) continue
    const { num, name } = parseBojTitle(p.title)
    const item: Solved = { id: p.id, num, name, tier: p.tier, date: formatDate(p.date).replaceAll('-', '.') }
    // 한 글에 같은 알고리즘이 두 번 적혀도 한 번만
    for (const Algo of new Set(p.algos)) (Result[Algo] ??= []).push(item)
  }
  for (const List of Object.values(Result)) List.sort(compare)
  return Result
}

export const previewOf = (List: Solved[]): Preview => ({
  count: List.length,
  top: List.slice(0, PreviewSize),
  more: Math.max(0, List.length - PreviewSize),
})

// #tier=<이름>, 없거나 목록에 없는 값은 'all'
export const parseTierHash = (hash: string, Present: TierName[]): TierName | 'all' => {
  const Raw = new URLSearchParams(hash.replace(/^#/, '')).get('tier') as TierName | null
  return Raw && Present.includes(Raw) ? Raw : 'all'
}

// 알고리즘 slug 의 시각화 id : src/viz/algo-<slug> 가 있으면 그 id
export const vizIdFor = (slug: string, Ids: string[]): string | undefined => {
  const Id = `algo-${slug}`
  return Ids.includes(Id) ? Id : undefined
}
