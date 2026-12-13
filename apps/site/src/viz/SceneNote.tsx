// 장면 설명 한 줄 : 단계형 시각화 아래에 지금 장면이 무슨 일인지 (2026-12-13 관리자 : viz 장면마다 한 줄 설명)
// 글은 그 글 본문 · 원본 그림에 있는 내용으로만 쓴다. 장면이 바뀌면 새 줄이 부드럽게 나타나고, 화면 읽기 프로그램이 읽는다
import { FadeInClass, fadeInCss } from './motion'
import { Role } from './palette'

export function SceneNote({ k, text }: { k: number; text?: string }) {
  return (
    <p aria-live="polite" style={{ margin: '6px 16px 0', color: Role.fg, fontSize: 15, lineHeight: 1.5, minHeight: '3em', wordBreak: 'keep-all' }}>
      <style>{fadeInCss(320)}</style>
      {text && (
        <span key={k} className={FadeInClass}>
          {text}
        </span>
      )}
    </p>
  )
}
