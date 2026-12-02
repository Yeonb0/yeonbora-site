import { circ, clamp, facing, fit, open, poly, prism, proj, r2, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS, reducedMotion } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount } from "../core/stage";
import { autoCam } from "./fit";

// Bulb : 둥근 받침에 꽂힌 전구 (나사 소켓 + 유리구 + 필라멘트)
// 포인터가 오면 한두 번 깜빡인 뒤 불이 켜진다 : 유리와 필라멘트가 밝아지고, 안쪽이 빛나고, 빛줄기가 뻗는다
// 가까이 올수록 더 밝다. intensity 는 빛줄기 길이 (viewBox 단위)

const PR = 30, PH = 6;                        // 받침
const BR = 10, BZ0 = PH, BZ1 = 32;            // 나사 소켓
const ZC = 70, RG = 24, ZN = 30;              // 유리구 중심 · 반지름, 목이 시작하는 높이
const FZ = 64;                                // 필라멘트 높이
const FLICK = [[0, 1], [70, 0.15], [130, 0.9], [190, 0.3], [260, 1]] as const;

/** 유리 단면 : 목 (점점 넓어진다) 과 구를 매끄럽게 이은 반지름 */
function glassR(z: number) {
  const n = 8.2 + (z - ZN) * 0.32, d = RG * RG - (z - ZC) * (z - ZC), s = d > 0 ? Math.sqrt(d) : 0;
  if (z >= ZC) return s;
  const k = 0.9;                              // 부드러운 최댓값
  return Math.log(Math.exp(k * n) + Math.exp(k * s)) / k;
}

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let L = value, over = false, pt: Vec2 = [200, 160];

  const Ext: Vec3[] = [[-PR, 0, 0], [PR, 0, 0], [0, -PR, 0], [0, PR, 0], [0, 0, ZC + RG + 30], [-RG - 30, 0, ZC], [RG + 30, 0, ZC]];
  const C = autoCam(45, 0.5, Ext, 280, 236);
  fit(C, Ext, 200, 160);
  const P = proj(C), front = facing(C), S = C.S, k = C.k, zf = Math.sqrt(1 - k * k);
  const cx = P(0, 0, 0)[0], cy = (z: number) => P(0, 0, z)[1];

  /** 회전체의 외곽 : 높이마다 놓인 원들의 포락선. 맨 위는 뒤쪽 반원, 맨 아래는 앞쪽 반원으로 닫는다 */
  function lathe(Prof: Array<[number, number]>) {
    const R: Vec2[] = [], Lf: Vec2[] = [];
    for (let i = 0; i < Prof.length; i++) {
      const [z, r] = Prof[i], a = Prof[Math.max(0, i - 1)], b = Prof[Math.min(Prof.length - 1, i + 1)];
      const dr = (b[1] - a[1]) / (b[0] - a[0] || 1), st = clamp((k * dr) / zf, -1, 1), ct = Math.sqrt(1 - st * st);
      R.push([cx + r * S * ct, cy(z) + r * S * k * st]); Lf.push([cx - r * S * ct, cy(z) + r * S * k * st]);
    }
    const half = (z: number, r: number, from: number, to: number) => Array.from({ length: 17 }, (_, i): Vec2 => {
      const t = from + ((to - from) * i) / 16; return [cx + r * S * Math.cos(t), cy(z) + r * S * k * Math.sin(t)];
    });
    const top = Prof[Prof.length - 1], bot = Prof[0];
    return poly([...R, ...half(top[0], top[1], 0, -Math.PI), ...Lf.reverse(), ...half(bot[0], bot[1], Math.PI, 0)]);
  }
  const frontArc = (z: number, r: number, rise = 0) => open(Array.from({ length: 25 }, (_, i): Vec2 => {
    const t = Math.PI - (Math.PI * i) / 24; return [cx + r * S * Math.cos(t), cy(z + rise * (i / 24)) + r * S * k * Math.sin(t)];
  }));

  const g = mk("g", {}, svg);
  // 받침
  put(solid(g), prism(P, front, circ(PR, 72), circ(PR - 1.6, 72), 0, PH));
  // 나사 소켓 : 원기둥 + 나선 앞쪽 + 위 테두리
  mk("path", { class: "sil", d: lathe([[BZ0, BR], [BZ1, BR]]) }, g);
  mk("path", { class: "nf lo", d: [10, 15, 20, 25].map((z) => frontArc(z, BR, 3)).join("") + frontArc(BZ1 - 1.5, BR) }, g);

  // 유리구 : 목부터 구의 가운데 높이까지는 포락선, 그 위는 구의 화면 윤곽 (원) 이다
  const Prof: Array<[number, number]> = [];
  for (let z = ZN; z <= ZC; z += 1) Prof.push([z, glassR(z)]);
  const side = (sgn: number) => Prof.map(([z, r], i): Vec2 => {
    const a = Prof[Math.max(0, i - 1)], b = Prof[Math.min(Prof.length - 1, i + 1)];
    const st = clamp((k * (b[1] - a[1])) / (b[0] - a[0] || 1) / zf, -1, 1), ct = Math.sqrt(1 - st * st);
    return [cx + sgn * r * S * ct, cy(z) + r * S * k * st];
  });
  const Cap = Array.from({ length: 49 }, (_, i): Vec2 => { const t = -(Math.PI * i) / 48; return [cx + RG * S * Math.cos(t), cy(ZC) + RG * S * Math.sin(t)]; });
  const Neck = Array.from({ length: 17 }, (_, i): Vec2 => { const t = Math.PI - (Math.PI * i) / 16, r = glassR(ZN); return [cx + r * S * Math.cos(t), cy(ZN) + r * S * k * Math.sin(t)]; });
  const glass = mk("path", { class: "sil", d: poly([...side(1), ...Cap, ...side(-1).reverse(), ...Neck]) }, g);
  // 유리 안쪽 빛 (켜지면 밝아진다)
  const glow = mk("ellipse", { class: "dot", cx: r2(cx), cy: r2(cy(FZ)), rx: r2(12 * S), ry: r2(9 * S), opacity: 0 }, g);
  const glowIn = mk("ellipse", { class: "dot", cx: r2(cx), cy: r2(cy(FZ)), rx: r2(7 * S), ry: r2(4.5 * S), opacity: 0 }, g);
  // 유리 반사 : 왼쪽 위의 짧은 호
  const Gl = Array.from({ length: 10 }, (_, i): Vec2 => { const a = Math.PI * (1.08 + 0.26 * (i / 9)); return [cx + RG * 0.72 * S * Math.cos(a), cy(ZC) + RG * 0.72 * S * Math.sin(a)]; });
  mk("path", { class: "nf lo", d: open(Gl) }, g);
  // 받침대 유리 줄기와 필라멘트 (화면에 평행한 평면 위)
  const at = (s: number, z: number): Vec2 => [cx + s * S, cy(z)];
  const stem = mk("path", { class: "nf lo", d: open([at(-3.2, ZN + 1), at(-1.6, ZN + 9), at(1.6, ZN + 9), at(3.2, ZN + 1)]) }, g);
  stem.classList.add("lo");
  const wires = mk("path", { class: "nf", d: open([at(-1, ZN + 9), at(-6, FZ)]) + open([at(1, ZN + 9), at(6, FZ)]) }, g);
  const Coil: Vec2[] = [];
  for (let i = 0; i <= 96; i++) { const u = i / 96, ph = u * Math.PI * 2 * 7; Coil.push(at(-6 + 12 * u + 0.9 * Math.cos(ph), FZ + 1.6 * Math.sin(ph))); }
  const fil = mk("path", { class: "nf", d: open(Coil) }, g);

  // 빛줄기와 후광 : 유리구 화면 중심에서 방사
  const gc: Vec2 = [cx, cy(ZC)], R0 = RG * S + 7;
  const Angles = Array.from({ length: 11 }, (_, i) => Math.PI * (-1 + (i + 0.5) / 11) - Math.PI * 0.0);
  const rays = mk("path", { class: "nf hi" }, g);
  const halo = mk("circle", { class: "nf dash", cx: r2(gc[0]), cy: r2(gc[1]) }, g);

  const sp = spring(0, { k: 80, c: 14 });
  let t0 = -1e9, lastOn = false, drawn = NaN;
  function draw(now: number) {
    let m = 1;
    if (!reducedMotion()) {
      const e = now - t0;
      for (let i = FLICK.length - 1; i >= 0; i--) if (e >= FLICK[i][0]) { m = FLICK[i][1]; break; }
    }
    const b = clamp(sp.x, 0, 1) * m;
    if (b === drawn) return;
    drawn = b;
    const on = b > 0.18;
    glass.setAttribute("class", on ? "sil hi" : "sil");
    fil.setAttribute("class", on ? "nf hi" : "nf");
    fil.style.strokeWidth = on ? `calc(var(--hl-sw) * ${r2(1 + b * 1.2)})` : "";
    wires.setAttribute("class", on ? "nf sil" : "nf");
    glow.setAttribute("opacity", String(r2(b * 0.16)));
    glowIn.setAttribute("opacity", String(r2(b * 0.32)));
    const len = L * b;
    rays.setAttribute("d", len < 0.5 ? "" : Angles.map((a) => open([[gc[0] + R0 * Math.cos(a), gc[1] + R0 * Math.sin(a)], [gc[0] + (R0 + len) * Math.cos(a), gc[1] + (R0 + len) * Math.sin(a)]])).join(""));
    rays.setAttribute("opacity", String(r2(clamp(b * 1.2, 0, 1))));
    halo.setAttribute("r", String(r2(R0 + len + 6)));
    halo.setAttribute("opacity", String(r2(b * 0.7)));
  }

  const loop = register(stage, (dt, now) => {
    const moving = stepS(sp, dt);
    draw(now);
    return moving || now - t0 < 300;
  });
  bag.add(loop.unregister);

  function retarget() {
    const prox = clamp(1 - Math.hypot(pt[0] - gc[0], pt[1] - gc[1]) / 240, 0, 1);
    sp.t = over ? 0.55 + 0.45 * prox : 0;
    if (over && !lastOn) { t0 = performance.now(); if (sp.x < 0.4) sp.x = 0.9; }   // 켜지는 순간 : 바로 밝아지며 깜빡인다
    lastOn = over;
    read.textContent = over ? `on ${Math.round(sp.t * 100)}%` : "off";
    loop.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = true; pt = p; retarget(); },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { L = v; drawn = NaN; loop.wake(); }, destroy: bag.dispose };
};
