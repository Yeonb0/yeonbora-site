// 흐름도 엔진과 그 위의 시각화 (se-*) 자료 검사
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { edgePath, visitedBefore, type FlowGraph } from '../flow-graph'
import { toValues, type VizComponent, type VizConfig } from '../types'
import * as ChangeControl from '../se-change-control/graph'
import ChangeControlViz from '../se-change-control/index'
import ChangeControlConfig from '../se-change-control/config.json'
import * as Ma from '../se-ma-flow/graph'
import MaViz from '../se-ma-flow/index'
import MaConfig from '../se-ma-flow/config.json'
import * as Ppqa from '../se-ppqa-flow/graph'
import PpqaViz from '../se-ppqa-flow/index'
import PpqaConfig from '../se-ppqa-flow/config.json'
import * as Trace from '../se-traceability/graph'
import TraceViz from '../se-traceability/index'
import TraceConfig from '../se-traceability/config.json'

const Cases: [string, FlowGraph, VizComponent, VizConfig][] = [
  ['se-change-control', ChangeControl.Graph, ChangeControlViz, ChangeControlConfig as VizConfig],
  ['se-ma-flow', Ma.Graph, MaViz, MaConfig as VizConfig],
  ['se-ppqa-flow', Ppqa.Graph, PpqaViz, PpqaConfig as VizConfig],
  ['se-traceability', Trace.Graph, TraceViz, TraceConfig as VizConfig],
]

describe('flow-graph 엔진', () => {
  it('지난 길은 앞 장면까지 쌓이고 clear 로 지워진다', () => {
    const V = visitedBefore([{ note: 'a', on: ['x'] }, { note: 'b', on: ['y'] }, { note: 'c', on: ['z'], clear: ['x'] }])
    expect([...V[0]]).toEqual([])
    expect([...V[1]]).toEqual(['x'])
    expect([...V[2]]).toEqual(['y'])
  })
})

describe.each(Cases)('%s', (_id, Graph, Viz, Config) => {
  const Ids = new Set([...Graph.nodes.map((n) => n.id), ...Graph.edges.map((e) => e.id)])
  it('id 가 겹치지 않고, 장면이 밝히는 id 는 모두 있다', () => {
    expect(Ids.size).toBe(Graph.nodes.length + Graph.edges.length)
    for (const s of Graph.scenes) for (const id of [...s.on, ...(s.clear ?? []), ...(s.focus ? [s.focus] : [])]) expect(Ids.has(id), id).toBe(true)
  })
  it('상자는 그림 안에 있고 화살표 길이 그려진다', () => {
    const ById = new Map(Graph.nodes.map((n) => [n.id, n]))
    for (const n of Graph.nodes) {
      const W = n.w ?? 120
      const H = n.h ?? 36
      expect(n.x - W / 2 >= 0 && n.x + W / 2 <= Graph.w, n.id).toBe(true)
      expect(n.y - H / 2 >= 0 && n.y + H / 2 <= Graph.h, n.id).toBe(true)
    }
    for (const e of Graph.edges) expect(edgePath(e, ById).d).toMatch(/^M/)
  })
  it('장면 설명 목록과 지금 줄 표시', () => {
    const Html = renderToStaticMarkup(<Viz values={toValues(Config)} />)
    expect(Html).toContain('aria-current="step"')
    expect(Html).toContain(`1 / ${Graph.scenes.length}`)
    expect(Html).toContain(Graph.scenes[0].note.replace(/&/g, '&amp;').replace(/"/g, '&quot;'))
  })
})
