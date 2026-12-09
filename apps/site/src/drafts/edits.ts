// 작업대 기록 : 수정 한 건 = db 문서 하나 (edits/<id>). "시안 반영" 이 이 모양 그대로 읽는다
import { toValues, type FieldValue, type Values, type VizConfig } from '../viz/types'

export type Applied = false | { commit: string; at: string }

export type Edit = { at: string; vizId: string; applied: Applied } & (
  | { kind: 'config'; key: string; value: FieldValue }
  | { kind: 'body'; post: string; find: string; replace: string }
  // figureId 가 있으면 다시 그린 그림 검토 (vizId 는 빈 문자열), 반영 때 src/figures/<id>/review.json 을 바꾼다
  | { kind: 'review'; status: 'approved' | 'rejected'; note: string; figureId?: string }
  // 손글씨 글 검토 : vizId 는 빈 문자열, 반영 때 글 frontmatter (draft · review · reviewNote) 를 바꾼다
  | { kind: 'post-review'; post: string; status: 'approved' | 'rejected'; note: string }
  // 기존 글 시각화 후보 고르기 : vizId 는 빈 문자열, 반영 때 만들기 · 건너뛰기를 기록한다
  | { kind: 'candidate'; cand: string; choice: 'build' | 'skip'; note: string }
)

export type ConfigEdit = Extract<Edit, { kind: 'config' }>
export type BodyEdit = Extract<Edit, { kind: 'body' }>
export type ReviewEdit = Extract<Edit, { kind: 'review' }>
export type PostReviewEdit = Extract<Edit, { kind: 'post-review' }>
export type CandidateEdit = Extract<Edit, { kind: 'candidate' }>

const now = () => new Date().toISOString()

export const configEdit = (vizId: string, key: string, value: FieldValue): ConfigEdit => ({ kind: 'config', vizId, key, value, at: now(), applied: false })
export const bodyEdit = (vizId: string, post: string, find: string, replace: string): BodyEdit => ({ kind: 'body', vizId, post, find, replace, at: now(), applied: false })
export const reviewEdit = (vizId: string, status: 'approved' | 'rejected', note: string): ReviewEdit => ({ kind: 'review', vizId, status, note, at: now(), applied: false })
export const figureReviewEdit = (figureId: string, status: 'approved' | 'rejected', note: string): ReviewEdit => ({ kind: 'review', vizId: '', figureId, status, note, at: now(), applied: false })
export const postReviewEdit = (post: string, status: 'approved' | 'rejected', note: string): PostReviewEdit => ({ kind: 'post-review', vizId: '', post, status, note, at: now(), applied: false })
export const candidateEdit = (cand: string, choice: 'build' | 'skip', note: string): CandidateEdit => ({ kind: 'candidate', vizId: '', cand, choice, note, at: now(), applied: false })

// 아직 반영하지 않은 기록을 시간순으로
export const pendingSorted = (Edits: Edit[]): Edit[] => Edits.filter((e) => e.applied === false).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))

export function overlay(Config: VizConfig, Edits: Edit[], vizId: string): Values {
  const Out = toValues(Config)
  for (const e of pendingSorted(Edits)) {
    if (e.kind === 'config' && e.vizId === vizId && e.key in Config) Out[e.key] = e.value
  }
  return Out
}

export function latestBody(Edits: Edit[], post: string, find: string): string | undefined {
  let Last: string | undefined
  for (const e of pendingSorted(Edits)) if (e.kind === 'body' && e.post === post && e.find === find) Last = e.replace
  return Last
}

export function latestReview(Edits: Edit[], vizId: string): ReviewEdit | undefined {
  let Last: ReviewEdit | undefined
  for (const e of pendingSorted(Edits)) if (e.kind === 'review' && !e.figureId && e.vizId === vizId) Last = e
  return Last
}

export function latestFigureReview(Edits: Edit[], figureId: string): ReviewEdit | undefined {
  let Last: ReviewEdit | undefined
  for (const e of pendingSorted(Edits)) if (e.kind === 'review' && e.figureId === figureId) Last = e
  return Last
}

export function latestPostReview(Edits: Edit[], post: string): PostReviewEdit | undefined {
  let Last: PostReviewEdit | undefined
  for (const e of pendingSorted(Edits)) if (e.kind === 'post-review' && e.post === post) Last = e
  return Last
}

export function latestCandidate(Edits: Edit[], cand: string): CandidateEdit | undefined {
  let Last: CandidateEdit | undefined
  for (const e of pendingSorted(Edits)) if (e.kind === 'candidate' && e.cand === cand) Last = e
  return Last
}

// 문서 id : 시각 + 난수 (경로 문법에 맞게 : 를 - 로)
export const editId = (e: Edit) => `${e.at.replace(/[:.]/g, '-')}-${Math.random().toString(36).slice(2, 6)}`
