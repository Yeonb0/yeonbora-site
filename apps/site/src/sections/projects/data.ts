// 프로젝트 방 데이터 : CD 마다 사이트 안 프로젝트 페이지 (/projects/<id>/) 로 넘어간다. 바깥 링크 (서비스 · 저장소) 는 그 페이지에 둔다
// 순서 = TV 화면 속 CD 순서
import type { Project, ProjectId } from './types'

export const Projects: Project[] = [
  { id: 'ppugi-saju', en: 'Ppugi Saju', color: '#8cc06a', href: '/projects/ppugi-saju/' },
  { id: 'skinteller', en: 'SkinTeller', color: '#9b8cf5', href: '/projects/skinteller/' },
  { id: 'pintos', en: 'Pintos', color: '#22c55e', href: '/projects/pintos/' },
  { id: 'carorie-war', en: 'CarorieWar', color: '#e1272e', href: '/projects/carorie-war/' },
  { id: 'layered-wiki', en: 'Layered Wiki', color: '#a88bfa', href: '/projects/layered-wiki/' },
]

export const ProjectIds = Projects.map((p) => p.id) as ProjectId[]
