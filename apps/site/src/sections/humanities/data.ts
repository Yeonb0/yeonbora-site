// 인문 블로그 도서관 데이터 : 책장 칸 · 책 · 왼쪽 목록
// 좌표는 모두 책장 그림 원본 (1536 x 1024) 기준. 그림 · 책 자리는 tools/shelves.py 가 만든다

export type Rect = [number, number, number, number]

// 책장 칸 : 그림이 있는 칸 (분류) 과 무늬 없는 빈 칸
export const ShelfIds = [
  'confucian',
  'buddhist',
  'taoist',
  'baijia',
  'won',
  'ancient',
  'medieval',
  'modern',
  'contemporary',
  'history',
  'christian',
  'islam',
  'judaism',
  'hindu',
  'zh',
  'ja',
  'de',
  'fr',
] as const
export type ShelfId = (typeof ShelfIds)[number]
// plain1 은 철학사 칸 (history) 에 자리를 내주었지만 여분 책장 타일 그림으로 남아 있다
export type PlainId = 'plain1' | 'plain2' | 'plain3'
export type RowId = ShelfId | PlainId

// 도서관의 책장 네 개 (동양 · 서양 철학 · 서양 종교 · 언어), 책장마다 위에서부터 5칸
// 빈 칸은 무늬 없는 책으로 채워 두고, 분류가 늘면 그 자리에 새 칸을 끼운다
export const Cases: RowId[][] = [
  ['confucian', 'buddhist', 'taoist', 'baijia', 'won'],
  ['ancient', 'medieval', 'modern', 'contemporary', 'history'],
  ['christian', 'islam', 'judaism', 'hindu', 'plain2'],
  ['zh', 'ja', 'de', 'fr', 'plain3'],
]

// 도서관 배치 (책장 그림 단위)
export const Layout = {
  // 한 칸 = 그림의 y 280 (윗선반 판) ~ 603 (책 바닥)
  rowTop: 280,
  rowH: 603 - 280,
  // 책장 맨 위 · 맨 아래 판 : 그림의 y 603 ~ 672
  capTop: 603,
  capH: 69,
  caseW: 1536,
  caseGap: 220,
  tierGap: 140,
  // 칸으로 다가갔을 때 보이는 부분 (x 는 고른 책에 따라 옮긴다)
  view: [300, 300, 936, 330] as Rect,
}

export type Spread = 'east' | 'west' | 'note'

export interface Book {
  id: string
  title: string
  // 원제 (원어)
  orig: string
  by: string
  year: string
  shelf: ShelfId
  // 책장 그림 안의 책 자리
  slot: Rect
  // 왼쪽 목록의 학자 항목 key : 그 학자를 고르면 이 책이 가운데 온다
  thinker?: string
  // 펼친 면 그림 : 동양 책은 한지, 서양 책은 양장, 강의 노트는 줄 노트 (open-<spread>.jpg)
  spread: Spread
}

const at = (x: number): Rect => [x, 354, 47, 249]

