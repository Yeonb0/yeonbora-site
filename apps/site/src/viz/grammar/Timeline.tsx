// 타임라인 : 이름 붙은 단계, 눌러서 이동 (문법 2.4)
import { useEffect, useRef } from 'react'

export function Timeline(p: { names: string[]; k: number; onPick: (i: number) => void }) {
  const Ref = useRef<HTMLElement>(null)
  // 지금 단계가 보이게 가로로만 스크롤한다 (페이지는 움직이지 않는다)
  useEffect(() => {
    const Nav = Ref.current
    const Now = Nav?.querySelector<HTMLElement>('.now')
    if (!Nav || !Now) return
    const L = Now.offsetLeft - Nav.offsetLeft
    if (L < Nav.scrollLeft || L + Now.offsetWidth > Nav.scrollLeft + Nav.clientWidth) Nav.scrollLeft = L - Nav.clientWidth / 2 + Now.offsetWidth / 2
  }, [p.k])
  return (
    <nav className="vg-tl" aria-label="단계" ref={Ref}>
      {p.names.map((Name, i) => (
        <button key={i} type="button" className={i < p.k ? 'past' : i === p.k ? 'now' : undefined} aria-current={i === p.k ? 'step' : undefined} onClick={() => p.onPick(i)}>
          <span className="dot">{i + 1}</span>
          <span className="nm">{Name}</span>
        </button>
      ))}
    </nav>
  )
}
