import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Grammar } from '../../algoTheme'
import { Board, boardKeyDown } from '../Board'
import type { FrameText } from '../frame'
import { Hud } from '../Hud'
import { PointerChip } from '../PointerChip'
import { Stage } from '../Stage'
import { StepPanel } from '../StepPanel'
import { Timeline } from '../Timeline'

const T = (name: string): FrameText => ({ name, title: `${name} 제목`, body: `${name} 본문`, changes: [`${name} 바뀜`], hud: [['a', 1], ['b', 2], ['c', 3], ['d', 4]] })
const Fs = ['시작', '둘', '셋'].map(T)

describe('Stage · PointerChip', () => {
  it('stage renders with fallback width', () => {
    const Html = renderToStaticMarkup(<Stage label="x" legend={['lead', 'cand']} render={(w) => ({ h: 100, body: <g data-w={w} /> })} />)
    expect(Html).toContain('viewBox="0 0 640 100"')
    expect(Html).toContain('data-w="640"')
    expect(Html).toContain('주인공')
    expect(Html).toContain('후보')
    expect(Html).not.toContain('버려짐')
  })
  it('칩 : 이름 그대로, 주인공이면 point, 숨으면 opacity 0', () => {
    const Lead = renderToStaticMarkup(<svg><PointerChip name="mid" x={10} row={-1} top={60} bottom={100} lead shown /></svg>)
    expect(Lead).toContain('>mid<')
    expect(Lead).toContain(`stroke:${Grammar.point}`)
    const Off = renderToStaticMarkup(<svg><PointerChip name="lo" x={10} row={1} top={60} bottom={100} lead={false} shown={false} /></svg>)
    expect(Off).toContain(`stroke:${Grammar.primary}`)
    expect(Off).toContain('opacity:0')
  })
})

describe('Hud · StepPanel · Timeline', () => {
  it('HUD 값 4개', () => {
    expect(renderToStaticMarkup(<Hud items={T('x').hud} />).match(/vg-metric/g)).toHaveLength(4)
  })
  it('패널 : 몇 번째 · 제목 · 달라진 점, 재생 중 aria-live off', () => {
    const Html = renderToStaticMarkup(<StepPanel k={1} count={3} text={Fs[1]} playing controls={null} />)
    expect(Html).toContain('2 / 3 단계')
    expect(Html).toContain('<li>둘 바뀜</li>')
    expect(Html).toContain('aria-live="off"')
  })
  it('타임라인 : 버튼 수 · 지금 단계', () => {
    const Html = renderToStaticMarkup(<Timeline names={['a', 'b', 'c']} k={1} onPick={() => {}} />)
    expect(Html.match(/<button/g)).toHaveLength(3)
    expect(Html).toMatch(/class="now" aria-current="step"/)
  })
})

describe('Board', () => {
  const key = (k: string, onButton = false) => ({ key: k, target: { closest: () => (onButton ? {} : null) } as unknown as EventTarget, preventDefault: vi.fn() })
  it('← → Space 가 맞는 액션을 보낸다', () => {
    const D = vi.fn()
    boardKeyDown(key('ArrowRight'), D)
    boardKeyDown(key('ArrowLeft'), D)
    boardKeyDown(key(' '), D)
    expect(D.mock.calls.map((c) => c[0].type)).toEqual(['next', 'prev', 'toggle'])
  })
  it('board keyboard ignores Space on buttons', () => {
    const D = vi.fn()
    const E = key(' ', true)
    boardKeyDown(E, D)
    expect(D).not.toHaveBeenCalled()
    expect(E.preventDefault).not.toHaveBeenCalled()
  })
  it('다른 키는 건드리지 않는다', () => {
    const D = vi.fn()
    const E = key('a')
    boardKeyDown(E, D)
    expect(D).not.toHaveBeenCalled()
    expect(E.preventDefault).not.toHaveBeenCalled()
  })
  it('판 : 포커스 · 전환 시간 · HUD · 패널 · 타임라인', () => {
    const Html = renderToStaticMarkup(<Board label="x" frames={Fs} k={0} playing={false} dispatch={() => {}} ms={220} stage={<div className="vg-stage" />} />)
    expect(Html).toContain('tabindex="0"')
    expect(Html).toContain('--vg-ms:220ms')
    expect(Html).toContain('1 / 3 단계')
    expect(Html).toContain('aria-label="이전" title="이전" disabled=""')
    expect(Html).toContain('word-break:keep-all')
  })
})
