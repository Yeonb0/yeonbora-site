import { describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { hashName } from '../render-post'
import { makeSite } from './fixture'

describe('hashName', () => {
  it('keeps bundle names url-safe for spaces and hangul', () => {
    const Root = makeSite({ 'p 01.png': 'a', '강의 3장.png': 'a', 'ok-name.png': 'a' })
    expect(hashName(join(Root, 'p 01.png'))).toMatch(/^img\/p-01-[0-9a-f]{8}\.png$/)
    expect(hashName(join(Root, '강의 3장.png'))).toMatch(/^img\/3-[0-9a-f]{8}\.png$/)
    expect(hashName(join(Root, 'ok-name.png'))).toMatch(/^img\/ok-name-[0-9a-f]{8}\.png$/)
  })

  it('falls back to img when nothing safe is left', () => {
    const Root = makeSite({ '원본.png': 'a' })
    expect(hashName(join(Root, '원본.png'))).toMatch(/^img\/img-[0-9a-f]{8}\.png$/)
  })
})
