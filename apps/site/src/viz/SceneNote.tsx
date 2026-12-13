// 장면 설명 목록 : 단계형 시각화 아래에 모든 장면 설명을 번호 목록으로 두고, 지금 장면 줄만 진하게 (2026-12-13 관리자)
// 지난 설명이 사라지지 않게 한다. 글은 그 글 본문 · 원본 그림에 있는 내용으로만 쓴다
import { Role } from './palette'

export function SceneNotes({ k, notes, reduced }: { k: number; notes: (string | undefined)[]; reduced?: boolean }) {
  if (!notes.some(Boolean)) return null
  return (
    <ol style={{ margin: '8px 16px 0', paddingLeft: '1.6em', fontSize: 14, lineHeight: 1.55, wordBreak: 'keep-all' }}>
      {notes.map((t, i) => (
        <li
          key={i}
          aria-current={i === k ? 'step' : undefined}
          style={{ color: i === k ? Role.fg : Role.dim, fontWeight: i === k ? 600 : 400, opacity: i > k ? 0.6 : 1, transition: reduced ? 'none' : 'color 300ms, opacity 300ms' }}
        >
          {t ?? ''}
        </li>
      ))}
    </ol>
  )
}
