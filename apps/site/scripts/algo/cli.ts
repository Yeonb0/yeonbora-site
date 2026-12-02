// pnpm algo:tag [--dry-run] : boj-algos.json 의 글마다 frontmatter 에 algos 기록
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AlgoSlugs } from '../../src/sections/algo/data'
import { bodyOf, insertAlgos } from './tag'

const SiteDir = fileURLToPath(new URL('../..', import.meta.url))
const PostsDir = resolve(SiteDir, 'src/content/posts/jekyll')
const Map: Record<string, string[]> = JSON.parse(
  readFileSync(resolve(SiteDir, 'scripts/algo/boj-algos.json'), 'utf8'),
)
const DryRun = process.argv.includes('--dry-run')
const Known = new Set<string>(AlgoSlugs)
const Used = new Set<string>()
let Count = 0

for (const [id, Algos] of Object.entries(Map)) {
  const Unknown = Algos.filter((a) => !Known.has(a))
  if (Unknown.length > 0) {
    console.error(`${id} : 알 수 없는 알고리즘 ${Unknown.join(', ')}`)
    process.exit(1)
  }
  const Path = resolve(PostsDir, `${id}.md`)
  const Before = readFileSync(Path, 'utf8')
  const After = insertAlgos(Before, Algos)
  if (bodyOf(After) !== bodyOf(Before)) {
    console.error(`${id} : 본문이 달라졌습니다`)
    process.exit(2)
  }
  if (!DryRun) writeFileSync(Path, After)
  Algos.forEach((a) => Used.add(a))
  Count++
}
console.log(`글 ${Count}편 · 알고리즘 ${Used.size}개 · 본문 다름 0`)
