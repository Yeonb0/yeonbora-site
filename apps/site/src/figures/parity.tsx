// 2차원 parity 칸의 공용 조각 : 데이터 4 줄 x 7 칸 + Row parity 열 + Column parity 줄 (원본 그림 a · b · c · e 같은 값)
// parity 열 앞에는 띠를 끊는 틈과 굵은 세로선, Column parity 줄 위에는 굵은 가로선 (원본처럼 두 선이 끝까지 이어진다)
// 오류 칸은 테두리 칸, 화살표 (← 줄 · ↑ 열) 는 원본 자리 그대로
// CSS 는 그림마다 style.css 에 같은 규칙을 둔다 (클래스는 fig-<id>- 로 시작). 기준 파일 : net-parity-2d/style.css

export const Rows = ['11001111', '10111011', '01110010', '01010011']
export const ColRow = '01010101'

type Props = {
  p: string
  // 오류 칸 [줄, 칸] (줄 0 ~ 3, 칸 0 ~ 6)
  errs?: [number, number][]
  rowArrows?: number[]
  colArrows?: number[]
  // 화살표 열 자리를 둘지 (나란한 두 칸의 폭을 맞출 때)
  arrowCol?: boolean
  labels?: boolean
  gray?: boolean
  caption: string
}

export function ParityPanel({ p, errs = [], rowArrows = [], colArrows = [], arrowCol, labels, gray, caption }: Props) {
  const isErr = (r: number, c: number) => errs.some(([a, b]) => a === r && b === c)
  const Arrows = arrowCol ?? rowArrows.length > 0
  const Sep = <span className={`${p}-sep`} />
  const line = (s: string, r: number) => (
    <>
      {s
        .slice(0, 7)
        .split('')
        .map((d, c) => (
          <span key={c} className={`${p}-c${isErr(r, c) ? ` ${p}-err` : ''}`}>
            <span className={`${p}-d`}>{d}</span>
          </span>
        ))}
      {Sep}
      <span className={`${p}-c ${p}-par`}>
        <span className={`${p}-d`}>{s[7]}</span>
      </span>
    </>
  )
  return (
    <div className={`${p}-panel`}>
      <div className={`${p}-frame${gray ? ` ${p}-gray` : ''}`}>
        <div className={`${p}-grid${Arrows ? ` ${p}-arrows` : ''}${labels ? ` ${p}-labeled` : ''}`}>
          {Rows.map((Row, r) => (
            <div key={r} className={`${p}-row`}>
              {line(Row, r)}
              {Arrows && <span className={`${p}-ra`}>{rowArrows.includes(r) ? '←' : ''}</span>}
            </div>
          ))}
          <div className={`${p}-row ${p}-hrrow`}>
            <span className={`${p}-hr`} />
            {Sep}
          </div>
          <div className={`${p}-row ${p}-colrow`}>
            {line(ColRow, 4)}
            {Arrows && <span className={`${p}-ra`} />}
          </div>
          {colArrows.length > 0 && (
            <div className={`${p}-row ${p}-ca`}>
              {Array.from({ length: 7 }, (_, c) => (
                <span key={c}>{colArrows.includes(c) ? '↑' : ''}</span>
              ))}
            </div>
          )}
          {labels && (
            <>
              <span className={`${p}-rl`}>Row parities</span>
              <span className={`${p}-cl`}>Column parities</span>
            </>
          )}
        </div>
      </div>
      <p className={`${p}-cap`}>{caption}</p>
    </div>
  )
}
