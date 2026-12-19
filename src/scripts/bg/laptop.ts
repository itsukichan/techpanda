// ノートパソコンの場面（作品）
// 画面に作品の画像を文字にして映す。ときどき1回転して、ふたの裏に元のロゴ（パンダ）を見せる
// 映す画像は setImage で替える（作品のカードにカーソルを乗せたとき・作品のページを開いたとき）
// 画像の画素を読むので、別のサーバーの画像は、そのサーバーが許していないと読めない。そのときは画面に端末の行を出す
import {
  COLS,
  ROWS,
  add,
  ease,
  hitBox,
  lookAt,
  mul,
  newFrame,
  norm,
  rayDir,
  shade,
  span,
  type Box,
  type Frame,
  type Scene,
  type V3,
} from "./common";
import { PANDA_PATH } from "./logo";

const IMG_W = 112;
const IMG_H = 64;
const LOGO = 96;

type Lum = Float32Array;

const OPEN = (105 * Math.PI) / 180; // ふたの開き具合
const HINGE: V3 = [0, 0, -4.2];
const V: V3 = [0, Math.sin(OPEN), Math.cos(OPEN)]; // ふたの下から上への向き
const N: V3 = [0, -Math.cos(OPEN), Math.sin(OPEN)]; // 画面が向いている向き

const BASE: Box = { center: [0, -0.25, 0], axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], half: [6, 0.25, 4.2] };
const LID: Box = { center: add(add(HINGE, mul(V, 4)), mul(N, -0.15)), axes: [[1, 0, 0], V, N], half: [6, 4, 0.15] };
const SCREEN = { a0: -5.6, a1: 5.6, b0: -3.5, b1: 3.7 };

const LIGHT: V3 = norm([-0.5, 0.8, 0.6]);

// 1巡 22 秒。15 秒はゆっくり左右に振れ、残りで1回転する
const SWAY = 15;
const TURN = 7;

/** 画像を読み、小さく縮めた明るさの表にする。読めなければ null */
const loadLum = (url: string) =>
  new Promise<Lum | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      try {
        const cv = document.createElement("canvas");
        cv.width = IMG_W;
        cv.height = IMG_H;
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, IMG_W, IMG_H);
        const px = ctx.getImageData(0, 0, IMG_W, IMG_H).data;
        const lum = new Float32Array(IMG_W * IMG_H);
        let lo = 1;
        let hi = 0;
        for (let i = 0; i < lum.length; i++) {
          const v = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
          lum[i] = v;
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
        // 明るさの幅を 0〜1 に広げて、文字の濃淡がはっきり出るようにする
        const range = Math.max(0.05, hi - lo);
        for (let i = 0; i < lum.length; i++) lum[i] = (lum[i] - lo) / range;
        resolve(lum);
      } catch {
        resolve(null); // 別のサーバーの画像で、画素を読むことが許されていない
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });

/** ロゴを描いて、塗られているかどうかの表にする */
const makeLogo = () => {
  const mask = new Uint8Array(LOGO * LOGO);
  try {
    const cv = document.createElement("canvas");
    cv.width = LOGO;
    cv.height = LOGO;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    if (!ctx) return mask;
    ctx.scale(LOGO / 375, LOGO / 375);
    ctx.fill(new Path2D(PANDA_PATH));
    const px = ctx.getImageData(0, 0, LOGO, LOGO).data;
    for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4 + 3] > 100 ? 1 : 0;
  } catch {
    /* 描けなければロゴなしで出す */
  }
  return mask;
};

export type LaptopScene = Scene & { setImage(url: string | null): void };

