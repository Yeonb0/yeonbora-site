// 인문 글 화면 (종이 한 장) : 오른쪽 시리즈 목차와 이전 / 다음 글
import { cleanTitle } from '../posts/desk'

export interface PaperEntry {
  id: string
  title: string
  series?: string
  step?: number
  date: Date
}

export interface PaperLink {
  href: string
  label: string
}

export interface PaperSeries {
  name: string
  items: { label: string; href?: string }[]
  index: number
  total: number
  prev?: PaperLink
  next?: PaperLink
}

// 목차 이름 : 말머리 · 편 번호를 떼고 콜론 앞 (사상가 · 주제) 만 남긴다
export const shortTitle = (title: string): string => cleanTitle(title).split(' : ')[0].trim()

const hrefOf = (id: string) => `/posts/${id}/`

export const paperSeries = (all: PaperEntry[], id: string): PaperSeries | undefined => {
  const Me = all.find((e) => e.id === id)
  if (!Me?.series) return undefined
  const Same = all
    .filter((e) => e.series === Me.series)
    .sort((a, b) => (a.step ?? 0) - (b.step ?? 0) || a.date.getTime() - b.date.getTime())
  const Index = Same.findIndex((e) => e.id === id)
  const toLink = (e: PaperEntry | undefined): PaperLink | undefined => (e ? { href: hrefOf(e.id), label: shortTitle(e.title) } : undefined)
  return {
    name: Me.series,
    items: Same.map((e) => ({ label: shortTitle(e.title), href: e.id === id ? undefined : hrefOf(e.id) })),
    index: Index,
    total: Same.length,
    prev: toLink(Same[Index - 1]),
    next: toLink(Same[Index + 1]),
  }
}
