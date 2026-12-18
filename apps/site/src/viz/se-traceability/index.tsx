// 양방향 추적성 (Forward · Backward) : 상자 · 화살표 · 장면은 graph.ts, 그리는 것은 흐름도 엔진 (../flow-graph)
import { FlowGraphViz } from '../flow-graph'
import type { VizProps } from '../types'
import { Graph } from './graph'

export default function Viz({ values }: VizProps) {
  return <FlowGraphViz graph={Graph} values={values} />
}
