// "시안 반영" : 작업대 db 의 미반영 기록을 저장소 파일 (config.json · review.json · 글 · 그림 review.json) 에 적용한다
import { parse } from 'yaml'
import type { Edit } from '../../src/drafts/edits'
import type { Candidate } from '../viz/backlog'
import { validateValue, type Review, type VizConfig } from '../../src/viz/types'

export interface Repo {
  Configs: Record<string, VizConfig>
  Reviews: Record<string, Review>
  // 다시 그린 그림 (figure) 의 review.json
  FigureReviews?: Record<string, Review>
  // 글 경로 → 파일 전체 (frontmatter 포함)
  Posts: Record<string, string>
  // 시각화 후보 목록 (없으면 candidate 기록은 모두 건너뜀)
  Backlog?: Candidate[]
}

export type StoredEdit = Edit & { id: string }

export interface ApplyResult {
  Repo: Repo
  Applied: string[]
  Skipped: { id: string; reason: string }[]
}

const count = (s: string, sub: string) => (sub ? s.split(sub).length - 1 : 0)

// 손글씨 글 승인 / 반려 : frontmatter 의 draft · review · reviewNote 줄만 바꾸고 다른 줄은 그대로 둔다
export function setReviewFront(text: string, status: 'approved' | 'rejected', note: string): string {
  const M = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(text)
  if (!M) throw new Error('frontmatter 없음 : review 줄을 찾지 못함')
  const Lines = M[1].split('\n')
  const Out: string[] = []
  let inNote = false
  for (const line of Lines) {
    // 여러 줄 reviewNote (Obsidian 에서 고친 경우) 의 이어지는 줄도 함께 지운다
    if (inNote && /^\s+\S/.test(line)) continue
    inNote = false
    if (/^reviewNote\s*:/.test(line)) {
      inNote = true
      continue
    }
    if (status === 'approved' && /^draft\s*:\s*true\s*(#.*)?$/i.test(line)) continue
    Out.push(line)
  }
  const I = Out.findIndex((l) => /^review\s*:/.test(l))
  if (I === -1) throw new Error('frontmatter 에 review 줄이 없음')
  Out[I] = `review: ${status}`
  if (status === 'rejected') Out.splice(I + 1, 0, `reviewNote: ${JSON.stringify(note)}`)
  // 승인했는데 draft 가 남으면 (draft: yes 같은 다른 표기) 조용히 비공개로 남지 않게 멈춘다
  if (status === 'approved' && (parse(Out.join('\n')) as { draft?: unknown } | null)?.draft === true) throw new Error('승인했지만 draft 줄을 지우지 못함 (draft: true 로 고쳐 주세요)')
  return text.slice(0, M.index) + '---\n' + Out.join('\n') + '\n---' + M[2] + text.slice(M.index + M[0].length)
}

export function applyEdits(Input: Repo, Edits: StoredEdit[], today: string): ApplyResult {
  const Repo: Repo = structuredClone(Input)
  const Applied: string[] = []
  const Skipped: ApplyResult['Skipped'] = []
  const Todo = Edits.filter((e) => e.applied === false).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))

  // 같은 블록을 여러 번 고쳤으면 마지막 것만 원문에 적용하고, 앞의 것은 함께 반영된 것으로 본다
  const BodyKey = (e: Extract<Edit, { kind: 'body' }>) => `${e.post}\n${e.find}`
  const LastBody = new Map<string, string>()
  for (const e of Todo) if (e.kind === 'body') LastBody.set(BodyKey(e), e.id)
  const Superseded = new Map<string, string[]>()
  for (const e of Todo) {
    if (e.kind !== 'body') continue
    const Last = LastBody.get(BodyKey(e))!
    if (Last !== e.id) Superseded.set(Last, [...(Superseded.get(Last) ?? []), e.id])
  }

  // 글 검토는 글마다 마지막 것만 적용하고, 본문 수정을 다 본 뒤에 판단한다
  const LastPostReview = new Map<string, StoredEdit & { kind: 'post-review' }>()
  for (const e of Todo) if (e.kind === 'post-review') LastPostReview.set(e.post, e)
  // 후보 고르기도 후보마다 마지막 것만 적용하고 앞의 것은 함께 반영한다
  const LastCand = new Map<string, string>()
  for (const e of Todo) if (e.kind === 'candidate') LastCand.set(e.cand, e.id)
  const CandGroup = new Map<string, string[]>()
  for (const e of Todo) if (e.kind === 'candidate') CandGroup.set(e.cand, [...(CandGroup.get(e.cand) ?? []), e.id])
  const SkippedBody: { post: string; at: string }[] = []

  for (const e of Todo) {
    const skip = (reason: string) => Skipped.push({ id: e.id, reason })
    if (e.kind === 'config') {
      const Field = Repo.Configs[e.vizId]?.[e.key]
      if (!Repo.Configs[e.vizId]) skip(`없는 시각화 : ${e.vizId}`)
      else if (!Field) skip(`없는 키 : ${e.vizId}.${e.key}`)
      else {
        const V = validateValue(Field, e.value)
        if (!V.ok) skip(`${e.vizId}.${e.key} : ${V.reason}`)
        else {
          // 문구 객체는 원래 키 순서를 지켜 diff 를 바뀐 줄만으로
          const Old = Field.value
          const Value = typeof Old === 'object' && Old && typeof V.value === 'object' ? Object.fromEntries(Object.keys(Old).map((k) => [k, (V.value as Record<string, string>)[k]])) : V.value
          Field.value = Value as never
          Applied.push(e.id)
        }
      }
    } else if (e.kind === 'review' && e.figureId) {
      const R = Repo.FigureReviews?.[e.figureId]
      if (!R) skip(`없는 그림 : ${e.figureId}`)
      else {
        Repo.FigureReviews![e.figureId] = { ...R, status: e.status, note: e.note, updated: today }
        Applied.push(e.id)
      }
    } else if (e.kind === 'review') {
      const R = Repo.Reviews[e.vizId]
      if (!R) skip(`없는 시각화 : ${e.vizId}`)
      else {
        Repo.Reviews[e.vizId] = { ...R, status: e.status, note: e.note, updated: today }
        Applied.push(e.id)
      }
    } else if (e.kind === 'post-review') {
      continue
    } else if (e.kind === 'candidate') {
      if (LastCand.get(e.cand) !== e.id) continue
      const Group = CandGroup.get(e.cand)!
      const C = Repo.Backlog?.find((c) => c.id === e.cand)
      const Why = !Repo.Backlog ? '후보 목록 없음' : !C ? `없는 후보 (${e.cand})` : C.status === 'built' ? `이미 만든 후보 (${e.cand})` : ''
      if (Why) for (const id of Group) Skipped.push({ id, reason: Why })
      else {
        C!.status = e.choice === 'build' ? 'chosen' : 'skipped'
        C!.note = e.note
        Applied.push(...Group)
      }
    } else {
      if (LastBody.get(BodyKey(e)) !== e.id) continue
      const Text = Repo.Posts[e.post]
      const Group = [...(Superseded.get(e.id) ?? []), e.id]
      const N = Text === undefined ? -1 : count(Text, e.find)
      if (N === 1) {
        Repo.Posts[e.post] = Text.replace(e.find, () => e.replace)
        Applied.push(...Group)
      } else {
        const Why = N === -1 ? `없는 글 : ${e.post}` : N === 0 ? '원문에서 찾지 못함' : `원문에 ${N}번 나옴`
        for (const id of Group) Skipped.push({ id, reason: Why })
        for (const id of Group) SkippedBody.push({ post: e.post, at: Todo.find((t) => t.id === id)!.at })
      }
    }
  }

  for (const [post, e] of LastPostReview) {
    const Group = Todo.filter((t) => t.kind === 'post-review' && t.post === post).map((t) => t.id)
    const Text = Repo.Posts[post]
    let Why = ''
    // 승인 전에 고친 내용이 빠진 채 공개되지 않게 : 앞선 본문 수정이 건너뛰어졌으면 승인도 건너뛴다
    if (Text === undefined) Why = `없는 글 : ${post}`
    else if (e.status === 'approved' && SkippedBody.some((b) => b.post === post && b.at <= e.at)) Why = '같은 글의 본문 수정이 반영되지 않음'
    if (!Why) {
      try {
        Repo.Posts[post] = setReviewFront(Text, e.status, e.note)
      } catch (err) {
        Why = (err as Error).message
      }
    }
    if (Why) for (const id of Group) Skipped.push({ id, reason: Why })
    else Applied.push(...Group)
  }
  return { Repo, Applied, Skipped }
}
