// PPQA 흐름 (1.1 · 1.2 → Reports & Records ← 2.2, 2.1 → SH) : 상자 · 화살표 · 장면은 graph.ts, 그리는 것은 흐름도 엔진 (../flow-graph)
import { FlowGraphViz } from '../flow-graph'
import type { VizProps } from '../types'
import { Graph } from './graph'

export default function Viz({ values }: VizProps) {
  return <FlowGraphViz graph={Graph} values={values} />
}
