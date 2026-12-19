// 地球の場面（経歴）。1周して日本で止まり、寄っていって、宮崎（生まれた所）から東京（今いる所）へ足跡で歩く
// 正射図法で、画面の1マスごとに「その点は地球のどこか」を逆算して描く。陸か海かは land.ts の粗い地図で引く
import { ASPECT, COLS, ROWS, ease, newFrame, span, type Frame, type Scene } from "./common";
import { LAND, isLand } from "../land";
import { journey } from "../../site.config";

const RR = ROWS * 0.46; // 地球の半径（行）
const RC = RR / ASPECT; // 地球の半径（列）
const SHADE = ".:-=+*#%@";
const DEG = Math.PI / 180;

// 足跡の始点と終点は src/site.config.ts の journey
const MIYAZAKI = journey.from;
const TOKYO = journey.to;
const JAPAN = { lon: 135.6, lat: 33.6 }; // 寄るときの中心
const ZOOM_MAX = 5;
const SPIN_LAT = 16; // 回っているあいだの傾き
const STRIDE = 4.2; // 足跡の間隔（列）
// 寄ったときに日本を置く位置（枠に対する割合）。トップではウィンドウの下の空いた所に来るよう、少し左下にずらす
const FOCUS = { c: 0.42, r: 0.72 };

// 1巡の時間割（秒）
const T_SPIN = 16;
const T_ZOOM_IN = 2.6;
const T_ARC = 3.2;
const T_HOLD = 4.2;
const T_ZOOM_OUT = 2.6;
const CYCLE = T_SPIN + T_ZOOM_IN + T_ARC + T_HOLD + T_ZOOM_OUT;

// 光の向き（画面の左上手前から）
const L = (() => {
  const v = [-0.45, 0.55, 0.7];
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
})();

type View = { lon0: number; lat0: number; zoom: number; arc: number; pins: number; labels: boolean };

const viewAt = (time: number): View => {
  let t = time % CYCLE;
  if (t < T_SPIN) {
    const p = ease(t / T_SPIN);
    return { lon0: JAPAN.lon - 360 + 360 * p, lat0: SPIN_LAT, zoom: 1, arc: 0, pins: 0, labels: false };
  }
  t -= T_SPIN;
  if (t < T_ZOOM_IN) {
    const p = ease(t / T_ZOOM_IN);
    return {
      lon0: JAPAN.lon,
      lat0: SPIN_LAT + (JAPAN.lat - SPIN_LAT) * p,
      zoom: Math.exp(Math.log(ZOOM_MAX) * p),
      arc: 0,
      pins: p > 0.7 ? 1 : 0,
      labels: false,
    };
  }
  t -= T_ZOOM_IN;
  if (t < T_ARC) return { lon0: JAPAN.lon, lat0: JAPAN.lat, zoom: ZOOM_MAX, arc: ease(t / T_ARC), pins: 1, labels: true };
  t -= T_ARC;
  if (t < T_HOLD) return { lon0: JAPAN.lon, lat0: JAPAN.lat, zoom: ZOOM_MAX, arc: 1, pins: 2, labels: true };
  t -= T_HOLD;
  const p = ease(t / T_ZOOM_OUT);
  return {
    lon0: JAPAN.lon,
    lat0: JAPAN.lat + (SPIN_LAT - JAPAN.lat) * p,
    zoom: Math.exp(Math.log(ZOOM_MAX) * (1 - p)),
    arc: p < 0.35 ? 1 : 0,
    pins: p < 0.6 ? 2 : 0,
    labels: p < 0.2,
  };
};

// 画面上の地球の中心。寄るほど FOCUS の位置へ動く
const centerOf = (v: View) => {
  const p = Math.log(v.zoom) / Math.log(ZOOM_MAX);
  return { c: COLS / 2 + (COLS * FOCUS.c - COLS / 2) * p, r: ROWS / 2 + (ROWS * FOCUS.r - ROWS / 2) * p };
};

// 経度・緯度 → 画面のマス（正射図法）。裏側なら null
const project = (v: View, lon: number, lat: number) => {
  const phi = lat * DEG;
  const phi0 = v.lat0 * DEG;
  const dl = (lon - v.lon0) * DEG;
  const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dl);
  if (cosc < 0) return null;
  const x = Math.cos(phi) * Math.sin(dl);
  const y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dl);
  const o = centerOf(v);
  return { c: o.c + x * RC * v.zoom, r: o.r - y * RR * v.zoom };
};

