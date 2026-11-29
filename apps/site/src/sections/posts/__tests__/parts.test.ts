import { describe, expect, it } from 'vitest'
import { initials } from '../parts'

describe('initials (책 아이콘 이름)', () => {
  it('단어 첫 글자를 잇는다', () => {
    expect(initials('알고리즘 설계와 분석')).toBe('알설분')
    expect(initials('프로그래밍 언어')).toBe('프언')
  })

  it('정해 둔 이름이 있으면 그 이름을 쓴다', () => {
    expect(initials('운영체제 : 아주 쉬운 세 가지 이야기')).toBe('OS')
  })
})
