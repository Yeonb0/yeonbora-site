// MA (software-engineering-10 "Measurement and Analysis") : 치팅 페이퍼 p04 손그림 배치 그대로
// 위 줄 SP 1.1 ~ 1.4, 가운데 줄 Info needs · Measurement Objectives · repository · Results · Info needs, 아래 줄 SP 2.1 ~ 2.4
// 애매한 곳 : 1.2 와 Objectives · repository 사이 X 자 화살표는 "1.2 → repository", "Objectives ↔ 1.3" 으로 읽었다 (사진으로 확실하지 않음)
// 1.4 · 2.1 은 손그림에 화살표가 없어 상자만 둔다
import type { FlowGraph, FlowNode } from '../flow-graph'

const Top = 36
const Mid = 124
const Bottom = 212
const sp = (id: string, x: number, y: number): FlowNode => ({ id: `s${id.replace('.', '')}`, x, y, w: 56, h: 30, label: id })

export const Graph: FlowGraph = {
  w: 580,
  h: 240,
  nodes: [
    { id: 'info1', x: 45, y: Mid, w: 80, label: 'Info needs', kind: 'actor' },
    { id: 'obj', x: 170, y: Mid, w: 124, h: 44, label: 'Measurement\nObjectives', kind: 'data' },
    { id: 'repo', x: 310, y: Mid, w: 124, h: 44, label: 'Measurement\nrepository', kind: 'data' },
    { id: 'res', x: 445, y: Mid, w: 116, h: 44, label: 'Measurement\nResults', kind: 'data' },
    { id: 'info2', x: 541, y: Mid, w: 70, h: 44, label: 'Info\nneeds', kind: 'actor' },
    sp('1.1', 45, Top),
    sp('1.2', 170, Top),
    sp('1.3', 310, Top),
    sp('1.4', 445, Top),
    sp('2.1', 170, Bottom),
    sp('2.2', 310, Bottom),
    sp('2.3', 445, Bottom),
    sp('2.4', 541, Bottom),
  ],
  edges: [
    { id: 'm1', from: 'info1', to: 's11' },
    { id: 'm2', from: 's11', to: 'obj' },
    { id: 'm3', from: 'obj', to: 's12' },
    { id: 'm4', from: 's12', to: 'repo' },
    { id: 'm5', from: 'obj', to: 's13', both: true },
    { id: 'm6', from: 's13', to: 'repo', both: true },
    { id: 'm7', from: 'repo', to: 's22' },
    { id: 'm8', from: 's22', to: 'res' },
    { id: 'm9', from: 's23', to: 'res' },
    { id: 'm10', from: 's24', to: 'res' },
    { id: 'm11', from: 's24', to: 'info2' },
  ],
  scenes: [
    { note: '정보 요구 (Info needs) → 1.1 측정 목표 수립 → 측정 목표', on: ['info1', 'm1', 's11', 'm2', 'obj'] },
    { note: '측정 목표 → 1.2 측정 지표 명시 → 측정 저장소', on: ['obj', 'm3', 's12', 'm4', 'repo'] },
    { note: '측정 목표 ↔ 1.3 데이터 수집 · 저장 절차 명시 ↔ 측정 저장소', on: ['obj', 'm5', 's13', 'm6', 'repo'], focus: 's13' },
    { note: '측정 저장소 → 2.2 측정 데이터 분석 → 측정 결과', on: ['repo', 'm7', 's22', 'm8', 'res'] },
    { note: '2.3 데이터 · 결과 저장 → 측정 결과', on: ['s23', 'm9', 'res'] },
    { note: '2.4 결과 전달 : 측정 결과와 이어지고 정보 요구로', on: ['res', 'm10', 's24', 'm11', 'info2'], focus: 's24' },
  ],
}
