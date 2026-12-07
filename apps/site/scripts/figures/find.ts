// posts 본문에서 그림 찾기 : 마크다운 그림 · <img> · ![[ ]] (코드 블록 안은 뺀다)
import type { Code, Html, Image, InlineCode, Root } from 'mdast'
import { posix } from 'node:path'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

export interface FoundImage {
  // 콘텐츠 폴더 기준 경로 (_assets/...), 찾지 못하면 원문 src 그대로
  image: string
  alt: string
  line: number
  // 원문에 적힌 크기 (width · height 속성, style 의 px) : 없으면 null
  attrWidth: number | null
  attrHeight: number | null
  syntax: 'markdown' | 'html' | 'embed'
}

const ImgRe = /<img\b([^>]*)>/gi
const AttrRe = /([a-zA-Z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
const EmbedRe = /!\[\[([^\[\]\n|#]+)(?:\|([^\[\]\n]*))?\]\]/g
const ImageExtRe = /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i

const px = (s: string | undefined): number | null => {
  if (!s) return null
  const M = /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(s)
  return M ? Math.round(Number(M[1])) : null
}

const styleSize = (style: string, key: 'width' | 'height'): number | null => {
  const M = new RegExp(`(?:^|;)\\s*${key}\\s*:\\s*(\\d+(?:\\.\\d+)?)px`, 'i').exec(style)
  return M ? Math.round(Number(M[1])) : null
}

// 글 파일 (콘텐츠 폴더 기준 posts/<출처>/<slug>.md) 에서 본 상대 경로를 콘텐츠 기준으로
export function resolveSrc(postFile: string, src: string): string {
  let S = src.trim().replace(/^<|>$/g, '')
  try {
    S = decodeURI(S)
  } catch {
    // 잘못된 % 는 그대로 둔다
  }
  if (!S || /^(?:[a-z]+:|\/\/|\/|#)/i.test(S)) return S
  return posix.normalize(posix.join(posix.dirname(postFile), S))
}

export function findImages(postFile: string, text: string, Assets: Map<string, string> = new Map()): FoundImage[] {
  const Tree = unified().use(remarkParse).use(remarkGfm).parse(text) as Root
  const Out: FoundImage[] = []
  // ![[ ]] 를 찾을 때 코드 안은 건너뛴다
  const Skip: [number, number][] = []
  visit(Tree, (node) => {
    if ((node.type === 'code' || node.type === 'inlineCode') && node.position) {
      const N = node as Code | InlineCode
      Skip.push([N.position!.start.offset!, N.position!.end.offset!])
    }
  })
  visit(Tree, 'image', (node: Image) => {
    Out.push({
      image: resolveSrc(postFile, node.url),
      alt: node.alt ?? '',
      line: node.position?.start.line ?? 0,
      attrWidth: null,
      attrHeight: null,
      syntax: 'markdown',
    })
  })
  visit(Tree, 'html', (node: Html) => {
    for (const M of node.value.matchAll(ImgRe)) {
      const Attrs: Record<string, string> = {}
      for (const A of M[1].matchAll(AttrRe)) Attrs[A[1].toLowerCase()] = A[2] ?? A[3] ?? ''
      const Before = node.value.slice(0, M.index).split('\n').length - 1
      const Style = Attrs.style ?? ''
      Out.push({
        image: resolveSrc(postFile, Attrs.src ?? ''),
        alt: Attrs.alt ?? '',
        line: (node.position?.start.line ?? 0) + Before,
        attrWidth: px(Attrs.width) ?? styleSize(Style, 'width'),
        attrHeight: px(Attrs.height) ?? styleSize(Style, 'height'),
        syntax: 'html',
      })
    }
  })
  for (const M of text.matchAll(EmbedRe)) {
    const At = M.index ?? 0
    if (Skip.some(([a, b]) => At >= a && At < b)) continue
    const Name = M[1].trim()
    if (!ImageExtRe.test(Name)) continue
    const Size = (M[2] ?? '').trim()
    const [W, H] = Size.split('x')
    Out.push({
      image: Assets.get(posix.basename(Name)) ?? Name,
      alt: '',
      line: text.slice(0, At).split('\n').length,
      attrWidth: px(W),
      attrHeight: px(H),
      syntax: 'embed',
    })
  }
  return Out.sort((a, b) => a.line - b.line)
}
