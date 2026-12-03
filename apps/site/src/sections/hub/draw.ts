// 피규어가 처음 뜰 때 선을 펜으로 긋듯 그려 넣는다 : 선마다 stroke-dashoffset 을 줄여 선이 자라나게 하고, 판 (채움) 은 선이 거의 다 그어진 뒤 차오른다
// 엔진은 피규어가 화면에 보인 뒤 (IntersectionObserver) 프레임 루프에서 선을 만들고 모양 (d) 을 쓴다
// 그래서 보이기 시작한 뒤, 선 수와 길이가 두 프레임 연속 같아질 때까지 기다렸다가 잰다. 그 사이에는 .drawing 이 피규어를 가린다
// 선은 non-scaling-stroke 라 점선 길이가 화면 픽셀 기준이다 : viewBox 길이에 그려지는 배율을 곱한다
// 그리기가 끝나면 애니메이션을 걷어 내 호버 때 선 색 전환 · 움직임이 원래대로 돌아오게 한다

const Shapes = 'path, polygon, ellipse, line, circle'
const ViewWidth = 400

export type DrawOptions = {
  // 그리기 시작까지 기다리는 시간 (칸마다 조금씩 엇갈리게)
  delay?: number
  // 선 하나가 그어지는 시간
  stroke?: number
  // 첫 선부터 마지막 선이 시작될 때까지 퍼지는 시간
  spread?: number
  // 그리기가 시작될 때 (또는 그리지 않기로 했을 때) 한 번 부른다
  onStart?: () => void
}

export const drawIn = (Fig: HTMLElement, { delay = 0, stroke = 700, spread = 650, onStart }: DrawOptions = {}) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onStart?.()
    return
  }
  Fig.classList.add('drawing')
  // 선 수와 전체 길이 : 엔진이 다 그렸는지 보는 지문
  const sign = (Svg: SVGSVGElement) => {
    let Sum = 0
    const Els = Svg.querySelectorAll<SVGGeometryElement>(Shapes)
    Els.forEach((e) => {
      try {
        Sum += e.getTotalLength()
      } catch {
        // 길이를 잴 수 없는 선은 건너뛴다
      }
    })
    return `${Els.length}:${Math.round(Sum)}`
  }
  let Last = ''
  let Tries = 0
  const wait = () => {
    const Svg = Fig.querySelector<SVGSVGElement>(':scope > svg:not(.flat)')
    if (!Svg || !Fig.isConnected) {
      Fig.classList.remove('drawing')
      onStart?.()
      return
    }
    const Now = sign(Svg)
    if ((Now !== Last || Now.endsWith(':0')) && ++Tries < 60) {
      Last = Now
      requestAnimationFrame(wait)
      return
    }
    run(Svg)
  }
  const run = (Svg: SVGSVGElement) => {
    const Scale = Svg.getBoundingClientRect().width / ViewWidth
    const Els = [...Svg.querySelectorAll<SVGGeometryElement>(Shapes)].filter((e) => !e.closest('defs, mask'))
    const Ease = 'cubic-bezier(0.45, 0, 0.2, 1)'
    const Runs: Animation[] = []
    Els.forEach((El, i) => {
      const Style = getComputedStyle(El)
      const At = delay + (Els.length > 1 ? (i / (Els.length - 1)) * spread : 0)
      // 채움 : 선이 대부분 그어진 뒤 차오른다 (그 전에는 뒤쪽 선이 비쳐 밑그림처럼 보인다)
      if (Style.fill !== 'none') {
        Runs.push(El.animate({ fillOpacity: [0, 0, 1], offset: [0, 0.55, 1] }, { duration: stroke + spread, delay, easing: 'ease-out', fill: 'backwards' }))
      }
      if (Style.stroke === 'none' || Style.strokeWidth === '0px') return
      // 점선 · 길이를 잴 수 없는 선은 그어지는 대신 흐릿하게 나타난다
      let Len = 0
      try {
        Len = El.getTotalLength() * Scale
      } catch {
        Len = 0
      }
      if (El.classList.contains('dash') || !Number.isFinite(Len) || Len < 1) {
        Runs.push(El.animate({ strokeOpacity: [0, 1] }, { duration: stroke, delay: At, easing: Ease, fill: 'backwards' }))
        return
      }
      const L = Math.ceil(Len) + 2
      Runs.push(
        El.animate(
          { strokeDasharray: [`${L} ${L}`, `${L} ${L}`], strokeDashoffset: [L, 0] },
          { duration: stroke, delay: At, easing: Ease, fill: 'backwards' },
        ),
      )
    })
    Fig.classList.remove('drawing')
    onStart?.()
    Promise.all(Runs.map((r) => r.finished))
      .catch(() => undefined)
      .finally(() => Runs.forEach((r) => r.cancel()))
  }
  // 엔진의 관찰자가 먼저 만들어졌으므로 같은 순간에 보이면 엔진이 먼저 깨어난다
  const Seen = new IntersectionObserver((Es) => {
    if (!Es.some((e) => e.isIntersecting)) return
    Seen.disconnect()
    requestAnimationFrame(wait)
  })
  Seen.observe(Fig)
}
