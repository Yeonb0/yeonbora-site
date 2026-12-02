import { Cam, proj, type Camera, type Vec3 } from "../core/iso";

// 점들이 400 x 320 상자 안 w x h 에 들어가도록 배율을 정한 카메라 (yeonbora-site 피규어용)
export function autoCam(az: number, k: number, Pts: readonly Vec3[], w: number, h: number): Camera {
  const C = Cam(az, k, 1), P = proj(C);
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (const p of Pts) {
    const q = P(p[0], p[1], p[2]);
    a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]);
  }
  C.S = Math.min(w / (b - a), h / (d - c));
  return C;
}
