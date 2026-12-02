import { circ, clamp, fit, lerp, open, poly, prism, proj, facing, rad, r2, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount } from "../core/stage";
import { autoCam } from "./fit";

// Lotus : 물 위의 연잎에 앉은 연꽃 봉오리. 바깥 꽃잎 8장, 안쪽 꽃잎 6장, 가운데 연밥
// 포인터가 오면 바깥 꽃잎부터 벌어지고 안쪽 꽃잎이 뒤따라 핀다. 꽃이 피면 물결이 퍼진다
// intensity 는 바깥 꽃잎이 벌어지는 최대 각도 (수직에서 잰 도)

const PAD = 46, NOTCH = [rad(18), rad(48)] as const;               // 연잎 반지름과 갈라진 틈 (각도)
type Ring = { n: number; off: number; rb: number; len: number; wid: number; closed: number; share: number };
const OUTER: Ring = { n: 8, off: 22.5, rb: 6, len: 34, wid: 15, closed: 13, share: 1 };
const INNER: Ring = { n: 6, off: 0, rb: 3.5, len: 27, wid: 12, closed: 5, share: 0.62 };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let maxA = value, over = false, pt: Vec2 = [200, 160];

  const Ext: Vec3[] = [[-PAD - 26, 0, 0], [PAD + 26, 0, 0], [0, -PAD - 26, 0], [0, PAD + 26, 0], [52, -52, 0], [-52, 52, 0], [0, 0, 44], [-40, 0, 26], [40, 0, 26]];
  const C = autoCam(45, 0.5, Ext, 360, 250);
  fit(C, Ext, 200, 160);
  const P = proj(C), front = facing(C), down = [Math.sin(C.az), Math.cos(C.az)];

  const g = mk("g", {}, svg);
  // 물결 : 연잎 둘레로 퍼지는 점선 고리
  const Ripples = [0, 1].map(() => mk("path", { class: "nf dash" }, g));
  // 연잎 : 틈이 있는 원판 (두께는 아래 · 위 두 장으로), 잎맥
  const padRing = (r: number, z: number): Vec2[] => {
    const Pts: Vec2[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = NOTCH[1] + ((Math.PI * 2 - (NOTCH[1] - NOTCH[0])) * i) / 96;
      Pts.push(P(r * Math.cos(a), r * Math.sin(a), z));
    }
    Pts.push(P(0, 0, z));
    return Pts;
  };
  mk("path", { class: "sil", d: poly(padRing(PAD, 0)) }, g);
  mk("path", { class: "sil", d: poly(padRing(PAD, 1.6)) }, g);
  const Veins: string[] = [];
  for (let i = 0; i < 9; i++) {
    const a = NOTCH[1] + ((Math.PI * 2 - (NOTCH[1] - NOTCH[0])) * (i + 0.5)) / 9;
    Veins.push(open([P(10 * Math.cos(a), 10 * Math.sin(a), 1.6), P((PAD - 5) * Math.cos(a), (PAD - 5) * Math.sin(a), 1.6)]));
  }
  mk("path", { class: "nf lo", d: Veins.join("") }, g);

  // 꽃잎과 연밥 : 매 프레임 깊이 순으로 다시 쌓는다
  type Petal = { ring: Ring; phi: number; g: SVGGElement; sil: SVGPathElement; rib: SVGPathElement; depth: number };
  const flower = mk("g", {}, g);
  const Petals: Petal[] = [];
  for (const ring of [OUTER, INNER]) for (let i = 0; i < ring.n; i++) {
    const pg = mk("g", {}, flower);
    Petals.push({ ring, phi: rad(ring.off + (360 * i) / ring.n), g: pg, sil: mk("path", { class: "sil" }, pg), rib: mk("path", { class: "nf lo" }, pg), depth: 0 });
  }
  const pod = mk("g", {}, flower), podS = solid(pod);
  put(podS, prism(P, front, circ(6.2, 48), circ(5.2, 48), 3, 11));
  for (const [u, v] of [[0, 0], [2.8, 0], [-2.8, 0], [0, 2.8], [0, -2.8], [2, 2], [-2, -2], [2, -2], [-2, 2]]) {
    const q = P(u, v, 11);
    mk("ellipse", { class: "dot m", cx: r2(q[0]), cy: r2(q[1]), rx: r2(0.7 * C.S), ry: r2(0.7 * C.S * C.k) }, pod);
  }

  /** 꽃잎 하나 : 밑동에서 끝까지 축을 따라가며 (끝으로 갈수록 휘고) 폭만큼 좌우로, 가장자리는 안쪽으로 오므린다 */
  function shape(p: Petal, theta: number, bend: number) {
    const { rb, len, wid } = p.ring, d = [Math.cos(p.phi), Math.sin(p.phi)], e = [-d[1], d[0]];
    const n = 14, L: Vec2[] = [], R: Vec2[] = [], rib: Vec2[] = [];
    let x = d[0] * rb, y = d[1] * rb, z = 3, cx = 0, cy = 0, cn = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, th = rad(theta + bend * t * t);
      const sn = Math.sin(th), cs = Math.cos(th);
      const w = wid * 1.15 * Math.pow(t, 0.55) * Math.pow(1 - t, 0.7) * 1.9;
      const cup = 0.32 * w;                                                    // 가장자리가 안쪽 (꽃 중심과 위) 으로 오므리는 양
      const nx = d[0] * cs, ny = d[1] * cs, nz = -sn;                          // 꽃잎 바깥쪽 법선
      const edge = (s: number): Vec2 => P(x + e[0] * s * w - nx * cup, y + e[1] * s * w - ny * cup, z - nz * cup);
      L.push(edge(-1)); R.push(edge(1));
      if (i > 0 && i < n - 1) rib.push(P(x, y, z));
      cx += x; cy += y; cn++;
      const dl = len / n;
      x += d[0] * sn * dl; y += d[1] * sn * dl; z += cs * dl;
    }
    p.sil.setAttribute("d", poly(L.concat(R.reverse())));
    p.rib.setAttribute("d", open(rib));
    p.depth = (cx / cn) * down[0] + (cy / cn) * down[1] + (p.ring === INNER ? 0.5 : 0);
  }

  const outer = spring(0, { k: 46, c: 11 }), inner = spring(0, { k: 30, c: 9 });
  let drawn = NaN, drawnI = NaN;
  function draw() {
    if (outer.x === drawn && inner.x === drawnI) return;
    drawn = outer.x; drawnI = inner.x;
    for (const p of Petals) {
      const b = p.ring === OUTER ? outer.x : inner.x;
      const th = lerp(p.ring.closed, maxA * p.ring.share, b);
      shape(p, th, lerp(-14, 16, b));
    }
    const Order: Array<{ el: SVGGElement; depth: number }> = Petals.map((p) => ({ el: p.g, depth: p.depth }));
    Order.push({ el: pod, depth: 0.2 });
    Order.sort((a, b) => a.depth - b.depth).forEach((o) => flower.appendChild(o.el));
    const open1 = clamp(outer.x, 0, 1);
    Ripples.forEach((rp, i) => {
      const r = PAD + 6 + i * 9 + open1 * (6 + i * 4);
      rp.setAttribute("d", poly(circ(r, 72).map((q) => P(q.u, q.v, 0))));
      rp.setAttribute("opacity", String(r2(i === 0 ? 0.35 + 0.65 * open1 : open1 * 0.8)));
    });
    for (const p of Petals) p.sil.classList.toggle("hi", open1 > 0.5 && p.ring === INNER);
  }

  const loop = register(stage, (dt) => {
    inner.t = clamp(outer.x * 1.05 - 0.05, 0, 1) * (over ? 1 : 0);
    const a = stepS(outer, dt), b = stepS(inner, dt);
    draw();
    return a || b || Math.abs(inner.t - inner.x) > 0.001;
  });
  bag.add(loop.unregister);

  const fc = P(0, 0, 14);
  function retarget() {
    const prox = clamp(1 - Math.hypot(pt[0] - fc[0], pt[1] - fc[1]) / 260, 0, 1);
    outer.t = over ? 0.6 + 0.4 * prox : 0;
    read.textContent = over ? `bloom ${Math.round(outer.t * 100)}%` : "bud";
    loop.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = true; pt = p; retarget(); },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { maxA = v; drawn = NaN; loop.wake(); }, destroy: bag.dispose };
};
