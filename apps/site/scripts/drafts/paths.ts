// 글 경로 도우미 (collect · viz/backlog 가 서로 불러오지 않게 따로 둔다)
import { join } from 'node:path'

export const postFile = (siteDir: string, post: string) => join(siteDir, 'src/content', `${post}.md`)
