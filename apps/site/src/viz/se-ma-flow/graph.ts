// MA (software-engineering-10 "Measurement and Analysis") 의 흐름 줄을 고리로 :
// Info needs → 1.1 → Measurement Objectives ↔ 1.2 · 1.3 → Measurement repository → 2.2 → Measurement Results → 2.4 → Info needs
import type { FlowGraph } from '../flow-graph'

const Top = 52
const Bottom = 196
export const Graph: FlowGraph = {
  w: 510,
  h: 250,
  nodes: [
    { id: 'info', x: 52, y: Top, w: 84, label: 'Info needs', kind: 'actor' },
    { id: 's11', x: 175, y: Top, w: 114, h: 44, label: '1.1 Establish\nObjectives' },
    { id: 'obj', x: 315, y: Top, w: 124, h: 44, label: 'Measurement\nObjectives', kind: 'data', tag: '(2.1)' },
    { id: 's123', x: 451, y: Top, w: 100, h: 44, label: '1.2 · 1.3\nSpecify' },
    { id: 'repo', x: 451, y: Bottom, w: 100, h: 44, label: 'Measurement\nrepository', kind: 'data' },
    { id: 's22', x: 315, y: Bottom, w: 110, label: '2.2 Analyze' },
    { id: 'res', x: 175, y: Bottom, w: 124, h: 44, label: 'Measurement\nResults', kind: 'data', tag: '(1.4 · 2.3)' },
    { id: 's24', x: 52, y: Bottom, w: 92, h: 44, label: '2.4\nCommunicate' },
  ],
  edges: [
    { id: 'a1', from: 'info', to: 's11' },
    { id: 'a2', from: 's11', to: 'obj' },
    { id: 'a3', from: 'obj', to: 's123', both: true },
    { id: 'a4', from: 's123', to: 'repo' },
    { id: 'a5', from: 'repo', to: 's22' },
    { id: 'a6', from: 's22', to: 'res' },
    { id: 'a7', from: 'res', to: 's24' },
    { id: 'a8', from: 's24', to: 'info' },
  ],
  scenes: [
    { note: 'Info needs → 1.1 Establish Measurement Objectives → Measurement Objectives', on: ['info', 'a1', 's11', 'a2', 'obj'] },
    { note: 'Measurement Objectives ↔ 1.2 Specify Measures · 1.3 Specify Data Collection and Storage Procedures', on: ['obj', 'a3', 's123'] },
    { note: '1.2 · 1.3 → Measurement repository', on: ['s123', 'a4', 'repo'] },
    { note: 'Measurement repository → 2.2 Analyze Measurement Data → Measurement Results', on: ['repo', 'a5', 's22', 'a6', 'res'] },
    { note: 'Measurement Results → 2.4 Communicate Results → Info needs', on: ['res', 'a7', 's24', 'a8', 'info'] },
  ],
}
