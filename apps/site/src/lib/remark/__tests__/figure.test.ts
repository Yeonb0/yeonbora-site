import { createMarkdownProcessor } from '@astrojs/markdown-remark'
import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import type { ReviewStatus } from '../../../viz/types'
import { remarkFigure, type LoadedFigure } from '../figure'
import { remarkViz } from '../viz'

const Box = () => createElement('div', { className: 'fig-t-box' }, 'Flag')

const loader = (status: ReviewStatus | null) => (id: string): LoadedFigure | undefined =>
  id === 't' && status ? { Component: Box, css: '.fig-t-box{color:var(--fig-fg)}', review: { status, post: 'posts/x', note: '', updated: '2026-12-07' } } : undefined

const render = async (md: string, status: ReviewStatus | null) => {
  const Warn: string[] = []
  const onWarn = (m: string) => Warn.push(m)
  const R = await createMarkdownProcessor({
    syntaxHighlight: false,
    remarkPlugins: [
      [remarkViz, { onWarn }],
      [remarkFigure, { onWarn, load: loader(status) }],
    ],
  })
  const Out = await R.render(md)
  return { html: Out.code.trim(), Warn }
}

const Md = ['앞 문단', '', '![프레임 구조](../../_assets/a/frame.png)', '```figure t', 'replaces: frame.png', 'caption: 프레임 구조', '```', '', '뒤 문단'].join('\n')

describe('remarkFigure', () => {
  it('approved : 앞 그림을 지우고 figure 를 넣는다', async () => {
    const { html, Warn } = await render(Md, 'approved')
    expect(Warn).toEqual([])
    expect(html).not.toContain('frame.png')
    expect(html).not.toContain('<pre')
    expect(html).toContain('<figure class="fig" data-figure="t"')
    expect(html).toContain('role="img" aria-label="프레임 구조"')
    expect(html).toContain('<div class="fig-t-box">Flag</div>')
    expect(html).toContain('<figcaption>프레임 구조</figcaption>')
    // 색은 팔레트 Role 을 CSS 변수로
    expect(html).toContain('--fig-fg:#E0E0E0')
    expect(html).toContain('<style>.fig-t-box{color:var(--fig-fg)}</style>')
    expect(html.indexOf('앞 문단')).toBeLessThan(html.indexOf('data-figure'))
    expect(html.indexOf('data-figure')).toBeLessThan(html.indexOf('뒤 문단'))
  })

  it('pending · rejected : 원래 그림만 남고 코드 블록은 사라진다', async () => {
    for (const S of ['pending', 'rejected'] as const) {
      const { html, Warn } = await render(Md, S)
      expect(Warn).toEqual([])
      expect(html).toContain('frame.png')
      expect(html).not.toContain('data-figure')
      expect(html).not.toContain('<pre')
    }
  })

  it('replaces 대상이 바로 앞 줄에 없으면 경고하고 바꾸지 않는다', async () => {
    const Far = ['![](../../_assets/a/frame.png)', '', '다른 문단', '```figure t', 'replaces: frame.png', '```'].join('\n')
    const { html, Warn } = await render(Far, 'approved')
    expect(Warn).toEqual(['figure t : 바로 앞 줄에 replaces 그림 (frame.png) 이 없음'])
    expect(html).toContain('frame.png')
    expect(html).not.toContain('data-figure')
  })

  it('없는 figure · 잘못된 id 는 경고하고 원문 그림을 둔다', async () => {
    expect((await render(Md, null)).Warn).toEqual(['figure t : src/figures 에 없음'])
    expect((await render('```figure Bad_Id\n```', 'approved')).Warn).toEqual(['figure id 형식이 아님 : "Bad_Id"'])
  })

  it('목록 안 그림 (느슨한 이어짐) · <img> 도 찾는다', async () => {
    const InList = ['- 시작 / 끝에 flag', '![](../../_assets/a/frame.png)', '```figure t', 'replaces: frame.png', '```'].join('\n')
    const A = await render(InList, 'approved')
    expect(A.Warn).toEqual([])
    expect(A.html).toContain('시작 / 끝에 flag')
    expect(A.html).not.toContain('frame.png')
    expect(A.html).toContain('data-figure="t"')

    const Nested = ['- 위', '  - `cmd` 에서', '    ![](../../_assets/a/frame.png)', '    ```figure t', '    replaces: frame.png', '    ```'].join('\n')
    const B = await render(Nested, 'approved')
    expect(B.Warn).toEqual([])
    expect(B.html).not.toContain('frame.png')
    expect(B.html).toContain('data-figure="t"')

    // <img> HTML 블록은 빈 줄까지 이어지므로 한 줄 띄운다
    const Html = ['<img src="../../_assets/a/frame.png" alt="프레임" style="width: 300px">', '', '```figure t', 'replaces: frame.png', '```'].join('\n')
    const C = await render(Html, 'approved')
    expect(C.Warn).toEqual([])
    expect(C.html).not.toContain('frame.png')
    // alt 가 없으면 원래 <img> 의 alt 를 쓴다
    expect(C.html).toContain('aria-label="프레임"')
  })
})
