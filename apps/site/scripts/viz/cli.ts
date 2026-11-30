// pnpm viz:backlog check
// pnpm viz:backlog insert <후보> <vizId> "<caption>"
import { fileURLToPath } from 'node:url'
import { backlogPath, checkBacklog, readBacklog, runInsert } from './backlog'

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
  const Today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
  try {
    runInsert(SiteDir, backlogPath(SiteDir), id, vizId, caption, Today)
  } catch (e) {
    fail(`${id} : ${(e as Error).message}`)
  }
  console.log(`[viz-backlog] ${id} 에 viz ${vizId} 블록을 넣음`)
} else {
  console.error('사용법 : pnpm viz:backlog check | insert <후보> <vizId> "<caption>"')
  process.exitCode = 1
}