// 책장 그림에 제목이 찍힌 책. 글은 posts frontmatter 의 book 필드로 이 id 에 연결한다
export const Books: Book[] = [
  { id: 'lunyu', title: '논어', orig: '論語', by: '공자의 제자들 엮음', year: '기원전 5 ~ 4세기', shelf: 'confucian', slot: at(744.5), thinker: 'confucius', spread: 'east' },
  { id: 'mengzi', title: '맹자', orig: '孟子', by: '맹자', year: '기원전 4세기', shelf: 'confucian', slot: at(794.5), thinker: 'mencius', spread: 'east' },
  { id: 'yulei', title: '주자어류', orig: '朱子語類', by: '주희 강론 · 여정덕 엮음', year: '1270', shelf: 'confucian', slot: at(844.5), thinker: 'zhuxi', spread: 'east' },
  { id: 'jingang', title: '금강경', orig: '金剛般若波羅蜜經', by: '구마라집 옮김', year: '402', shelf: 'buddhist', slot: at(1044.5), spread: 'east' },
  { id: 'gisillonso', title: '대승기신론소', orig: '大乘起信論疏', by: '원효', year: '7세기', shelf: 'buddhist', slot: at(1094.5), thinker: 'wonhyo', spread: 'east' },
  { id: 'susimgyeol', title: '수심결', orig: '修心訣', by: '지눌', year: '12세기', shelf: 'buddhist', slot: at(1144.5), thinker: 'jinul', spread: 'east' },
  { id: 'daodejing', title: '도덕경', orig: '道德經', by: '노자', year: '', shelf: 'taoist', slot: at(594.5), spread: 'east' },
  { id: 'zhuangzi', title: '장자', orig: '莊子', by: '장자', year: '기원전 4 ~ 3세기', shelf: 'taoist', slot: at(644.5), thinker: 'zhuangzi', spread: 'east' },
  { id: 'jeongjeon', title: '정전', orig: '正典', by: '소태산', year: '', shelf: 'won', slot: at(944.5), spread: 'east' },
  // 서양 철학 : 서양철학사 (2023 봄) 필기를 사상가별 대표 책에 꽂는다
  { id: 'vorsokratiker', title: '소크라테스 이전 철학자들의 단편', orig: 'Die Fragmente der Vorsokratiker', by: '헤르만 딜스 · 발터 크란츠 엮음', year: '1903', shelf: 'ancient', slot: at(444.5), thinker: 'presocratics', spread: 'west' },
  { id: 'apology', title: '소크라테스의 변명', orig: 'Ἀπολογία Σωκράτους', by: '플라톤', year: '기원전 4세기 초', shelf: 'ancient', slot: at(494.5), thinker: 'socrates', spread: 'west' },
  { id: 'phaedo', title: '파이돈', orig: 'Φαίδων', by: '플라톤', year: '기원전 4세기 초', shelf: 'ancient', slot: at(544.5), thinker: 'plato', spread: 'west' },
  { id: 'republic', title: '국가', orig: 'Πολιτεία', by: '플라톤', year: '기원전 375년경', shelf: 'ancient', slot: at(594.5), thinker: 'plato', spread: 'west' },
  { id: 'metaphysics', title: '형이상학', orig: 'Τὰ μετὰ τὰ φυσικά', by: '아리스토텔레스', year: '기원전 4세기', shelf: 'ancient', slot: at(644.5), thinker: 'aristotle', spread: 'west' },
  { id: 'physics', title: '자연학', orig: 'Φυσικὴ ἀκρόασις', by: '아리스토텔레스', year: '기원전 4세기', shelf: 'ancient', slot: at(694.5), thinker: 'aristotle', spread: 'west' },
  { id: 'nicomachean', title: '니코마코스 윤리학', orig: 'Ἠθικὰ Νικομάχεια', by: '아리스토텔레스', year: '기원전 4세기', shelf: 'ancient', slot: at(744.5), thinker: 'aristotle', spread: 'west' },
  { id: 'confessions', title: '고백록', orig: 'Confessiones', by: '아우구스티누스', year: '400년경', shelf: 'medieval', slot: at(994.5), thinker: 'augustine', spread: 'west' },
  { id: 'summa-theologiae', title: '신학대전', orig: 'Summa Theologiae', by: '토마스 아퀴나스', year: '1265 ~ 1274', shelf: 'medieval', slot: at(1044.5), thinker: 'aquinas', spread: 'west' },
  { id: 'summa-logicae', title: '논리학 대전', orig: 'Summa Logicae', by: '윌리엄 오캄', year: '1323년경', shelf: 'medieval', slot: at(1094.5), thinker: 'ockham', spread: 'west' },
  // 근대 : 정치사상 · 합리론 · 경험론 · 칸트 순, 갈래 사이에 한 권씩 비운다
  { id: 'principe', title: '군주론', orig: 'Il Principe', by: '니콜로 마키아벨리', year: '1532', shelf: 'modern', slot: at(394.5), thinker: 'machiavelli', spread: 'west' },
  { id: 'leviathan', title: '리바이어던', orig: 'Leviathan', by: '토머스 홉스', year: '1651', shelf: 'modern', slot: at(444.5), thinker: 'hobbes', spread: 'west' },
  { id: 'meditations', title: '성찰', orig: 'Meditationes de prima philosophia', by: '르네 데카르트', year: '1641', shelf: 'modern', slot: at(544.5), thinker: 'descartes', spread: 'west' },
  // 조건부 : 필기 분량이 짧으면 빼고 그 글은 철학사 노트 (west-history) 로 보낸다
  { id: 'recherche', title: '진리의 탐구', orig: 'De la recherche de la vérité', by: '니콜라 말브랑슈', year: '1674 ~ 1675', shelf: 'modern', slot: at(594.5), thinker: 'malebranche', spread: 'west' },
  { id: 'ethica', title: '에티카', orig: 'Ethica', by: '바뤼흐 스피노자', year: '1677', shelf: 'modern', slot: at(644.5), thinker: 'spinoza', spread: 'west' },
  { id: 'monadology', title: '모나드론', orig: 'Monadologie', by: '고트프리트 라이프니츠', year: '1714', shelf: 'modern', slot: at(694.5), thinker: 'leibniz', spread: 'west' },
  { id: 'essay', title: '인간지성론', orig: 'An Essay Concerning Human Understanding', by: '존 로크', year: '1689', shelf: 'modern', slot: at(794.5), thinker: 'locke', spread: 'west' },
  { id: 'principles', title: '인간 지식의 원리론', orig: 'A Treatise Concerning the Principles of Human Knowledge', by: '조지 버클리', year: '1710', shelf: 'modern', slot: at(844.5), thinker: 'berkeley', spread: 'west' },
  { id: 'treatise', title: '인간 본성론', orig: 'A Treatise of Human Nature', by: '데이비드 흄', year: '1739 ~ 1740', shelf: 'modern', slot: at(894.5), thinker: 'hume', spread: 'west' },
  { id: 'cpr', title: '순수이성비판', orig: 'Critik der reinen Vernunft', by: '임마누엘 칸트', year: '1781', shelf: 'modern', slot: at(994.5), thinker: 'kant', spread: 'west' },
  { id: 'cprac', title: '실천이성비판', orig: 'Critik der practischen Vernunft', by: '임마누엘 칸트', year: '1788', shelf: 'modern', slot: at(1044.5), thinker: 'kant', spread: 'west' },
  { id: 'cj', title: '판단력비판', orig: 'Critik der Urtheilskraft', by: '임마누엘 칸트', year: '1790', shelf: 'modern', slot: at(1094.5), thinker: 'kant', spread: 'west' },
  // 현대 : 서양현대철학사 필기. 독일 관념론 ~ 니체 | 신칸트 · 생철학 · 현상학 · 실존 · 해석학 | 비판 이론 · 구조주의 이후 (갈래 사이 한 권씩 비움)
  { id: 'wissenschaftslehre', title: '전 지식학의 기초', orig: 'Grundlage der gesammten Wissenschaftslehre', by: '요한 고틀리프 피히테', year: '1794', shelf: 'contemporary', slot: at(44.5), thinker: 'fichte', spread: 'west' },
  { id: 'transzendental-idealismus', title: '초월적 관념론의 체계', orig: 'System des transscendentalen Idealismus', by: '프리드리히 셸링', year: '1800', shelf: 'contemporary', slot: at(94.5), thinker: 'schelling', spread: 'west' },
  { id: 'phaenomenologie-geist', title: '정신현상학', orig: 'Phänomenologie des Geistes', by: '게오르크 빌헬름 프리드리히 헤겔', year: '1807', shelf: 'contemporary', slot: at(144.5), thinker: 'hegel', spread: 'west' },
  { id: 'welt-wille', title: '의지와 표상으로서의 세계', orig: 'Die Welt als Wille und Vorstellung', by: '아르투어 쇼펜하우어', year: '1819', shelf: 'contemporary', slot: at(194.5), thinker: 'schopenhauer', spread: 'west' },
  { id: 'kapital', title: '자본론', orig: 'Das Kapital', by: '카를 마르크스', year: '1867', shelf: 'contemporary', slot: at(244.5), thinker: 'marx', spread: 'west' },
  { id: 'entweder-oder', title: '이것이냐 저것이냐', orig: 'Enten – Eller', by: '쇠렌 키르케고르', year: '1843', shelf: 'contemporary', slot: at(294.5), thinker: 'kierkegaard', spread: 'west' },
  { id: 'zarathustra', title: '차라투스트라는 이렇게 말했다', orig: 'Also sprach Zarathustra', by: '프리드리히 니체', year: '1883 ~ 1885', shelf: 'contemporary', slot: at(344.5), thinker: 'nietzsche', spread: 'west' },
  { id: 'symbolische-formen', title: '상징 형식의 철학', orig: 'Philosophie der symbolischen Formen', by: '에른스트 카시러', year: '1923 ~ 1929', shelf: 'contemporary', slot: at(444.5), thinker: 'cassirer', spread: 'west' },
  { id: 'matiere-memoire', title: '물질과 기억', orig: 'Matière et mémoire', by: '앙리 베르그송', year: '1896', shelf: 'contemporary', slot: at(494.5), thinker: 'bergson', spread: 'west' },
  { id: 'ideen', title: '이념들 1', orig: 'Ideen zu einer reinen Phänomenologie und phänomenologischen Philosophie I', by: '에드문트 후설', year: '1913', shelf: 'contemporary', slot: at(544.5), thinker: 'husserl', spread: 'west' },
  { id: 'seinzeit', title: '존재와 시간', orig: 'Sein und Zeit', by: '마르틴 하이데거', year: '1927', shelf: 'contemporary', slot: at(594.5), thinker: 'heidegger', spread: 'west' },
  { id: 'etre-neant', title: '존재와 무', orig: "L'Être et le néant", by: '장폴 사르트르', year: '1943', shelf: 'contemporary', slot: at(644.5), thinker: 'sartre', spread: 'west' },
  { id: 'phenomenologie-perception', title: '지각의 현상학', orig: 'Phénoménologie de la perception', by: '모리스 메를로퐁티', year: '1945', shelf: 'contemporary', slot: at(694.5), thinker: 'merleau-ponty', spread: 'west' },
  { id: 'totalite-infini', title: '전체성과 무한', orig: 'Totalité et infini', by: '에마뉘엘 레비나스', year: '1961', shelf: 'contemporary', slot: at(744.5), thinker: 'levinas', spread: 'west' },
  { id: 'etant-donne', title: '주어진 것', orig: 'Étant donné', by: '장뤼크 마리옹', year: '1997', shelf: 'contemporary', slot: at(794.5), thinker: 'marion', spread: 'west' },
  { id: 'philosophie-jaspers', title: '철학', orig: 'Philosophie', by: '카를 야스퍼스', year: '1932', shelf: 'contemporary', slot: at(844.5), thinker: 'jaspers', spread: 'west' },
  { id: 'wahrheit-methode', title: '진리와 방법', orig: 'Wahrheit und Methode', by: '한스게오르크 가다머', year: '1960', shelf: 'contemporary', slot: at(894.5), thinker: 'gadamer', spread: 'west' },
  { id: 'temps-recit', title: '시간과 이야기', orig: 'Temps et récit', by: '폴 리쾨르', year: '1983 ~ 1985', shelf: 'contemporary', slot: at(944.5), thinker: 'ricoeur', spread: 'west' },
  { id: 'dialektik-aufklaerung', title: '계몽의 변증법', orig: 'Dialektik der Aufklärung', by: '막스 호르크하이머 · 테오도어 W. 아도르노', year: '1947', shelf: 'contemporary', slot: at(1044.5), thinker: 'horkheimer-adorno', spread: 'west' },
  { id: 'eros-zivilisation', title: '에로스와 문명', orig: 'Eros and Civilization', by: '헤르베르트 마르쿠제', year: '1955', shelf: 'contemporary', slot: at(1094.5), thinker: 'marcuse', spread: 'west' },
  { id: 'kommunikatives-handeln', title: '의사소통 행위 이론', orig: 'Theorie des kommunikativen Handelns', by: '위르겐 하버마스', year: '1981', shelf: 'contemporary', slot: at(1144.5), thinker: 'habermas', spread: 'west' },
  { id: 'kampf-anerkennung', title: '인정 투쟁', orig: 'Kampf um Anerkennung', by: '악셀 호네트', year: '1992', shelf: 'contemporary', slot: at(1194.5), thinker: 'honneth', spread: 'west' },
  { id: 'tristes-tropiques', title: '슬픈 열대', orig: 'Tristes Tropiques', by: '클로드 레비스트로스', year: '1955', shelf: 'contemporary', slot: at(1244.5), thinker: 'levi-strauss', spread: 'west' },
  { id: 'ecrits', title: '에크리', orig: 'Écrits', by: '자크 라캉', year: '1966', shelf: 'contemporary', slot: at(1294.5), thinker: 'lacan', spread: 'west' },
  { id: 'mots-choses', title: '말과 사물', orig: 'Les Mots et les Choses', by: '미셸 푸코', year: '1966', shelf: 'contemporary', slot: at(1344.5), thinker: 'foucault', spread: 'west' },
  { id: 'grammatologie', title: '그라마톨로지에 대하여', orig: 'De la grammatologie', by: '자크 데리다', year: '1967', shelf: 'contemporary', slot: at(1394.5), thinker: 'derrida', spread: 'west' },
  { id: 'difference-repetition', title: '차이와 반복', orig: 'Différence et répétition', by: '질 들뢰즈', year: '1968', shelf: 'contemporary', slot: at(1444.5), thinker: 'deleuze', spread: 'west' },
  // 강의 노트 : 개론 수업 필기. by 는 수업명 · 학기, 표지 · 펼친 면 모두 노트 (tools/shelves.py 의 note)
  { id: 'west-ancient-history', title: '서양고대철학사', orig: '', by: '서양고대철학사 · 2022 가을', year: '', shelf: 'history', slot: at(694.5), spread: 'note' },
  { id: 'west-history', title: '서양철학사', orig: '', by: '서양철학사 · 2023 봄', year: '', shelf: 'history', slot: at(744.5), spread: 'note' },
  { id: 'east-intro', title: '동양철학개론', orig: '', by: '동양철학개론 · 2022 봄', year: '', shelf: 'baijia', slot: at(744.5), spread: 'note' },
  { id: 'bible', title: '성서', orig: 'Biblia', by: '', year: '', shelf: 'christian', slot: at(694.5), spread: 'west' },
  { id: 'quran', title: '꾸란', orig: 'القرآن', by: '', year: '', shelf: 'islam', slot: at(894.5), spread: 'west' },
  { id: 'talmud', title: '탈무드', orig: 'תלמוד', by: '', year: '', shelf: 'judaism', slot: at(494.5), spread: 'west' },
  { id: 'gita', title: '바가바드 기타', orig: 'भगवद्गीता', by: '', year: '', shelf: 'hindu', slot: at(794.5), spread: 'west' },
]