export const createLaptop = (): LaptopScene => {
  const logo = makeLogo();
  const cache = new Map<string, Promise<Lum | null>>();
  let lum: Lum | null = null;
  let want: string | null = null;

  const setImage = (url: string | null) => {
    want = url;
    if (!url) {
      lum = null;
      return;
    }
    if (!cache.has(url)) cache.set(url, loadLum(url));
    cache.get(url)!.then((l) => {
      if (want === url) lum = l;
    });
  };

  // 画像が無いときの画面：端末に行が並んでいるように見せる
  const fakeTerm = (u: number, v: number, time: number) => {
    const line = Math.floor(v * 12);
    const lv = v * 12 - line;
    if (lv < 0.25 || lv > 0.75) return " ";
    const len = 0.25 + 0.6 * Math.abs(Math.sin(line * 12.9898 + Math.floor(time / 3) * 0.7));
    if (u < 0.05) return line % 3 === 0 ? ">" : " ";
    return u > 0.08 && u < 0.08 + len * 0.85 ? (line % 3 === 0 ? "=" : "-") : " ";
  };

  const render = (time: number): Frame => {
    const t = time % (SWAY + TURN);
    const sway = t < SWAY ? 0.5 * Math.sin((2 * Math.PI * t) / SWAY) : 0;
    const turn = t < SWAY ? 0 : 2 * Math.PI * ease((t - SWAY) / TURN);
    const yaw = -0.3 + sway + turn;
    const dist = 21;
    const eye: V3 = [Math.sin(yaw) * dist * 0.92, dist * 0.38, Math.cos(yaw) * dist * 0.92];
    const cam = lookAt(eye, [0, 2.2, -0.6], 48, 0.5, 0.6);

    const fr = newFrame();
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const d = rayDir(cam, col, row);
        const hb = hitBox(cam.eye, d, BASE);
        const hl = hitBox(cam.eye, d, LID);
        const hit = hb && (!hl || hb.t < hl.t) ? { ...hb, box: BASE } : hl ? { ...hl, box: LID } : null;
        if (!hit) continue;
        const i = row * COLS + col;
        const n = mul(hit.box.axes[hit.axis], hit.sign);
        const lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
        const [a, b] = hit.local;

        if (hit.box === LID && hit.axis === 2 && hit.sign > 0) {
          // 画面の側
          if (a > SCREEN.a0 && a < SCREEN.a1 && b > SCREEN.b0 && b < SCREEN.b1) {
            const u = (a - SCREEN.a0) / (SCREEN.a1 - SCREEN.a0);
            const v = (SCREEN.b1 - b) / (SCREEN.b1 - SCREEN.b0);
            if (lum) {
              const px = lum[Math.min(IMG_H - 1, Math.floor(v * IMG_H)) * IMG_W + Math.min(IMG_W - 1, Math.floor(u * IMG_W))];
              fr.chars[i] = px < 0.08 ? " " : shade(px, 0.08, 1);
            } else fr.chars[i] = fakeTerm(u, v, time);
          } else fr.chars[i] = ":"; // 画面の縁
        } else if (hit.box === LID && hit.axis === 2) {
          // ふたの裏。後ろから見て正しい向きになるよう、左右を反転して読む
          const u = (6 - a) / 12;
          const v = (4 - b) / 8;
          const lu = (u - 0.5) / 0.5 + 0.5;
          const lv = (v - 0.5) / 0.62 + 0.5;
          const inLogo =
            lu >= 0 && lu < 1 && lv >= 0 && lv < 1 && logo[Math.floor(lv * LOGO) * LOGO + Math.floor(lu * LOGO)] === 1;
          if (inLogo) fr.over.set(i, span("g-label", "@"));
          else fr.chars[i] = shade(lit, -0.6, 1.4);
        } else if (hit.box === BASE && hit.axis === 1 && hit.sign > 0) {
          // 本体の上面：キーボードとタッチパッド
          const [x, , z] = hit.local;
          if (x > -5.2 && x < 5.2 && z > -3.9 && z < 0.1) {
            const fx = ((x + 5.2) / 0.8) % 1;
            const fz = ((z + 3.9) / 0.8) % 1;
            fr.chars[i] = fx < 0.16 || fz < 0.2 ? "." : "=";
          } else if (x > -2.4 && x < 2.4 && z > 0.9 && z < 3.7) {
            fr.chars[i] = x < -2.25 || x > 2.25 || z < 1.05 || z > 3.55 ? "-" : " ";
          } else fr.chars[i] = ":";
        } else {
          fr.chars[i] = shade(lit, -0.6, 1.2);
        }
      }
    }
    return fr;
  };

  return { render, still: 3, setImage };
};
