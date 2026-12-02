import { clamp, facing, fit, hull, open, poly, prism, proj, rad, rings, seg, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount } from "../core/stage";
import { autoCam } from "./fit";

// Books : 선반 위에 선 책 아홉 권, 오른쪽 끝 한 권은 비스듬히 기대 있다
// 포인터 아래 책이 앞으로 빠져나오고, 이웃 책은 덜 나온다. 쉴 때는 모두 꽂혀 있다
// intensity 는 이웃까지 번지는 정도 (책 권 수)

const D = 26, SH = 4, BOARD: [number, number] = [-7, 96];
// [두께, 높이] : 왼쪽부터
const SPEC: Array<[number, number]> = [[9, 46], [7, 52], [11, 42], [8, 49], [6, 38], [10, 54], [8, 44], [7, 50], [9, 47]];
const LEAN = 16, PULL = 20;

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let reach = value, over = false, pt: Vec2 = [200, 160];

  // 책 자리 : x 를 따라 붙여 세우고, 마지막 책은 기울인다
  type Book = { x0: number; w: number; h: number; lean: number; sp: ReturnType<typeof spring>; g: SVGGElement; sil: SVGPathElement; edge: SVGPathElement; spine: SVGPathElement; c: Vec2 };
  const Books: Book[] = [];
  let x = 0;
  const g = mk("g", {}, svg);
  const Ext: Vec3[] = [[BOARD[0], -4, 0], [BOARD[1], -4, 0], [BOARD[0], D + 4, 0], [BOARD[1], D + 4, 0], [0, D + PULL, 60], [92, D + PULL, 60], [60, 0, 60]];
  const C = autoCam(45, 0.5, Ext, 300, 230);
  fit(C, Ext, 200, 162);
  const P = proj(C), front = facing(C), down = [Math.sin(C.az), Math.cos(C.az)];

  // 선반 : 얇은 판과 양 끝 받침
  const [br, bi] = rings(BOARD[0], -4, BOARD[1], D + 4, 2, 1.2);
  put(solid(g), prism(P, front, br, bi, 0, SH));
  const shelf = mk("g", {}, g);
  for (let i = 0; i < SPEC.length; i++) {
    const [w, h] = SPEC[i], lean = i === SPEC.length - 1 ? LEAN : 0;
    const bg = mk("g", {}, shelf);
    Books.push({ x0: x + (lean ? 1 : 0), w, h, lean, sp: spring(0, { k: 90, c: 15 }), g: bg, sil: mk("path", { class: "sil" }, bg), edge: mk("path", { class: "nf lo" }, bg), spine: mk("path", { class: "nf lo" }, bg), c: [0, 0] });
    x += w + 0.6;
  }

  /** 책 한 권 : 모서리 여덟 개를 기울이고 밀어 낸 뒤, 외곽 · 보이는 윗면 모서리 · 앞 세로 모서리 · 책등 띠를 그린다 */
  function drawBook(b: Book) {
    const t = rad(b.lean), ct = Math.cos(t), st = Math.sin(t), y0 = b.sp.x;
    // 기운 책은 오른쪽 아래 모서리를 축으로 오른쪽으로 눕는다
    const at = (u: number, v: number, w: number): Vec3 => [b.x0 + b.w + (u - b.w) * ct + w * st, y0 + v, SH + w * ct + (b.w - u) * st];
    const Q = (u: number, v: number, w: number) => P(...at(u, v, w));
    const Cn: Vec2[] = [];
    for (const u of [0, b.w]) for (const v of [0, D]) for (const w of [0, b.h]) Cn.push(Q(u, v, w));
    b.sil.setAttribute("d", poly(hull(Cn)));
    b.edge.setAttribute("d", open([Q(0, D, b.h), Q(b.w, D, b.h), Q(b.w, 0, b.h)]) + seg(Q(b.w, D, 0), Q(b.w, D, b.h)));
    const m = b.w / 2;
    b.spine.setAttribute("d", seg(Q(0.8, D, b.h - 5), Q(b.w - 0.8, D, b.h - 5)) + seg(Q(0.8, D, 6), Q(b.w - 0.8, D, 6)) + seg(Q(m, D, 12), Q(m, D, b.h - 11)));
    b.c = Q(m, D, b.h / 2);
    return (b.x0 + m) * down[0] + (y0 + D / 2) * down[1];
  }

  function draw() {
    const Order = Books.map((b) => ({ b, d: drawBook(b) }));
    Order.sort((a, c) => a.d - c.d).forEach((o) => shelf.appendChild(o.b.g));
  }

  const loop = register(stage, (dt) => {
    let moving = false;
    for (const b of Books) moving = stepS(b.sp, dt) || moving;
    draw();
    return moving;
  });
  bag.add(loop.unregister);

  function retarget() {
    // 포인터와 화면 x 가 가장 가까운 책이 가장 많이 나온다
    let best = -1, bd = 1e9;
    Books.forEach((b, i) => { const d = Math.abs(b.c[0] - pt[0]); if (d < bd) { bd = d; best = i; } });
    Books.forEach((b, i) => {
      const k = over ? clamp(1 - Math.abs(i - best) / (reach + 0.5), 0, 1) : 0;
      b.sp.t = PULL * k * k;
      b.sil.classList.toggle("hi", over && i === best);
    });
    read.textContent = over ? `book ${best + 1}` : "rest";
    loop.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = true; pt = p; retarget(); },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; retarget(); }, destroy: bag.dispose };
};