// 책 모양 : 책등 · 표지 그림의 가로 / 세로
export const SpineAspect = 0.1888
export const CoverAspect = 0.6787
// 펼친 면 그림에서 종이만 있는 부분 : 넘기는 한 장은 가죽 · 책 배 없이 종이만 움직인다
export const PaperArea: Record<Spread, { frac: number; inset: number }> = {
  west: { frac: 0.86, inset: 0.025 },
  east: { frac: 0.93, inset: 0.025 },
  note: { frac: 0.97, inset: 0.02 },
}

// 왼쪽 목록 : 탭 → 구역 (동양 · 서양) → 갈래 (책장 칸) → 학자
// 같은 칸을 여러 탭이 가리킬 수 있다 (유가 · 유교는 같은 칸)
export interface Item {
  key: string
  label: string
  shelf: ShelfId
  // 학자 항목이면 그 학자 key (Book.thinker 와 같다)
  thinker?: string
  subs?: Item[]
}
export interface Group {
  head: string
  items: Item[]
}
export interface Tab {
  name: string
  groups: Group[]
}

const who = (key: string, label: string, shelf: ShelfId): Item => ({ key, label, shelf, thinker: key })

export const Tabs: Tab[] = [
  {
    name: '철학',
    groups: [
      {
        head: '동양',
        items: [
          { key: 'ru', label: '유가', shelf: 'confucian', subs: [who('confucius', '공자', 'confucian'), who('mencius', '맹자', 'confucian'), who('zhuxi', '주희', 'confucian')] },
          { key: 'fo', label: '불가', shelf: 'buddhist', subs: [who('wonhyo', '원효', 'buddhist'), who('jinul', '지눌', 'buddhist')] },
          { key: 'dao', label: '도가', shelf: 'taoist', subs: [who('zhuangzi', '장자', 'taoist')] },
          { key: 'baijia', label: '제자백가', shelf: 'baijia' },
        ],
      },
      {
        head: '서양',
        items: [
          {
            key: 'ancient',
            label: '고대',
            shelf: 'ancient',
            subs: [who('presocratics', '소크라테스 이전', 'ancient'), who('socrates', '소크라테스', 'ancient'), who('plato', '플라톤', 'ancient'), who('aristotle', '아리스토텔레스', 'ancient')],
          },
          {
            key: 'medieval',
            label: '중세',
            shelf: 'medieval',
            subs: [who('augustine', '아우구스티누스', 'medieval'), who('aquinas', '아퀴나스', 'medieval'), who('ockham', '오캄', 'medieval')],
          },
          {
            key: 'modern',
            label: '근대',
            shelf: 'modern',
            subs: [
              who('descartes', '데카르트', 'modern'),
              who('spinoza', '스피노자', 'modern'),
              who('locke', '로크', 'modern'),
              who('leibniz', '라이프니츠', 'modern'),
              who('malebranche', '말브랑슈', 'modern'),
              who('berkeley', '버클리', 'modern'),
              who('hume', '흄', 'modern'),
              who('machiavelli', '마키아벨리', 'modern'),
              who('hobbes', '홉스', 'modern'),
              who('kant', '칸트', 'modern'),
            ],
          },
          {
            key: 'contemporary',
            label: '현대',
            shelf: 'contemporary',
            subs: [
              who('fichte', '피히테', 'contemporary'),
              who('schelling', '셸링', 'contemporary'),
              who('hegel', '헤겔', 'contemporary'),
              who('schopenhauer', '쇼펜하우어', 'contemporary'),
              who('marx', '마르크스', 'contemporary'),
              who('kierkegaard', '키르케고르', 'contemporary'),
              who('nietzsche', '니체', 'contemporary'),
              who('cassirer', '카시러', 'contemporary'),
              who('bergson', '베르그송', 'contemporary'),
              who('husserl', '후설', 'contemporary'),
              who('heidegger', '하이데거', 'contemporary'),
              who('sartre', '사르트르', 'contemporary'),
              who('merleau-ponty', '메를로퐁티', 'contemporary'),
              who('levinas', '레비나스', 'contemporary'),
              who('marion', '마리옹', 'contemporary'),
              who('jaspers', '야스퍼스', 'contemporary'),
              who('gadamer', '가다머', 'contemporary'),
              who('ricoeur', '리쾨르', 'contemporary'),
              who('horkheimer-adorno', '호르크하이머 · 아도르노', 'contemporary'),
              who('marcuse', '마르쿠제', 'contemporary'),
              who('habermas', '하버마스', 'contemporary'),
              who('honneth', '호네트', 'contemporary'),
              who('levi-strauss', '레비스트로스', 'contemporary'),
              who('lacan', '라캉', 'contemporary'),
              who('foucault', '푸코', 'contemporary'),
              who('derrida', '데리다', 'contemporary'),
              who('deleuze', '들뢰즈', 'contemporary'),
            ],
          },
          { key: 'history', label: '철학사', shelf: 'history' },
        ],
      },
    ],
  },
  {
    name: '종교',
    groups: [
      {
        head: '동양',
        items: [
          { key: 'confucianism', label: '유교', shelf: 'confucian' },
          { key: 'buddhism', label: '불교', shelf: 'buddhist' },
          { key: 'taoism', label: '도교', shelf: 'taoist' },
          { key: 'won-buddhism', label: '원불교', shelf: 'won' },
        ],
      },
      {
        head: '서양',
        items: [
          { key: 'christianity', label: '기독교', shelf: 'christian' },
          { key: 'islam', label: '이슬람', shelf: 'islam' },
          { key: 'judaism', label: '유대교', shelf: 'judaism' },
          { key: 'hinduism', label: '힌두교', shelf: 'hindu' },
        ],
      },
    ],
  },
  {
    name: '언어',
    groups: [
      {
        head: '',
        items: [
          { key: 'chinese', label: '중국어', shelf: 'zh' },
          { key: 'japanese', label: '일본어', shelf: 'ja' },
          { key: 'german', label: '독일어', shelf: 'de' },
          { key: 'french', label: '프랑스어', shelf: 'fr' },
        ],
      },
    ],
  },
]

