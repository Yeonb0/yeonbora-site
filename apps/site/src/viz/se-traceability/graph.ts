// 양방향 추적성 (software-engineering-9 "SP 1.4") : Forward 는 상자 위 활로 오른쪽, Backward 는 상자 아래 활로 출처까지
import type { FlowGraph } from '../flow-graph'

const Y = 105
export const Graph: FlowGraph = {
  w: 470,
  h: 210,
  nodes: [
    { id: 'src', x: 44, y: Y, w: 68, label: '출처' },
    { id: 'req', x: 140, y: Y, w: 84, label: '요구사항' },
    { id: 'des', x: 238, y: Y, w: 68, label: '설계' },
    { id: 'imp', x: 332, y: Y, w: 68, label: '구현' },
    { id: 'tst', x: 426, y: Y, w: 68, label: '테스트' },
  ],
  edges: [
    { id: 'f1', from: 'req', to: 'des', side: 'top', bend: 22 },
    { id: 'f2', from: 'des', to: 'imp', side: 'top', bend: 22, label: 'Forward', labelAt: [0, -10] },
    { id: 'f3', from: 'imp', to: 'tst', side: 'top', bend: 22 },
    { id: 'b1', from: 'tst', to: 'imp', side: 'bottom', bend: 22 },
    { id: 'b2', from: 'imp', to: 'des', side: 'bottom', bend: 22, label: 'Backward', labelAt: [0, 12] },
    { id: 'b3', from: 'des', to: 'req', side: 'bottom', bend: 22 },
    { id: 'b4', from: 'req', to: 'src', side: 'bottom', bend: 22 },
  ],
  scenes: [
    { note: '순방향 (Forward) : 요구사항 → 설계 → 구현 → 테스트', on: ['req', 'f1', 'des', 'f2', 'imp', 'f3', 'tst'] },
    { note: '역방향 (Backward) : 테스트 → 구현 → 설계 → 요구사항 → 출처', on: ['tst', 'b1', 'imp', 'b2', 'des', 'b3', 'req', 'b4', 'src'] },
    { note: '요구 변경이 프로젝트 활동 · 산출물에 주는 영향을 평가할 때 특히 필요', on: ['req', 'f1', 'des', 'f2', 'imp', 'f3', 'tst'], focus: 'req' },
  ],
}
