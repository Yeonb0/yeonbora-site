// 학교 방 책 → 기술 블로그 : posts frontmatter 의 course (= data.ts 의 과목 이름) 로 그 과목 글이 모인 폴더 · 시리즈를 찾는다
// 과목 페이지가 생기면 이 함수만 바꾼다
import { folderOf, toHash } from '../posts/desk'

export interface CoursePost {
  course?: string
  field: string
  topic?: string
  series?: string
}

// 가장 많이 나온 값, 같은 수면 이름 순서로 앞선 값
const most = (Values: string[]): string | undefined => {
  const Count = new Map<string, number>()
  for (const v of Values) Count.set(v, (Count.get(v) ?? 0) + 1)
  return [...Count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0]
}

export const courseBlogLinks = (Posts: CoursePost[]): Record<string, string> => {
  // 기술 블로그에는 컴퓨터 글만 놓인다 (pages/posts/index.astro)
  const ByCourse = new Map<string, CoursePost[]>()
  for (const p of Posts) {
    if (!p.course || p.field !== 'computer') continue
    ByCourse.set(p.course, [...(ByCourse.get(p.course) ?? []), p])
  }
  const Links: Record<string, string> = {}
  for (const [Course, Ps] of ByCourse) {
    const Folder = most(Ps.map((p) => folderOf(p.topic)))!
    const Book = most(Ps.filter((p) => folderOf(p.topic) === Folder && p.series).map((p) => p.series!))
    Links[Course] = `/posts/${toHash(Folder, Book ?? null)}`
  }
  return Links
}
