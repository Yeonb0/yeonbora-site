// pnpm viz:backlog check
import { fileURLToPath } from 'node:url'
import { backlogPath, checkBacklog, readBacklog } from './backlog'

const SiteDir = fileURLToPath(new URL('../..', import.meta.url))
const [Cmd] = process.argv.slice(2)

if (Cmd === 'check') {
  const Cands = readBacklog(backlogPath(SiteDir))
  const Problems = checkBacklog(SiteDir, Cands)
  console.log(`[viz-backlog] 후보 ${Cands.length}건 · 문제 ${Problems.length}건`)
  for (const P of Problems) console.log(`  - ${P}`)
  // 문제 있으면 2 (다른 도구와 같은 뜻 : 확인 필요)
  if (Problems.length > 0) process.exitCode = 2
} else {
  console.error('사용법 : pnpm viz:backlog check')
  process.exitCode = 1
}
