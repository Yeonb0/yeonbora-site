// 프로젝트 방에서 함께 쓰는 타입

export type ProjectId = 'ppugi-saju' | 'skinteller' | 'pintos' | 'carorie-war' | 'layered-wiki'

export interface Project {
  id: ProjectId
  // CD 아래 도트 글씨
  en: string
  // CD 대표 색 : TV 빛에 섞인다
  color: string
  // 가운데 CD 를 누르면 같은 탭으로 넘어가는 프로젝트 페이지 (/projects/<id>/)
  href: string
}

// 프로젝트 페이지 바깥 링크 : 서비스 · 저장소 · 개발일지
export interface ProjectLink {
  label: 'PLAY' | 'GITHUB' | 'DEVLOG'
  href: string
}

// 프로젝트 페이지 내용 : 머리말 (한 줄 소개 · 정보 띠) 과 본문 단락
export interface ProjectDetail {
  id: Exclude<ProjectId, 'layered-wiki'>
  // 제목 위 작은 도트 글씨 : 어떤 성격의 프로젝트인지
  kicker: string
  line: string
  facts: { k: 'WHEN' | 'TEAM' | 'ROLE' | 'STACK' | 'COURSE' | 'SCORE'; v: string }[]
  links: ProjectLink[]
  what: string
  // 목록 이름 : 기능 · 규칙 · 단계
  listTitle: 'FEATURES' | 'RULES' | 'PROJECTS'
  list: { n: string; text: string }[]
  mine: string
  // 아직 쓰지 않았으면 단락을 숨긴다
  hard?: string
  // 화면 사진 설명 : assets/shots/<id>/ 의 파일을 이름 순서대로 짝짓는다. 없으면 SCREENS 단락을 숨긴다
  shots?: string[]
}

export type Weather = 'clear' | 'cloudy' | 'rain' | 'snow'

// 시간대 기준점 하나 : 하늘 (위 / 아래), 방 필터 (밝기 · 채도 · 세피아 · 색상 회전), 방 덧칠 색과 세기, 밤 정도
export interface SkyKey {
  h: number
  top: string
  bot: string
  br: number
  sa: number
  se: number
  hr: number
  tint: string
  ta: number
  night: number
}
