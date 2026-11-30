import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { describe, expect, it } from 'vitest'
import { courseBlogLinks, type CoursePost } from '../blog-links'
import { Years } from '../data'
import { folderView, parseHash } from '../../posts/desk'

const post = (course: string, topic: string, series?: string, field = 'computer'): CoursePost => ({ course, topic, series, field })

describe('courseBlogLinks', () => {
  it('글이 가장 많은 폴더, 그 안에서 가장 많은 시리즈로 간다', () => {
    const Links = courseBlogLinks([post('컴퓨터네트워크', 'network', '컴퓨터 네트워크'), post('컴퓨터네트워크', 'network', '컴퓨터 네트워크'), post('컴퓨터네트워크', 'web', 'HTML')])
    expect(Links).toEqual({ 컴퓨터네트워크: '/posts/#network/%EC%BB%B4%ED%93%A8%ED%84%B0%20%EB%84%A4%ED%8A%B8%EC%9B%8C%ED%81%AC' })
  })

  it('시리즈가 없으면 폴더만 연다', () => {
    expect(courseBlogLinks([post('이산구조', 'discrete-math')])).toEqual({ 이산구조: '/posts/#math' })
  })

  it('블로그에 없는 글 (computer 밖) 과 과목 없는 글은 뺀다', () => {
    expect(courseBlogLinks([post('칸트철학', 'kant', undefined, 'philosophy'), { field: 'computer', topic: 'os' }])).toEqual({})
  })

  it('폴더 · 시리즈가 같은 수면 이름 순서로 고른다', () => {
    const Links = courseBlogLinks([post('자료구조', 'data-structure', 'B'), post('자료구조', 'data-structure', 'A')])
    expect(parseHash(Links['자료구조'].slice('/posts/'.length)).book).toBe('A')
  })
})

// 실제 글 : posts frontmatter 를 그대로 읽어 학교 방 과목과 맞춰 본다
const Root = join(__dirname, '../../../content/posts')
const Real: CoursePost[] = readdirSync(Root, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.md'))
  .map((f) => parse(readFileSync(join(Root, f), 'utf8').split(/^---$/m)[1]) as CoursePost)

describe('학교 방 책 → 기술 블로그 (실제 글)', () => {
  const Links = courseBlogLinks(Real)
  const Names = new Set(Years.flatMap((y) => y.courses))

  it('주소가 붙는 과목은 모두 학교 방에 있는 책', () => {
    for (const Name of Object.keys(Links)) expect(Names.has(Name), Name).toBe(true)
  })

  it('주소가 블로그의 그 폴더 · 시리즈로 열린다', () => {
    const Desk = Real.filter((p) => p.field === 'computer').map((p, i) => ({ id: String(i), title: '', date: '', topic: p.topic, series: p.series, tags: [], summary: '' }))
    for (const [Name, Href] of Object.entries(Links)) {
      const { folder, book } = parseHash(Href.slice('/posts/'.length))
      const View = folderView(Desk, folder, book)
      expect(View.count, Name).toBeGreaterThan(0)
      if (book) expect(View.book, Name).toBe(book)
    }
  })

  it('운영체제는 교재 시리즈로 간다', () => {
    expect(parseHash(Links['운영체제'].slice('/posts/'.length))).toEqual({ folder: 'os', book: '운영체제 : 아주 쉬운 세 가지 이야기' })
  })
})
