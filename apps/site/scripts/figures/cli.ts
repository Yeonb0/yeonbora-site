// pnpm figures:inventory          posts 의 그림을 모아 figure-backlog.json 을 갱신
// pnpm figures:inventory --check  목록 검사만 (문제 있으면 종료 코드 2)
import { fileURLToPath } from 'node:url'
import { readFeatures } from './features'
import { backlogPath, checkBacklog, countTable, mergeBacklog, readBacklog, scanPosts, writeBacklog } from './inventory'

const SiteDir = fileURLToPath(new URL('../..', import.meta.url))
const File = backlogPath(SiteDir)
const Args = process.argv.slice(2)

if (Args.includes('--check')) {
  const Entries = readBacklog(File)
  const Problems = checkBacklog(Entries)
  console.log(`[figures] 그림 ${Entries.length}개 · 문제 ${Problems.length}건`)
  for (const P of Problems) console.log(`  - ${P}`)
  if (Problems.length > 0) process.exitCode = 2
} else {
  const Scanned = await scanPosts(SiteDir, readFeatures)
  const { Entries, added, kept, Removed } = mergeBacklog(readBacklog(File), Scanned)
  writeBacklog(File, Entries)
  console.log(`[figures] 그림 ${Entries.length}개 (새로 ${added} · 유지 ${kept} · 사라짐 ${Removed.length})`)
  for (const R of Removed) console.log(`  - 사라짐 : ${R.id} ${R.post} ${R.image}${R.status === 'built' ? ' (built 였음, 확인 필요)' : ''}`)
  console.log(countTable(Entries))
  const Problems = checkBacklog(Entries)
  for (const P of Problems) console.log(`  - ${P}`)
  if (Problems.length > 0) process.exitCode = 2
}