// 항목이 가리키는 책 : 학자면 그 학자의 책, 갈래면 그 칸의 모든 책
export const booksOf = (item: Item): Book[] =>
  Books.filter((b) => b.shelf === item.shelf && (!item.thinker || b.thinker === item.thinker))

// 칸 안에서 보는 자리 (x) : 학자는 그 책들이 가운데, 갈래 · 책 없는 학자는 칸 가운데
export const viewX = (item: Item): number => {
  const [, , W] = Layout.view
  const Mine = item.thinker ? booksOf(item) : []
  const Xs = Mine.map((b) => b.slot[0] + b.slot[2] / 2)
  const Cx = Xs.length ? (Math.min(...Xs) + Math.max(...Xs)) / 2 : 1536 / 2
  return Math.min(1536 - W, Math.max(0, Cx - W / 2))
}

export const allItems = (): Item[] => Tabs.flatMap((t) => t.groups.flatMap((g) => g.items.flatMap((i) => [i, ...(i.subs ?? [])])))

// 항목이 있는 탭 (없으면 첫 탭)
export const tabOf = (key: string): number => Math.max(0, Tabs.findIndex((t) => t.groups.some((g) => g.items.some((i) => i.key === key || i.subs?.some((c) => c.key === key)))))

// 도서관 주소 ↔ 고른 항목 (?item=<key>). 종교학 방은 종교 id 를 그대로 쓴다 (불교 → ?item=buddhism)
export const itemSearch = (key: string): string => `?item=${encodeURIComponent(key)}`
export const parseItem = (search: string): Item | null => {
  const Key = new URLSearchParams(search).get('item')
  return (Key && allItems().find((i) => i.key === Key)) || null
}
