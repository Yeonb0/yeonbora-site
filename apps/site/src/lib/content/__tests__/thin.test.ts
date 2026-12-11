import { describe, expect, it } from 'vitest'
import { isThin } from '../thin'
import { pageHref } from '../page-href'

describe('isThin', () => {
  it('본문이 비었거나 주석뿐이면 얇은 노트', () => {
    expect(isThin('')).toBe(true)
    expect(isThin(undefined)).toBe(true)
    expect(isThin('%% check : 원문 확인 필요 %%\n')).toBe(true)
  })

  it('짧은 목록 한두 줄은 얇은 노트', () => {
    expect(isThin('- 언제든 배포할 수 있게\n- [[AWS]] 로 내보내기')).toBe(true)
  })

  it('글자가 충분하면 얇지 않다', () => {
    expect(isThin('가비지 컬렉션은 더 이상 쓰지 않는 메모리를 런타임이 찾아서 돌려받는 일이다. 세대 구분으로 짧게 사는 객체를 빨리 치운다.')).toBe(false)
  })

  it('코드 · 수식 · 그림 · 시각화가 있으면 짧아도 얇지 않다', () => {
    expect(isThin('```c\nint x;\n```')).toBe(false)
    expect(isThin('$$a^2$$')).toBe(false)
    expect(isThin('![[그림.png]]')).toBe(false)
    expect(isThin('```viz bfs\n```')).toBe(false)
  })
})

describe('pageHref', () => {
  it('글 주소 끝에 / 를 붙인다', () => {
    expect(pageHref('/wiki/cd')).toBe('/wiki/cd/')
    expect(pageHref('/posts/proxy')).toBe('/posts/proxy/')
  })

  it('# · ? 앞에 / 를 넣는다', () => {
    expect(pageHref('/wiki/가비지-컬렉션#세대-구분')).toBe('/wiki/가비지-컬렉션/#세대-구분')
    expect(pageHref('/wiki/x?topic=aws')).toBe('/wiki/x/?topic=aws')
  })

  it('이미 / 로 끝나거나 파일 · 바깥 · 같은 쪽 주소는 그대로', () => {
    expect(pageHref('/posts/')).toBe('/posts/')
    expect(pageHref('/posts/#f=os')).toBe('/posts/#f=os')
    expect(pageHref('/wiki-graph.json')).toBe('/wiki-graph.json')
    expect(pageHref('https://example.com/a')).toBe('https://example.com/a')
    expect(pageHref('#제목')).toBe('#제목')
  })
})
