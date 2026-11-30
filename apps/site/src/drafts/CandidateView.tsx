// 후보 고르기 : 글 안에서 후보 문단을 강조해 보여 주고 만들기 / 건너뛰기 + 메모
import { useState } from 'react'
import type { DraftCandidate } from '../../scripts/drafts/collect'
import type { DraftPost } from '../../scripts/drafts/render-post'
import { PostView } from './PostView'
import type { CandidateEdit } from './edits'

interface Props {
  cand: DraftCandidate
  post?: Omit<DraftPost, 'Images'>
  current?: CandidateEdit
  canWrite: boolean
  onChoose: (choice: 'build' | 'skip', note: string) => void
  onNext?: () => void
}

export function CandidateView({ cand, post, current, canWrite, onChoose, onNext }: Props) {
  const [note, setNote] = useState('')
  const send = (c: 'build' | 'skip') => {
    onChoose(c, note.trim())
    setNote('')
  }
  return (
    <>
      <section className="candidate-info">
        <p>
          <b>이유</b> {cand.reason}
        </p>
        <p>
          <b>아이디어</b> {cand.idea}
        </p>
      </section>
      <section className="pane-post candidate-post">
        {post ? (
          <>
            <h1>{post.title}</h1>
            <PostView post={post} vizValues={() => undefined} edited={() => undefined} onBlock={() => {}} focus={cand.block} />
          </>
        ) : (
          <div className="viz-loading" />
        )}
      </section>
      <div className="review-bar candidate-bar">
        {!canWrite && <p className="notice">기록할 수 없음</p>}
        {current && (
          <p className="review-now">
            {current.choice === 'build' ? '만들기' : '건너뛰기'}
            {current.note ? ` · ${current.note}` : ''}
          </p>
        )}
        <textarea rows={1} placeholder="메모" value={note} disabled={!canWrite} onChange={(e) => setNote(e.currentTarget.value)} />
        <div className="review-buttons">
          <button type="button" data-act="rejected" aria-pressed={current?.choice === 'skip'} disabled={!canWrite} onClick={() => send('skip')}>
            건너뛰기
          </button>
          <button type="button" data-act="approved" aria-pressed={current?.choice === 'build'} disabled={!canWrite} onClick={() => send('build')}>
            만들기
          </button>
        </div>
        {onNext && (
          <button type="button" onClick={onNext}>
            다음 후보
          </button>
        )}
      </div>
    </>
  )
}
