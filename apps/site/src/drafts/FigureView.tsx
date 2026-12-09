// 다시 그린 그림 검토 : 넓은 화면은 원본 | 다시 그린 그림 두 칸, 좁은 화면은 전환
import { useState } from 'react'
import type { DraftsManifest } from './manifest'

type Fig = DraftsManifest['Figures'][number]

export function FigureView({ fig }: { fig: Fig }) {
  const [tab, setTab] = useState<'scan' | 'post'>('post')
  return (
    <>
      <nav className="tabs review-tabs">
        <button type="button" className={tab === 'scan' ? 'on' : ''} onClick={() => setTab('scan')}>
          원본
        </button>
        <button type="button" className={tab === 'post' ? 'on' : ''} onClick={() => setTab('post')}>
          다시 그린 그림
        </button>
      </nav>
      <div className="panes review-panes fig-panes" data-tab={tab}>
        <section className="pane pane-scan" aria-label="원본">
          <p className="fig-where">
            {fig.title} · {fig.id}
          </p>
          {fig.original ? <img className="fig-original" src={fig.original} alt={`${fig.caption || fig.id} 원본`} /> : <p className="notice">원본 그림 없음</p>}
        </section>
        <section className="pane pane-post" aria-label="다시 그린 그림">
          <div className="post-body" dangerouslySetInnerHTML={{ __html: fig.html }} />
        </section>
      </div>
    </>
  )
}
