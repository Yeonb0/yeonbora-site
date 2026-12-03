import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../types'
import BfsConfig from '../algo-breadth-first-search/config.json'
import Bfs from '../algo-breadth-first-search/index'
import BinConfig from '../algo-binary-search/config.json'
import Bin from '../algo-binary-search/index'
import BubConfig from '../algo-bubble-sort/config.json'
import Bub from '../algo-bubble-sort/index'
import CntConfig from '../algo-counting-sort/config.json'
import Cnt from '../algo-counting-sort/index'
import MrgConfig from '../algo-merge-sort/config.json'
import Mrg from '../algo-merge-sort/index'
import ParConfig from '../algo-parametric-search/config.json'
import Par from '../algo-parametric-search/index'
import type { ComponentType } from 'react'
import type { VizProps } from '../types'

const Vizzes: [string, ComponentType<VizProps>, VizConfig][] = [
  ['algo-breadth-first-search', Bfs, BfsConfig as VizConfig],
  ['algo-binary-search', Bin, BinConfig as VizConfig],
  ['algo-bubble-sort', Bub, BubConfig as VizConfig],
  ['algo-counting-sort', Cnt, CntConfig as VizConfig],
  ['algo-merge-sort', Mrg, MrgConfig as VizConfig],
  ['algo-parametric-search', Par, ParConfig as VizConfig],
]

const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&')

describe('algo 시각화 : scale 을 쓰는 요소는 제 중심 기준 (transform-box:fill-box)', () => {
  for (const [Name, Comp, Cfg] of Vizzes) {
    it(Name, () => {
      const Html = renderToStaticMarkup(<Comp values={toValues(Cfg)} />)
      const Css = decode(/<style>([\s\S]*?)<\/style>/.exec(Html)?.[1] ?? '')
      const Rules = [...Css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1], body: m[2] }))
      for (const Tag of Html.matchAll(/<(rect|circle|g|text|line|path|ellipse)(\s[^>]*)>/g)) {
        const Attrs = Tag[2]
        const Style = /style="([^"]*)"/.exec(Attrs)?.[1] ?? ''
        if (!/scale\(/.test(decode(Style))) continue
        const Classes = (/class="([^"]*)"/.exec(Attrs)?.[1] ?? '').split(/\s+/).filter(Boolean)
        const Ok = Classes.some((c) => Rules.some((r) => r.sel.split(',').some((s) => s.trim().endsWith(`.${c}`)) && /transform-box:\s*fill-box/.test(r.body)))
        expect(Ok, `${Name} : <${Tag[1]} class="${Classes.join(' ')}"> 에 transform-box:fill-box 규칙이 없다`).toBe(true)
      }
    })
  }
})
