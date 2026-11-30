// /viz 모아 보기 : 글 본문의 ```viz <id>``` 블록을 모아 승인된 시각화를 기술 블로그 폴더별로 묶는다
import { parse } from 'yaml'
import { VizIdRe } from '../remark/viz'
import { EtcFolder, Folders } from '../../sections/posts/data'

export interface GalleryEntry {
  href: string
  title: string
  topic?: string
  // topic 이 없을 때 폴더를 찾는 과목 · 시리즈 이름 (Math 폴더의 books 등)
  book?: string
  body: string
}

export interface GalleryUse {
  href: string
  title: string
}

export interface GalleryItem {
  id: string
  caption: string
  uses: GalleryUse[]
}

export interface GalleryGroup {
  id: string
  name: string
  glyph: string
  items: GalleryItem[]
}

const BlockRe = /^```viz[ \t]+(\S+)[ \t]*\n([\s\S]*?)^```/gm

// 본문의 viz 블록 : 글에 나오는 순서대로, id 형식이 틀린 것은 뺀다
export function vizBlocks(body: string): { id: string; caption: string }[] {
  const Out: { id: string; caption: string }[] = []
  for (const M of body.matchAll(BlockRe)) {
    const Id = M[1]
    if (!VizIdRe.test(Id)) continue
    let Caption = ''
    try {
      const Data = parse(M[2]) as { caption?: unknown } | null
      if (typeof Data?.caption === 'string') Caption = Data.caption
    } catch {
      // yaml 을 못 읽으면 캡션 없이 둔다
    }
    Out.push({ id: Id, caption: Caption })
  }
  return Out
}

const folderOf = (topic?: string, book?: string) =>
  Folders.find((f) => topic !== undefined && f.topics.includes(topic)) ?? Folders.find((f) => book !== undefined && f.books?.includes(book)) ?? EtcFolder

// 승인된 시각화만, 처음 나온 글의 topic 폴더에 넣는다. 폴더 순서는 기술 블로그와 같고 기타는 맨 끝
export function buildGallery(Entries: GalleryEntry[], Approved: Set<string>): GalleryGroup[] {
  const Items = new Map<string, GalleryItem & { folder: string }>()
  for (const E of Entries) {
    for (const B of vizBlocks(E.body)) {
      if (!Approved.has(B.id)) continue
      let It = Items.get(B.id)
      if (!It) {
        It = { id: B.id, caption: B.caption, uses: [], folder: folderOf(E.topic, E.book).id }
        Items.set(B.id, It)
      }
      if (!It.caption && B.caption) It.caption = B.caption
      if (!It.uses.some((u) => u.href === E.href)) It.uses.push({ href: E.href, title: E.title })
    }
  }
  return [...Folders, EtcFolder]
    .map((f) => ({
      id: f.id,
      name: f.name,
      glyph: f.glyph,
      items: [...Items.values()].filter((i) => i.folder === f.id).map(({ folder: _f, ...i }) => i),
    }))
    .filter((g) => g.items.length > 0)
}
