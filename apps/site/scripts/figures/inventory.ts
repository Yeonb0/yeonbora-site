// 그림 목록 (docs/migration/figure-backlog.json) : posts 의 그림을 모아 다시 그릴지 판정한다
// 처음 값은 규칙으로 추정하고, 사람이 고친 값은 다시 돌려도 유지한다
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Features } from './features'
import { findImages, type FoundImage } from './find'

export type FigureKind =
  | 'diagram'
  | 'table'
  | 'memory'
  | 'tree-graph'
  | 'chart'
  | 'terminal'
  | 'code-shot'
  | 'slide'
  | 'photo'
  | 'illustration'
  | 'other'
export type FigureVerdict = 'css' | 'svg' | 'text' | 'keep' | 'check'
export type FigureStatus = 'open' | 'chosen' | 'built' | 'skipped'
export type FigurePriority = 'high' | 'mid' | 'low'

export const Kinds: FigureKind[] = ['diagram', 'table', 'memory', 'tree-graph', 'chart', 'terminal', 'code-shot', 'slide', 'photo', 'illustration', 'other']
export const Verdicts: FigureVerdict[] = ['css', 'svg', 'text', 'keep', 'check']

export interface FigureEntry {
  id: string
  post: string
  image: string
  alt: string
  width: number | null
  height: number | null
  kind: FigureKind
  verdict: FigureVerdict
  reason: string
  priority: FigurePriority
  status: FigureStatus
  figureId: string | null
}

export const backlogPath = (siteDir: string) => join(siteDir, '../../docs/migration/figure-backlog.json')

// 출처 → id 접두어
const SourcePrefix: Record<string, string> = {
  jekyll: 'jk',
  notion: 'nt',
  tistory: 'ts',
  goodnotes: 'gn',
  velog: 'vl',
  docx: 'dx',
  concepts: 'cc',
  paper: 'pp',
  obsidian: 'ob',
  site: 'st',
}

export const prefixOf = (post: string) => SourcePrefix[post.split('/')[1] ?? ''] ?? 'xx'

// 규칙 추정 : 픽셀 특징만 보고 대강 나눈다 (애매하면 check)
export function classify(Ft: Features | null): Pick<FigureEntry, 'kind' | 'verdict' | 'reason'> {
  if (!Ft) return { kind: 'other', verdict: 'keep', reason: '규칙 : 그림 파일 없음' }
  const Ratio = Ft.height > 0 ? Ft.width / Ft.height : 0
  if (Ratio > 20 && Ft.height < 80) return { kind: 'other', verdict: 'keep', reason: '규칙 : 가늘고 긴 장식 줄' }
  if (Ft.dark > 0.6) return { kind: 'code-shot', verdict: 'text', reason: '규칙 : 어두운 바탕 화면 캡처 (글자 위주로 보임)' }
  if (Ft.sat > 0.15 && Ft.colors > 200) return { kind: 'photo', verdict: 'keep', reason: '규칙 : 색이 많고 채도가 높음' }
  if (Ft.light > 0.6) return { kind: 'diagram', verdict: 'check', reason: '규칙 : 밝은 바탕 도식 · 표 (종류 확인 필요)' }
  return { kind: 'other', verdict: 'check', reason: '규칙 : 특징으로 나누지 못함' }
}

// 중요도 : 글자를 되살리는 것 (text) 과 작은 글씨 도식이 먼저, 그대로 둘 것은 하
export function priorityOf(E: Pick<FigureEntry, 'verdict' | 'reason'>): FigurePriority {
  if (E.verdict === 'keep') return 'low'
  if (E.verdict === 'text' || /작은 글씨/.test(E.reason)) return 'high'
  return 'mid'
}

export const statusOf = (verdict: FigureVerdict): FigureStatus => (verdict === 'keep' ? 'skipped' : 'open')

export function readBacklog(file: string): FigureEntry[] {
  if (!existsSync(file)) return []
  return JSON.parse(readFileSync(file, 'utf8')) as FigureEntry[]
}

export function writeBacklog(file: string, Entries: FigureEntry[]): void {
  writeFileSync(file, `${JSON.stringify(Entries, null, 2)}\n`)
}

export interface Scanned {
  post: string
  found: FoundImage
  features: Features | null
}

// 같은 글에 같은 그림이 여러 번 나오면 차례로 구분한다
const keyOf = (post: string, image: string, nth: number) => `${post}\n${image}\n${nth}`

const withKeys = <T extends { post: string; image: string }>(Items: T[]): [string, T][] => {
  const Count = new Map<string, number>()
  return Items.map((it) => {
    const Base = `${it.post}\n${it.image}`
    const N = Count.get(Base) ?? 0
    Count.set(Base, N + 1)
    return [keyOf(it.post, it.image, N), it]
  })
}