const draw = (v: View): Frame => {
  const fr = newFrame();
  const { chars } = fr;
  const sinp0 = Math.sin(v.lat0 * DEG);
  const cosp0 = Math.cos(v.lat0 * DEG);
  const grid = v.zoom < 2;
  const o = centerOf(v);

  for (let row = 0; row < ROWS; row++) {
    const y = (o.r - row - 0.5) / (RR * v.zoom);
    for (let col = 0; col < COLS; col++) {
      const x = (col + 0.5 - o.c) / (RC * v.zoom);
      const rho2 = x * x + y * y;
      if (rho2 > 1) continue;
      const rho = Math.sqrt(rho2);
      const z = Math.sqrt(1 - rho2);
      // 正射図法の逆変換（sin c = rho, cos c = z）
      const lat = rho < 1e-9 ? v.lat0 : Math.asin(z * sinp0 + y * cosp0) / DEG;
      const lon = rho < 1e-9 ? v.lon0 : v.lon0 + Math.atan2(x * rho, rho * z * cosp0 - y * rho * sinp0) / DEG;
      const i = row * COLS + col;
      if (isLand(LAND, lon, lat)) {
        const lit = x * L[0] + y * L[1] + z * L[2];
        const k = Math.round(((lit + 0.3) / 1.3) * (SHADE.length - 1));
        chars[i] = SHADE[Math.max(1, Math.min(SHADE.length - 1, k))];
      } else if (rho2 > 0.94 && v.zoom < 1.5) {
        chars[i] = "."; // 地球のふち
      } else if (grid) {
        // 海には 30 度ごとの経線・緯線を薄く引く
        const tol = 0.9 / v.zoom;
        const dLat = Math.abs(((lat % 30) + 30) % 30);
        const dLon = Math.abs(((lon % 30) + 30) % 30);
        if (Math.min(dLat, 30 - dLat) < tol || Math.min(dLon, 30 - dLon) * Math.cos(lat * DEG) < tol) chars[i] = ".";
      }
    }
  }

  const put = (c: number, r: number, html: string) => {
    const col = Math.round(c);
    const row = Math.round(r);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    fr.over.set(row * COLS + col, html);
  };

  const a = project(v, MIYAZAKI.lon, MIYAZAKI.lat);
  const b = project(v, TOKYO.lon, TOKYO.lat);

  // 宮崎から東京へ、上にふくらむ道（2次ベジェ）をパンダの足跡で歩く。
  // 足跡は指（"）と肉球（o）の2段で、道の左右に交互に置く。いちばん新しい1歩だけ明るくする
  if (a && b && v.arc > 0) {
    const dx = b.c - a.c;
    const dy = (b.r - a.r) / ASPECT; // 列と同じ大きさにそろえる
    const len = Math.hypot(dx, dy);
    let nx = dy / len;
    let ny = -dx / len;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const mc = (a.c + b.c) / 2 + nx * len * 0.6;
    const mr = (a.r + b.r) / 2 + ny * len * 0.6 * ASPECT;
    const at = (t: number) => ({
      c: (1 - t) ** 2 * a.c + 2 * (1 - t) * t * mc + t * t * b.c,
      r: (1 - t) ** 2 * a.r + 2 * (1 - t) * t * mr + t * t * b.r,
    });
    // 道を細かく区切って長さを測り、STRIDE ごとに1歩置く
    const N = 200;
    const pts = Array.from({ length: N + 1 }, (_, s) => at(s / N));
    let total = 0;
    for (let s = 1; s <= N; s++) total += Math.hypot(pts[s].c - pts[s - 1].c, (pts[s].r - pts[s - 1].r) / ASPECT);
    const prints: { c: number; r: number }[] = [];
    let prev = pts[0];
    let walked = 0;
    let next = STRIDE * 0.8;
    for (let s = 1; s <= N; s++) {
      const p = pts[s];
      const seg = Math.hypot(p.c - prev.c, (p.r - prev.r) / ASPECT);
      walked += seg;
      if (walked >= next && walked < total - STRIDE * 0.6) {
        // 進む向きに対して左右へずらす
        const tc = (p.c - prev.c) / seg;
        const tr = (p.r - prev.r) / ASPECT / seg;
        const side = prints.length % 2 === 0 ? 1 : -1;
        prints.push({ c: p.c - tr * side * 0.9, r: p.r + tc * side * 0.9 * ASPECT });
        next += STRIDE;
      }
      prev = p;
    }
    const shown = Math.min(prints.length, Math.floor(prints.length * v.arc + 0.999));
    for (let k = 0; k < shown; k++) {
      const p = prints[k];
      const cls = k === shown - 1 && v.arc < 1 ? "g-now" : "g-arc";
      put(p.c, p.r - 1, span(cls, '"'));
      put(p.c, p.r, span(cls, "o"));
    }
  }

  const label = (p: { c: number; r: number }, text: string, side: "left" | "right") => {
    const r = p.r + (side === "left" ? 1.2 : -1.2);
    const start = side === "left" ? p.c - 1 - text.length : p.c + 2;
    for (let k = 0; k < text.length; k++) put(start + k, r, span("g-label", text[k]));
  };
  if (a && v.pins > 0) put(a.c, a.r, span("g-pin", "o"));
  if (b && v.pins > 1) put(b.c, b.r, span("g-now", "@"));
  if (v.labels && v.zoom > 3) {
    if (a) label(a, MIYAZAKI.label, "left");
    if (b && v.pins > 1) label(b, TOKYO.label, "right");
  }
  return fr;
};

export const createGlobe = (): Scene => ({
  render: (time) => draw(viewAt(time)),
  still: T_SPIN + T_ZOOM_IN + T_ARC + 1, // 線を引き終えた場面
});
