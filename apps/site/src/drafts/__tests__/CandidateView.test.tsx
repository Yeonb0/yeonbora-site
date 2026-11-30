// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CandidateBar, CandidateView } from '../CandidateView'
import { candidateEdit } from '../edits'

// virtual:drafts-viz 는 묶음 빌드에서만 있다
vi.mock('../VizView', () => ({ VizView: () => null }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const mount = (el: React.ReactElement) => {
  const Div = document.createElement('div')
  document.body.append(Div)
  act(() => createRoot(Div).render(el))
  return Div
}

const click = (D: HTMLElement, text: string) => {
  const B = [...D.querySelectorAll('button')].find((b) => b.textContent === text)!
  act(() => B.click())
}

const Post = {
  path: 'p',
  title: 't',
  markdown: '첫 문단\n\n둘째 문단',
  html: '<p data-block="0">첫 문단</p><p data-block="1">둘째 문단</p>',
  Blocks: [
    { text: '첫 문단', start: 0, end: 4 },
    { text: '둘째 문단', start: 6, end: 11 },
  ],
} as never

const Cand = { id: 'net-0001', post: 'p', title: 't', block: 1, reason: '창이 글로만', idea: '창 그림' }

describe('CandidateView', () => {
  const Scroll = vi.fn()
  beforeEach(() => {
    document.body.innerHTML = ''
    Scroll.mockClear()
    Element.prototype.scrollIntoView = Scroll
  })

  it('focuses the candidate block and shows reason and idea', () => {
    const D = mount(<CandidateView cand={Cand} post={Post} />)
    expect(D.querySelector('[data-block="1"]')!.classList.contains('candidate-focus')).toBe(true)
    expect(D.querySelector('[data-block="0"]')!.classList.contains('candidate-focus')).toBe(false)
    expect(Scroll).toHaveBeenCalledWith({ block: 'center' })
    expect(D.textContent).toContain('창이 글로만')
    expect(D.textContent).toContain('창 그림')
  })

  it('a focus index without a matching block highlights nothing and does not throw', () => {
    const D = mount(<CandidateView cand={{ ...Cand, block: 9 }} post={Post} />)
    expect(D.querySelectorAll('.candidate-focus')).toHaveLength(0)
    expect(Scroll).not.toHaveBeenCalled()
  })
})

describe('CandidateBar', () => {
  it('reports choice and shows next', () => {
    const Choose = vi.fn()
    const D = mount(<CandidateBar canWrite onChoose={Choose} onNext={() => {}} />)
    click(D, '만들기')
    expect(Choose).toHaveBeenCalledWith('build', '')
    expect(D.textContent).toContain('다음 후보')
  })

  it('sends skip with the trimmed memo', () => {
    const Choose = vi.fn()
    const D = mount(<CandidateBar canWrite onChoose={Choose} />)
    const T = D.querySelector('textarea')!
    const Set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
    act(() => {
      Set.call(T, ' 너무 단순 ')
      T.dispatchEvent(new Event('input', { bubbles: true }))
    })
    click(D, '건너뛰기')
    expect(Choose).toHaveBeenCalledWith('skip', '너무 단순')
  })

  it('hides next without onNext and shows current choice pressed', () => {
    const D = mount(<CandidateBar canWrite current={candidateEdit('net-0001', 'skip', '메모')} onChoose={() => {}} />)
    expect(D.textContent).not.toContain('다음 후보')
    const Pressed = [...D.querySelectorAll('button[aria-pressed="true"]')].map((b) => b.textContent)
    expect(Pressed).toEqual(['건너뛰기'])
    expect(D.textContent).toContain('메모')
  })

  it('disables buttons when not writable', () => {
    const D = mount(<CandidateBar canWrite={false} onChoose={() => {}} />)
    expect([...D.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === '만들기')!.disabled).toBe(true)
  })
})
