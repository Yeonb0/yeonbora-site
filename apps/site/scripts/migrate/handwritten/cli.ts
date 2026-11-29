// pnpm migrate:handwritten pages <pdf> <출력 폴더> | check
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkHandwritten } from './check'
import { splitPages } from './pages'

const SiteDir = fileURLToPath(new URL('../../..', import.meta.url))
const Cwd = process.env.INIT_CWD ?? process.cwd()
const [Cmd, ...Args] = process.argv.slice(2)

if (Cmd === 'pages' && Args.length === 2) {
  try {
    const Pages = splitPages(resolve(Cwd, Args[0]), resolve(Cwd, Args[1]))
    console.log(`[handwritten] ${Pages.length}쪽 → ${resolve(Cwd, Args[1])}`)
  } catch (e) {
    console.error(`[handwritten] ${(e as Error).message}`)
    process.exitCode = 1
  }
} else if (Cmd === 'check') {
  const R = checkHandwritten(SiteDir)
  console.log(`[handwritten] 글 ${R.posts}편 · 원본 그림 ${R.scans}장 · 문제 ${R.Problems.length}건`)
  for (const P of R.Problems) console.log(`  - ${P}`)
  // 문제 있으면 2 (다른 이전 도구와 같은 뜻 : 확인 필요)
  if (R.Problems.length > 0) process.exitCode = 2
} else {
  console.error('사용법 : pnpm migrate:handwritten pages <pdf> <출력 폴더> | check')
  process.exitCode = 1
}
