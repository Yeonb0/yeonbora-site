// 프로필 내용 : 채용 담당자가 한 화면에서 누구인지 · 무엇을 만들었는지 · 어떻게 연락하는지 읽게 한다
// 작품 숫자 · 기간은 프로젝트 페이지 (sections/projects/details.ts) 와 같은 값을 쓴다
import type { ProjectId } from '@/sections/projects/types'

export interface Row {
  k: string
  v: string
  href?: string
}

export const Me = {
  name: 'Boyeon Kim',
  handle: '@Yeonb0',
  motto: 'PER ASPERA AD ASTRA',
  // 첫 화면 한 줄 소개 : 두 줄로 끊어 보인다
  tagline: ['실제 사용자가 쓰는 화면을 만들고', '배운 것은 글로 남기는 프론트엔드 개발자 김보연입니다.'],
  about:
    '서강대학교에서 컴퓨터공학 · 철학 · 종교학을 함께 공부하고 있습니다. 창업 경진 대회에서 은상을 받은 뿌기사주를 실제로 출시해 운영했고, 해커톤에서는 팀의 유일한 프론트엔드로 앱 전체를 맡았습니다. 설계와 결정은 직접 하고 구현은 Claude 와 함께하며, 결과는 테스트와 리뷰로 확인합니다. 만든 것과 배운 것은 이 사이트의 글과 위키로 쌓아 두고 있습니다.',
  email: 'kby7576@sogang.ac.kr',
  github: 'https://github.com/Yeonb0',
  // 이력서 PDF : 파일이 생기면 주소를 넣는다 (없으면 버튼을 숨긴다)
  pdf: undefined as string | undefined,
}

export const Facts: Row[] = [
  { k: 'FOCUS', v: '모바일 · 웹 프론트엔드' },
  { k: 'SCHOOL', v: '서강대학교 컴퓨터공학 · 철학 · 종교학' },
  { k: 'GRADUATE', v: '2028.02 예정' },
  { k: 'AWARD', v: '2026 신촌 대학 연합 AI 창업 경진 대회 은상' },
]

export interface Work {
  id: ProjectId
  name: string
  // 이름 옆 짧은 설명
  sub: string
  role?: string
  team?: string
  award?: string
  // 요약 : [[ ]] 로 감싼 부분은 노랑으로 강조한다
  summary: string
  when?: string
  stack: string[]
}

export const Works: Work[] = [
  {
    id: 'ppugi-saju',
    name: '뿌기사주',
    sub: '사주 · 부적 웹서비스',
    role: '기획 · 캐릭터 디자인 · 프론트엔드',
    team: '4명',
    award: '은상',
    summary: '출시 후 약 20일간 유료 결제 [[184건]] · 결제액 [[326,500원]]',
    when: '2026.09 ~ 2026.11',
    stack: ['Next.js', 'TypeScript', 'TanStack Query', '토스페이먼츠'],
  },
  {
    id: 'skinteller',
    name: 'SkinTeller',
    sub: '피부 기록 · 성분 분석 앱',
    role: '프론트엔드 단독',
    team: '4명',
    summary: '아침 · 저녁 루틴과 피부 사진을 기록해 [[내 피부 기준]]으로 성분 궁합을 보여 주는 해커톤 앱',
    when: '2026.07 ~ 2026.08',
    stack: ['Expo', 'React Native', 'TypeScript', 'TanStack Query', 'Zustand'],
  },
  {
    id: 'pintos',
    name: 'Pintos',
    sub: '교육용 운영체제 구현',
    role: '설계 · 구현',
    team: '개인',
    summary: '사용자 프로그램 · 스케줄러 · 가상 메모리 · 파일 시스템 4단계, Project 1 [[make grade 100%]]',
    when: '2026 2학기',
    stack: ['C', 'x86', 'QEMU'],
  },
  {
    id: 'carorie-war',
    name: 'CarorieWar',
    sub: '칼로리 땅따먹기 게임',
    role: '프론트엔드',
    team: '4명',
    summary: '운동으로 태운 칼로리만큼 지도 위 영역이 커지는 [[당일치기]] 해커톤 게임',
    when: '2026.07',
    stack: ['React', 'Vite', 'Leaflet', 'Kakao Map'],
  },
  {
    id: 'layered-wiki',
    name: 'Layered Wiki',
    sub: '위키 에이전트 평가 하네스',
    summary: '개인 · 팀 · 전사 3계층 위키 에이전트를 평가하는 하네스',
    stack: [],
  },
]

