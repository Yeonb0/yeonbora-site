// ```figure <id>``` 코드 블록 : 승인된 (review.json approved) 그림만 바로 앞 줄의 원래 그림을 지우고 다시 그린 그림을 넣는다
// pending · rejected 면 원래 그림만 남기고 코드 블록을 지운다 (원문 .md 의 그림 줄은 그대로). 규칙은 docs/content-rules.md "그림 다시 그리기"
import type { Code, Html, Image, Parent, Root } from 'mdast'
import { fileURLToPath } from 'node:url'
import { visit } from 'unist-util-visit'
import type { VFile } from 'vfile'
import { parse } from 'yaml'
import { loadFigure } from '../../figures/load'
import { FigureIdRe, renderFigure, type LoadedFigure } from '../../figures/render'

export type { LoadedFigure }

export interface FigureOptions {
  onWarn?: (msg: string) => void
  // 그림 폴더 (기본 src/figures)
  figuresDir?: string
  // 테스트 · 작업대용 : 그림을 직접 넘긴다
  load?: (id: string) => LoadedFigure | undefined
  // 작업대 미리보기 : pending 도 바꿔 끼운다
  showPending?: boolean
  // figure 파일 해시 (content 캐시를 비우는 데만 쓰고 읽지 않는다)
  digest?: string
}

const DefaultDir = fileURLToPath(new URL('../../figures', import.meta.url))

const ImgTagRe = /<img\b[^>]*>/gi
const SrcRe = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i
const AltRe = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i

const baseName = (src: string) => {
  let S = src.trim()
  try {
    S = decodeURI(S)
  } catch {
    // 그대로
  }
  return S.split(/[?#]/)[0].split('/').pop() ?? ''
}

interface Target {
  alt: string
  remove: () => void
}

// 줄 번호 line 에서 끝나는 그림 중 파일 이름이 name 인 것
function findTarget(tree: Root, line: number, name: string): Target | null {
  let Found: Target | null = null
  visit(tree, (node, index, parent: Parent | undefined) => {
    if (Found || !parent || index === undefined || node.position?.end.line !== line) return
    if (node.type === 'image') {
      const Img = node as Image
      if (baseName(Img.url) !== name) return
      Found = {
        alt: Img.alt ?? '',
        remove: () => {
          parent.children.splice(parent.children.indexOf(Img), 1)
        },
      }
    } else if (node.type === 'html') {
      const H = node as Html
      for (const M of H.value.matchAll(ImgTagRe)) {
        const Src = SrcRe.exec(M[0])
        if (!Src || baseName(Src[1] ?? Src[2] ?? '') !== name) continue
        const Alt = AltRe.exec(M[0])
        const Tag = M[0]
        Found = {
          alt: Alt ? (Alt[1] ?? Alt[2] ?? '') : '',
          remove: () => {
            H.value = H.value.replace(Tag, '')
          },
        }
        return
      }
    }
  })
  return Found
}

// 그림을 지운 뒤 빈 문단 · 빈 HTML 노드를 치운다
function prune(tree: Root) {
  visit(tree, (node, index, parent: Parent | undefined) => {
    if (!parent || index === undefined) return
    const Empty =
      (node.type === 'paragraph' && (node as Parent).children.every((c) => c.type === 'text' && !c.value.trim())) ||
      (node.type === 'html' && !(node as Html).value.trim())
    if (!Empty) return
    parent.children.splice(index, 1)
    return index
  })
}

export function remarkFigure(opts: FigureOptions = {}) {
  const Dir = opts.figuresDir ?? DefaultDir
  const load = opts.load ?? ((id: string) => loadFigure(Dir, id))
  const warn = (m: string) => opts.onWarn?.(m)
  return (tree: Root, file: VFile) => {
    const Lines = String(file.value ?? '').split(/\r?\n/)
    const Blocks: { node: Code; parent: Parent }[] = []
    visit(tree, 'code', (node: Code, _i, parent: Parent | undefined) => {
      if (node.lang === 'figure' && parent) Blocks.push({ node, parent })
    })
    if (Blocks.length === 0) return
    for (const { node, parent } of Blocks) {
      const Id = (node.meta ?? '').trim()
      const drop = () => parent.children.splice(parent.children.indexOf(node), 1)
      if (!FigureIdRe.test(Id)) {
        warn(`figure id 형식이 아님 : "${Id}"`)
        drop()
        continue
      }
      let Data: { replaces?: unknown; caption?: unknown } = {}
      try {
        Data = parse(node.value) ?? {}
      } catch {
        warn(`figure ${Id} : 블록 안 yaml 을 읽지 못함`)
      }
      const F = load(Id)
      if (!F) {
        warn(`figure ${Id} : src/figures 에 없음`)
        drop()
        continue
      }
      const Name = typeof Data.replaces === 'string' ? Data.replaces.trim() : ''
      // 바로 앞 줄 (사이에 빈 줄만 있으면 그 위) : <img> HTML 은 빈 줄까지 이어지므로 한 줄 띄워 둔다
      let Line = (node.position?.start.line ?? 0) - 1
      while (Line > 1 && Lines[Line - 1] !== undefined && !Lines[Line - 1].trim()) Line--
      const T = Name ? findTarget(tree, Line, Name) : null
      if (!T) {
        warn(Name ? `figure ${Id} : 바로 앞 줄에 replaces 그림 (${Name}) 이 없음` : `figure ${Id} : replaces 가 없음`)
        drop()
        continue
      }
      const Show = F.review.status === 'approved' || (opts.showPending === true && F.review.status === 'pending')
      if (!Show) {
        drop()
        continue
      }
      const Caption = typeof Data.caption === 'string' ? Data.caption : ''
      T.remove()
      parent.children[parent.children.indexOf(node)] = { type: 'html', value: renderFigure(Id, F, T.alt || Caption, Caption) }
    }
    prune(tree)
  }
}
