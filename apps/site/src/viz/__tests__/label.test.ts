import { describe, expect, it } from 'vitest'
import { parseLabel } from '../label'

describe('parseLabel', () => {
  it('single char sub', () => {
    expect(parseLabel('x_r')).toEqual([
      { text: 'x', kind: 'base' },
      { text: 'r', kind: 'sub' },
    ])
  })
  it('braced sub · sup and text after', () => {
    expect(parseLabel('L_{A} = A^{-1}x')).toEqual([
      { text: 'L', kind: 'base' },
      { text: 'A', kind: 'sub' },
      { text: ' = A', kind: 'base' },
      { text: '-1', kind: 'sup' },
      { text: 'x', kind: 'base' },
    ])
  })
  it('plain text and unclosed brace stay as is', () => {
    expect(parseLabel('C(Aᵀ)')).toEqual([{ text: 'C(Aᵀ)', kind: 'base' }])
    expect(parseLabel('a_{b')).toEqual([{ text: 'a_{b', kind: 'base' }])
  })
})
