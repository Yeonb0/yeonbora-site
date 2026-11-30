// pnpm viz:backlog check
// pnpm viz:backlog insert <후보> <vizId> "<caption>"
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { postFile } from '../drafts/collect'
import type { Review } from '../../src/viz/types'
import { backlogPath, checkBacklog, insertVizBlock, readBacklog, writeBacklog } from './backlog'

const SiteDir = fileURLToPath(new URL('../..', import.meta.url))
const [Cmd, ...Args] = process.argv.slice(2)

function fail(msg: string): never {
  console.error(`[viz-backlog] ${msg}`)
  process.exit(1)
}

if (Cmd === 'check') {
  const Cands = readBacklog(backlogPath(SiteDir))
  const Problems = checkBacklog(SiteDir, Cands)
  console.log(`[viz-backlog] 후보 ${Cands.length}건 · 문제 ${Problems.length}건`)
  for (const P of Problems) console.log(`  - ${P}`)
  // 문제 있으면 2 (다른 도구와 같은 뜻 : 확인 필요)
  if (Problems.length > 0) process.exitCode = 2
} else if (Cmd === 'insert') {
  const [id, vizId, caption] = Args
  if (!id || !vizId || caption === undefined) fail('사용법 : pnpm viz:backlog insert <후보> <vizId> "<caption>"')
  const File = backlogPath(SiteDir)
  const Cands = readBacklog(File)
  const Cand = Cands.find((c) => c.id === id)
  if (!Cand) fail(`후보 없음 : ${id}`)
  if (Cand.status !== 'chosen') fail(`${id} 는 chosen 이 아님 (${Cand.status})`)
  const VizDir = join(SiteDir, 'src/viz', vizId)
  for (const F of ['index.tsx', 'config.json']) {
    if (!existsSync(join(VizDir, F))) fail(`src/viz/${vizId}/${F} 없음`)
  }
  if (/[\r\n]/.test(caption)) fail('caption 에 줄바꿈이 있음')
  const Post = postFile(SiteDir, Cand.post)
  if (!existsSync(Post)) fail(`글 없음 : ${Cand.post}`)
  let Next: string
  try {
    Next = insertVizBlock(readFileSync(Post, 'utf8'), Cand.anchor, vizId, caption)
  } catch (e) {
    fail(`${id} : ${(e as Error).message}`)
  }
  writeFileSync(Post, Next)

  const ReviewPath = join(VizDir, 'review.json')
  if (!existsSync(ReviewPath)) {
    const Today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
    const R: Review = { status: 'pending', post: Cand.post, note: '', updated: Today }
    writeFileSync(ReviewPath, `${JSON.stringify(R, null, 2)}\n`)
  }
  Cand.status = 'built'
  Cand.vizId = vizId
  writeBacklog(File, Cands)
  console.log(`[viz-backlog] ${id} → ${Cand.post} 에 viz ${vizId} 블록을 넣음`)
} else {
  console.error('사용법 : pnpm viz:backlog check | insert <후보> <vizId> "<caption>"')
  process.exitCode = 1
}
