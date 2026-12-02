import { describe, expect, it } from 'vitest'
import { bodyOf, insertAlgos } from '../tag'

const Src = '---\ntitle: "[Silver / 1260] DFS와 BFS"\ntags:\n  - BOJ\ntier: Silver\n---\n\n본문 ---\n'

describe('insertAlgos', () => {
  it('tier 다음 줄에 algos 를 넣는다', () => {
    expect(insertAlgos(Src, ['depth-first-search', 'breadth-first-search'])).toBe(
      '---\ntitle: "[Silver / 1260] DFS와 BFS"\ntags:\n  - BOJ\ntier: Silver\nalgos:\n  - depth-first-search\n  - breadth-first-search\n---\n\n본문 ---\n')
  })
  it('두 번 넣어도 같다', () => {
    const Once = insertAlgos(Src, ['stack'])
    expect(insertAlgos(Once, ['stack'])).toBe(Once)
    expect(insertAlgos(Once, ['queue'])).toContain('algos:\n  - queue\n---')
  })
  it('tier 가 없으면 닫는 --- 앞에 넣는다', () => {
    expect(insertAlgos('---\ntitle: a\n---\n본문\n', ['stack'])).toBe('---\ntitle: a\nalgos:\n  - stack\n---\n본문\n')
  })
  it('본문은 바뀌지 않는다', () => {
    expect(bodyOf(insertAlgos(Src, ['stack']))).toBe(bodyOf(Src))
  })
})
