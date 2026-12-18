// PPQA (software-engineering-10 "Process and Product Quality Assurance") 의 흐름 줄 : 1.1 · 1.2 → Reports & Records ← 2.2, 2.1 → SH
import type { FlowGraph } from '../flow-graph'

export const Graph: FlowGraph = {
  w: 470,
  h: 230,
  nodes: [
    { id: 'p11', x: 88, y: 42, w: 150, h: 44, label: '1.1 Evaluate\nProcesses' },
    { id: 'p12', x: 88, y: 132, w: 150, h: 44, label: '1.2 Evaluate Work\nProducts & Services' },
    { id: 'rr', x: 270, y: 87, w: 140, h: 44, label: 'Reports\n& Records', kind: 'data' },
    { id: 'p22', x: 418, y: 87, w: 90, h: 44, label: '2.2 Establish\nRecords' },
    { id: 'p21', x: 270, y: 192, w: 170, h: 44, label: '2.1 Communicate &\nResolve Noncompliance' },
    { id: 'sh', x: 418, y: 192, w: 70, label: 'SH', kind: 'actor' },
  ],
  edges: [
    { id: 'e1', from: 'p11', to: 'rr' },
    { id: 'e2', from: 'p12', to: 'rr' },
    { id: 'e3', from: 'p22', to: 'rr' },
    { id: 'e4', from: 'p21', to: 'sh' },
  ],
  scenes: [
    { note: '1.1 Objectively Evaluate Processes · 1.2 Objectively Evaluate Work Products & Services → Reports & Records', on: ['p11', 'p12', 'e1', 'e2', 'rr'] },
    { note: '2.2 Establish Records → Reports & Records', on: ['p22', 'e3', 'rr'] },
    { note: '2.1 Communicate & Resolve Noncompliance Issues → SH', on: ['p21', 'e4', 'sh'] },
  ],
}
