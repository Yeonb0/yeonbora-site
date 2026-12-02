// 허브 칸의 hairline 피규어 : lucasmarkes/hairline (MIT, LICENSE 참고) 의 core 와 피규어 일부를 옮겨 오고
// 학교 · 전구 · 연꽃 · 책과 독의 단순 피규어는 같은 엔진으로 새로 그렸다 (figures/school.ts · bulb.ts · lotus.ts · books.ts · mini.ts)
// 원본 : https://github.com/lucasmarkes/hairline (034f4bf, 0.5.1)
import { create, type Figure, type HairlineOptions } from './mount'
import { mount as schoolEngine } from './figures/school'
import { mount as laptopEngine } from './figures/laptop'
import { mount as bulbEngine } from './figures/bulb'
import { mount as lotusEngine } from './figures/lotus'
import { mount as relayEngine } from './figures/relay'
import { mount as turntableEngine } from './figures/turntable'
import { mount as booksEngine } from './figures/books'
import { mount as terminalEngine } from './figures/terminal'
import { windowMount, nodesMount, personMount } from './figures/mini'
import type { FigureId } from './intensity'
import type { FigureMount, Tour } from './core/stage'

export type { Figure, HairlineOptions, FigureId }

const Specs: Record<FigureId, { label: string; rest: string; engine: FigureMount; tour?: Tour }> = {
  school: { label: 'A school with a clock tower and a flag', rest: 'rest', engine: schoolEngine },
  laptop: { label: 'A thin laptop, open on its hinge', rest: 'rest', engine: laptopEngine },
  bulb: { label: 'A light bulb on a socket', rest: 'off', engine: bulbEngine },
  lotus: { label: 'A lotus bud on a leaf', rest: 'bud', engine: lotusEngine },
  relay: { label: 'A hub with four branches of tiles', rest: 'rest', engine: relayEngine, tour: [[45, 145], [140, 253], [271, 258], [355, 216], [344, 151], null] },
  turntable: { label: 'Blocks on a turntable', rest: 'az 045° · el 30°', engine: turntableEngine },
  books: { label: 'Books on a shelf', rest: 'rest', engine: booksEngine },
  terminal: { label: 'A terminal window with its history in rows', rest: 'rest', engine: terminalEngine },
  window: { label: 'A window with a prompt', rest: 'rest', engine: windowMount },
  nodes: { label: 'Tiles linked to a centre tile', rest: 'rest', engine: nodesMount },
  person: { label: 'A person', rest: 'rest', engine: personMount },
}

export const mountFigure = (id: FigureId, el: HTMLElement, options?: HairlineOptions): Figure =>
  create({ id, ...Specs[id] }, el, options)
