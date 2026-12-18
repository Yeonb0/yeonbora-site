// 시안 작업대 : 목록 → 시각화 조절 · 본문 수정 → 승인 / 반려, 손글씨 글 검토 (원본과 나란히)
import { useEffect, useMemo, useState } from 'react'
import type { DraftPost } from '../../scripts/drafts/render-post'
import type { FieldValue, Values } from '../viz/types'
import { Controls } from './Controls'
import { AlgoView, vizLabel } from './AlgoView'
import { CandidateBar, CandidateView } from './CandidateView'
import { bodyEdit, candidateEdit, configEdit, figureReviewEdit, latestBody, latestCandidate, latestFigureReview, latestPostReview, latestReview, overlay, pendingSorted, postReviewEdit, reviewEdit, type Edit } from './edits'
import { FigureView } from './FigureView'
import type { DraftsManifest } from './manifest'
import { PostView } from './PostView'
import { ReviewBar } from './ReviewBar'
import { keyAct } from './shortcuts'
import { ReviewPostView } from './ReviewPostView'
import { openStore, writeErrorState, type Store, type StoredEdit } from './store'
import { VizView } from './VizView'

type Post = Omit<DraftPost, 'Images'>
type Conn = 'loading' | 'ready' | 'offline'

const describe = (e: Edit): string => {
  if (e.kind === 'config') return `${e.vizId} · ${e.key} = ${JSON.stringify(e.value)}`
  if (e.kind === 'post-review') return `${e.post.split('/').pop()} · ${e.status === 'approved' ? '승인' : '반려'}${e.note ? ` · ${e.note}` : ''}`
  if (e.kind === 'body') return `본문 · ${e.find.slice(0, 24)} → ${e.replace.slice(0, 24)}`
  if (e.kind === 'review' && e.figureId) return `그림 ${e.figureId} · ${e.status === 'approved' ? '승인' : '반려'}${e.note ? ` · ${e.note}` : ''}`
  if (e.kind === 'candidate') return `후보 ${e.cand} · ${e.choice === 'build' ? '만들기' : '건너뛰기'}${e.note ? ` · ${e.note}` : ''}`
  return `${e.vizId} · ${e.status === 'approved' ? '승인' : '반려'}${e.note ? ` · ${e.note}` : ''}`
}

// 선택 값 : 시각화는 id, 글 검토는 post:<글 경로>, 후보 고르기는 cand:<후보 id>, 다시 그린 그림은 fig:<figure id>
const ReviewPrefix = 'post:'
const CandPrefix = 'cand:'
const FigPrefix = 'fig:'

