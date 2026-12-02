// 프로젝트 페이지 내용 : 저장소 README · 커밋과 관리자 확인을 바탕으로 쓴 소개
// Layered Wiki 는 자체 페이지 (/projects/layered-wiki/) 가 있어 여기 넣지 않는다
import type { ProjectDetail } from './types'

export const Details: ProjectDetail[] = [
  {
    id: 'ppugi-saju',
    kicker: 'Startup Live',
    line: '명리학을 손그림 감성으로 풀어낸, 수험생을 응원하는 사주 + 부적 모바일 웹서비스',
    facts: [
      { k: 'WHEN', v: '2026.09 ~ 11 · 실제 출시' },
      { k: 'TEAM', v: '4명' },
      { k: 'ROLE', v: '기획 · 캐릭터 디자인 · 프론트엔드' },
      { k: 'STACK', v: 'Next.js · TypeScript · TanStack Query' },
    ],
    links: [{ label: 'PLAY', href: 'https://ppugi-saju.kr' }],
    what: '2026 신촌 대학 연합 AI 창업 경진 대회 은상 수상작입니다. 사주나라에서 행운을 배달하다 지상으로 떨어진 거북이 뿌기가 사용자에게 맞는 행운을 찾아 준다는 세계관 위에, 무료 오늘의 운세와 수능운 · 종합운 · 궁합 같은 유료 운세를 올렸습니다. 결과는 12지 캐릭터 부적과 짝지어 배경화면으로 저장 · 공유합니다.',
    listTitle: 'FEATURES',
    list: [
      { n: '01', text: '수능 1 ~ 5교시별 흐름과 집중 포인트' },
      { n: '02', text: '사주에 맞춘 도시락 · 간식 추천과 준비물 체크리스트' },
      { n: '03', text: '받는 사람이 직접 정보를 넣는 선물 링크 (로그인 없이 결과 확인)' },
      { n: '04', text: '결과와 짝지은 12지 캐릭터 부적 저장 · 공유' },
    ],
    mine: '서비스 기획과 뿌기 · 12지 캐릭터, 부적 그림을 직접 맡았고, 프론트엔드 (Next.js App Router) 를 개발했습니다. 원화 단건 결제 (토스페이먼츠), 선물 링크 흐름, 부적 이미지 저장 화면을 만들었습니다.',
    hard: '대회용 시연에서 끝나지 않고 실제로 출시해 운영까지 했습니다. 운영 중에 결제는 됐는데 상품이 오지 않는다는 문의가 들어왔고, 바로 상황을 공유하며 빠르게 소통해 문제를 해결했습니다. 실제 돈이 오가는 서비스에서는 기능을 만드는 것만큼 문제가 생겼을 때 얼마나 빨리 대응하느냐가 중요하다는 걸 배웠습니다.',
  },
  {
    id: 'skinteller',
    kicker: 'Hackathon',
    line: '화장품에 피부를 맞추는 대신, 내 피부에 맞는 화장품을 찾아 주는 개인 피부 프로파일 앱',
    facts: [
      { k: 'WHEN', v: '2026 여름' },
      { k: 'TEAM', v: '멋쟁이사자처럼 중앙 해커톤 · 4명' },
      { k: 'ROLE', v: '프론트엔드 단독' },
      { k: 'STACK', v: 'Expo · React Native · TypeScript' },
    ],
    links: [{ label: 'GITHUB', href: 'https://github.com/Yeonb0/hackerthon-team-ildangbaek' }],
    what: '리뷰에선 잘 맞는다던 화장품이 왜 나한테는 안 맞을까라는 질문에서 출발했습니다. 실제로 쓴 제품, 그 뒤의 피부 변화, 자외선 · 습도 같은 환경 정보를 함께 기록해, 남의 후기가 아니라 내 피부 데이터로 이 성분이 맞는지 판단하게 돕습니다.',
    listTitle: 'FEATURES',
    list: [
      { n: '01', text: '모닝 · 나이트 루틴과 피부 사진 기록 (제품 검색 · 바코드 스캔)' },
      { n: '02', text: '트러블 · 홍조 · 색소잡티 · 모공 4대 지표 AI 분석과 7일 · 30일 추이' },
      { n: '03', text: '제품 사용 시점과 피부 변화 시점을 비교한 상관관계 인사이트' },
      { n: '04', text: '내 프로파일 기준 성분 궁합 (잘 맞음 / 지켜보는 중 / 주의 필요)' },
    ],
    mine: '팀의 유일한 프론트엔드로 Expo 앱 전체를 맡았습니다. TanStack Query 와 zustand 로 서버 · 앱 상태를 나눴고, 백엔드가 준비되기 전에는 mock 모드로 화면을 먼저 완성한 뒤 API 에 붙였습니다.',
    hard: '실제 카메라를 앱에 연결하는 일이 가장 어려웠습니다. 찍은 사진이 좌우 반대로 저장되고, 카메라 화면이 통째로 안 보이거나 얼굴 가이드가 카메라 밑으로 밀려나는 문제가 이어졌습니다. 좌우 반전은 일부 기종에서 미리보기를 깨뜨리는 CameraView 의 mirror 옵션 대신, 찍은 뒤 반전 보정 · 리사이즈 · 압축을 한 번에 처리하는 방식으로 고쳤습니다. 화면이 사라지던 문제는 이 환경에서 StyleSheet.absoluteFillObject 가 undefined 로 평가되던 것이 원인이라 absoluteFill 로 바꿔 해결했습니다. 둘 다 실기기에서 확인하며 원인을 좁혔습니다.',
  },
  {
    id: 'pintos',
    kicker: 'Course Project',
    line: '교육용 운영체제 Pintos 에 사용자 프로그램, 스케줄러, 가상 메모리, 파일 시스템을 차례로 구현한 한 학기 OS 프로젝트',
    facts: [
      { k: 'WHEN', v: '2026 2학기' },
      { k: 'COURSE', v: 'CSE4070 운영체제 · 개인' },
      { k: 'STACK', v: 'C · x86 · QEMU' },
      { k: 'SCORE', v: 'Project 1 make grade 100%' },
    ],
    links: [{ label: 'GITHUB', href: 'https://github.com/Yeonb0/2026-Operating-System' }],
    what: '뼈대만 있는 x86 교육용 커널 Pintos 위에 운영체제의 핵심 기능을 한 학기 동안 직접 채워 넣었습니다. 사용자 프로그램 실행부터 스레드 스케줄링, 가상 메모리, 파일 시스템까지 네 단계로 이어집니다.',
    listTitle: 'PROJECTS',
    list: [
      { n: 'P1', text: '인자 전달 · 시스템 콜 · 파일 디스크립터 테이블' },
      { n: 'P2', text: 'busy waiting 없는 알람 클락 · aging 우선순위 스케줄링 · 4.4BSD 스케줄러' },
      { n: 'P3', text: '프레임 · 보조 페이지 테이블과 lazy loading · swap (second chance) · stack growth · mmap' },
      { n: 'P4', text: '인덱스 inode 와 파일 확장 · 하위 디렉터리 · clock 교체 버퍼 캐시' },
    ],
    mine: '혼자 설계와 구현을 모두 했습니다. 로컬 WSL2 + QEMU 에서 개발과 1차 검증을 하고 채점 서버에서 다시 확인하는 이중 구조를 만들었고, 단계마다 make check · make grade 결과를 기록으로 남기며 진행했습니다.',
  },
  {
    id: 'carorie-war',
    kicker: 'One Day Hackathon',
    line: '운동으로 태운 칼로리만큼 지도 위 내 영역이 커지는 위치 기반 실시간 땅따먹기 게임',
    facts: [
      { k: 'WHEN', v: '2026.07 · 당일치기' },
      { k: 'TEAM', v: '멋쟁이사자처럼 복커톤 · 4명' },
      { k: 'ROLE', v: '프론트엔드' },
      { k: 'STACK', v: 'React · Vite · Leaflet · Kakao Map' },
    ],
    links: [{ label: 'GITHUB', href: 'https://github.com/channi3714/CarorieWar' }],
    what: '운동을 시작하면 지금 있는 자리에 내 팀 색깔 원이 생기고, 운동을 이어 갈수록 칼로리 점수만큼 원이 커집니다. 내 원이 근처 플레이어를 덮으면 그 사람을 정복해 내 팀 색으로 물들이고, 더 큰 상대에게 덮이면 거꾸로 정복당합니다.',
    listTitle: 'RULES',
    list: [
      { n: '01', text: '영역 반지름 = 5m + 누적 점수 × 0.05' },
      { n: '02', text: '운동 중이면 3초마다 운동 종류별 칼로리에 비례해 점수 적립' },
      { n: '03', text: '정복 · 피정복 · 조우 세 가지 충돌 판정' },
      { n: '04', text: '제자리걸음 · 스쿼트 · 수영 · 필라테스 · 러닝 · 자전거' },
    ],
    mine: '하루 안에 프론트엔드를 맡아 만들었습니다. react-leaflet 과 카카오맵으로 지도 위에 팀 영역 원을 그리고, 위치 추적 훅과 3초 점수 폴링으로 정복 이벤트를 화면에 띄웠습니다.',
    hard: '하루 안에 끝내야 해서 시간이 너무 짧았습니다. 백엔드와 디자인 양쪽에서 반영할 것이 쏟아지는데 몸은 하나라, 이쪽저쪽 수정을 오가며 화면을 맞췄습니다.',
    shots: ['운동 고르기와 오늘의 운동 타이머', '운동 중인 플레이어들의 영역이 지도 위에 겹친 화면', '다른 플레이어와 충돌했다는 알림', '더 큰 영역에 덮여 정복당한 화면'],
  },
]

export const findDetail = (id: string) => Details.find((d) => d.id === id)
