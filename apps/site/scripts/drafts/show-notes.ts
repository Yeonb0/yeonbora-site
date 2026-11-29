// 작업대에서만 : 검토 표시 %% typo? · unclear · check · fixed : … %% 를 지우지 않고 글자 표시로 보인다 (사이트 빌드는 그대로 지운다)
import type { Parent, PhrasingContent, Root, Text } from 'mdast'
import { visit } from 'unist-util-visit'

const NoteRe = /%%\s*(typo\?|unclear|check|fixed)\s*(?::\s*([\s\S]*?))?\s*%%/g
const Kind: Record<string, string> = { 'typo?': 'typo', unclear: 'unclear', check: 'check', fixed: 'fixed' }

const badge = (label: string, body: string) =>
  ({
    type: 'text',
    value: '',
    data: { hName: 'span', hProperties: { className: ['anno', `anno-${Kind[label]}`] }, hChildren: [{ type: 'text', value: body ? `${label} : ${body}` : label }] },
  }) as unknown as PhrasingContent

export function remarkShowNotes() {
  return (tree: Root) => {
    visit(tree, 'text', (node: Text, index, parent: Parent | undefined) => {
      if (!parent || index === undefined || !node.value.includes('%%')) return
      const Out: PhrasingContent[] = []
      let Last = 0
      for (const M of node.value.matchAll(NoteRe)) {
        if (M.index > Last) Out.push({ type: 'text', value: node.value.slice(Last, M.index) })
        Out.push(badge(M[1], (M[2] ?? '').trim()))
        Last = M.index + M[0].length
      }
      if (Out.length === 0) return
      if (Last < node.value.length) Out.push({ type: 'text', value: node.value.slice(Last) })
      parent.children.splice(index, 1, ...(Out as never[]))
      return index + Out.length
    })
  }
}
