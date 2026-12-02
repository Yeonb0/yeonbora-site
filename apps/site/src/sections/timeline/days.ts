// 타임라인 데이터 : 커밋 · 블로그 글 · 위키 노트를 날짜별로 묶고, 하루마다 한 일을 몇 줄로 요약한다
import { cleanTitle } from '../posts/desk'

// c : 커밋, b : 블로그 글, w : 위키 노트 (화면에서도 이 순서로 보인다)
export type Kind = 'c' | 'b' | 'w'
export const Kinds: Kind[] = ['c', 'b', 'w']

export interface Entry {
  kind: Kind
  // YYYY-MM-DD (한국 시간)
  date: string
  title: string
  href?: string
  topic?: string
  series?: string
}

export interface Item {
  title: string
  href?: string
}

// 요약 한 줄 : 「」 로 감싼 부분은 화면에서 굵게 보인다. sub 는 줄 끝에 작게 붙는 시리즈 · 주제 이름
export interface SumLine {
  kind: Kind
  text: string
  sub?: string
}

export interface Day {
  date: string
  items: Record<Kind, Item[]>
  lines: SumLine[]
}

// 직접 쓴 하루 요약 : 커밋 날처럼 자동 요약으로는 부족한 날에 쓴다. 있으면 그날 커밋 자동 요약을 대신한다
export type Notes = Record<string, { text: string; sub?: string }[]>

// 하루에 보이는 요약 줄 수 : 위키는 늘 한 줄, 블로그 시리즈가 넘치면 한 줄로 묶는다
export const MaxLines = 4

const TopicNames: Record<string, string> = {
  algorithm: '알고리즘',
  boj: 'BOJ',
  'c-cpp': 'C / C++',
  calculus: '미적분학',
  'computer-architecture': '컴퓨터 구조',
  'computer-graphics': '컴퓨터 그래픽스',
  'computer-system': '컴퓨터 시스템',
  'data-structure': '자료구조',
  devlog: '개발일지',
  'discrete-math': '이산수학',
  git: 'Git',
  java: 'Java',
  'linear-algebra': '선형대수학',
  ml: '머신러닝',
  network: '네트워크',
  'operation-system': '운영체제',
  os: '운영체제',
  'programming-language': '프로그래밍 언어',
  web: '웹',
  aws: 'AWS',
  database: '데이터베이스',
  devops: 'DevOps',
  etc: '기타',
  python: 'Python',
  se: '소프트웨어공학',
  security: '보안',
  server: '서버',
  spring: 'Spring',
  system: '시스템',
}
export const topicLabel = (topic?: string): string => (topic ? (TopicNames[topic] ?? topic) : '')

// 커밋 범위 (괄호 안) 별 문장 : 직접 쓴 요약이 없는 날에 쓴다
const ScopeLines: Record<string, string> = {
  'migrate(notion)': 'Notion 글을 옮겼다',
  'migrate(jekyll)': '깃블로그 글을 옮겼다',
  'migrate(tistory)': '티스토리 글을 옮겼다',
  'migrate(obsidian)': '옵시디언 노트를 옮겼다',
  'migrate(goodnotes)': 'GoodNotes 필기를 옮겼다',
}
const ScopeNames: Record<string, string> = {
  hub: '허브',
  school: '학교 방',
  computer: '컴퓨터 방',
  philosophy: '철학 방',
  religion: '종교학 방',
  algo: '알고리즘 방',
  projects: '프로젝트 방',
  games: '프로젝트 방',
  posts: '기술 블로그',
  humanities: '인문 블로그',
  wiki: '위키',
  profile: '프로필',
  timeline: '타임라인',
  drafts: '시안 작업대',
  viz: '시각화',
  content: '콘텐츠',
  migrate: '글 옮기기',
  'layered-wiki': 'Layered Wiki',
  devlog: '개발일지',
}

// 커밋 제목 "type(scope) : 내용" 에서 type 과 scope 를 뗀다
export const parseCommit = (subject: string): { type?: string; scope?: string } => {
  const M = subject.match(/^([a-z]+)(?:\(([^)]+)\))?\s*:/)
  if (!M) return {}
  return { type: M[1], scope: M[2]?.split(',')[0].trim() }
}

const isMerge = (subject: string) => /^Merge (pull request|branch)/.test(subject)

// 직접 쓴 요약이 없는 커밋 날 : 범위별로 묶어 많은 순서로 두 줄까지
export const commitLines = (subjects: string[]): SumLine[] => {
  const Real = subjects.filter((s) => !isMerge(s))
  const Groups = new Map<string, number>()
  for (const S of Real) {
    const { type, scope } = parseCommit(S)
    const Key = type && scope && ScopeLines[`${type}(${scope})`] ? `${type}(${scope})` : scope && ScopeNames[scope] ? scope : ''
    if (Key) Groups.set(Key, (Groups.get(Key) ?? 0) + 1)
  }
  const Lines: SumLine[] = [...Groups]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([Key, N]) => ({ kind: 'c', text: ScopeLines[Key] ?? `${ScopeNames[Key]} 작업을 했다`, sub: `커밋 ${N}개` }))
  return Lines.length ? Lines : [{ kind: 'c', text: `커밋 ${subjects.length}개를 남겼다` }]
}

