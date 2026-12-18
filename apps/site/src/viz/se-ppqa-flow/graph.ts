// PPQA (software-engineering-10 "Process and Product Quality Assurance") : 치팅 페이퍼 p04 손그림 배치 그대로
// 위 1.1 · 1.2 → Reports & Records ← 2.2 (아래), 2.1 ↔ Reports & Records, 2.1 → SH (왼쪽)
// 애매한 곳 : 2.1 과 Reports & Records 사이 화살표는 위 · 아래 두 획이라 양쪽 화살표로 읽었다
import type { FlowGraph, FlowNode } from '../flow-graph'

const sp = (id: string, x: number, y: number): FlowNode => ({ id: `s${id.replace('.', '')}`, x, y, w: 56, h: 30, label: id })

export const Graph: FlowGraph = {
  w: 420,
  h: 230,
  nodes: [
    sp('1.1', 170, 34),
    sp('1.2', 290, 34),
    { id: 'rr', x: 245, y: 112, w: 230, h: 40, label: 'Reports & Records', kind: 'data' },
    { id: 'sh', x: 60, y: 192, w: 64, label: 'SH', kind: 'actor' },
    sp('2.1', 190, 192),
    sp('2.2', 320, 192),
  ],
  edges: [
    { id: 'p1', from: 's11', to: 'rr' },
    { id: 'p2', from: 's12', to: 'rr' },
    { id: 'p4', from: 's22', to: 'rr' },
    { id: 'p3', from: 's21', to: 'rr', both: true },
    { id: 'p5', from: 's21', to: 'sh' },
  ],
  scenes: [
    { note: '1.1 프로세스 · 1.2 산출물과 서비스를 객관적으로 평가 → 보고서 · 기록 (Reports & Records)', on: ['s11', 's12', 'p1', 'p2', 'rr'] },
    { note: '2.2 기록 수립 → 보고서 · 기록', on: ['s22', 'p4', 'rr'] },
    { note: '2.1 부적합 이슈를 알리고 해결 : 보고서 · 기록과 이어지고 이해관계자 (SH) 에게', on: ['rr', 'p3', 's21', 'p5', 'sh'], focus: 's21' },
  ],
}
