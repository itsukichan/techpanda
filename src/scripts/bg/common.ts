// 背景の ASCII の場面が共通で使う部品
// どの場面も COLS × ROWS の文字の画面に描き、Frame（文字の配列と、色を付けるマスの上書き）を返す

export const COLS = 100;
export const ROWS = 60;
export const ASPECT = 0.6; // 文字の幅 ÷ 高さ
export const RAMP = ".:-=+*#%@"; // 暗い → 明るい

export type Frame = {
  chars: string[];
  /** マスの番号 → そのマスに出す HTML（色付きの span）。chars より優先する */
  over: Map<number, string>;
};

export type Scene = {
  /** 場面を見せ始めてからの秒数で、1コマを描く */
  render(time: number): Frame;
  /** 動きを減らす設定のときに見せる時刻 */
  still: number;
};

export const newFrame = (): Frame => ({ chars: new Array<string>(COLS * ROWS).fill(" "), over: new Map() });

export const span = (cls: string, ch: string) => `<span class="${cls}">${ch === "<" ? "&lt;" : ch === "&" ? "&amp;" : ch}</span>`;

export const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

export const shade = (b: number, lo = 0, hi = 1) => {
  const k = Math.round(((b - lo) / (hi - lo)) * (RAMP.length - 1));
  return RAMP[Math.max(0, Math.min(RAMP.length - 1, k))];
};

// --- 3次元の小さな道具 ---
export type V3 = [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));

export type Camera = { eye: V3; right: V3; up: V3; fwd: V3; f: number; cx: number; cy: number };

/** eye から target を見るカメラ。cx・cy は画面のどこを中心に描くか（枠に対する割合） */
export const lookAt = (eye: V3, target: V3, fovDeg: number, cx = 0.5, cy = 0.5): Camera => {
  const fwd = norm(sub(target, eye));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  return { eye, right, up, fwd, f: 1 / Math.tan((fovDeg * Math.PI) / 360), cx: COLS * cx, cy: ROWS * cy };
};

/** マス（col, row）を通る視線の向き */
export const rayDir = (cam: Camera, col: number, row: number): V3 => {
  const u = ((col + 0.5 - cam.cx) * ASPECT) / (ROWS / 2);
  const v = (cam.cy - row - 0.5) / (ROWS / 2);
  return norm(add(add(mul(cam.fwd, cam.f), mul(cam.right, u)), mul(cam.up, v)));
};

/** 3次元の点 → 画面のマス。後ろにあれば null */
export const toScreen = (cam: Camera, p: V3) => {
  const d = sub(p, cam.eye);
  const z = dot(d, cam.fwd);
  if (z <= 0.01) return null;
  const u = (dot(d, cam.right) / z) * cam.f;
  const v = (dot(d, cam.up) / z) * cam.f;
  return { c: cam.cx + (u * (ROWS / 2)) / ASPECT, r: cam.cy - v * (ROWS / 2) };
};

/** 向きのある箱。center と、直交する3軸 axes と、各軸の半分の長さ half */
export type Box = { center: V3; axes: [V3, V3, V3]; half: V3 };

/** 視線と箱の交わり。当たった面の軸（0〜2）と向き（±1）、箱の中での位置を返す */
export const hitBox = (o: V3, d: V3, box: Box) => {
  const rel = sub(o, box.center);
  let tmin = -Infinity;
  let tmax = Infinity;
  let axis = 0;
  let sign = 1;
  const lo: number[] = [];
  const ld: number[] = [];
  for (let i = 0; i < 3; i++) {
    const oi = dot(rel, box.axes[i]);
    const di = dot(d, box.axes[i]);
    lo.push(oi);
    ld.push(di);
    const h = box.half[i];
    if (Math.abs(di) < 1e-9) {
      if (oi < -h || oi > h) return null;
      continue;
    }
    let t1 = (-h - oi) / di;
    let t2 = (h - oi) / di;
    let s = -1;
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      s = 1;
    }
    if (t1 > tmin) {
      tmin = t1;
      axis = i;
      sign = s;
    }
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  if (tmax < 0 || tmin < 0) return null;
  const local: V3 = [lo[0] + ld[0] * tmin, lo[1] + ld[1] * tmin, lo[2] + ld[2] * tmin];
  return { t: tmin, axis, sign, local };
};
