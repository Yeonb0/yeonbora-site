// pnpm drafts:apply <edits.json> : db_query 로 받은 미반영 기록 (배열) 을 저장소 파일에 적용하고 결과를 JSON 으로 출력
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Review, VizConfig } from '../../src/viz/types'
import { applyEdits, type Repo, type StoredEdit } from './apply'
import { backlogPath, readBacklog, writeBacklog } from '../viz/backlog'
import { postFile } from './paths'

const SiteDir = fileURLToPath(new URL('../..', import.meta.url))
const vizFile = (id: string, name: string) => join(SiteDir, 'src/viz', id, name)
const figureFile = (id: string) => join(SiteDir, 'src/figures', id, 'review.json')
const readJson = <T>(p: string) => JSON.parse(readFileSync(p, 'utf8')) as T
const writeJson = (p: string, v: unknown) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n')

const Arg = process.argv[2]
if (!Arg) {
  console.error('사용법 : pnpm drafts:apply <edits.json>')
  process.exit(1)
}
const Edits = readJson<StoredEdit[]>(Arg)

const Repo: Repo = { Configs: {}, Reviews: {}, Posts: {} }
for (const id of new Set(Edits.map((e) => e.vizId))) {
  // 글 검토 기록은 vizId 가 빈 문자열
  if (id === '' || !existsSync(vizFile(id, 'config.json'))) continue
  Repo.Configs[id] = readJson<VizConfig>(vizFile(id, 'config.json'))
  Repo.Reviews[id] = readJson<Review>(vizFile(id, 'review.json'))
}
for (const e of Edits) {
  if ((e.kind === 'body' || e.kind === 'post-review') && !(e.post in Repo.Posts) && existsSync(postFile(SiteDir, e.post))) Repo.Posts[e.post] = readFileSync(postFile(SiteDir, e.post), 'utf8')
}

for (const e of Edits) {
  if (e.kind !== 'review' || !e.figureId || !/^[a-z0-9-]+$/.test(e.figureId) || !existsSync(figureFile(e.figureId))) continue
  Repo.FigureReviews ??= {}
  Repo.FigureReviews[e.figureId] ??= readJson<Review>(figureFile(e.figureId))
}

if (Edits.some((e) => e.kind === 'candidate')) Repo.Backlog = readBacklog(backlogPath(SiteDir))

const Today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
const R = applyEdits(Repo, Edits, Today)

for (const id of Object.keys(R.Repo.Configs)) {
  if (JSON.stringify(R.Repo.Configs[id]) !== JSON.stringify(Repo.Configs[id])) writeJson(vizFile(id, 'config.json'), R.Repo.Configs[id])
  if (JSON.stringify(R.Repo.Reviews[id]) !== JSON.stringify(Repo.Reviews[id])) writeJson(vizFile(id, 'review.json'), R.Repo.Reviews[id])
}
for (const [id, Rv] of Object.entries(R.Repo.FigureReviews ?? {})) if (JSON.stringify(Rv) !== JSON.stringify(Repo.FigureReviews?.[id])) writeJson(figureFile(id), Rv)
for (const [p, text] of Object.entries(R.Repo.Posts)) if (text !== Repo.Posts[p]) writeFileSync(postFile(SiteDir, p), text)
if (R.Repo.Backlog && JSON.stringify(R.Repo.Backlog) !== JSON.stringify(Repo.Backlog)) writeBacklog(backlogPath(SiteDir), R.Repo.Backlog)

console.log(JSON.stringify({ Applied: R.Applied, Skipped: R.Skipped }, null, 2))
