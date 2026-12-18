// 기술 블로그 바탕화면의 폴더 : 깃블로그 카테고리 그대로, posts frontmatter 의 topic 으로 나눈다
import type { Tier } from './desk'

export interface Folder {
  id: string
  name: string
  // 이 폴더로 모이는 topic 값 (소문자로 비교)
  topics: string[]
  // 24 x 24 stroke 글리프
  glyph: string
  // 글이 없어도 오른쪽에 늘 놓을 책 (시리즈), 이 순서대로 놓는다
  books?: string[]
}

const Circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`

export const Glyphs = {
  recent: Circle(12, 12, 8) + 'M12 8v4l3 2',
  featured: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z',
  cpp: 'M13 8a5 5 0 1 0 0 8M16 12h5M18.5 9.5v5',
  pl: 'M8 8l-4 4l4 4M16 8l4 4l-4 4M14 5l-4 14',
  language: 'M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5',
  ds: 'M4 5h16v4H4zM4 10h16v4H4zM4 15h16v4H4z',
  math: 'M17 5H7l6 7l-6 7h10',
  algorithm: Circle(12, 5, 2) + Circle(6, 18, 2) + Circle(18, 18, 2) + 'M12 7v4M12 11l-5 5M12 11l5 5',
  os: 'M4 5h16v14H4zM4 9h16M7 7h0.01M10 7h0.01',
  system: 'M7 7h10v10H7zM10 10h4v4h-4zM9 4v3M12 4v3M15 4v3M9 17v3M12 17v3M15 17v3M4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3',
  network: Circle(12, 5, 2) + Circle(5, 18, 2) + Circle(19, 18, 2) + 'M11 7l-5 9M13 7l5 9M7 18h10',
  architecture: 'M3 8h5v8H3zM10 8h4v8h-4zM16 8h5v8h-5zM8 12h2M14 12h2',
  graphics: 'M12 4l8 15H4zM8 11.5l4 7.5l4 -7.5z',
  devlog: 'M4 6h16v12H4zM7 10l3 2l-3 2M12 15h5',
  boj: 'M8 4h8v5a4 4 0 0 1 -8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1 -3 4M12 13v4M9 20h6',
  gem: 'M7 4h10l4 5l-9 11L3 9zM3 9h18M10 4l-2 5l4 11M14 4l2 5l-4 11',
  etc: Circle(6, 12, 1) + Circle(12, 12, 1) + Circle(18, 12, 1),
}

export const Folders: Folder[] = [
  { id: 'cpp', name: 'C / C++', topics: ['c-cpp', 'cpp', 'c', 'c++'], glyph: Glyphs.cpp },
  { id: 'pl', name: 'Programming Language', topics: ['programming-language', 'pl'], glyph: Glyphs.pl },
  // 언어 자체를 익힌 글 (Java · CSS · HTML · JavaScript 시리즈), 프로그래밍 언어론은 위 pl 폴더에 따로 둔다
  { id: 'language', name: 'Language', topics: ['web', 'java', 'language'], glyph: Glyphs.language },
  { id: 'ds', name: 'Data Structure', topics: ['data-structure', 'ds'], glyph: Glyphs.ds },
  // 수학 과목은 한 폴더에 모으고, 과목마다 책 (시리즈) 하나
  {
    id: 'math',
    name: 'Math',
    topics: ['math', 'discrete-math', 'dm', 'linear-algebra', 'calculus'],
    glyph: Glyphs.math,
    books: ['이산수학', '선형대수학', '미적분학'],
  },
  { id: 'algorithm', name: 'Algorithm', topics: ['algorithm'], glyph: Glyphs.algorithm },
  { id: 'os', name: 'Operating System', topics: ['os', 'operating-system', 'operation-system'], glyph: Glyphs.os },
  { id: 'system', name: 'Computer System', topics: ['computer-system', 'system'], glyph: Glyphs.system },
  { id: 'network', name: 'Network', topics: ['network'], glyph: Glyphs.network },
  { id: 'architecture', name: 'Computer Architecture', topics: ['computer-architecture', 'architecture'], glyph: Glyphs.architecture },
  { id: 'graphics', name: 'Graphics', topics: ['computer-graphics', 'graphics'], glyph: Glyphs.graphics },
  { id: 'devlog', name: 'DevLog', topics: ['devlog'], glyph: Glyphs.devlog },
  { id: 'boj', name: 'BOJ', topics: ['boj'], glyph: Glyphs.boj },
]

export const EtcFolder: Folder = { id: 'etc', name: '기타', topics: [], glyph: Glyphs.etc }
export const RecentFolder = { id: 'recent', name: '최근 글', glyph: Glyphs.recent }
// 추천 글 : 처음 들어오면 보이는 목록. 개발일지 · 운영체제처럼 깊이 있는 글을 이 폴더 순서대로 모은다
export const FeaturedFolder = { id: 'featured', name: '추천 글', glyph: Glyphs.featured, folders: ['devlog', 'os'] }

// 처음 열려 있는 폴더
export const DefaultFolder = FeaturedFolder.id

// 깃블로그 사이드바의 티어 색 : [선 · 글자, 어두운 바탕, 선택 바탕]
export const TierColors: Record<Tier, [string, string, string]> = {
  Bronze: ['#996C53', '#3a2a22', '#4a352a'],
  Silver: ['#DCDCDC', '#38383f', '#47474f'],
  Gold: ['#FFEE8B', '#3d3a24', '#4d4930'],
  Platinum: ['#A9FFB0', '#263a2a', '#304a35'],
  // Diamond · Ruby : solved.ac 색을 같은 방식으로 어둡게 (PS Trail 초안용)
  Diamond: ['#7FD9FF', '#22323d', '#2b3f4d'],
  Ruby: ['#FF7FA6', '#3d2229', '#4d2b34'],
}
