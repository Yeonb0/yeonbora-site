import { describe, expect, it } from 'vitest'
import { Grammar, StateName, stateLook, type StateKey } from '../algoTheme'
import { ManualMs } from '../motion'
import { contrast, Role } from '../palette'
import { frameTextProblems, type FrameText } from '../grammar/frame'

const All: StateKey[] = ['idle', 'cand', 'lead', 'queue', 'done', 'gone', 'found']

describe('문법 상태 모습', () => {
  it('주인공은 point 테두리, 찾은 칸은 point 테두리 + 확정 면', () => {
    expect(stateLook('lead').stroke).toBe(Role.point)
    expect(stateLook('found')).toMatchObject({ fill: Role.primaryDeep, stroke: Role.point })
    expect(stateLook('done')).toMatchObject({ fill: Role.primaryDeep, stroke: Role.primary, text: Role.fg })
  })
  it('대기열은 남색 점선, 버려짐은 0.3', () => {
    expect(stateLook('queue')).toMatchObject({ stroke: Role.navyPoint, text: Role.navyText })
    expect(stateLook('queue').dash).toBeTruthy()
    expect(stateLook('gone').opacity).toBe(0.3)
  })
  it('글자 대비 4.5 이상 (버려짐 제외)', () => {
    for (const s of All) {
      if (s === 'gone' || s === 'idle') continue
      const L = stateLook(s)
      const Under = s === 'done' || s === 'found' ? Role.primaryDeep : Role.bg
      expect(contrast(L.text, Under), s).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('상태 이름 · 판 토큰 · 수동 단계 시간', () => {
    expect(StateName.lead).toBe('주인공')
    expect(Grammar.bg).toBe(Role.bg)
    expect(Grammar.outline).toBe(1.2)
    expect(ManualMs).toBe(220)
  })
})

describe('FrameText 검사', () => {
  const Ok: FrameText = { name: '시작', title: '제목', body: '본문', changes: ['lo : 0'], hud: [['a', 1], ['b', 2], ['c', 3]] }
  it('맞는 단계는 문제 없음', () => {
    expect(frameTextProblems(Ok)).toEqual([])
  })
  it('9자 이름 · hud 2개 · 빈 본문을 잡는다', () => {
    expect(frameTextProblems({ ...Ok, name: '아홉글자짜리이름임' })).toHaveLength(1)
    expect(frameTextProblems({ ...Ok, hud: [['a', 1], ['b', 2]] })).toHaveLength(1)
    expect(frameTextProblems({ ...Ok, body: '' })).toHaveLength(1)
  })
})
