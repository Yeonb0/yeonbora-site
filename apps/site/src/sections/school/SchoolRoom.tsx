// 학교 방 : 1 ~ 5학년 색 막대 계단 + 5학년 위 노란 원 (활동)
// 막대에 호버 (터치는 탭) 하면 그 막대에서 학년 색이 화면 전체로 번지고, 다 번진 뒤에 분류별로 쌓인 책이 나온다
// 노란 원은 같은 방식으로 원에서 화면 전체로 번지며 활동 목록을 연다
// 펼친 화면은 마우스가 화면 테두리 (위 · 오른쪽 · 아래 · 왼쪽) 로 가거나 Esc 를 누르면 왔던 모양으로 다시 줄어들며 닫힌다
// 책을 누르면 (끌지 않고) 그 수업 글이 모인 기술 블로그 폴더 · 시리즈로 책이 커지며 넘어간다 (blog-links.ts)
import { navigate } from 'astro:transitions/client'
import type { TransitionBeforeSwapEvent } from 'astro:transitions/client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { AnimationEvent, CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { ActivityCategories, ActivityYear, Activities, Categories, Years, categoryColor, categoryOf, nameUnits } from './data'
import type { Year } from './data'
import './school.css'

// 계단 높이 (화면 높이 대비 %)
const StepHeights = [18, 29, 40, 51, 62]
// 책을 들쭉날쭉하게 놓는 기본 왼쪽 여백 (%)
const Offsets = [3, 9, 1, 13, 6, 11, 0, 8]
const ActivityColor = '#FFB400'
// 누른 뒤 이만큼 (px) 움직여야 끌기가 시작된다 : 그 전에 놓으면 클릭
const DragSlop = 4

// 펼친 화면을 닫았다 열어도 옮긴 책 순서 · 위치가 남도록 페이지 단위로 기억한다
const SavedOrder = new Map<string, string[]>()
const SavedShift = new Map<string, number>()

// 열린 화면 : 학년 (0 ~ 4) 또는 활동
type Target = { kind: 'year'; index: number } | { kind: 'activity' }

interface Opened {
  target: Target
  // 번지기 시작 모양과 다 번진 모양 (clip-path)
  from: string
  to: string
  closing: boolean
}

const keyOf = (t: Target) => (t.kind === 'year' ? `year-${t.index}` : 'activity')