// 출시 · 개발 중 고친 문제 : 프로젝트별로 짧은 제목 + 한 줄 설명
export interface CaseGroup {
  project: string
  items: { title: string; text: string }[]
}

export const Cases: CaseGroup[] = [
  {
    project: '뿌기사주',
    items: [
      { title: '손그림 질감 → 화면 디자인 수정', text: '손그림 같은 질감을 화면에서 그대로 구현할 수 없어 디자인을 다시 잡음' },
      { title: '결제 후 미지급 문의 대응', text: '운영 중 들어온 문의를 바로 공유하고 팀과 함께 해결' },
    ],
  },
  {
    project: 'SkinTeller',
    items: [
      { title: '촬영본 좌우 반전', text: '기종에 따라 미리보기를 깨뜨리는 mirror 옵션 대신, 찍은 뒤 반전 · 리사이즈 · 압축을 한 번에 처리' },
      { title: '카메라 화면이 사라지는 문제', text: 'absoluteFillObject 가 undefined 로 평가되던 원인을 실기기에서 찾아 absoluteFill 로 교체' },
      { title: '바코드 스캔 실서버 실패', text: '사진 업로드 대신 카메라가 읽은 바코드 문자열을 보내도록 바꾸고, 목업도 실서버처럼 실패하게 맞춤' },
    ],
  },
  {
    project: 'Pintos',
    items: [{ title: '로컬 · 채점 서버 이중 검증', text: 'WSL2 + QEMU 에서 먼저 확인하고 채점 서버에서 다시 돌려 단계마다 결과를 기록' }],
  },
]

export const Awards: Row[] = [{ k: '2026.11', v: '2026 신촌 대학 연합 AI 창업 경진 대회 은상 · 뿌기사주' }]

export const Activities: Row[] = [
  { k: '2026.02 ~ 2026.11', v: '멋쟁이 사자처럼 14기 프론트엔드 · 중앙 해커톤 · 창업 경진 대회' },
  { k: '2026', v: 'AI/ML · Spring · 서버 엔지니어 · 정보처리기사 스터디' },
  { k: '2 ~ 3학년', v: 'SGAEM' },
  { k: '1 ~ 2학년', v: '난섹션 학생회' },
  { k: '1학년', v: '서만창 · 철학 개론 · 분석 철학 · 니체 강독 · 맹자 강독 스터디' },
]

export const Stack: Row[] = [
  { k: 'Mobile', v: 'React Native, Expo, TypeScript, TanStack Query, Zustand' },
  { k: 'Web', v: 'Next.js, React, Astro, HTML / CSS' },
  { k: 'Backend', v: 'Spring Boot, Java, JPA, Flyway, PostgreSQL / MySQL' },
  { k: 'Systems', v: 'C / C++, Pintos, x86-64 Assembly' },
  { k: 'AI · Tooling', v: 'Python, Dify, llama.cpp, Jupyter' },
  { k: 'Knowledge', v: 'Obsidian, Quartz, Notion, GitHub Actions' },
]

export const Courses: Row[] = [
  { k: '운영체제', v: 'Pintos 사용자 프로그램 · 스케줄러 · 가상 메모리 · 파일 시스템' },
  { k: '시스템 프로그래밍', v: 'CS:APP' },
  { k: '컴퓨터 구조', v: 'LRU 다단계 캐시 시뮬레이터' },
  { k: '컴퓨터 네트워크', v: 'Stop-and-Wait ARQ · 링크 상태 라우팅' },
  { k: '컴퓨터 그래픽스', v: 'freeGLUT · 계층 변환 · 조명 · 셰이더' },
]

export const Contact: Row[] = [
  { k: 'GitHub', v: 'GitHub', href: Me.github },
  { k: 'Email', v: Me.email, href: `mailto:${Me.email}` },
]

// 요약의 [[강조]] 를 조각으로 나눈다 : 짝수 번째는 그냥 글, 홀수 번째는 강조
export const splitEmphasis = (s: string): string[] => s.split(/\[\[|\]\]/)
