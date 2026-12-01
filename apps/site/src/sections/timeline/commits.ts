// 커밋 기록 : 빌드할 때 git log 를 읽는다
// 배포 빌드는 얕은 clone 일 수 있어서, 저장해 둔 스냅샷 (commits.json) 과 합친다. 스냅샷은 pnpm timeline:commits 로 갱신
import { execFileSync } from 'node:child_process'
import Snapshot from './commits.json'

export interface Commit {
  hash: string
  // YYYY-MM-DD (한국 시간)
  date: string
  subject: string
}

export const Repo = 'https://github.com/Yeonb0/yeonbora-site'
export const commitHref = (hash: string) => `${Repo}/commit/${hash}`

const Sep = '\x1f'

export const parseLog = (out: string): Commit[] =>
  out
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [hash, date, subject] = line.split(Sep)
      return { hash, date, subject }
    })
    .filter((c) => c.hash && /^\d{4}-\d{2}-\d{2}$/.test(c.date))

export const readGitLog = (): Commit[] => {
  try {
    const Out = execFileSync('git', ['log', `--format=%H${Sep}%ad${Sep}%s`, '--date=format-local:%Y-%m-%d'], {
      encoding: 'utf8',
      env: { ...process.env, TZ: 'Asia/Seoul' },
      maxBuffer: 32 * 1024 * 1024,
    })
    return parseLog(Out)
  } catch {
    return []
  }
}

// git log 와 스냅샷을 해시로 합친다 : 새 것부터
export const mergeCommits = (...lists: Commit[][]): Commit[] => {
  const ByHash = new Map<string, Commit>()
  for (const List of lists) for (const C of List) if (!ByHash.has(C.hash)) ByHash.set(C.hash, C)
  return [...ByHash.values()].sort((a, b) => b.date.localeCompare(a.date))
}

export const readCommits = (): Commit[] => mergeCommits(readGitLog(), Snapshot as Commit[])
