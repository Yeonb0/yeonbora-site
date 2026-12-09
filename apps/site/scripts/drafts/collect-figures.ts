// 작업대에 올릴 다시 그린 그림 : review.json status 가 pending 인 figure 와 글 속 원래 그림
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { parse } from 'yaml'
import { figureIds, loadFigure } from '../../src/figures/load'
import { renderFigure, type LoadedFigure } from '../../src/figures/render'
import type { Review } from '../../src/viz/types'
import { postFile } from './paths'
import { FrontRe } from './render-post'

export interface DraftFigure {
  id: string
  post: string
  title: string
  caption: string
  review: Review
  // 원래 그림 (절대 경로), 파일이 없으면 null
  image: string | null
  // 빌드 때와 같은 figure HTML
  html: string
}

const MdImgRe = /!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g
const ImgTagRe = /<img\b[^>]*>/gi
const SrcRe = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i
const AltRe = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i

const decode = (s: string) => {
  try {
    return decodeURI(s)
  } catch {
    return s
  }
}
const nameOf = (src: string) => basename(decode(src).split(/[?#]/)[0])

// 한 줄에서 파일 이름이 name 인 그림 (src · alt)
function imageOnLine(line: string, name: string): { src: string; alt: string } | null {
  for (const M of line.matchAll(MdImgRe)) if (nameOf(M[2]) === name) return { src: M[2], alt: M[1] }
  for (const M of line.matchAll(ImgTagRe)) {
    const S = SrcRe.exec(M[0])
    const Src = S ? (S[1] ?? S[2] ?? '') : ''
    if (!Src || nameOf(Src) !== name) continue
    const A = AltRe.exec(M[0])
    return { src: Src, alt: A ? (A[1] ?? A[2] ?? '') : '' }
  }
  return null
}

export function collectFigures(siteDir: string, load?: (id: string) => LoadedFigure | undefined): DraftFigure[] {
  const Dir = join(siteDir, 'src/figures')
  const get = load ?? ((id: string) => loadFigure(Dir, id))
  const Figures: DraftFigure[] = []
  for (const id of figureIds(Dir)) {
    const F = get(id)
    if (!F) throw new Error(`figure ${id} : registry 에 없음`)
    if (F.review.status !== 'pending') continue
    const post = F.review.post
    if (!post) throw new Error(`figure ${id} : review.json 에 post 가 없음`)
    const File = postFile(siteDir, post)
    if (!existsSync(File)) throw new Error(`figure ${id} : 글이 없음 (${post})`)
    const Text = readFileSync(File, 'utf8')
    const Lines = Text.split(/\r?\n/)
    const Start = Lines.findIndex((l) => new RegExp(`^\\s*\`\`\`figure[ \\t]+${id}[ \\t]*$`).test(l))
    if (Start === -1) throw new Error(`figure ${id} : ${post} 에 figure 블록이 없음`)
    const Indent = Lines[Start].match(/^\s*/)![0].length
    const Body: string[] = []
    for (let i = Start + 1; i < Lines.length && !/^\s*```\s*$/.test(Lines[i]); i++) Body.push(Lines[i].slice(Indent))
    const Data = (parse(Body.join('\n')) ?? {}) as { replaces?: unknown; caption?: unknown }
    const Name = typeof Data.replaces === 'string' ? Data.replaces.trim() : ''
    let Prev = Start - 1
    while (Prev > 0 && !Lines[Prev].trim()) Prev--
    const Img = Name && Prev >= 0 ? imageOnLine(Lines[Prev], Name) : null
    if (!Img) throw new Error(`figure ${id} : ${post} 에서 블록 바로 앞 줄에 replaces 그림 (${Name || '없음'}) 이 없음`)
    const Abs = resolve(dirname(File), decode(Img.src))
    const caption = typeof Data.caption === 'string' ? Data.caption : ''
    const M = Text.match(FrontRe)
    const title = String((M ? (parse(M[1]) as { title?: string } | null)?.title : undefined) ?? post)
    Figures.push({ id, post, title, caption, review: F.review, image: existsSync(Abs) ? Abs : null, html: renderFigure(id, F, Img.alt || caption, caption) })
  }
  return Figures
}