const short = (title: string) => cleanTitle(title).trim()

export const postLines = (posts: Entry[]): SumLine[] => {
  const Lines: SumLine[] = []
  const Boj = posts.filter((p) => p.topic === 'boj')
  if (Boj.length === 1) Lines.push({ kind: 'b', text: `「${short(Boj[0].title)}」 풀이를 남겼다`, sub: 'BOJ' })
  else if (Boj.length > 1) Lines.push({ kind: 'b', text: `문제 ${Boj.length}개를 풀고 풀이를 남겼다`, sub: 'BOJ' })
  // 나머지는 시리즈 (없으면 주제) 마다 한 줄
  const Groups = new Map<string, Entry[]>()
  for (const P of posts.filter((p) => p.topic !== 'boj')) {
    const Key = P.series || topicLabel(P.topic) || '글'
    Groups.set(Key, [...(Groups.get(Key) ?? []), P])
  }
  for (const [Name, List] of Groups) {
    const First = short(List[0].title)
    Lines.push({ kind: 'b', text: List.length === 1 ? `「${First}」 글을 썼다` : `「${First}」 외 ${List.length - 1}편을 정리했다`, sub: Name })
  }
  return Lines
}

// 이름 몇 개를 " · " 로 잇고, 넘치면 "외 n개" 를 붙인다
const names = (list: string[], unit: string, show = 2) =>
  list.length <= show ? list.join(' · ') : `${list.slice(0, show).join(' · ')} 외 ${list.length - show}개 ${unit}`

// 위키는 늘 한 줄 : 노트 수 + 많은 주제 두 개
export const wikiLines = (notes: Entry[]): SumLine[] => {
  if (!notes.length) return []
  if (notes.length === 1) return [{ kind: 'w', text: `「${notes[0].title}」 노트를 더했다`, sub: topicLabel(notes[0].topic) || undefined }]
  const Count = new Map<string, number>()
  for (const N of notes) {
    const Key = topicLabel(N.topic) || '위키'
    Count.set(Key, (Count.get(Key) ?? 0) + 1)
  }
  const Topics = [...Count].sort((a, b) => b[1] - a[1]).map(([Name]) => Name)
  return [{ kind: 'w', text: `노트 ${notes.length}개를 더했다`, sub: names(Topics, '주제') }]
}

export const summarize = (date: string, entries: Entry[], notes: Notes = {}): SumLine[] => {
  const Of = (k: Kind) => entries.filter((e) => e.kind === k)
  const Commits = Of('c')
  const Posts = Of('b')
  const CommitPart: SumLine[] = notes[date]?.map((n) => ({ kind: 'c' as const, ...n })) ?? (Commits.length ? commitLines(Commits.map((c) => c.title)) : [])
  const WikiPart = wikiLines(Of('w'))
  let PostPart = postLines(Posts)
  // 블로그 줄이 남은 자리보다 많으면, 넘치는 시리즈를 "글 n편을 더 정리했다" 한 줄로 묶는다
  const Room = Math.max(1, MaxLines - CommitPart.length - WikiPart.length)
  if (PostPart.length > Room) {
    if (Room === 1) {
      const Series = PostPart.map((l) => l.sub ?? '').filter(Boolean)
      PostPart = [{ kind: 'b', text: `글 ${Posts.length}편을 썼다`, sub: names(Series, '시리즈') }]
    } else {
      const Keep = PostPart.slice(0, Room - 1)
      const Rest = PostPart.slice(Room - 1).map((l) => l.sub ?? '').filter(Boolean)
      const Shown = new Set(Keep.map((l) => l.sub))
      const RestCount = Posts.filter((p) => !Shown.has(p.topic === 'boj' ? 'BOJ' : p.series || topicLabel(p.topic) || '글')).length
      PostPart = [...Keep, { kind: 'b', text: `글 ${RestCount}편을 더 정리했다`, sub: names(Rest, '시리즈') }]
    }
  }
  return [...CommitPart, ...PostPart, ...WikiPart]
}

// 기록이 있는 날만, 오래된 날부터
export const buildDays = (entries: Entry[], notes: Notes = {}): Day[] => {
  const ByDate = new Map<string, Entry[]>()
  for (const E of entries) ByDate.set(E.date, [...(ByDate.get(E.date) ?? []), E])
  return [...ByDate.keys()].sort().map((date) => {
    const List = ByDate.get(date)!
    const items = { c: [], b: [], w: [] } as Record<Kind, Item[]>
    for (const E of List) items[E.kind].push(E.href ? { title: E.title, href: E.href } : { title: E.title })
    return { date, items, lines: summarize(date, List, notes) }
  })
}
