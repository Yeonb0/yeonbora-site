import { clamp, facing, fit, hull, open, poly, prism, proj, rad, rings, seg, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount } from "../core/stage";
import { autoCam } from "./fit";

// 독 (Post · Wiki · Profile) 용 단순 피규어 : 작은 칸에서도 읽히게 선을 줄였다 (yeonbora-site)

// Window : 받침 없이 서 있는 창 하나. 제목 줄, 프롬프트 (>) , 줄 두 개. 포인터가 오면 셋째 줄이 쳐지고 커서가 깜빡인다
export const windowMount: FigureMount = ({ stage, svg, read }) => {
  const bag = disposer();
  const W = 60, H = 44, T = 3, Z0 = 0;
  const Ext: Vec3[] = [[-W / 2, -T, Z0], [W / 2, T, Z0], [-W / 2, -T, Z0 + H], [W / 2, T, Z0 + H]];
  const C = autoCam(45, 0.5, Ext, 250, 250);
  fit(C, Ext, 200, 160);
  const P = proj(C);
  const a = rad(-45 + 18), c = Math.cos(a), s = Math.sin(a);
  const at = (u: number, w: number, z: number) => P(u * c - w * s, u * s + w * c, z);
  const on = (u: number, z: number) => at(u, T / 2, z);
  const g = mk("g", {}, svg);
  const Cn: Vec2[] = [];
  for (const u of [-W / 2, W / 2]) for (const w of [-T / 2, T / 2]) for (const z of [Z0, Z0 + H]) Cn.push(at(u, w, z));
  mk("path", { class: "sil hi", d: poly(hull(Cn)) }, g);
  mk("path", { class: "nf lo", d: seg(on(-W / 2, Z0 + H - 8), on(W / 2, Z0 + H - 8)) }, g);
  mk("path", { class: "nf", d: open([on(-W / 2 + 6, Z0 + H - 15), on(-W / 2 + 10, Z0 + H - 18), on(-W / 2 + 6, Z0 + H - 21)]) + seg(on(-W / 2 + 14, Z0 + H - 18), on(8, Z0 + H - 18)) + seg(on(-W / 2 + 6, Z0 + H - 27), on(14, Z0 + H - 27)) }, g);
  const typed = mk("path", { class: "nf hi" }, g), cursor = mk("path", { class: "dot" }, g);
  let over = false, t = 0, last = 0;
  const L = 30;
  function draw(now: number) {
    const len = clamp(t, 0, 1) * L, z = Z0 + H - 36, x0 = -W / 2 + 6;
    typed.setAttribute("d", len > 0.5 ? seg(on(x0, z), on(x0 + len, z)) : "");
    const blink = over ? Math.floor(now / 420) % 2 === 0 : true;
    const cx = x0 + len + 2;
    cursor.setAttribute("d", blink ? poly([on(cx, z - 2.5), on(cx + 3, z - 2.5), on(cx + 3, z + 2.5), on(cx, z + 2.5)]) : "");
  }
  const loop = register(stage, (dt, now) => {
    t = clamp(t + (over ? dt * 1.4 : -dt * 3), 0, 1);
    draw(now);
    return over || t > 0 || now - last < 50;
  });
  bag.add(loop.unregister);
  bag.add(pointer(stage, {
    move: () => { if (!over) { over = true; read.textContent = "typing"; loop.wake(); } },
    leave: () => { over = false; last = performance.now(); read.textContent = "rest"; loop.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: () => {}, destroy: bag.dispose };
};

// Nodes : 바닥에 놓인 타일 네 개가 점선으로 가운데 타일과 이어져 있다. 포인터에 가까운 타일이 떠오르고 그 줄이 실선이 된다
export const nodesMount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const Pos: Array<[number, number]> = [[0, 0], [-36, -4], [4, -36], [32, 12], [-6, 34]];
  const R = 12, TH = 4;
  const Ext: Vec3[] = [[-50, -50, 0], [46, 48, 0], [-50, 48, 0], [46, -50, 0], [0, 0, 24]];
  const C = autoCam(45, 0.5, Ext, 330, 260);
  fit(C, Ext, 200, 165);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg), links = mk("g", {}, g), tiles = mk("g", {}, g);
  const Links = Pos.slice(1).map(() => mk("path", { class: "nf dash" }, links));
  const Tiles = Pos.map((p, i) => ({ p, i, s: solid(tiles), sp: spring(0, { k: 90, c: 14 }), c: P(p[0], p[1], 0) }));
  Tiles[0].s.sil.classList.add("hi");
  let rise = value, over = false, pt: Vec2 = [200, 160];
  function draw() {
    const Order = Tiles.slice().sort((a, b) => (a.p[0] + a.p[1]) - (b.p[0] + b.p[1]));
    for (const t of Order) {
      const [r, ri] = rings(t.p[0] - R, t.p[1] - R, t.p[0] + R, t.p[1] + R, 3, 1.2);
      put(t.s, prism(P, front, r, ri, t.sp.x, t.sp.x + TH));
      tiles.appendChild(t.s.g);
    }
    Tiles.slice(1).forEach((t, k) => Links[k].setAttribute("d", seg(P(0, 0, Tiles[0].sp.x + TH), P(t.p[0], t.p[1], t.sp.x + TH))));
  }
  const loop = register(stage, (dt) => { let m = false; for (const t of Tiles) m = stepS(t.sp, dt) || m; draw(); return m; });
  bag.add(loop.unregister);
  function retarget() {
    let best = -1, bd = 1e9;
    Tiles.forEach((t, i) => { if (i === 0) return; const d = Math.hypot(t.c[0] - pt[0], t.c[1] - pt[1]); if (d < bd) { bd = d; best = i; } });
    Tiles.forEach((t, i) => { t.sp.t = over && i === best ? rise : 0; if (i > 0) { Links[i - 1].setAttribute("class", over && i === best ? "nf hi" : "nf dash"); t.s.sil.classList.toggle("hi", over && i === best); } });
    read.textContent = over ? `node ${best}` : "rest";
    loop.wake();
  }
  retarget();
  bag.add(pointer(stage, { move: (p) => { over = true; pt = p; retarget(); }, leave: () => { over = false; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { rise = v; retarget(); }, destroy: bag.dispose };
};

// Person : 어깨 (반타원체) 와 머리 (구) 만 있는 사람. 포인터가 오면 몸이 살짝 떠오르며 고개를 든다 (머리가 위로)
export const personMount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const BR = 25, BH = 15, HR = 11.5, HZ = 30;
  const Ext: Vec3[] = [[-BR, -BR, 0], [BR, BR, 0], [-BR, BR, 0], [BR, -BR, 0], [0, 0, HZ + HR + 8]];
  const C = autoCam(45, 0.5, Ext, 230, 240);
  fit(C, Ext, 200, 165);
  const P = proj(C);
  const g = mk("g", {}, svg);
  const body = mk("path", { class: "sil" }, g), head = mk("ellipse", { class: "sil hi" }, g);
  const sp = spring(0, { k: 80, c: 12 });
  let lift = value, over = false, drawn = NaN;
  function draw() {
    if (sp.x === drawn) return;
    drawn = sp.x;
    const Body: Vec2[] = [];
    for (let i = 0; i <= 10; i++) { const t = (i / 10) * Math.PI / 2; for (let j = 0; j < 40; j++) { const a = (j / 40) * Math.PI * 2; Body.push(P(BR * Math.cos(t) * Math.cos(a), BR * 0.58 * Math.cos(t) * Math.sin(a), BH * Math.sin(t))); } }
    body.setAttribute("d", poly(hull(Body)));
    const hc = P(0, 0, HZ + sp.x);
    head.setAttribute("cx", String(hc[0])); head.setAttribute("cy", String(hc[1])); head.setAttribute("rx", String(HR * C.S)); head.setAttribute("ry", String(HR * C.S));
  }
  const loop = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(loop.unregister);
  const retarget = () => { sp.t = over ? lift : 0; read.textContent = over ? "up" : "rest"; loop.wake(); };
  retarget();
  bag.add(pointer(stage, { move: () => { over = true; retarget(); }, leave: () => { over = false; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = v; retarget(); }, destroy: bag.dispose };
};
