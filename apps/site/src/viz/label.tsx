// 라벨 문구의 LaTeX 식 첨자 : x_r · x_{nr} · A^T · A^{-1} 을 SVG tspan / HTML sub · sup 으로 그린다
import type { ReactNode } from 'react'

export type Piece = { text: string; kind: 'base' | 'sub' | 'sup' }

export function parseLabel(s: string): Piece[] {
  const Out: Piece[] = []
  let Base = ''
  let i = 0
  const flush = () => {
    if (Base) Out.push({ text: Base, kind: 'base' })
    Base = ''
  }
  while (i < s.length) {
    const c = s[i]
    if ((c === '_' || c === '^') && i + 1 < s.length) {
      let Text: string
      if (s[i + 1] === '{') {
        const End = s.indexOf('}', i + 2)
        if (End < 0) {
          Base += c
          i += 1
          continue
        }
        Text = s.slice(i + 2, End)
        i = End + 1
      } else {
        Text = s[i + 1]
        i += 2
      }
      flush()
      Out.push({ text: Text, kind: c === '_' ? 'sub' : 'sup' })
      continue
    }
    Base += c
    i += 1
  }
  flush()
  return Out
}

// 첨자 높이 (em) : 아래는 내리고 위는 올린다
const Shift = { base: 0, sub: 0.32, sup: -0.42 }

// <text> 안에 넣는다 : 첨자 뒤 글자는 원래 기준선으로 되돌린다
export function SvgLabel({ text }: { text: string }) {
  let Now = 0
  const Nodes: ReactNode[] = parseLabel(text).map((p, k) => {
    const Want = Shift[p.kind]
    const Dy = Want - Now
    Now = Want
    return (
      <tspan key={k} dy={Dy ? `${Dy}em` : undefined} fontSize={p.kind === 'base' ? undefined : '0.72em'}>
        {p.text}
      </tspan>
    )
  })
  return <>{Nodes}</>
}

export function HtmlLabel({ text }: { text: string }) {
  return (
    <>
      {parseLabel(text).map((p, k) => (p.kind === 'sub' ? <sub key={k}>{p.text}</sub> : p.kind === 'sup' ? <sup key={k}>{p.text}</sup> : <span key={k}>{p.text}</span>))}
    </>
  )
}
