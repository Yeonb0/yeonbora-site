// 종교학 방 목업 엔진 : 세 안이 공유한다. 각 안은 window.SCENE 으로 시점과 열림 각도만 정한다
(() => {
  const SC = window.SCENE
  const Q = new URLSearchParams(location.search)
  const RM = Q.has('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const TOUCH = matchMedia('(hover: none)').matches || Q.has('touch')

  const star = (cx, cy, R, r, n = 5, rot = -90) => {
    const p = []
    for (let i = 0; i < n * 2; i++) {
      const a = ((rot + (i * 180) / n) * Math.PI) / 180
      const d = i % 2 ? r : R
      p.push((cx + d * Math.cos(a)).toFixed(2) + ' ' + (cy + d * Math.sin(a)).toFixed(2))
    }
    return 'M' + p.join('L') + 'Z'
  }

  // 종교 목록 (실제 구현에서는 religions.ts) : s 는 시각적 무게를 맞추는 배율
  const RELIGIONS = [
    { id: 'christianity', ko: '기독교', s: 1.0, d: `<path class="f" d="M43 20h14v22h21v14H57v28H43V56H22V42h21z"/>` },
    { id: 'catholicism', ko: '가톨릭', s: 0.98, d: `<path class="f" d="M44 15h12v8H44zM43 23h14v19h21v13H57v30H43V55H22V42h21z"/>` },
    { id: 'buddhism', ko: '불교', s: 1.0, d: `<path class="s" style="stroke-width:8.5;stroke-linejoin:miter;stroke-linecap:butt" d="M30 20H50V80H70M20 70V50H80V30"/>` },
    { id: 'islam', ko: '이슬람', s: 1.02, d: `<g transform="translate(6 0)"><path class="f" d="M52 22A29 29 0 1 0 52 78A23 23 0 1 1 52 22Z"/><path class="f" d="${star(64, 50, 12, 5)}"/></g>` },
    { id: 'judaism', ko: '유대교', s: 1.0, d: `<path class="s" style="stroke-width:6.5;stroke-linejoin:miter" d="M50 17L81 69H19ZM50 83L19 31H81Z"/>` },
    { id: 'hinduism', ko: '힌두교', s: 1.0, d: `<g style="stroke-width:7"><path class="s" d="M28 40C27 29 42 25 47 33C51 41 42 47 35 46C50 45 68 51 68 63C68 75 53 80 43 76C35 73 31 66 35 61"/><path class="s" d="M50 40C57 31 70 35 69 44C68 52 61 51 62 58"/><path class="s" d="M60 20A11 8 0 0 0 82 20"/></g><circle class="f" cx="71" cy="9" r="4"/>` },
    { id: 'taoism', ko: '도교', s: 1.0, d: `<circle class="s" style="stroke-width:4" cx="50" cy="50" r="33"/><path class="f" fill-rule="evenodd" d="M50 17A33 33 0 0 1 50 83A16.5 16.5 0 0 1 50 50A16.5 16.5 0 0 0 50 17ZM50 61.5a4.5 4.5 0 1 0 .01 0Z"/><circle class="f" cx="50" cy="33.5" r="4.5"/>` },
    { id: 'won-buddhism', ko: '원불교', s: 1.0, d: `<circle class="s" style="stroke-width:10" cx="50" cy="50" r="25"/>` },
    { id: 'shinto', ko: '신도', s: 1.02, d: `<path class="f" d="M9 25Q50 37 91 25L88 34Q50 45 12 34ZM17 38H83V44H17ZM27 42H35V82H27ZM65 42H73V82H65ZM21 53H79V59H21Z"/>` },
  ]

  const RIM = 'M50 4A46 46 0 1 1 49.99 4ZM50 13A37 37 0 1 0 50.01 13Z'

  // ---- SVG 필터 (공유) : 거울 / 솔질 x 고정광 / 포인터광 = 4개. 뱃지마다 복제하지 않는다 ----
  const filt = (surface, live) => {
    const mirror = surface === 'mirror'
    const sd = mirror ? 1.5 : 1.1, ss = mirror ? 5.5 : 3.2, sc = mirror ? 1.5 : 0.55, se = mirror ? 46 : 11
    const id = `f-${surface}-${live ? 'live' : 'static'}`
    const light = (k) => `<fePointLight id="L${k}-${surface}" x="24" y="14" z="${live ? 38 : 40}"/>`
    const light2 = (k) => (live ? light(k) : `<fePointLight x="24" y="14" z="40"/>`)
    const streak = mirror ? '' : `
      <feTurbulence type="fractalNoise" baseFrequency="0.015 0.95" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0.55 0 0 0 .72  0.55 0 0 0 .72  0.55 0 0 0 .72  0 0 0 0 1" result="streak"/>
      <feComposite in="lit" in2="streak" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/>`
    return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="${sd}" result="h"/>
      <feDiffuseLighting in="h" surfaceScale="${ss}" diffuseConstant="1.1" lighting-color="#fff" result="d">${light2('d')}</feDiffuseLighting>
      <feSpecularLighting in="h" surfaceScale="${ss}" specularConstant="${sc}" specularExponent="${se}" lighting-color="#fff3c8" result="sp">${light2('s')}</feSpecularLighting>
      <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.3" k2="0" k3="0" k4="0" result="lit"/>
      ${streak}
      <feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="out"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="sb"/>
      <feOffset in="sb" dx="1.3" dy="2.4" result="so"/>
      <feFlood flood-color="#000" flood-opacity=".6"/>
      <feComposite in2="so" operator="in" result="shadow"/>
      <feMerge><feMergeNode in="shadow"/><feMergeNode in="out"/></feMerge>
    </filter>`
  }
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="g-mirror" gradientUnits="userSpaceOnUse" x1="10" y1="8" x2="90" y2="92">
      <stop offset="0" stop-color="#FFF0B0"/><stop offset=".16" stop-color="#F6D77A"/><stop offset=".36" stop-color="#C9962E"/>
      <stop offset=".5" stop-color="#F9E39A"/><stop offset=".64" stop-color="#B98524"/><stop offset=".84" stop-color="#7A5414"/><stop offset="1" stop-color="#A67A25"/>
    </linearGradient>
    <linearGradient id="g-brushed" gradientUnits="userSpaceOnUse" x1="10" y1="8" x2="90" y2="92">
      <stop offset="0" stop-color="#F6D77A"/><stop offset=".5" stop-color="#C9962E"/><stop offset="1" stop-color="#7A5414"/>
    </linearGradient>
    ${filt('mirror', false)}${filt('mirror', true)}${filt('brushed', false)}${filt('brushed', true)}
  </defs></svg>`

  let surface = Q.get('surface') === 'brushed' ? 'brushed' : 'mirror'
  const fid = (live) => `url(#f-${surface}-${live ? 'live' : 'static'})`

  const badgeSVG = (r) => `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="37.5" class="f"/><circle cx="50" cy="50" r="37.5" fill="#2a1700" opacity=".42"/>
    <g class="fx" filter="${fid(false)}"><path class="f" fill-rule="evenodd" d="${RIM}"/></g>
    <g class="fx" filter="${fid(false)}"><g transform="translate(50 50) scale(${r.s}) translate(-50 -50)">${r.d}</g></g>
  </svg>`

  // ---- DOM ----
  const stage = document.getElementById('stage')
  stage.classList.add(surface)
  stage.insertAdjacentHTML('beforebegin', defs)
  stage.innerHTML = `
    <div class="rise"><div class="dim"><div class="ground"></div><div class="scene"><div class="box">
      <div class="tray"><div class="velvet"><div class="badges">${RELIGIONS.map(
        (r) => `<button class="badge" data-id="${r.id}" aria-label="${r.ko}"><span class="bshadow"></span>${badgeSVG(r)}</button>`,
      ).join('')}</div><div class="glow"></div><div class="sweep"></div></div></div>
      <div class="wall"></div>
      <div class="latch l1"></div><div class="latch l2"></div>
      <div class="lid"></div>
    </div></div></div></div>
    <div class="veil"></div><div class="fly"></div>
    <div class="posts"><a href="#">정리한 글 제목 (더미) 1</a><a href="#">정리한 글 제목 (더미) 2</a><a href="#">정리한 글 제목 (더미) 3</a></div>
    <button class="back" aria-label="돌아가기">←</button>
    <button class="home" aria-label="홈으로">⌂</button>
    <div class="wash"></div>
    <div class="ctl">
      <button data-surf="mirror" aria-pressed="${surface === 'mirror'}">거울 광택</button>
      <button data-surf="brushed" aria-pressed="${surface === 'brushed'}">솔질 무광</button><i></i>
      <button data-act="replay">↻ 입장</button><button data-act="close">닫기(홈)</button><i></i>
      ${['a', 'b', 'c'].map((k) => `<a href="${k}.html" class="${SC.name === k ? 'cur' : ''}">${k.toUpperCase()}</a>`).join('')}
    </div>`
  const $ = (s) => stage.querySelector(s)
  const rise = $('.rise'), dim = $('.dim'), box = $('.box'), lid = $('.lid')
  const lat = [$('.latch.l1'), $('.latch.l2')], glow = $('.glow'), sweep = $('.sweep'), badges = $('.badges')
  const wash = $('.wash'), veil = $('.veil'), fly = $('.fly'), posts = $('.posts'), back = $('.back')
  const btns = [...stage.querySelectorAll('.badge')]
  if (SC.setup) SC.setup({ box, lid, rise, dim, stage })

  // ---- 열림 / 닫힘 타임라인 (WAAPI) ----
  let cur = []
  const lidPose = (a) => `translateZ(2px) rotateX(${a}deg)`
  const build = () => {
    const o = SC.lidOpen(), L = SC.latchDeg, rd = RM ? 0.2 : SC.riseDur ?? 0.4
    const S = []
    let t = 0.15
    S.push({ el: rise, kf: RM ? [{ opacity: 0 }, { opacity: 1 }] : SC.rise, delay: t, dur: rd, ease: 'cubic-bezier(.2,.8,.2,1)' })
    t += rd
    if (RM) {
      S.push({ el: lid, kf: [{ transform: lidPose(o), opacity: 0 }, { transform: lidPose(o), opacity: 1 }], delay: t, dur: 0.2, ease: 'linear' })
      lat.forEach((l) => S.push({ el: l, kf: [{ transform: `translateZ(3px) rotateX(${L}deg)` }, { transform: `translateZ(3px) rotateX(${L}deg)` }], delay: t, dur: 0.2, ease: 'linear' }))
      S.push({ el: glow, kf: [{ opacity: 0 }, { opacity: 1 }], delay: t, dur: 0.2, ease: 'linear' })
      S.push({ el: badges, kf: [{ filter: 'brightness(.1)' }, { filter: 'brightness(1)' }], delay: t, dur: 0.2, ease: 'linear' })
      return S
    }
    t += 0.05
    lat.forEach((l, i) => {
      S.push({ el: l, kf: [{ transform: 'translateZ(3px) rotateX(0deg)' }, { transform: `translateZ(3px) rotateX(${L}deg)` }], delay: t + i * 0.23, dur: 0.15, ease: 'ease-out' })
    })
    t += 0.23 + 0.15 + 0.05
    const LD = 0.9
    S.push({
      el: lid, delay: t, dur: LD, ease: 'linear',
      kf: [
        { transform: lidPose(0), offset: 0, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        { transform: lidPose(o + 2), offset: 0.74, easing: 'ease-in-out' },
        { transform: lidPose(o), offset: 1 },
      ],
    })
    S.push({ el: glow, kf: [{ opacity: 0 }, { opacity: 1 }], delay: t, dur: LD, ease: 'ease-in' })
    S.push({ el: badges, kf: [{ filter: 'brightness(.1)' }, { filter: 'brightness(1)' }], delay: t + 0.1, dur: LD, ease: 'ease-in' })
    S.push({
      el: sweep, delay: t + LD, dur: 0.9, ease: 'cubic-bezier(.4,0,.2,1)',
      kf: [{ transform: 'translateX(-120%)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { transform: 'translateX(380%)', opacity: 0 }],
    })
    return S
  }
  let timer = 0
  const play = (rev) => {
    const S = build()
    const total = Math.max(...S.map((s) => s.delay + s.dur))
    const next = S.map((s) => {
      const delay = rev ? total - (s.delay + s.dur) : s.delay
      return s.el.animate(s.kf, { duration: s.dur * 1000, delay: delay * 1000, easing: s.ease, fill: 'both', direction: rev ? 'reverse' : 'normal' })
    })
    cur.forEach((a) => a.cancel())
    cur = next
    return total * 1000
  }
  const washTo = (op, ms, delay = 0) => wash.animate([{ opacity: wash.style.opacity || 1 }, { opacity: op }], { duration: ms, delay, fill: 'forwards' }).finished.then(() => (wash.style.opacity = op))
  const enter = async () => {
    wash.style.opacity = 1
    await washTo(0, RM ? 200 : 600) // 허브 칸 색 → 방 색 (실제로는 View Transition)
    play(false)
  }
  const leave = async () => {
    if (focusId) await closeFocus()
    const ms = play(true)
    await new Promise((r) => setTimeout(r, ms + 80))
    await washTo(1, RM ? 200 : 450)
    setTimeout(enter, 700) // 목업 편의 : 자동 재입장
  }

  // ---- 포인터 빛 : 가장 가까운 뱃지 하나만 포인터광 필터를 쓴다 (필터 1개 공유, 나머지는 고정광) ----
  const lights = () => [...document.querySelectorAll(`#Ld-${surface},#Ls-${surface}`)]
  let ptr = null, smooth = null, active = null, sweepT = 0
  const fxOf = (el) => [...el.querySelectorAll('.fx')]
  const setActive = (el) => {
    if (active === el) return
    if (active) fxOf(active).forEach((g) => g.setAttribute('filter', fid(false)))
    active = el
    if (active) fxOf(active).forEach((g) => g.setAttribute('filter', fid(true)))
  }
  const target = () => (focusId ? fly.firstElementChild : null)
  const frame = () => {
    requestAnimationFrame(frame)
    if (RM || !ptr) return
    let el, rc
    const f = target()
    if (f) { el = f; rc = f.getBoundingClientRect() }
    else {
      let best = 1e9
      for (const b of btns) {
        const r = b.getBoundingClientRect(), d = Math.hypot(ptr.x - (r.left + r.width / 2), ptr.y - (r.top + r.height / 2))
        if (d < best) { best = d; el = b; rc = r }
      }
      if (best > rc.width * 1.2) el = null
    }
    if (!el) { setActive(null); return }
    setActive(el)
    smooth = smooth || { ...ptr }
    smooth.x += (ptr.x - smooth.x) * 0.16
    smooth.y += (ptr.y - smooth.y) * 0.16
    const lx = ((smooth.x - rc.left) / rc.width) * 100, ly = ((smooth.y - rc.top) / rc.height) * 100
    const hov = el.matches(':hover,:focus-visible') || f
    lights().forEach((l) => { l.setAttribute('x', lx.toFixed(1)); l.setAttribute('y', ly.toFixed(1)); l.setAttribute('z', hov ? 22 : 36) })
  }
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') ptr = { x: e.clientX, y: e.clientY } })
  requestAnimationFrame(frame)
  // 터치 : 몇 초 간격으로 빛이 한 번 천천히 훑는다
  if (TOUCH && !RM) {
    const run = () => {
      const r = box.getBoundingClientRect(), t0 = performance.now(), D = 2600
      const step = (now) => {
        const k = Math.min(1, (now - t0) / D)
        ptr = { x: r.left + r.width * (-0.1 + 1.2 * k), y: r.top + r.height * (0.2 + 0.5 * Math.sin(k * Math.PI)) }
        if (k < 1) requestAnimationFrame(step)
        else { ptr = null; smooth = null; setActive(null) }
      }
      requestAnimationFrame(step)
    }
    sweepT = setInterval(() => { if (!focusId) run() }, 6500)
  }

  // ---- 클릭 : 뱃지가 뽑혀 올라와 중앙으로 ----
  let focusId = null
  const ease = 'cubic-bezier(.2,.9,.2,1)'
  const D = (a, b) => (RM ? 200 : a) // reduced-motion 은 0.2s
  const openFocus = async (id, instant) => {
    const b = btns.find((x) => x.dataset.id === id)
    if (!b || focusId) return
    focusId = id
    const r = RELIGIONS.find((x) => x.id === id)
    const rc = b.getBoundingClientRect()
    fly.innerHTML = badgeSVG(r)
    fly.style.display = 'block'
    const fs = fly.getBoundingClientRect()
    const dx = rc.left + rc.width / 2 - (fs.left + fs.width / 2), dy = rc.top + rc.height / 2 - (fs.top + fs.height / 2)
    fly.dataset.from = JSON.stringify({ dx, dy, sx: rc.width / fs.width, sy: rc.height / fs.height })
    b.classList.add('gone')
    veil.classList.add('on')
    if (!instant) history.pushState({ id }, '', `#${id}`)
    const t = instant ? 0 : 1
    const A = []
    A.push(fly.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${rc.width / fs.width},${rc.height / fs.height})`, offset: 0 },
      { transform: `translate(${dx * 0.9}px,${dy * 0.9 - 22}px) scale(${(rc.width / fs.width) * 1.12})`, offset: 0.22, easing: ease },
      { transform: 'none', offset: 1 },
    ], { duration: D(750) * t, fill: 'forwards' }))
    A.push(dim.animate([{ opacity: 1, filter: 'brightness(1)' }, { opacity: 0.35, filter: 'brightness(.35)' }], { duration: D(600) * t, fill: 'forwards', easing: 'ease-out' }))
    await Promise.all(A.map((a) => a.finished))
    posts.style.display = 'flex'; back.style.display = 'grid'
    posts.animate([{ opacity: 0, transform: 'translate(-50%,10px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: D(350) * t, fill: 'both' })
    back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D(350) * t, fill: 'both' })
    $('.posts a').focus({ preventScroll: true })
  }
  const closeFocus = async () => {
    if (!focusId) return
    const id = focusId
    const b = btns.find((x) => x.dataset.id === id)
    const F = JSON.parse(fly.dataset.from)
    // 정확히 반대 순서 : 글 목록 → 뱃지 제자리 → 상자 밝아짐
    await Promise.all([
      posts.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D(200), fill: 'forwards' }).finished,
      back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D(200), fill: 'forwards' }).finished,
    ])
    posts.style.display = 'none'; back.style.display = 'none'
    veil.classList.remove('on')
    const rc = b.getBoundingClientRect()
    const fs = fly.getBoundingClientRect()
    const dx = rc.left + rc.width / 2 - (fs.left + fs.width / 2), dy = rc.top + rc.height / 2 - (fs.top + fs.height / 2)
    const A = [
      fly.animate([
        { transform: 'none', offset: 0 },
        { transform: `translate(${dx * 0.1}px,${dy * 0.1 - 22}px) scale(${(rc.width / fs.width) * 1.5})`, offset: 0.7, easing: ease },
        { transform: `translate(${dx}px,${dy}px) scale(${rc.width / fs.width},${rc.height / fs.height})`, offset: 1 },
      ], { duration: D(650), fill: 'forwards' }),
      dim.animate([{ opacity: 0.35, filter: 'brightness(.35)' }, { opacity: 1, filter: 'brightness(1)' }], { duration: D(600), fill: 'forwards', easing: 'ease-in' }),
    ]
    await Promise.all(A.map((a) => a.finished))
    b.classList.remove('gone')
    fly.style.display = 'none'; fly.getAnimations().forEach((a) => a.cancel()); dim.getAnimations().forEach((a) => a.cancel())
    setActive(null)
    focusId = null
    if (location.hash) history.pushState({}, '', location.pathname + location.search)
    b.focus({ preventScroll: true })
  }
  btns.forEach((b) => b.addEventListener('click', () => openFocus(b.dataset.id)))
  veil.addEventListener('click', closeFocus)
  back.addEventListener('click', closeFocus)
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFocus() })
  addEventListener('popstate', () => { const h = location.hash.slice(1); if (!h && focusId) closeFocus() })

  // ---- 조작 ----
  stage.addEventListener('click', () => {})
  $('.ctl').addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return
    if (t.dataset.surf) {
      surface = t.dataset.surf
      stage.classList.remove('mirror', 'brushed'); stage.classList.add(surface)
      document.querySelectorAll('.fx').forEach((g) => g.setAttribute('filter', fid(false)))
      active = null
      document.querySelectorAll('[data-surf]').forEach((x) => x.setAttribute('aria-pressed', x === t))
    }
    if (t.dataset.act === 'replay') { if (focusId) closeFocus().then(enter); else { cur.forEach((a) => a.cancel()); enter() } }
    if (t.dataset.act === 'close') leave()
  })
  $('.home').addEventListener('click', leave)

  const h = location.hash.slice(1)
  if (h && RELIGIONS.some((r) => r.id === h)) {
    wash.style.opacity = 0
    play(false); cur.forEach((a) => a.finish())
    requestAnimationFrame(() => openFocus(h, true))
  } else if (Q.has('at')) {
    // 목업 점검용 : ?at=1200 처럼 열림 타임라인의 특정 시각 (ms) 정지 화면
    wash.style.opacity = 0
    play(false); cur.forEach((a) => { a.pause(); a.currentTime = +Q.get('at') })
  } else enter()
})()
