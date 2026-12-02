// 타임라인 : 기록이 있는 날을 | 선 하나씩 가로로 늘어놓고, 가운데 바늘에 걸린 날의 요약과 목록을 위에 보여 준다
// 선은 커밋 (보라) · 블로그 (노랑) · 위키 (청록) 마디를 쌓은 것, 길이는 그날 쓴 양 (로그)
// 바늘에 걸린 선만 화면 아래까지 길어지고 굵어진다. 휠 한 칸 = 한 날, 빠르게 굴리면 목표 칸이 쌓여 이어서 움직인다
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Day, Kind } from './days'
import './timeline.css'

const KindInfo: Record<Kind, { name: string; color: string }> = {
  c: { name: '커밋', color: 'var(--tl-commit)' },
  b: { name: '블로그', color: 'var(--tl-blog)' },
  w: { name: '위키', color: 'var(--tl-wiki)' },
}
const Order: Kind[] = ['c', 'b', 'w']
const WeekDays = ['일', '월', '화', '수', '목', '금', '토']

// 선 하나의 칸 너비 (px)
const Slot = 26
// 평소 선 길이 범위 (px) : 쓴 양의 로그에 비례
const MinH = 22
const MaxH = 78
// 목록에 미리 보이는 개수 : 넘치면 호버로 아래에 전체를 펼친다
const Show = 3
// 2주 넘게 빈 기간은 점 몇 개로 줄인다
const GapDays = 14
// 트랙패드 : 이만큼 (px) 밀 때마다 한 칸
const PadStep = 40
// 상세의 맨 위가 화면 위에서 이만큼 (px) 은 떨어져 있어야 한다
const FitTop = 12

const lg = (n: number) => Math.log2(1 + n)
const dayNum = (d: string) => Date.parse(d + 'T00:00:00Z') / 864e5
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 「」 로 감싼 부분을 굵게
const Bold = ({ text }: { text: string }) => (
  <>{text.split(/(「[^」]*」)/).map((p, i) => (p.startsWith('「') ? <b key={i}>{p.slice(1, -1)}</b> : p))}</>
)

