// 시각화 후보 목록 (docs/migration/viz-backlog.json) 읽기 · 쓰기 · 검사
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Review } from '../../src/viz/types'
import { VizIdRe } from '../../src/lib/remark/viz'
import { postFile } from '../drafts/paths'
import { FrontRe, renderPost } from '../drafts/render-post'

export type CandStatus = 'open' | 'chosen' | 'skipped' | 'built'

// 중요도 : high (상) · mid (중) 는 고르기 없이 바로 만들고, low (하) 는 작업대에서 한 번 고른다
export type CandPriority = 'high' | 'mid' | 'low'
const Priorities: CandPriority[] = ['high', 'mid', 'low']

export interface Candidate {
  id: string
  area: string
  post: string
  anchor: string
  reason: string
  idea: string
  priority: CandPriority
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

// ```viz <vizId> 줄이 글에 있는지 (vizId 는 VizIdRe 를 통과한 값)
export const hasVizBlock = (text: string, vizId: string): boolean => new RegExp(`^\`\`\`viz[ \\t]+${vizId}[ \\t]*$`, 'm').test(text)

export function checkBacklog(siteDir: string, Cands: Candidate[]): string[] {
  const Problems: string[] = []
  const Seen = new Set<string>()
  // 같은 글 같은 anchor 를 먼저 가진 후보 (open · chosen 만)
  const Live = new Map<string, string>()
  for (const C of Cands) {
    if (Seen.has(C.id)) Problems.push(`${C.id} : id 중복`)
    Seen.add(C.id)
    if (!Priorities.includes(C.priority)) Problems.push(`${C.id} : priority 가 high · mid · low 가 아님`)
    if (C.status === 'skipped') continue

    if (!existsSync(postFile(siteDir, C.post))) {
      Problems.push(`${C.id} : 글 없음 (${C.post})`)
    } else if (C.status === 'built') {
      // built 는 anchor 대신 글에 viz 블록이 있는지 본다
      if (!C.vizId) Problems.push(`${C.id} : vizId 없음`)
      else if (!VizIdRe.test(C.vizId)) Problems.push(`${C.id} : vizId 형식이 아님 (${C.vizId})`)
      else {
        if (!existsSync(join(siteDir, 'src/viz', C.vizId))) Problems.push(`${C.id} : built 인데 viz 없음 (${C.vizId})`)
        if (!hasVizBlock(readFileSync(postFile(siteDir, C.post), 'utf8'), C.vizId)) Problems.push(`${C.id} : 글에 viz 블록 없음 (${C.vizId})`)
      }
    } else if (anchorBlock(siteDir, C.post, C.anchor) === null) {
      Problems.push(`${C.id} : anchor 가 한 블록으로 찾아지지 않음`)
    }
    if ((C.priority === 'high' || C.priority === 'mid') && C.status === 'open') Problems.push(`${C.id} : 상 · 중 (high · mid) 후보는 open 이 아니라 chosen 으로 둔다`)

    if (C.status === 'open' || C.status === 'chosen') {
      const Key = `${C.post}\n${C.anchor}`
      const Prev = Live.get(Key)
      if (Prev) Problems.push(`${C.id} : 같은 글 같은 anchor 가 ${Prev} 에 있음`)
      else Live.set(Key, C.id)
    }
  }
  return Problems
}

// anchor 블록 끝 바로 뒤에 viz 블록을 넣는다 (anchor 는 frontmatter 를 뺀 본문에서 정확히 한 번)
export function insertVizBlock(text: string, anchor: string, vizId: string, caption: string): string {
  if (/[\r\n]/.test(caption)) throw new Error('caption 에 줄바꿈이 있음')
  if (hasVizBlock(text, vizId)) throw new Error(`글에 viz ${vizId} 블록이 이미 있음`)
  const Head = text.match(FrontRe)?.[0].length ?? 0
  const Body = text.slice(Head)
  const First = Body.indexOf(anchor)
  if (anchor === '' || First === -1) throw new Error('anchor 를 글에서 찾지 못함')
  if (Body.indexOf(anchor, First + 1) !== -1) throw new Error('anchor 가 글에 두 번 이상 나옴')
  const End = Head + First + anchor.length
  // caption 은 yaml 큰따옴표 문자열 (콜론 · # 이 있어도 읽힌다)
  return `${text.slice(0, End)}\n\n\`\`\`viz ${vizId}\ncaption: ${JSON.stringify(caption)}\n\`\`\`${text.slice(End)}`
}

// 고른 후보에 viz 블록을 넣고 status 를 built 로 : 다 계산한 뒤 글 → review.json → 목록 순으로 쓴다
export function runInsert(siteDir: string, backlogFile: string, id: string, vizId: string, caption: string, today: string): void {
  if (!VizIdRe.test(vizId)) throw new Error(`vizId 형식이 아님 : ${vizId}`)
  const Cands = readBacklog(backlogFile)
  const Cand = Cands.find((c) => c.id === id)
  if (!Cand) throw new Error(`후보 없음 : ${id}`)
  if (Cand.status !== 'chosen') throw new Error(`${id} 는 chosen 이 아님 (${Cand.status})`)
  const VizDir = join(siteDir, 'src/viz', vizId)
  for (const F of ['index.tsx', 'config.json']) {
    if (!existsSync(join(VizDir, F))) throw new Error(`src/viz/${vizId}/${F} 없음`)
  }
  const Post = postFile(siteDir, Cand.post)
  if (!existsSync(Post)) throw new Error(`글 없음 : ${Cand.post}`)
  const Next = insertVizBlock(readFileSync(Post, 'utf8'), Cand.anchor, vizId, caption)
  const ReviewPath = join(VizDir, 'review.json')
  let NewReview: Review | null = null
  if (existsSync(ReviewPath)) {
    const Old = JSON.parse(readFileSync(ReviewPath, 'utf8')) as Review
    // 다른 글의 viz 재사용 : 위치를 작업대에서 고른 하 후보만, 검토 기록은 처음 글 그대로 둔다
    if (Old.post !== Cand.post && Cand.priority !== 'low') throw new Error(`다른 글의 viz (${Old.post}) 재사용은 하 (low) 후보만 : 작업대에서 위치를 고른 뒤 넣는다`)
  } else {
    NewReview = { status: 'pending', post: Cand.post, note: '', updated: today }
  }
  Cand.status = 'built'
  Cand.vizId = vizId
  writeFileSync(Post, Next)
  if (NewReview) writeFileSync(ReviewPath, `${JSON.stringify(NewReview, null, 2)}\n`)
  writeBacklog(backlogFile, Cands)
}