export function App({ manifest }: { manifest: DraftsManifest }) {
  const [sel, setSel] = useState(manifest.Viz[0]?.id ?? (manifest.Reviews[0] ? ReviewPrefix + manifest.Reviews[0].post : manifest.Candidates[0] ? CandPrefix + manifest.Candidates[0].id : manifest.Figures[0] ? FigPrefix + manifest.Figures[0].id : ''))
  const [tab, setTab] = useState<'viz' | 'post'>('viz')
  const [Posts, setPosts] = useState<Record<string, Post>>({})
  const [store, setStore] = useState<Store | null>(null)
  const [conn, setConn] = useState<Conn>('loading')
  const [canWrite, setCanWrite] = useState(false)
  const [Edits, setEdits] = useState<StoredEdit[]>([])
  const [drag, setDrag] = useState<Values>({})
  const [block, setBlock] = useState<number | null>(null)
  const [blockText, setBlockText] = useState('')
  const [error, setError] = useState('')

  const Viz = manifest.Viz.find((v) => v.id === sel)
  const Rev = sel.startsWith(ReviewPrefix) ? manifest.Reviews.find((r) => ReviewPrefix + r.post === sel) : undefined
  const Cand = sel.startsWith(CandPrefix) ? manifest.Candidates.find((c) => CandPrefix + c.id === sel) : undefined
  const Fig = sel.startsWith(FigPrefix) ? manifest.Figures.find((f) => FigPrefix + f.id === sel) : undefined
  const PostPath = Viz?.post ?? Rev?.post ?? Cand?.post
  const Post = PostPath ? Posts[PostPath] : undefined

  // db 는 한 번만 연결 · 구독
  useEffect(() => {
    let Stop = () => {}
    let alive = true
    void openStore().then((s) => {
      if (!alive) return
      if (!s) return setConn('offline')
      setStore(s)
      const Timer = setTimeout(() => setConn((c) => (c === 'loading' ? 'offline' : c)), 10000)
      Stop = s.subscribe(
        (E) => {
          clearTimeout(Timer)
          setEdits(E)
          setConn('ready')
          setCanWrite(true)
        },
        () => {
          clearTimeout(Timer)
          setConn('offline')
          setCanWrite(false)
        },
      )
    })
    return () => {
      alive = false
      Stop()
    }
  }, [])

  useEffect(() => {
    if (!PostPath || Posts[PostPath]) return
    const File = manifest.Posts[PostPath]?.file
    if (!File) return
    void fetch(File)
      .then((r) => r.json() as Promise<Post>)
      .then((P) => setPosts((o) => ({ ...o, [PostPath]: P })))
      .catch(() => setError('글을 불러오지 못함'))
  }, [PostPath])

  useEffect(() => setDrag({}), [sel, Edits])

  const add = async (e: Edit) => {
    if (!store || !canWrite) return
    try {
      await store.add(e)
    } catch (err) {
      const R = writeErrorState((err as { code?: string }).code)
      if (!R.canWrite) {
        setCanWrite(false)
        setConn('offline')
      }
      setError(R.message)
      // 기록되지 않은 값은 미리보기에서도 되돌린다
      setDrag({})
    }
  }

  // 조절판은 기록된 값과 비교하고, 미리보기만 끄는 중의 값을 덮는다
  const committed = useMemo(() => (Viz ? overlay(Viz.config, Edits, Viz.id) : {}), [Viz, Edits])
  const values = useMemo(() => ({ ...committed, ...drag }), [committed, drag])
  // 글 검토의 기록 : 그 글의 본문 수정과 승인 / 반려
  // 후보 고르기의 기록은 vizId 가 '' 라 후보 id 로 고른다
  const Mine = pendingSorted(Edits).filter((e) => (Fig ? e.kind === 'review' && e.figureId === Fig.id : Cand ? e.kind === 'candidate' && e.cand === Cand.id : Rev ? (e.kind === 'body' || e.kind === 'post-review') && e.post === Rev.post : e.vizId === sel))
  const CandNow = Cand ? latestCandidate(Edits, Cand.id) : undefined
  const CandIdx = Cand ? manifest.Candidates.indexOf(Cand) : -1
  const NextCand = CandIdx >= 0 ? manifest.Candidates[CandIdx + 1] : undefined
  const Review = Fig ? latestFigureReview(Edits, Fig.id) : Rev ? latestPostReview(Edits, Rev.post) : latestReview(Edits, sel)
  // 이전 / 다음 : 목록 (시각화 → 글 검토 → 후보 → 다시 그린 그림) 순서대로 한 칸씩
  const Order = [...manifest.Viz.map((v) => v.id), ...manifest.Reviews.map((r) => ReviewPrefix + r.post), ...manifest.Candidates.map((c) => CandPrefix + c.id), ...manifest.Figures.map((f) => FigPrefix + f.id)]
  const At = Order.indexOf(sel)
  const go = (d: number) => {
    const Next = Order[At + d]
    if (Next === undefined) return
    setSel(Next)
    setBlock(null)
    window.scrollTo?.({ top: 0 })
  }
  // 단축키 ← → : 이전 / 다음 시안 (승인 · 반려 단축키는 ReviewBar)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const A = keyAct(e)
      if (A !== 'prev' && A !== 'next') return
      e.preventDefault()
      go(A === 'prev' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const openBlock = (i: number) => {
    if (!Post || !PostPath) return
    setBlock(i)
    setBlockText(latestBody(Edits, PostPath, Post.Blocks[i].text) ?? Post.Blocks[i].text)
  }
  const saveBlock = () => {
    if (block === null || !Post || !PostPath) return
    const Orig = Post.Blocks[block].text
    const Prev = latestBody(Edits, PostPath, Orig) ?? Orig
    if (blockText !== Prev) void add(bodyEdit(Viz?.id ?? '', PostPath, Orig, blockText))
    setBlock(null)
  }
  const onReview = (s: 'approved' | 'rejected', n: string) => {
    if (Fig) void add(figureReviewEdit(Fig.id, s, n))
    else if (Rev) void add(postReviewEdit(Rev.post, s, n))
    else if (Viz) void add(reviewEdit(Viz.id, s, n))
  }

  // 머리 줄 · 바닥 높이를 CSS 변수로 : 넓은 화면에서 왼쪽 칸이 둘 사이에 들어가게 (drafts.css)
  useEffect(() => {
    const Root = document.documentElement
    const Head = document.querySelector<HTMLElement>('.bench-head')
    const Foot = document.querySelector<HTMLElement>('.bench-foot')
    const set = () => {
      if (Head) Root.style.setProperty('--head-h', `${Head.offsetHeight}px`)
      if (Foot) Root.style.setProperty('--foot-h', `${Foot.offsetHeight}px`)
    }
    set()
    if (typeof ResizeObserver !== 'function') return
    const Ro = new ResizeObserver(set)
    for (const El of [Head, Foot]) if (El) Ro.observe(El)
    return () => Ro.disconnect()
  }, [sel])

  if (!Viz && !Rev && !Cand && !Fig) return <main className="empty">검토할 시안 없음</main>

  return (
    <main className="bench">
      <header className="bench-head">
        <select value={sel} onChange={(e) => setSel(e.currentTarget.value)} aria-label="시안">
          {manifest.Viz.length > 0 && (
            <optgroup label="시각화">
              {manifest.Viz.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id} · {vizLabel(v, manifest.Posts)}
                </option>
              ))}
            </optgroup>
          )}
          {manifest.Reviews.length > 0 && (
            <optgroup label="글 검토">
              {manifest.Reviews.map((r) => (
                <option key={r.post} value={ReviewPrefix + r.post}>
                  {r.title}
                </option>
              ))}
            </optgroup>
          )}
          {manifest.Candidates.length > 0 && (
            <optgroup label="후보 고르기">
              {manifest.Candidates.map((c) => (
                <option key={c.id} value={CandPrefix + c.id}>
                  {c.id} · {c.title}
                </option>
              ))}
            </optgroup>
          )}
          {manifest.Figures.length > 0 && (
            <optgroup label="다시 그린 그림">
              {manifest.Figures.map((f) => (
                <option key={f.id} value={FigPrefix + f.id}>
                  {f.id} · {f.title}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <nav className="pager" aria-label="시안 넘기기">
          <button type="button" aria-label="이전 시안" disabled={At <= 0} onClick={() => go(-1)}>
            ‹ 이전 <kbd>←</kbd>
          </button>
          <span className="pager-at">
            {At + 1} / {Order.length}
          </span>
          <button type="button" aria-label="다음 시안" disabled={At < 0 || At >= Order.length - 1} onClick={() => go(1)}>
            다음 › <kbd>→</kbd>
          </button>
        </nav>
        <span className={`conn ${conn}`}>{conn === 'ready' ? '기록 연결됨' : conn === 'loading' ? '연결 중' : '기록할 수 없음'}</span>
        {Viz && !Viz.algo && (
          <nav className="tabs">
            <button type="button" className={tab === 'viz' ? 'on' : ''} onClick={() => setTab('viz')}>
              시각화
            </button>
            <button type="button" className={tab === 'post' ? 'on' : ''} onClick={() => setTab('post')}>
              본문
            </button>
          </nav>
        )}
      </header>

      {error && (
        <p className="error" onClick={() => setError('')}>
          {error}
        </p>
      )}

      {Rev && <ReviewPostView key={Rev.post} scans={Rev.scans} post={Post} edited={(find) => latestBody(Edits, Rev.post, find)} onBlock={canWrite ? openBlock : () => {}} />}

      {Fig && <FigureView key={Fig.id} fig={Fig} />}

      {Cand && (
        <CandidateView key={Cand.id} cand={Cand} post={Post} />
      )}

      {Viz && (() => {
        const Stage = (
          <>
            <div className="stage">
              <VizView id={Viz.id} values={values} />
            </div>
            <Controls
              config={Viz.config}
              values={committed}
              readOnly={!canWrite}
              onPreview={(k, v: FieldValue) => setDrag((d) => ({ ...d, [k]: v }))}
              onCommit={(k, v) => void add(configEdit(Viz.id, k, v))}
            />
          </>
        )
        // 알고리즘 시각화는 글 본문 없이 이름과 시각화만
        if (Viz.algo) return <AlgoView algo={Viz.algo}>{Stage}</AlgoView>
        return (
          <div className="panes" data-tab={tab}>
            <section className="pane pane-viz">{Stage}</section>
            <section className="pane pane-post">
              {Post ? (
                <>
                  <h1>{Post.title}</h1>
                  <PostView post={Post} vizValues={(id) => (id === Viz.id ? values : undefined)} edited={(find) => latestBody(Edits, Viz.post ?? '', find)} onBlock={canWrite ? openBlock : () => {}} />
                </>
              ) : (
                <div className="viz-loading" />
              )}
            </section>
          </div>
        )
      })()}

      {block !== null && (
        <div className="sheet" role="dialog" aria-label="원문 수정">
          <textarea value={blockText} onChange={(e) => setBlockText(e.currentTarget.value)} rows={8} />
          <div className="review-buttons">
            <button type="button" onClick={() => setBlock(null)}>
              취소
            </button>
            <button type="button" onClick={saveBlock}>
              저장
            </button>
          </div>
        </div>
      )}

      <footer className="bench-foot">
        <details>
          <summary>기록 {Mine.length}건</summary>
          <ol className="edit-list">
            {Mine.map((e) => (
              <li key={(e as StoredEdit).id}>{describe(e)}</li>
            ))}
          </ol>
        </details>
        {Cand ? (
          <CandidateBar
            key={Cand.id}
            current={CandNow}
            canWrite={canWrite}
            onChoose={(c, n) => void add(candidateEdit(Cand.id, c, n))}
            onNext={NextCand ? () => setSel(CandPrefix + NextCand.id) : undefined}
          />
        ) : (
          <ReviewBar canWrite={canWrite} current={Review} onReview={onReview} onAdvance={() => go(1)} />
        )}
      </footer>
    </main>
  )
}
