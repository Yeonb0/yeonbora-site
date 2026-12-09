// 묶음 index.html 에 들어 있는 목록 (bundle.ts 가 주입)
import type { DraftCandidate, DraftViz } from '../../scripts/drafts/collect'

export interface DraftsManifest {
  builtAt: string
  Viz: DraftViz[]
  // 글 경로 → 제목 · data/post-<hash>.json
  Posts: Record<string, { title: string; file: string }>
  // 검토할 손글씨 글 : 본문은 Posts[post], 원본 그림은 묶음 안 img/<이름>-<hash>.<ext> (없으면 null)
  Reviews: { post: string; title: string; scans: { ref: string; name: string | null }[] }[]
  // 시각화 후보 : block 은 글 Blocks 안 번호, 본문은 Posts[post]
  Candidates: DraftCandidate[]
  // 다시 그린 그림 : 원본은 묶음 안 img/<이름>-<hash>.<ext> (없으면 null), html 은 빌드 때와 같은 figure
  Figures: { id: string; post: string; title: string; caption: string; original: string | null; html: string }[]
}

export function readManifest(): DraftsManifest {
  const El = document.getElementById('manifest')
  const M = JSON.parse(El?.textContent || '{"builtAt":"","Viz":[],"Posts":{},"Reviews":[],"Candidates":[],"Figures":[]}') as DraftsManifest
  // 이전 묶음에는 Reviews · Candidates · Figures 가 없다
  return { ...M, Reviews: M.Reviews ?? [], Candidates: M.Candidates ?? [], Figures: M.Figures ?? [] }
}
