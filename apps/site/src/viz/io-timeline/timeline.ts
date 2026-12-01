// 책 그림 39.4 ~ 39.7 의 시간 흐름표 : 폴링 · 인터럽트 · PIO 복사 · DMA
// 칸 하나 = 시간 한 단위. 1 · 2 는 프로세스, p 는 폴링, c 는 데이터 복사

export type Cell = '1' | '2' | 'p' | 'c' | '.'

export interface Scenario {
  id: 'polling' | 'interrupt' | 'pio' | 'dma'
  cpu: Cell[]
  disk: Cell[]
}

const row = (s: string): Cell[] => s.split('') as Cell[]

export const Scenarios: Scenario[] = [
  { id: 'polling', cpu: row('11111ppppp11111'), disk: row('.....11111.....') },
  { id: 'interrupt', cpu: row('1111122222' + '11111'), disk: row('.....11111.....') },
  { id: 'pio', cpu: row('11111ccc22222' + '11'), disk: row('........11111..') },
  { id: 'dma', cpu: row('11111' + '22222222' + '11'), disk: row('.....ccc11111..') },
]

export const Length = 15

// t 칸까지 (t 포함) 보이는 칸들 : 나머지는 '.' 로 비운다
export const upTo = (r: Cell[], t: number): Cell[] => r.map((c, i) => (i <= t ? c : '.'))

// CPU 가 프로세스 2 에게 쓰인 칸 수 (다른 일을 한 시간)
export const otherWork = (s: Scenario) => s.cpu.filter((c) => c === '2').length
// CPU 가 쓸모없이 보낸 칸 수 (폴링 · 복사)
export const wasted = (s: Scenario) => s.cpu.filter((c) => c === 'p' || c === 'c').length
