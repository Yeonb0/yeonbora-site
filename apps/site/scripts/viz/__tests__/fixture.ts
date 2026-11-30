// 시각화 후보 테스트용 : Go-Back-N 위키 글과 후보 도우미
import type { Candidate } from '../backlog'

export const P = 'wiki/computer/컴퓨터 네트워크/Data Link Layer/Go-Back-N'

export const C = (o: Partial<Candidate>): Candidate => ({
  id: 'net-0001',
  area: 'wiki/computer/컴퓨터 네트워크',
  post: P,
  anchor: '송신 창이 밀린다.',
  reason: 'r',
  idea: 'i',
  priority: 'low',
  status: 'open',
  note: '',
  vizId: null,
  ...o,
})

export const GbnFiles: Record<string, string> = {
  [`src/content/${P}.md`]: '---\ntitle: Go-Back-N\nfield: computer\nsource: obsidian\n---\n\n송신 창이 밀린다.\n\nACK 가 온다.\n\nACK 가 온다.\n',
  'src/viz/gbn/review.json': JSON.stringify({ status: 'pending', post: P, note: '', updated: '2026-11-30' }),
}
