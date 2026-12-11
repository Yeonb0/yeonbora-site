// 알고리즘 상세 : 시각화 칸 | 분할선 | 풀이 기록 (난이도 필터 + 티어 묶음)
import { useEffect, useRef, useState } from 'react'
import { Tiers } from '../data'
import { siteLoader, mountViz } from '../../../viz/mount'
import { parseTierHash, type Solved, type TierName } from '../solved'
import { SplitDefault, SplitMax, SplitMin, SplitStep, clampSplit, readSplit, writeSplit } from './split'
import './detail.css'

interface Props {
  rows: Solved[]
  // 시각화 id (없거나 불러오지 못하면 준비 중 칸을 보인다)
  vizId?: string
}

const rgba = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`

// 주소 해시에 고른 티어를 적는다 : 기록을 쌓지 않고, 방의 history.state (algoDepth 등) 는 그대로 둔다
const writeTierHash = (tier: TierName | 'all') => {
  const Url = new URL(location.href)
  Url.hash = tier === 'all' ? '' : `tier=${tier}`
  history.replaceState(history.state, '', Url.pathname + Url.search + Url.hash)
}

export function AlgoDetail({ rows, vizId }: Props) {
  // 있는 티어만 Tiers 순서로 묶는다
  const Groups = Tiers.map((t) => ({ name: t.name as TierName, color: t.color, rows: rows.filter((r) => r.tier === t.name) })).filter((g) => g.rows.length > 0)
  const Present = Groups.map((g) => g.name)

  const [tier, setTier] = useState<TierName | 'all'>('all')
  const [side, setSide] = useState(SplitDefault)
  const sideRef = useRef(side)
  sideRef.current = side

  // 시각화 : 칸이 그려지면 붙이고, 없거나 실패하면 준비 중 칸으로 돌아간다
  const vizRef = useRef<HTMLElement>(null)
  const [vizFailed, setVizFailed] = useState(false)
  useEffect(() => {
    const El = vizRef.current
    if (!vizId || !El) return
    // 로더가 못 찾으면 mountViz 는 조용히 끝나므로 먼저 확인한다 (불러오기는 한 번만 하고 재사용)
    const Loaded = siteLoader(vizId)
    if (!Loaded) {
      setVizFailed(true)
      return
    }
    let stop: (() => void) | undefined
    let gone = false
    mountViz(El, () => Loaded)
      .then((s) => {
        if (gone) s()
        else stop = s
      })
      .catch((err) => {
        console.warn('[viz] 불러오지 못함', err)
        if (!gone) setVizFailed(true)
      })
    return () => {
      gone = true
      stop?.()
    }
  }, [vizId])

  // 처음 그린 뒤 해시 · 저장된 너비를 읽는다 (서버 HTML 과 첫 화면을 맞추려고 effect 에서)
  useEffect(() => {
    setSide(readSplit())
    const sync = () => setTier(parseTierHash(location.hash, Present))
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
    // Present 는 rows 에서만 나온다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows])

  const pick = (t: TierName | 'all') => {
    setTier(t)
    writeTierHash(t)
  }

  const resize = (w: number) => {
    const n = clampSplit(w)
    setSide(n)
    writeSplit(n)
  }

  // 분할선 끌기 : 풀이 기록 칸이 오른쪽이라 왼쪽으로 끌면 넓어진다
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    const El = e.currentTarget
    const x0 = e.clientX
    const w0 = sideRef.current
    El.setPointerCapture(e.pointerId)
    El.classList.add('dragging')
    const move = (m: PointerEvent) => setSide(clampSplit(w0 - (m.clientX - x0)))
    const up = () => {
      El.removeEventListener('pointermove', move)
      El.removeEventListener('pointerup', up)
      El.removeEventListener('pointercancel', up)
      El.classList.remove('dragging')
      writeSplit(sideRef.current)
    }
    El.addEventListener('pointermove', move)
    El.addEventListener('pointerup', up)
    El.addEventListener('pointercancel', up)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const Moves: Record<string, number> = { ArrowLeft: side + SplitStep, ArrowRight: side - SplitStep, Home: SplitMin, End: SplitMax }
    if (!(e.key in Moves)) return
    e.preventDefault()
    resize(Moves[e.key])
  }

  const Shown = Groups.filter((g) => tier === 'all' || g.name === tier)

  return (
    <div className="algo-detail" style={{ '--side': `${side}px` } as React.CSSProperties}>
      {vizId && !vizFailed ? (
        <section className="viz" aria-label="시각화" data-viz={vizId} ref={vizRef}>
          <div className="viz-mount" />
        </section>
      ) : (
        <section className="viz viz-empty" aria-label="시각화">
          <svg aria-hidden="true" width="56" height="64" viewBox="0 0 56 64" fill="none" stroke="#4a4a46" strokeWidth="2">
            <rect x="8" y="40" width="40" height="14" rx="3" />
            <rect x="8" y="22" width="40" height="14" rx="3" />
            <rect x="8" y="4" width="40" height="14" rx="3" strokeDasharray="4 4" />
          </svg>
          <p>시각화 준비 중</p>
        </section>
      )}
      <div
        className="split"
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="시각화와 풀이 기록 너비 조절"
        aria-valuemin={SplitMin}
        aria-valuemax={SplitMax}
        aria-valuenow={side}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onDoubleClick={() => resize(SplitDefault)}
      >
        <span className="grip" />
      </div>
      <section className="solved" aria-label="풀이 기록">
        <h2>
          풀이 기록<span>{rows.length}문제</span>
        </h2>
        <div className="filters" role="group" aria-label="난이도로 거르기">
          <button type="button" className="filter" aria-pressed={tier === 'all'} onClick={() => pick('all')}>
            전체<span className="n">{rows.length}</span>
          </button>
          {Groups.map((g) => {
            const on = tier === g.name
            return (
              <button key={g.name} type="button" className="filter" aria-pressed={on} onClick={() => pick(g.name)} style={on ? { borderColor: rgba(g.color, 0.5), background: rgba(g.color, 0.16) } : undefined}>
                <i style={{ background: g.color }} />
                {g.name}
                <span className="n">{g.rows.length}</span>
              </button>
            )
          })}
        </div>
        <div className="groups">
          {Shown.map((g) => (
            // 필터를 바꾸면 묶음을 새로 그려 들어오기 애니메이션을 다시 한다
            <div key={`${tier}-${g.name}`} className="group">
              <h3 style={{ color: g.color }}>
                <i style={{ background: g.color }} />
                {g.name}
                <small>{g.rows.length}</small>
              </h3>
              {g.rows.map((r) => (
                <a key={r.id} className="item" href={`/posts/${r.id}/`}>
                  <span className="num">{r.num ?? ''}</span>
                  <span className="name">{r.name}</span>
                  <span className="date">{r.date}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
