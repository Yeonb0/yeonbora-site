// 시안 작업대에 올릴 것 : review.json status 가 pending 인 시각화와 그 글, review 가 pending 인 손글씨 글
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parse } from 'yaml'
import type { Review, VizConfig } from '../../src/viz/types'
import { AlgoSlugs } from '../../src/sections/algo/data'
import { anchorBlock, readBacklog } from '../viz/backlog'
import { postFile } from './paths'
import { FrontRe } from './render-post'

export interface DraftViz {
  id: string
  config: VizConfig
  review: Review
  // 글 시각화면 post, 알고리즘 시각화면 algo (둘 중 하나만)
  post?: string
  algo?: string
}

const readJson = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8')) as T

export { postFile }

// 글 frontmatter 의 title, 없으면 대신할 값
const postTitle = (text: string, fallback: string): string => {
  const M = text.match(FrontRe)
  const Front = (M ? parse(M[1]) : null) as { title?: string } | null
  return String(Front?.title ?? fallback)
}

export function collectPending(siteDir: string): { Viz: DraftViz[]; postPaths: string[] } {
  const VizDir = join(siteDir, 'src/viz')
  const Viz: DraftViz[] = []
  for (const id of readdirSync(VizDir).sort()) {
    const ReviewPath = join(VizDir, id, 'review.json')
    if (!existsSync(ReviewPath)) continue
    const review = readJson<Review>(ReviewPath)
    if (review.status !== 'pending') continue
    const readConfig = () => readJson<VizConfig>(join(VizDir, id, 'config.json'))
    if (review.algo !== undefined) {
      if (!AlgoSlugs.includes(review.algo)) throw new Error(`viz ${id} : 없는 알고리즘 (${review.algo})`)
      Viz.push({ id, config: readConfig(), review, algo: review.algo })
      continue
    }
    if (!review.post) throw new Error(`viz ${id} : review.json 에 post 나 algo 가 없음`)
    const File = postFile(siteDir, review.post)
    if (!existsSync(File)) throw new Error(`viz ${id} : 글이 없음 (${review.post})`)
    // 목록 안 블록은 들여쓰기가 있고, CRLF 글은 줄 끝에 \r 이 남는다
    const BlockRe = new RegExp(`^[ \\t]*\`\`\`viz[ \\t]+${id}[ \\t]*\\r?$`, 'm')
    if (!BlockRe.test(readFileSync(File, 'utf8'))) throw new Error(`viz ${id} : ${review.post} 에 viz 블록이 없음`)
    Viz.push({ id, config: readConfig(), review, post: review.post })
  }
  return { Viz, postPaths: [...new Set(Viz.flatMap((v) => (v.post ? [v.post] : [])))] }
}

// 손글씨 원본 그림 : file 은 절대 경로, 없으면 null (raw: 원본은 다른 PC 에만 있을 수 있다)
export interface DraftScan {
  ref: string
  file: string | null
}

export interface DraftReview {
  post: string
  title: string
  scans: DraftScan[]
}

const mdFiles = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md')).map((f) => join(dir, f)) : []

// review: pending 인 posts : _assets 원본이 없으면 멈추고, raw: 원본이 없으면 경고만
export function collectReviews(siteDir: string, rawDir: string): { Reviews: DraftReview[]; Warnings: string[] } {
  const ContentDir = join(siteDir, 'src/content')
  const Reviews: DraftReview[] = []
  const Warnings: string[] = []
  for (const File of mdFiles(join(ContentDir, 'posts'))) {
    const M = readFileSync(File, 'utf8').match(FrontRe)
    const Front = (M ? parse(M[1]) : null) as { title?: string; review?: string; scans?: string[] } | null
    if (Front?.review !== 'pending') continue
    const post = relative(ContentDir, File).replace(/\\/g, '/').replace(/\.md$/, '')
    const scans = (Front.scans ?? []).map((ref): DraftScan => {
      const Abs = ref.startsWith('raw:') ? join(rawDir, ref.slice(4)) : join(ContentDir, '_assets', ref)
      if (existsSync(Abs)) return { ref, file: Abs }
      if (!ref.startsWith('raw:')) throw new Error(`${post} : 원본 그림이 없음 (${ref})`)
      Warnings.push(`${post} : ${ref} 없음`)
      return { ref, file: null }
    })
    Reviews.push({ post, title: String(Front.title ?? post), scans })
  }
  Reviews.sort((a, b) => (a.post < b.post ? -1 : a.post > b.post ? 1 : 0))
  Warnings.sort()
  return { Reviews, Warnings }
}

// 시각화 후보 : open 만, 목록 순서 그대로. 글 · anchor 가 없으면 경고하고 뺀다
export interface DraftCandidate {
  id: string
  post: string
  title: string
  block: number
  reason: string
  idea: string
}

export function collectCandidates(siteDir: string, file: string): { Candidates: DraftCandidate[]; Warnings: string[] } {
  const Candidates: DraftCandidate[] = []
  const Warnings: string[] = []
  for (const C of readBacklog(file)) {
    if (C.status !== 'open') continue
    const Abs = postFile(siteDir, C.post)
    if (!existsSync(Abs)) {
      Warnings.push(`${C.id} : 글 없음 (${C.post})`)
      continue
    }
    const block = anchorBlock(siteDir, C.post, C.anchor)
    if (block === null) {
      Warnings.push(`${C.id} : anchor 를 찾지 못해 뺌 (${C.post})`)
      continue
    }
    Candidates.push({ id: C.id, post: C.post, title: postTitle(readFileSync(Abs, 'utf8'), C.post), block, reason: C.reason, idea: C.idea })
  }
  return { Candidates, Warnings }
}
