import { clamp, facing, hull, fit, open, poly, prism, proj, r2, rings, rrect, seg, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount } from "../core/stage";
import { autoCam } from "./fit";

// School : 3층 본관과 가운데 시계탑, 앞마당의 국기 게양대
// 포인터 근처 창문에 불이 켜지고 (주변으로 번진다), 깃발이 게양대 꼭대기로 올라가며 나부낀다
// 시계의 분침은 포인터 쪽을 가리킨다. intensity 는 창문 불이 번지는 반경 (viewBox 단위)

const MX0 = 0, MX1 = 150, MY0 = 0, MY1 = 44, Z0 = 4, FL = 16;             // 본관 : 3층, 층마다 16
const TX0 = 58, TX1 = 92, TY0 = 30, TY1 = 58, TZ = 74, RZ = 90;              // 시계탑과 지붕 용마루 높이
const FX = 14, FY = 66, POLE = 104, FLAG_W = 26, FLAG_H = 15;                // 게양대
const CLK: Vec3 = [75, TY1, 62], CR = 6.5;                                    // 시계 : 탑 앞면

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let reach = value, over = false, pt: Vec2 = [200, 160], phase = 0;

  const Ext: Vec3[] = [[-14, -12, 0], [164, -12, 0], [-14, 78, 0], [164, 78, 0], [FX, FY, POLE + 4], [75, 44, RZ], [MX1, MY0, Z0 + FL * 3]];
  const C = autoCam(45, 0.5, Ext, 300, 228);
  fit(C, Ext, 200, 164);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 1.4) => {
    const [a, b] = rings(x0, y0, x1, y1, r, 1.2);
    const s = solid(g);
    put(s, prism(P, front, a, b, z0, z1));
    return s;
  };
  // 세로 벽면 위의 둥근 사각형 : y 가 일정한 앞면 (u = x) 과 x 가 일정한 옆면 (u = y)
  const onY = (y: number, u0: number, v0: number, u1: number, v1: number, r = 1) => poly(rrect(u0, v0, u1, v1, r, 3).map((q) => P(q.u, y, q.v)));
  const onX = (x: number, u0: number, v0: number, u1: number, v1: number, r = 1) => poly(rrect(u0, v0, u1, v1, r, 3).map((q) => P(x, q.u, q.v)));

  // 앞마당 바닥과 본관
  box(-14, -12, 164, 78, 0, Z0, 4);
  box(MX0, MY0, MX1, MY1, Z0, Z0 + FL * 3);
  // 층 띠 : 앞면과 옆면을 따라 도는 가는 선
  const Bands: string[] = [];
  for (let f = 1; f < 3; f++) { const z = Z0 + FL * f; Bands.push(open([P(MX0, MY1, z), P(MX1, MY1, z), P(MX1, MY0, z)])); }
  mk("path", { class: "nf lo", d: Bands.join("") }, g);

  // 창문 : 틀 (선) 과 유리 (불이 켜지면 밝게 채워진다)
  type Win = { pane: SVGPathElement; c: Vec2 };
  const Wins: Win[] = [];
  const win = (frame: string, pane: string, c: Vec3) => {
    mk("path", { class: "nf", d: frame }, g);
    Wins.push({ pane: mk("path", { class: "dot off", d: pane }, g), c: P(...c) });
  };
  for (let f = 0; f < 3; f++) {
    const z0 = Z0 + FL * f + 4, z1 = z0 + 8.5;
    for (let j = 0; j < 9; j++) {
      const x0 = 6 + j * 16, x1 = x0 + 9;
      if (x1 > TX0 - 2 && x0 < TX1 + 2) continue;                              // 시계탑 뒤는 비운다
      win(onY(MY1, x0, z0, x1, z1), onY(MY1, x0 + 1.4, z0 + 1.4, x1 - 1.4, z1 - 1.4, 0.4), [(x0 + x1) / 2, MY1, (z0 + z1) / 2]);
    }
    for (let j = 0; j < 2; j++) {
      const y0 = 10 + j * 16, y1 = y0 + 9;
      win(onX(MX1, y0, z0, y1, z1), onX(MX1, y0 + 1.4, z0 + 1.4, y1 - 1.4, z1 - 1.4, 0.4), [MX1, (y0 + y1) / 2, (z0 + z1) / 2]);
    }
  }

  // 시계탑 : 몸체, 현관, 창문 두 개, 박공지붕
  box(TX0, TY0, TX1, TY1, Z0, TZ);
  mk("path", { class: "nf", d: onY(TY1, 68, Z0, 82, Z0 + 18, 5) }, g);
  mk("path", { class: "nf lo", d: seg(P(75, TY1, Z0), P(75, TY1, Z0 + 16)) }, g);
  for (const x0 of [63, 79]) win(onY(TY1, x0, 30, x0 + 8, 42), onY(TY1, x0 + 1.4, 31.4, x0 + 6.6, 40.6, 0.4), [x0 + 4, TY1, 36]);
  for (const y0 of [36, 46]) win(onX(TX1, y0, 30, y0 + 7, 42), onX(TX1, y0 + 1.4, 31.4, y0 + 5.6, 40.6, 0.4), [TX1, y0 + 3.5, 36]);
  const ov = 2.5, RoofPts: Vec3[] = [[TX0 - ov, TY0 - ov, TZ], [TX1 + ov, TY0 - ov, TZ], [TX1 + ov, TY1 + ov, TZ], [TX0 - ov, TY1 + ov, TZ], [75, TY0 - ov, RZ], [75, TY1 + ov, RZ]];
  const RP = RoofPts.map((p) => P(...p));
  const roof = mk("path", { class: "sil", d: poly(hull(RP)) }, g);
  roof.classList.add("hi");
  mk("path", { class: "nf lo", d: seg(RP[4], RP[5]) + open([RP[3], RP[5], RP[2]]) + seg(RP[3], RP[2]) }, g);
  // 시계
  const ring = (r: number, n = 40) => Array.from({ length: n }, (_, i): Vec2 => { const a = (i / n) * Math.PI * 2; return P(CLK[0] + r * Math.cos(a), CLK[1], CLK[2] + r * Math.sin(a)); });
  mk("path", { class: "sil", d: poly(ring(CR)) }, g);
  const Ticks: string[] = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; Ticks.push(seg(P(CLK[0] + (CR - 1.4) * Math.cos(a), CLK[1], CLK[2] + (CR - 1.4) * Math.sin(a)), P(CLK[0] + (CR - 0.6) * Math.cos(a), CLK[1], CLK[2] + (CR - 0.6) * Math.sin(a)))); }
  mk("path", { class: "nf lo", d: Ticks.join("") }, g);
  const hour = mk("path", { class: "nf hi" }, g), minute = mk("path", { class: "nf hi" }, g);
  const hand = (a: number, l: number) => seg(P(...CLK), P(CLK[0] + l * Math.cos(a), CLK[1], CLK[2] + l * Math.sin(a)));
  hour.setAttribute("d", hand(Math.PI * 0.85, 3.4));                          // 시침 : 10시 방향

  // 게양대와 깃발
  mk("path", { class: "nf lo", d: poly(rrect(FX - 5, FY - 5, FX + 5, FY + 5, 2, 3).map((q) => P(q.u, q.v, Z0))) }, g);
  mk("path", { class: "nf sil", d: seg(P(FX, FY, Z0), P(FX, FY, POLE)) }, g);
  const knob = P(FX, FY, POLE + 1.2);
  mk("circle", { class: "dot", r: 1.4, cx: r2(knob[0]), cy: r2(knob[1]) }, g);
  const flag = mk("path", { class: "sil" }, g), fold = mk("path", { class: "nf lo" }, g);

  const sp = spring(48, { k: 60, c: 13 }), min = spring(Math.PI * 0.15, { k: 70, c: 14 });
  let drawnH = NaN, drawnP = NaN, drawnM = NaN;
  function drawFlag() {
    if (sp.x === drawnH && phase === drawnP) return;
    drawnH = sp.x; drawnP = phase;
    const n = 10, Top: Vec2[] = [], Bot: Vec2[] = [], Mid: Vec2[] = [];
    const amp = over ? 2.6 : 1.2;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = FX + u * FLAG_W, y = FY + amp * u * Math.sin(phase + u * 5.5);
      Top.push(P(x, y, sp.x)); Bot.push(P(x, y, sp.x - FLAG_H)); Mid.push(P(x, y, sp.x - FLAG_H / 2));
    }
    flag.setAttribute("d", poly(Top.concat(Bot.reverse())));
    fold.setAttribute("d", open(Mid.slice(2)));
  }
  function drawClock() {
    if (min.x === drawnM) return;
    drawnM = min.x;
    minute.setAttribute("d", hand(min.x, 5.2));
  }

  const loop = register(stage, (dt) => {
    const a = stepS(sp, dt), b = stepS(min, dt);
    if (over) phase += dt * 6;
    drawFlag(); drawClock();
    return a || b || over;
  });
  bag.add(loop.unregister);

  const cc = P(...CLK);
  function retarget() {
    sp.t = over ? POLE - 1 : 48;
    if (over) {
      // 화면에서 시계 중심 → 포인터 각도를, 시계판 평면 각도로 옮긴다 (판이 기울어 보여 x 만 뒤집으면 충분하다)
      const a = Math.atan2(-(pt[1] - cc[1]), (pt[0] - cc[0]) * Math.SQRT2);
      let t = a; while (t - min.x > Math.PI) t -= Math.PI * 2; while (t - min.x < -Math.PI) t += Math.PI * 2;
      min.t = t;
    } else min.t = Math.round(min.x / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 0.15;
    let lit = 0;
    for (const w of Wins) {
      const on = over && Math.hypot(w.c[0] - pt[0], w.c[1] - pt[1]) < reach;
      w.pane.setAttribute("class", on ? "dot" : "dot off");
      if (on) lit++;
    }
    read.textContent = over ? `${lit} lit` : "rest";
    loop.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = true; pt = p; retarget(); },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = clamp(v, 10, 400); retarget(); }, destroy: bag.dispose };
};

