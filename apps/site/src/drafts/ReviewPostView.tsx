// 글 검토 : 넓은 화면은 원본 | 글 두 칸, 좁은 화면은 원본 / 글 전환
import { useState } from 'react'
import type { DraftPost } from '../../scripts/drafts/render-post'
import { PostView } from './PostView'
import { ScanPane, type Scan } from './ScanPane'

interface Props {
  scans: Scan[]
  post?: Omit<DraftPost, 'Images'>
  edited: (find: string) => string | undefined
  onBlock: (index: number) => void
}

export function ReviewPostView({ scans, post, edited, onBlock }: Props) {
  const [tab, setTab] = useState<'scan' | 'post'>('post')
  return (
    <>
      <nav className="tabs review-tabs">
        <button type="button" className={tab === 'scan' ? 'on' : ''} onClick={() => setTab('scan')}>
          원본
        </button>
        <button type="button" className={tab === 'post' ? 'on' : ''} onClick={() => setTab('post')}>
          글
        </button>
      </nav>
      <div className="panes review-panes" data-tab={tab}>
        <section className="pane pane-scan">
          <ScanPane scans={scans} />
        </section>
        <section className="pane pane-post">
          {post ? (
            <>
              <h1>{post.title}</h1>
              <PostView post={post} vizValues={() => undefined} edited={edited} onBlock={onBlock} />
            </>
          ) : (
            <div className="viz-loading" />
          )}
        </section>
      </div>
    </>
  )
}
