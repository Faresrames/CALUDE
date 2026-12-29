// Utilidades matemáticas. 1 unidade = 1 metro.
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const amortecer = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export function rng(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
export function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = suave(x - xi), v = suave(y - yi);
  return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v) * 2 - 1;
}