function Detail({ day }: { day: Day }) {
  const [Y, M, D] = day.date.split('-')
  const Wd = WeekDays[new Date(day.date + 'T00:00:00Z').getUTCDay()]
  const Ref = useRef<HTMLDivElement>(null)
  // 펼칠 수 있는 칸 : 미리 보기보다 많거나, 제목이 잘린 칸
  const [Cut, setCut] = useState<Kind[]>([])
  const [Open, setOpen] = useState<Kind | null>(null)
  useLayoutEffect(() => {
    const Found: Kind[] = []
    Ref.current?.querySelectorAll<HTMLElement>('.tl-kind').forEach((el) => {
      const K = el.dataset.kind as Kind
      const Over = [...el.querySelectorAll<HTMLElement>(':scope > ul li')].some((li) => li.scrollWidth > li.clientWidth + 1)
      if (day.items[K].length > Show || Over) Found.push(K)
    })
    setCut(Found)
    setOpen(null)
  }, [day])

  // 화면 높이 · 글꼴 · 확대 비율과 상관없이 날짜가 위로 잘리지 않게 : 실제로 넘치면 한 단계씩 줄인다
  // 1 : 목록은 제목 줄만, 2 : 날짜 · 요약을 작게, 3 : 요약 덧붙임 (시리즈 · 주제 이름) 숨김
  useLayoutEffect(() => {
    const El = Ref.current
    if (!El) return
    const fit = () => {
      El.classList.remove('fit-1', 'fit-2', 'fit-3')
      // 위로 잘리거나, 아래 테이프를 덮으면 넘친 것
      const Over = () => {
        const R = El.getBoundingClientRect()
        return R.top < FitTop || R.bottom > El.parentElement!.getBoundingClientRect().bottom - 4
      }
      for (let L = 1; L <= 3 && Over(); L++) El.classList.add(`fit-${L}`)
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [day])

  return (
    <div className="tl-detail" ref={Ref}>
      <h2 aria-live="polite">
        <span className="tl-md">
          {M}.{D}
        </span>
        <span className="tl-yw">
          <span>{Y}</span>
          <span>{Wd}요일</span>
        </span>
      </h2>
      {day.lines.length > 0 && (
        <ul className="tl-sum">
          {day.lines.map((l, i) => (
            <li key={i}>
              <i style={{ background: KindInfo[l.kind].color }} />
              <span>
                <Bold text={l.text} />
                {l.sub && <small>{l.sub}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {Order.map((k) => {
        const List = day.items[k]
        const N = List.length
        const CanOpen = Cut.includes(k)
        return (
          <div
            key={k}
            data-kind={k}
            className={`tl-kind${N ? '' : ' empty'}${CanOpen ? ' has-all' : ''}${Open === k ? ' open' : ''}`}
            tabIndex={CanOpen ? 0 : -1}
            onClick={(e) => {
              if (!CanOpen || (e.target as HTMLElement).closest('a')) return
              setOpen(Open === k ? null : k)
            }}
          >
            <div className="tl-head">
              <span className="tl-bar" style={{ background: KindInfo[k].color }} />
              {KindInfo[k].name} {N}
              {N > Show && <span className="tl-more">+{N - Show}</span>}
            </div>
            <ul>
              {List.slice(0, Show).map((it, i) => (
                <li key={i}>{it.title}</li>
              ))}
            </ul>
            {N > 0 && (
              <div className="tl-all">
                <ul>
                  {List.map((it, i) => (
                    <li key={i}>
                      {it.href ? (
                        <a href={it.href} {...(it.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
                          {it.title}
                        </a>
                      ) : (
                        it.title
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function Timeline({ days }: { days: Day[] }) {
  const TapeRef = useRef<HTMLDivElement>(null)
  const RootRef = useRef<HTMLDivElement>(null)
  const [Cur, setCur] = useState(days.length - 1)
  const CurRef = useRef(Cur)
  CurRef.current = Cur

  // 선 모양 : 마디 높이와 그 사이 빈 기간
  const Lines = useMemo(() => {
    const Max = Math.max(1, ...days.map((d) => lg(d.items.c.length + d.items.b.length + d.items.w.length)))
    return days.map((d, i) => {
      const Counts = Order.map((k) => d.items[k].length)
      const Total = Counts.reduce((a, b) => a + b, 0)
      const H = MinH + (MaxH - MinH) * (lg(Total) / Max)
      const Prev = days[i - 1]
      const Gap = Prev ? dayNum(d.date) - dayNum(Prev.date) : 0
      const [Y, M] = d.date.split('-').map(Number)
      const [Py, Pm] = Prev ? Prev.date.split('-').map(Number) : [0, 0]
      return {
        h: H,
        segs: Order.map((k, j) => ({ k, h: (H * Counts[j]) / Total })).filter((s) => s.h > 0),
        dots: Gap > GapDays ? Math.min(5, Math.ceil(Math.log2(Gap / 7))) : 0,
        month: !Prev || Py !== Y || Pm !== M ? (!Prev || Py !== Y ? `${Y}.${M}` : `${M}`) : '',
      }
    })
  }, [days])

  useEffect(() => {
    const Tape = TapeRef.current!
    const Root = RootRef.current!
    const Items = [...Tape.querySelectorAll<HTMLElement>('.tl-it')]
    const Lns = Items.map((it) => it.querySelector<HTMLElement>('.tl-ln')!)

    // 바늘에 걸린 선의 길이 : 테이프 높이의 55 ~ 80%, 쓴 양이 많을수록 길게. 선 끝 날짜가 화면 아래로 잘리지 않게 여유를 남긴다
    const longH = (h: number) => {
      const Room = Tape.clientHeight - 26 - 48
      return Math.max(h * 1.6, Math.min(Room, (Tape.clientHeight - 80) * (0.55 + (0.25 * (h - MinH)) / (MaxH - MinH))))
    }

    let Raf = 0
    const frame = () => {
      Raf = 0
      const Cx = Tape.getBoundingClientRect().left + Tape.clientWidth / 2
      let Best = -1
      let Bd = Infinity
      Items.forEach((it, i) => {
        const R = it.getBoundingClientRect()
        const Dx = R.left + R.width / 2 - Cx
        if (Math.abs(Dx) > window.innerWidth) {
          Lns[i].style.transform = ''
          return
        }
        // 높이는 이웃까지 조금, 굵기와 밝기는 가운데 한 줄만
        const H = Lines[i].h
        const Sy = 1 + 0.5 * Math.exp(-((Dx / 60) ** 2)) + (longH(H) / H - 1.5) * Math.exp(-((Dx / 16) ** 2))
        const Sx = 1 + 3 * Math.exp(-((Dx / 16) ** 2))
        Lns[i].style.transform = `scale(${Sx}, ${Sy})`
        Lns[i].style.opacity = String(0.22 + 0.78 * Math.exp(-((Dx / 34) ** 2)))
        if (Math.abs(Dx) < Bd) {
          Bd = Math.abs(Dx)
          Best = i
        }
      })
      if (Best >= 0 && Best !== CurRef.current) {
        CurRef.current = Best
        setCur(Best)
      }
      const Label = Items[CurRef.current]?.querySelector<HTMLElement>('.tl-dl')
      if (Label) Label.style.top = `${26 + longH(Lines[CurRef.current].h) + 14}px`
    }
    const req = () => {
      if (!Raf) Raf = requestAnimationFrame(frame)
    }

    // 브라우저 smooth 스크롤은 새 목표가 올 때마다 처음부터 다시 시작해 끊긴다
    // 현재 위치가 목표를 매 프레임 따라가게 해서, 목표가 바뀌어도 속도가 이어지게 한다
    let Target = -1
    let Anim = 0
    let X: number | null = null
    let Last = 0
    const posOf = (i: number) => Items[i].offsetLeft + Items[i].offsetWidth / 2 - Tape.clientWidth / 2
    const glide = (now: number) => {
      const Goal = posOf(Target)
      const Dt = Math.min(48, now - Last)
      Last = now
      if (X === null) X = Tape.scrollLeft
      X += (Goal - X) * (1 - Math.pow(1 - 0.13, Dt / 16.7))
      if (Math.abs(Goal - X) < 0.4) {
        Tape.scrollLeft = Goal
        X = null
        Anim = 0
        Tape.style.scrollSnapType = ''
        return
      }
      Tape.scrollLeft = X
      Anim = requestAnimationFrame(glide)
    }
    const go = (i: number) => {
      Target = Math.max(0, Math.min(Items.length - 1, i))
      if (reduced()) {
        Tape.scrollLeft = posOf(Target)
        return
      }
      Tape.style.scrollSnapType = 'none'
      if (!Anim) {
        Last = performance.now()
        Anim = requestAnimationFrame(glide)
      }
    }
    const step = (dir: number) => go((Anim && Target >= 0 ? Target : CurRef.current) + dir)

    // 휠 : 마우스 한 칸 = 한 날, 트랙패드는 PadStep 마다 한 날
    let Acc = 0
    let Idle = 0
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('.tl-all')) return
      e.preventDefault()
      const Dl = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      clearTimeout(Idle)
      Idle = window.setTimeout(() => (Acc = 0), 450)
      if (e.deltaMode || Math.abs(Dl) >= 50) {
        Acc = 0
        step(Math.sign(Dl))
        return
      }
      Acc += Dl
      while (Math.abs(Acc) >= PadStep) {
        step(Math.sign(Acc))
        Acc -= Math.sign(Acc) * PadStep
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if ((e.target as HTMLElement).closest('input, textarea')) return
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }
    const onClick = (e: MouseEvent) => {
      const It = (e.target as HTMLElement).closest<HTMLElement>('.tl-it')
      if (It) go(Items.indexOf(It))
    }

    // 처음에는 가장 최근 날이 바늘에 온다
    Tape.scrollLeft = posOf(Items.length - 1)
    req()
    Tape.addEventListener('scroll', req, { passive: true })
    Tape.addEventListener('click', onClick)
    Root.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', req)
    return () => {
      cancelAnimationFrame(Raf)
      cancelAnimationFrame(Anim)
      clearTimeout(Idle)
      Tape.removeEventListener('scroll', req)
      Tape.removeEventListener('click', onClick)
      Root.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', req)
    }
  }, [Lines])

  const Today = days[Cur]

  return (
    <div className="tl" ref={RootRef}>
      <div className="tl-info">{Today && <Detail key={Today.date} day={Today} />}</div>
      <div className="tl-tape" ref={TapeRef}>
        <div className="tl-row">
          {days.map((d, i) => {
            const L = Lines[i]
            const [, M, D] = d.date.split('-')
            return [
              L.dots > 0 && (
                <div key={`g${i}`} className="tl-gap" style={{ width: 16 + L.dots * 7 }} aria-hidden="true">
                  {Array.from({ length: L.dots }, (_, j) => (
                    <b key={j} />
                  ))}
                </div>
              ),
              <button
                key={d.date}
                type="button"
                className={`tl-it${i === Cur ? ' cur' : ''}`}
                style={{ width: Slot, '--i': Math.max(0, days.length - 1 - i) } as CSSProperties}
                tabIndex={i === Cur ? 0 : -1}
                aria-label={`${Number(M)}월 ${Number(D)}일`}
                aria-current={i === Cur ? 'date' : undefined}
              >
                {L.month && <span className="tl-yl">{L.month}</span>}
                <span className="tl-grow">
                  <span className="tl-ln">
                    {L.segs.map((s) => (
                      <i key={s.k} style={{ height: s.h, background: KindInfo[s.k].color }} />
                    ))}
                  </span>
                </span>
                <span className="tl-dl">
                  {Number(M)}.{D}
                </span>
              </button>,
            ]
          })}
        </div>
      </div>
      <div className="tl-ph" aria-hidden="true" />
    </div>
  )
}
