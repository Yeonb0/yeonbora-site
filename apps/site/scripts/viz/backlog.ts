// 시각화 후보 목록 (docs/migration/viz-backlog.json) 읽기 · 쓰기 · 검사
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { postFile } from '../drafts/collect'
import { renderPost } from '../drafts/render-post'

export type CandStatus = 'open' | 'chosen' | 'skipped' | 'built'

export interface Candidate {
  id: string
  area: string
  post: string
  anchor: string
  reason: string
  idea: string
  status: CandStatus
  note: string
  vizId: string | null
}

export const backlogPath = (siteDir: string) => join(siteDir, '../../docs/migration/viz-backlog.json')

export function readBacklog(file: string): Candidate[] {
  if (!existsSync(file)) return []
  return JSON.parse(readFileSync(file, 'utf8')) as Candidate[]
}

// 순서를 유지하고 2칸 들여쓰기 + 끝 줄바꿈
export function writeBacklog(file: string, Cands: Candidate[]): void {
  writeFileSync(file, `${JSON.stringify(Cands, null, 2)}\n`)
}

// 원문에 한 번만 나오는 블록이 anchor 와 같으면 그 번호, 아니면 null
export function anchorBlock(siteDir: string, post: string, anchor: string): number | null {
  const Blocks = renderPost(postFile(siteDir, post), join(siteDir, 'src/content')).Blocks
  const I = Blocks.findIndex((b) => b.text === anchor && b.unique)
  return I === -1 ? null : I
}

export function checkBacklog(siteDir: string, Cands: Candidate[]): string[] {
  const Problems: string[] = []
  const Seen = new Set<string>()
  // 같은 글 같은 anchor 를 먼저 가진 후보 (open · chosen 만)
  const Live = new Map<string, string>()
  for (const C of Cands) {
    if (Seen.has(C.id)) Problems.push(`${C.id} : id 중복`)
    Seen.add(C.id)
    if (C.status === 'skipped') continue

    if (!existsSync(postFile(siteDir, C.post))) {
      Problems.push(`${C.id} : 글 없음 (${C.post})`)
    } else if (anchorBlock(siteDir, C.post, C.anchor) === null) {
      Problems.push(`${C.id} : anchor 가 한 블록으로 찾아지지 않음`)
    }

    if (C.status === 'built' && (!C.vizId || !existsSync(join(siteDir, 'src/viz', C.vizId)))) {
      Problems.push(`${C.id} : built 인데 viz 없음 (${C.vizId})`)
    }

    if (C.status === 'open' || C.status === 'chosen') {
      const Key = `${C.post}\n${C.anchor}`
      const Prev = Live.get(Key)
      if (Prev) Problems.push(`${C.id} : 같은 글 같은 anchor 가 ${Prev} 에 있음`)
      else Live.set(Key, C.id)
    }
  }
  return Problems
}

// anchor 블록 끝 바로 뒤에 viz 블록을 넣는다 (anchor 는 글 전체에서 정확히 한 번)
export function insertVizBlock(text: string, anchor: string, vizId: string, caption: string): string {
  if (/[\r\n]/.test(caption)) throw new Error('caption 에 줄바꿈이 있음')
  const First = text.indexOf(anchor)
  if (anchor === '' || First === -1) throw new Error('anchor 를 글에서 찾지 못함')
  if (text.indexOf(anchor, First + 1) !== -1) throw new Error('anchor 가 글에 두 번 이상 나옴')
  const End = First + anchor.length
  return `${text.slice(0, End)}\n\n\`\`\`viz ${vizId}\ncaption: ${caption}\n\`\`\`${text.slice(End)}`
}