// links : 과목 이름 → 기술 블로그 주소 (pages/school/index.astro 가 빌드 때 만든다)
export default function SchoolRoom({ links = {} }: { links?: Record<string, string> }) {
  const [opened, setOpened] = useState<Opened | null>(null)
  const [canHover, setCanHover] = useState(true)
  const BarRefs = useRef<(HTMLButtonElement | null)[]>([])
  // 막대 안 학년 숫자 : 펼친 화면의 큰 숫자가 여기서 그대로 커진다
  const NumRefs = useRef<(HTMLSpanElement | null)[]>([])
  const SunRef = useRef<HTMLButtonElement | null>(null)
  // 닫힌 직후 커서 아래에 있는 입구는 커서가 한 번 벗어날 때까지 호버로 다시 열지 않는다
  const Blocked = useRef<string | null>(null)
  const LastPointer = useRef({ x: -1, y: -1 })

  useEffect(() => {
    const Query = window.matchMedia('(any-hover: hover) and (any-pointer: fine)')
    setCanHover(Query.matches)
    const onChange = () => setCanHover(Query.matches)
    const onMove = (e: PointerEvent) => {
      LastPointer.current = { x: e.clientX, y: e.clientY }
    }
    Query.addEventListener('change', onChange)
    window.addEventListener('pointermove', onMove)
    return () => {
      Query.removeEventListener('change', onChange)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // 뒤로 가기 (브라우저 버튼 · 휴대폰 제스처) 로도 펼친 화면을 닫는다
  // 열 때 같은 주소로 기록을 하나 쌓고 (Pushed), 닫을 때 그 기록을 되돌린다
  // 이 기록의 popstate 는 Astro 라우터보다 먼저 받아 막는다 : 그대로 두면 같은 페이지를 다시 불러온다
  const Pushed = useRef(false)
  // 직접 history.back() 을 불렀다 : 돌아오는 popstate 를 조용히 삼킨다
  const SelfBack = useRef(false)
  // 책을 눌러 블로그로 갈 때 : 쌓은 기록을 먼저 되돌린 뒤 넘어간다
  const PendingNav = useRef<string | null>(null)
  // 펼친 채로 새로고침해 남은 기록 : 다음 뒤로 가기 한 번은 그 기록을 지우는 데 쓴다
  const Stale = useRef(false)

  const unpush = () => {
    if (!Pushed.current) return false
    Pushed.current = false
    SelfBack.current = true
    history.back()
    return true
  }

  const close = () => {
    setOpened((o) => (o && !o.closing ? { ...o, closing: true } : o))
    unpush()
  }

  const leaveTo = (href: string) => {
    PendingNav.current = href
    if (!unpush()) {
      PendingNav.current = null
      navigate(href)
    }
  }

  useEffect(() => {
    Stale.current = !!history.state?.schoolFlood
    const onPop = (e: PopStateEvent) => {
      if (SelfBack.current) {
        SelfBack.current = false
        e.stopImmediatePropagation()
        const Href = PendingNav.current
        PendingNav.current = null
        if (Href) navigate(Href)
        return
      }
      if (Pushed.current) {
        Pushed.current = false
        e.stopImmediatePropagation()
        setOpened((o) => (o && !o.closing ? { ...o, closing: true } : o))
        return
      }
      if (Stale.current) {
        Stale.current = false
        e.stopImmediatePropagation()
      }
    }
    // capture : 같은 window 리스너 중 Astro 라우터 (bubble) 보다 먼저 불린다
    window.addEventListener('popstate', onPop, { capture: true })
    return () => window.removeEventListener('popstate', onPop, { capture: true })
  }, [])

  useEffect(() => {
    if (!opened) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [opened])

  const push = () => {
    if (Pushed.current) return
    // Astro 기록 (index · 스크롤) 은 그대로 두고 표시만 더한다
    history.pushState({ ...history.state, schoolFlood: true }, '')
    Pushed.current = true
    Stale.current = false
  }

  const open = (target: Target, viaHover: boolean) => {
    if (opened) return
    if (viaHover && Blocked.current === keyOf(target)) return
    push()
    const W = window.innerWidth
    const H = window.innerHeight
    if (target.kind === 'year') {
      const R = BarRefs.current[target.index]?.getBoundingClientRect()
      if (!R) return
      setOpened({ target, from: `inset(${R.top}px ${W - R.right}px ${H - R.bottom}px ${R.left}px)`, to: 'inset(0px 0px 0px 0px)', closing: false })
    } else {
      const R = SunRef.current?.getBoundingClientRect()
      if (!R) return
      const Cx = R.left + R.width / 2
      const Cy = R.top + R.height / 2
      const Far = Math.hypot(Math.max(Cx, W - Cx), Math.max(Cy, H - Cy))
      setOpened({ target, from: `circle(${R.width / 2}px at ${Cx}px ${Cy}px)`, to: `circle(${Far}px at ${Cx}px ${Cy}px)`, closing: false })
    }
  }

  const finishClose = () => {
    // 닫힌 자리 아래에 커서가 있으면 그 입구는 커서가 벗어날 때까지 막는다
    const { x, y } = LastPointer.current
    const Under = x >= 0 ? document.elementFromPoint(x, y)?.closest('[data-entry]') : null
    Blocked.current = Under ? Under.getAttribute('data-entry') : null
    setOpened(null)
  }

  const entryProps = (target: Target) => ({
    'data-entry': keyOf(target),
    onMouseEnter: canHover ? () => open(target, true) : undefined,
    onMouseLeave: () => {
      if (Blocked.current === keyOf(target)) Blocked.current = null
    },
    onClick: () => open(target, false),
  })

  return (
    <div className="school">
      <h1 className="sr-only">학교</h1>
      <div className="stairs">
        {Years.map((y, i) => (
          <button
            key={y.n}
            ref={(el) => {
              BarRefs.current[i] = el
            }}
            className="step"
            type="button"
            aria-label={`${y.n}학년`}
            style={{ height: `${StepHeights[i]}%`, background: y.color, color: y.light ? '#000' : '#fff' }}
            {...entryProps({ kind: 'year', index: i })}
          >
            <span
              className="step-n"
              ref={(el) => {
                NumRefs.current[i] = el
              }}
            >
              {y.n}
            </span>
          </button>
        ))}
        {/* 높이가 낮은 화면 (가로 휴대폰) 에서는 원이 화면 위로 잘리지 않게 위에서 16px 아래까지만 올린다 */}
        <button
          ref={SunRef}
          className="sun"
          type="button"
          aria-label="활동"
          style={{ bottom: `min(calc(${StepHeights[4]}% + clamp(80px, 16vh, 160px)), calc(100% - var(--sun) - 16px))`, background: ActivityColor }}
          {...entryProps({ kind: 'activity' })}
        >
          {/* 누를 수 있다는 신호 : 원 둘레로 번지는 빛 (::before) + 돌아가며 반짝이는 별 셋 */}
          <span className="spark spark-1" aria-hidden="true" />
          <span className="spark spark-2" aria-hidden="true" />
          <span className="spark spark-3" aria-hidden="true" />
        </button>
      </div>
      {opened && (
        <Flood
          key={keyOf(opened.target)}
          opened={opened}
          color={opened.target.kind === 'year' ? Years[opened.target.index].color : ActivityColor}
          ink={opened.target.kind === 'year' && !Years[opened.target.index].light ? '#fff' : '#000'}
          label={opened.target.kind === 'year' ? `${Years[opened.target.index].n}학년 과목` : '활동'}
          touch={!canHover}
          number={opened.target.kind === 'year' ? Years[opened.target.index].n : undefined}
          numberFrom={opened.target.kind === 'year' ? NumRefs.current[opened.target.index] : null}
          onClose={close}
          onClosed={finishClose}
        >
          {(lock) =>
            opened.target.kind === 'year' ? (
              <Shelf year={Years[opened.target.index]} lock={lock} links={links} onNavigate={leaveTo} />
            ) : (
              <Shelf year={ActivityYear} activity lock={lock} onNavigate={leaveTo} />
            )
          }
        </Flood>
      )}
    </div>
  )
}

// 번지며 열리고 줄어들며 닫히는 전체 화면. 내용은 다 번진 뒤에 나타나고 닫기 전에 먼저 사라진다
function Flood({
  opened,
  color,
  ink,
  label,
  touch,
  number,
  numberFrom,
  onClose,
  onClosed,
  children,
}: {
  opened: Opened
  color: string
  ink: string
  label: string
  touch: boolean
  number?: number
  numberFrom?: HTMLElement | null
  onClose: () => void
  onClosed: () => void
  children: (lock: (on: boolean) => void) => ReactNode
}) {
  // 책을 들고 있는 동안에는 테두리로 가도 닫지 않는다
  const Locked = useRef(false)
  // 펼친 화면 색에 맞춰 홈 버튼 원 색을 바꾼다 : 원은 글자색, 집 아이콘은 학년 색 (노란 1학년 위에서도 보이게)
  useEffect(() => {
    const Root = document.documentElement.style
    Root.setProperty('--home-circle', ink)
    Root.setProperty('--home-icon', color)
    return () => {
      Root.removeProperty('--home-circle')
      Root.removeProperty('--home-icon')
    }
  }, [ink, color])
  // 펼친 동안 홈 버튼 자리는 뒤로 가기 버튼이 맡는다 : 홈 버튼은 숨기고, 닫기 시작하면 다시 나온다 (school/home.css)
  useEffect(() => {
    const Root = document.documentElement
    if (opened.closing) delete Root.dataset.schoolFlood
    else Root.dataset.schoolFlood = ''
    return () => {
      delete Root.dataset.schoolFlood
    }
  }, [opened.closing])
  const leave = () => {
    if (!Locked.current) onClose()
  }
  // 학년 숫자 : 막대 안 숫자 모양에서 큰 숫자로 커지고, 닫을 때는 같은 자리로 줄어든다 (사라지지 않는다)
  const NumRef = useRef<HTMLSpanElement | null>(null)
  const NumAnim = (reverse: boolean) => {
    const To = NumRef.current
    if (!To || !numberFrom) return
    const F = numberFrom.getBoundingClientRect()
    const T = To.getBoundingClientRect()
    const Scale = parseFloat(getComputedStyle(numberFrom).fontSize) / parseFloat(getComputedStyle(To).fontSize)
    const Small = `translate(${F.left - T.left}px, ${F.top - T.top}px) scale(${Scale})`
    const Frames = [{ transform: Small }, { transform: 'none' }]
    const Still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    To.animate(reverse ? Frames.reverse() : Frames, {
      duration: Still ? 10 : reverse ? 400 : 450,
      delay: reverse && !Still ? 100 : 0,
      easing: 'cubic-bezier(0.7, 0, 0.2, 1)',
      fill: 'both',
    })
  }
  useLayoutEffect(() => {
    NumAnim(false)
    // 열릴 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (opened.closing) NumAnim(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened.closing])
  const onEnd = (e: AnimationEvent<HTMLElement>) => {
    if (e.target === e.currentTarget && e.animationName === 'school-unflood') onClosed()
  }
  const Style = { background: color, color: ink, '--from': opened.from, '--to': opened.to } as CSSProperties
  return (
    <section className={`flood${opened.closing ? ' closing' : ''}`} style={Style} aria-label={label} onAnimationEnd={onEnd}>
      {/* 홈 버튼 자리의 뒤로 가기 : 누르면 계단으로 돌아간다 */}
      <button className="flood-back" type="button" aria-label="계단으로 돌아가기" onClick={onClose}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="M11 6l-6 6 6 6" />
        </svg>
      </button>
      <button className="edge edge-top" type="button" tabIndex={-1} aria-hidden="true" onMouseEnter={leave} onClick={onClose} />
      {!touch && (
        <>
          <div className="edge edge-right" aria-hidden="true" onMouseEnter={leave} />
          <div className="edge edge-bottom" aria-hidden="true" onMouseEnter={leave} />
          <div className="edge edge-left" aria-hidden="true" onMouseEnter={leave} />
        </>
      )}
      {number !== undefined && (
        <span className="year-number" ref={NumRef} aria-hidden="true">
          {number}
        </span>
      )}
      <div className="flood-content">
        {children((on) => {
          Locked.current = on
        })}
      </div>
    </section>
  )
}

interface Held {
  name: string
  pile: string
  offX: number
  offY: number
  x: number
  y: number
  w: number
  pileLeft: number
  pileWidth: number
  color: string
  size: number
}

// left · top 대신 transform 으로 옮겨 레이아웃을 다시 하지 않는다 (기울기는 school.css 의 rotate(-3deg) 와 같다)
const heldTransform = (h: Held) => `translate3d(${h.x - h.offX}px, ${h.y - h.offY}px, 0) rotate(-3deg)`

function Shelf({
  year,
  activity,
  lock,
  links = {},
  onNavigate,
}: {
  year: Year
  activity?: boolean
  lock: (on: boolean) => void
  links?: Record<string, string>
  onNavigate: (href: string) => void
}) {
  const Source: { key: string; label: string; books: string[] }[] = activity
    ? ActivityCategories.map((c) => ({ ...c, books: Activities[c.key] }))
    : Categories.map((c) => ({ ...c, books: year.courses.filter((name) => categoryOf(name) === c.key) }))
  const Piles = Source.map((c, index) => ({
    ...c,
    id: `${activity ? 'a' : year.n}${c.key}`,
    color: categoryColor(year, index),
  })).filter((p) => p.books.length)

  const initialOrder = () => {
    const O: Record<string, string[]> = {}
    for (const p of Piles) O[p.id] = SavedOrder.get(p.id) ?? [...p.books].sort((a, b) => nameUnits(b) - nameUnits(a))
    return O
  }
  const [order, setOrder] = useState<Record<string, string[]>>(initialOrder)
  const [shift, setShift] = useState<Record<string, number>>({})
  const [held, setHeld] = useState<Held | null>(null)
  const HeldRef = useRef<Held | null>(null)
  // 들고 있는 책 : 끄는 동안 위치는 렌더 없이 이 요소의 transform 만 바꾼다
  const HeldElRef = useRef<HTMLDivElement | null>(null)
  const OrderRef = useRef(order)
  const BookRefs = useRef(new Map<string, HTMLLIElement>())
  const PrevTops = useRef<Map<string, number> | null>(null)
  const LockUntil = useRef(0)
  OrderRef.current = order
  // 끄는 중인 책의 window 리스너 · 프레임 정리 : 끄는 도중 방을 떠나도 남지 않게 한다
  const DragOff = useRef<(() => void) | null>(null)
  useEffect(
    () => () => {
      DragOff.current?.()
      lock(false)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // 순서가 바뀌면 다른 책들이 원래 자리에서 새 자리로 미끄러진다 (FLIP)
  useLayoutEffect(() => {
    const Prev = PrevTops.current
    if (!Prev) return
    PrevTops.current = null
    Prev.forEach((top, name) => {
      const El = BookRefs.current.get(name)
      if (!El) return
      const Dy = top - El.getBoundingClientRect().top
      if (Math.abs(Dy) < 0.5) return
      El.style.transition = 'none'
      El.style.transform = `translateY(${Dy}px)`
      El.getBoundingClientRect()
      El.style.transition = 'transform 220ms cubic-bezier(.2, .7, .2, 1)'
      El.style.transform = ''
    })
  }, [order])

  // 책 → 기술 블로그 : 누른 책에 전환 이름을 붙여 블로그 화면으로 커지게 한다 (Base.astro 의 school-book)
  const Going = useRef(false)
  const go = (name: string, El: HTMLElement) => {
    const Href = links[name]
    if (!Href || Going.current) return
    Going.current = true
    // 넘어가는 동안 테두리 호버로 닫히지 않게 한다
    lock(true)
    El.style.setProperty('view-transition-name', 'school-book')
    document.addEventListener(
      'astro:before-swap',
      (ev) => (ev as TransitionBeforeSwapEvent).newDocument.querySelector<HTMLElement>('main.section-posts')?.style.setProperty('view-transition-name', 'school-book'),
      { once: true },
    )
    onNavigate(Href)
  }

  const onKey = (e: ReactKeyboardEvent<HTMLLIElement>, name: string) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    go(name, e.currentTarget)
  }

  const grab = (e: ReactPointerEvent<HTMLLIElement>, name: string, pile: string, color: string, size: number) => {
    if (e.button !== 0) return
    e.preventDefault()
    const El = e.currentTarget
    const B = El.getBoundingClientRect()
    const P = (El.parentElement as HTMLElement).getBoundingClientRect()
    const Start: Held = { name, pile, offX: e.clientX - B.left, offY: e.clientY - B.top, x: e.clientX, y: e.clientY, w: B.width, pileLeft: P.left, pileWidth: P.width, color, size }
    // 끌기는 DragSlop 을 넘게 움직였을 때 시작한다 : 그 전에는 책이 흐려지지도 들리지도 않는다
    let Dragging = false
    const begin = () => {
      Dragging = true
      HeldRef.current = Start
      setHeld(Start)
      lock(true)
    }

    // 성능 : pointermove 마다 렌더하지 않는다
    // 마지막 커서 위치만 적어 두고 프레임마다 한 번, 먼저 책 위치를 다 읽은 뒤 (읽기) 들고 있는 책을 transform 으로 옮긴다 (쓰기)
    let Pending: { x: number; y: number } | null = null
    let Raf = 0
    const step = () => {
      Raf = 0
      const Cur = HeldRef.current
      const P = Pending
      Pending = null
      if (!Cur || !P) return
      const Next = { ...Cur, x: P.x, y: P.y }
      HeldRef.current = Next
      // 커서보다 아래에 중심이 있는 책 수 = 들고 있는 책이 들어갈 자리 (아래가 0번)
      const O = OrderRef.current[Cur.pile]
      const Others = O.filter((x) => x !== Cur.name)
      const Idx = Others.filter((x) => {
        const El = BookRefs.current.get(x)
        if (!El) return false
        const R = El.getBoundingClientRect()
        return R.top + R.height / 2 > P.y
      }).length
      const N = [...Others]
      N.splice(Idx, 0, Cur.name)
      if (N.join('|') !== O.join('|') && Date.now() > LockUntil.current) {
        LockUntil.current = Date.now() + 120
        const Tops = new Map<string, number>()
        for (const x of O) {
          const El = BookRefs.current.get(x)
          if (El) Tops.set(x, El.getBoundingClientRect().top)
        }
        PrevTops.current = Tops
        SavedOrder.set(Cur.pile, N)
        setOrder((prev) => ({ ...prev, [Cur.pile]: N }))
      }
      const H = HeldElRef.current
      if (H) H.style.transform = heldTransform(Next)
    }
    const move = (ev: PointerEvent) => {
      if (!Dragging) {
        if (Math.hypot(ev.clientX - Start.x, ev.clientY - Start.y) < DragSlop) return
        begin()
      }
      Pending = { x: ev.clientX, y: ev.clientY }
      if (!Raf) Raf = requestAnimationFrame(step)
    }
    const off = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      cancelAnimationFrame(Raf)
      Raf = 0
      if (DragOff.current === off) DragOff.current = null
    }
    const up = (ev: PointerEvent) => {
      off()
      // 끌기 전에 놓았다 : 클릭
      if (!Dragging) {
        if (ev.type === 'pointerup') go(name, El)
        return
      }
      // 놓은 자리는 마지막 커서 위치 (아직 프레임에 반영 안 된 것까지)
      if (HeldRef.current && ev.type === 'pointerup') HeldRef.current = { ...HeldRef.current, x: ev.clientX, y: ev.clientY }
      Pending = null
      lock(false)
      const D = HeldRef.current
      HeldRef.current = null
      setHeld(null)
      if (!D) return
      // 놓은 가로 위치를 칸 안으로 제한해 기억한다
      const Pct = Math.max(0, Math.min(100 - (D.w / D.pileWidth) * 100, ((D.x - D.offX - D.pileLeft) / D.pileWidth) * 100))
      SavedShift.set(D.name, Pct)
      setShift((prev) => ({ ...prev, [D.name]: Pct }))
    }
    DragOff.current?.()
    DragOff.current = off
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <>
      <div className="piles">
        {Piles.map((p) => {
          const Size = p.books.length > 8 ? 16 : 18
          return (
            <div className="pile" key={p.id}>
              <ul>
                {order[p.id].map((name, i) => {
                  // 책 길이 : 칸의 60% 에서 시작해 글자 폭 (24 글자분이 100%) 에 비례해 늘어난다. 더미끼리 기준이 같다
                  const Width = `${60 + 40 * Math.min(1, nameUnits(name) / 24)}%`
                  const Left = shift[name] ?? SavedShift.get(name)
                  const Linked = !!links[name]
                  return (
                    <li
                      key={name}
                      ref={(el) => {
                        if (el) BookRefs.current.set(name, el)
                        else BookRefs.current.delete(name)
                      }}
                      className={Linked ? 'book linked' : 'book'}
                      {...(Linked ? { role: 'link', tabIndex: 0, onKeyDown: (e: ReactKeyboardEvent<HTMLLIElement>) => onKey(e, name) } : {})}
                      style={{
                        width: Width,
                        marginLeft: `min(${Left ?? Offsets[i % Offsets.length]}%, calc(100% - ${Width}))`,
                        opacity: held?.name === name ? 0.15 : 1,
                        background: p.color,
                        fontSize: Size,
                      }}
                      onPointerDown={(e) => grab(e, name, p.id, p.color, Size)}
                    >
                      {name}
                    </li>
                  )
                })}
              </ul>
              <div className="floor" />
              <h2>{p.label}</h2>
            </div>
          )
        })}
      </div>
      {held && (
        <div ref={HeldElRef} className="book held" aria-hidden="true" style={{ transform: heldTransform(held), width: held.w, background: held.color, fontSize: held.size }}>
          {held.name}
        </div>
      )}
    </>
  )
}