export interface MergeResult {
  Entries: FigureEntry[]
  added: number
  kept: number
  Removed: FigureEntry[]
}

// 이미 있는 항목은 판정 (kind · verdict · reason · priority · status · figureId) 을 그대로 두고 alt · 크기만 새로 쓴다
export function mergeBacklog(Old: FigureEntry[], Fresh: Scanned[]): MergeResult {
  const OldByKey = new Map(withKeys(Old))
  const Next = new Map<string, number>()
  for (const E of Old) {
    const [P, N] = E.id.split('-')
    Next.set(P, Math.max(Next.get(P) ?? 0, Number(N) || 0))
  }
  const Entries: FigureEntry[] = []
  const Used = new Set<string>()
  let added = 0
  let kept = 0
  const Items = Fresh.map((s) => ({ ...s, image: s.found.image }))
  for (const [Key, S] of withKeys(Items)) {
    const Prev = OldByKey.get(Key)
    const Size = { width: S.features?.width ?? null, height: S.features?.height ?? null }
    if (Prev) {
      Used.add(Key)
      kept++
      Entries.push({ ...Prev, alt: S.found.alt, ...Size })
      continue
    }
    const P = prefixOf(S.post)
    const N = (Next.get(P) ?? 0) + 1
    Next.set(P, N)
    const Guess = classify(S.features)
    added++
    Entries.push({
      id: `${P}-${String(N).padStart(4, '0')}`,
      post: S.post,
      image: S.found.image,
      alt: S.found.alt,
      ...Size,
      ...Guess,
      priority: priorityOf(Guess),
      status: statusOf(Guess.verdict),
      figureId: null,
    })
  }
  const Removed = [...OldByKey.entries()].filter(([k]) => !Used.has(k)).map(([, e]) => e)
  return { Entries, added, kept, Removed }
}

// posts 아래 모든 글의 그림 (글 · 줄 순서)
export async function scanPosts(siteDir: string, read: (file: string) => Promise<Features>): Promise<Scanned[]> {
  const ContentDir = join(siteDir, 'src/content')
  const PostsDir = join(ContentDir, 'posts')
  const Out: Scanned[] = []
  for (const Src of readdirSync(PostsDir).sort()) {
    const Dir = join(PostsDir, Src)
    if (!existsSync(Dir) || Src.startsWith('.')) continue
    for (const F of readdirSync(Dir).sort()) {
      if (!F.endsWith('.md')) continue
      const Rel = `posts/${Src}/${F}`
      for (const found of findImages(Rel, readFileSync(join(ContentDir, Rel), 'utf8'))) {
        const Abs = join(ContentDir, found.image)
        let features: Features | null = null
        if (found.image.startsWith('_assets/') && existsSync(Abs)) {
          try {
            features = await read(Abs)
          } catch {
            features = null
          }
        }
        Out.push({ post: Rel.replace(/\.md$/, ''), found, features })
      }
    }
  }
  return Out
}

// 표 : kind × verdict 개수
export function countTable(Entries: FigureEntry[]): string {
  const Head = `| kind | ${Verdicts.join(' | ')} | 합 |`
  const Sep = `|---|${Verdicts.map(() => '---:').join('|')}|---:|`
  const Rows = Kinds.map((k) => {
    const Of = Entries.filter((e) => e.kind === k)
    return `| ${k} | ${Verdicts.map((v) => Of.filter((e) => e.verdict === v).length).join(' | ')} | ${Of.length} |`
  })
  const Total = `| 합 | ${Verdicts.map((v) => Entries.filter((e) => e.verdict === v).length).join(' | ')} | ${Entries.length} |`
  return [Head, Sep, ...Rows, Total].join('\n')
}

export function checkBacklog(Entries: FigureEntry[]): string[] {
  const Problems: string[] = []
  const Seen = new Set<string>()
  for (const E of Entries) {
    if (Seen.has(E.id)) Problems.push(`${E.id} : id 중복`)
    Seen.add(E.id)
    if (!Kinds.includes(E.kind)) Problems.push(`${E.id} : kind 가 목록에 없음 (${E.kind})`)
    if (!Verdicts.includes(E.verdict)) Problems.push(`${E.id} : verdict 가 목록에 없음 (${E.verdict})`)
    if (E.figureId !== null && !/^[a-z0-9-]+$/.test(E.figureId)) Problems.push(`${E.id} : figureId 형식이 아님`)
    if (E.status === 'built' && !E.figureId) Problems.push(`${E.id} : built 인데 figureId 없음`)
  }
  return Problems
}
