import { describe, expect, it } from 'vitest'
import { excerpt } from '../excerpt'

describe('excerpt', () => {
  it('마크다운 기호 · 코드 · 링크 대상을 걷어 낸다', () => {
    const Body = '# 제목\n\n**굵게** 쓴 [[개념|별칭]] 과 [링크](https://a.b) 그리고 `code`\n\n```c\nint x;\n```\n> [!note] 콜아웃\n- 항목'
    expect(excerpt(Body)).toBe('제목 굵게 쓴 별칭 과 링크 그리고 code 콜아웃 항목')
  })
  it('길면 단어 경계에서 자르고 말줄임표를 붙인다', () => {
    const Out = excerpt('가나다 '.repeat(60), 50)
    expect(Out.length).toBeLessThanOrEqual(51)
    expect(Out.endsWith('…')).toBe(true)
  })
  it('역슬래시로 이스케이프한 기호는 기호만 남긴다', () => {
    expect(excerpt('다운 1\\. 설치')).toBe('다운 1. 설치')
  })
  it('본문이 없으면 빈 문자열', () => {
    expect(excerpt(undefined)).toBe('')
  })
})
