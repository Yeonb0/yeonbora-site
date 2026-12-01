// 커밋 스냅샷 갱신 : 배포 빌드가 얕은 clone 이어도 지난 커밋이 타임라인에 남게 한다
// pnpm timeline:commits
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { readGitLog } from '../../src/sections/timeline/commits'

const Out = fileURLToPath(new URL('../../src/sections/timeline/commits.json', import.meta.url))
const List = readGitLog()
writeFileSync(Out, JSON.stringify(List, null, 0).replace(/\},\{/g, '},\n{') + '\n')
console.log(`commits.json : ${List.length}개`)
