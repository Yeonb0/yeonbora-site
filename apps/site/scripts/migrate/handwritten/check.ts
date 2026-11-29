// 손글씨 글 (goodnotes · concepts · paper) 커밋 전 확인 : 원본 그림 · 슬라이드 그림 · unclear
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { parse } from 'yaml'
import { FrontRe } from '../../drafts/render-post'

export const HandwrittenSources = ['goodnotes', 'concepts', 'paper']

interface Front {
  source?: string
  draft?: boolean
  review?: string
  scans?: string[]
}

const mdFiles = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md')).map((f) => join(dir, f)) : []

// 본문 그림 : _assets 아래 경로 (마크다운 · <img>) 와 Obsidian 임베드 파일명
function bodyImages(body: string): { asset?: string; embed?: string }[] {
  const Out: { asset?: string; embed?: string }[] = []
  const Paths = [...body.matchAll(/!\[[^\]]*\]\(\s*<?([^)>]+?)>?\s*\)/g), ...body.matchAll(/<img[^>]*\ssrc=["']([^"']+)["']/g)].map((m) => m[1])
  for (const P of Paths) {
    const I = P.indexOf('_assets/')
    if (I !== -1) Out.push({ asset: decodeURI(P.slice(I + '_assets/'.length)) })
  }
  for (const m of body.matchAll(/!\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g)) if (/\.(png|jpe?g|gif|webp|svg)$/i.test(m[1].trim())) Out.push({ embed: m[1].trim() })
  return Out
}

export function checkHandwritten(siteDir: string): { posts: number; scans: number; Problems: string[] } {
  const ContentDir = join(siteDir, 'src/content')
  const AssetsDir = join(ContentDir, '_assets')
  const Problems: string[] = []
  let posts = 0
  let scans = 0
  const Files = mdFiles(join(ContentDir, 'posts')).sort()
  for (const File of Files) {
    const Text = readFileSync(File, 'utf8')
    const M = Text.match(FrontRe)
    const F = (M ? parse(M[1]) : {}) as Front
    if (!HandwrittenSources.includes(F.source ?? '')) continue
    const post = relative(ContentDir, File).replace(/\\/g, '/').replace(/\.md$/, '')
    const Body = M ? Text.slice(M[0].length) : Text
    const Scans = F.scans ?? []
    posts++
    scans += Scans.length
    const Assets = Scans.filter((s) => !s.startsWith('raw:'))
    for (const s of Assets) if (!existsSync(join(AssetsDir, s))) Problems.push(`${post} : 원본 없음 ${s}`)
    // 슬라이드 위 필기 원본은 raw/ 에만 : 같은 경로가 _assets 에 있으면 커밋될 수 있다
    for (const s of Scans.filter((s) => s.startsWith('raw:'))) if (existsSync(join(AssetsDir, s.slice(4)))) Problems.push(`${post} : raw 원본 ${s.slice(4)} 이 _assets 에 있음 (커밋하지 않는다)`)
    const Names = new Set(Assets.map((s) => basename(s)))
    // 원본에서 잘라 낸 도식은 원본 쪽 그림 옆 crops/ 에 둔다 (scans 에 넣지 않는다)
    const CropDirs = [...new Set(Assets.map((s) => `${dirname(s)}/crops/`))]
    const isCrop = (a: string) => CropDirs.some((d) => a.startsWith(d))
    for (const Img of bodyImages(Body)) {
      if (Img.asset !== undefined && !Assets.includes(Img.asset) && !isCrop(Img.asset)) Problems.push(`${post} : 본문 그림 ${Img.asset} 이 scans 에 없음`)
      if (Img.embed !== undefined && !Names.has(Img.embed)) Problems.push(`${post} : 본문 그림 ${Img.embed} 이 scans 에 없음`)
    }
    const Approved = F.review === 'approved' || (F.review === undefined && F.draft !== true)
    const Unclear = (Body.match(/%%\s*unclear/g) ?? []).length
    if (Approved && Unclear > 0) Problems.push(`${post} : 승인된 글에 unclear ${Unclear}곳`)
  }
  return { posts, scans, Problems }
}
