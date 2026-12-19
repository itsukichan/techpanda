// キーボードの場面（トップのヒーロー・記事）
// ヒーローでコードが打たれると、その文字のキーが沈んで光る（terminal.ts が送る "term:key" を受ける）
// 打たれていない間は、ひとりでにゆっくり打ち続ける
// キーの上面と手前の面だけを、平面との交わりで描く（キーの数だけ箱を調べるより軽い）
import { profile } from "../../site.config";
import { COLS, ROWS, lookAt, newFrame, rayDir, shade, span, toScreen, type Frame, type Scene, type V3 } from "./common";

type Cap = { row: number; x0: number; x1: number; label: string; chars: string[] };

// 横 15 キー分・5段の、英字配列を簡単にしたもの。[表示, 幅, 押されるときの文字]
const LAYOUT: [string, number, string][][] = [
  [["`", 1, "`~"], ["1", 1, "1!"], ["2", 1, "2@"], ["3", 1, "3#"], ["4", 1, "4$"], ["5", 1, "5%"], ["6", 1, "6^"], ["7", 1, "7&"], ["8", 1, "8*"], ["9", 1, "9("], ["0", 1, "0)"], ["-", 1, "-_"], ["=", 1, "=+"], ["del", 2, ""]],
  [["tab", 1.5, "\t"], ["Q", 1, "q"], ["W", 1, "w"], ["E", 1, "e"], ["R", 1, "r"], ["T", 1, "t"], ["Y", 1, "y"], ["U", 1, "u"], ["I", 1, "i"], ["O", 1, "o"], ["P", 1, "p"], ["[", 1, "[{"], ["]", 1, "]}"], ["\\", 1.5, "\\|"]],
  [["caps", 1.75, ""], ["A", 1, "a"], ["S", 1, "s"], ["D", 1, "d"], ["F", 1, "f"], ["G", 1, "g"], ["H", 1, "h"], ["J", 1, "j"], ["K", 1, "k"], ["L", 1, "l"], [";", 1, ";:"], ["'", 1, "'\""], ["enter", 2.25, "\n"]],
  [["shift", 2.25, ""], ["Z", 1, "z"], ["X", 1, "x"], ["C", 1, "c"], ["V", 1, "v"], ["B", 1, "b"], ["N", 1, "n"], ["M", 1, "m"], [",", 1, ",<"], [".", 1, ".>"], ["/", 1, "/?"], ["shift", 2.75, ""]],
  [["ctrl", 1.25, ""], ["opt", 1.25, ""], ["cmd", 1.25, ""], ["techpanda", 6.25, " "], ["cmd", 1.25, ""], ["opt", 1.25, ""], ["fn", 1.25, ""], ["ctrl", 1.25, ""]],
];

const CAPS: Cap[] = [];
const ROW_CAPS: Cap[][] = LAYOUT.map((row, r) => {
  let x = -7.5;
  return row.map(([label, w, chars]) => {
    const k: Cap = { row: r, x0: x, x1: x + w, label, chars: [...chars] };
    x += w;
    CAPS.push(k);
    return k;
  });
});
const SHIFT = CAPS.filter((k) => k.label === "shift");
const SPACE = CAPS.find((k) => k.label === "techpanda") ?? null;

const capFor = (ch: string): Cap | null => {
  const lower = ch.toLowerCase();
  for (const k of CAPS) if (k.chars.includes(ch) || k.chars.includes(lower)) return k;
  // 日本語などは、変換のつもりでスペースを押す
  return SPACE;
};

const Z0 = -2.5; // 一番奥の段の奥の辺
const TOP = 0.38; // キーの上面の高さ
const PRESSED = 0.12; // 押されたキーの上面の高さ
const INSET = 0.08; // キーとキーのすき間の半分
const CASE = { x0: -8, x1: 8, z0: -3, z1: 3, y0: -0.6 };
const BEVEL = 0.14;
const LIGHT: V3 = (() => {
  const v: V3 = [-0.4, 1, 0.5];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
})();

const IDLE_TEXT = `const ${profile.handle} = { name: "${profile.name}" }; render(${profile.handle});\n`;

/** その位置にあるキー（すき間なら null） */
const capAt = (x: number, z: number): Cap | null => {
  const r = Math.floor(z - Z0);
  if (r < 0 || r > 4) return null;
  const lz = z - Z0 - r;
  if (lz < INSET || lz > 1 - INSET) return null;
  for (const k of ROW_CAPS[r]) if (x >= k.x0 + INSET && x <= k.x1 - INSET) return k;
  return null;
};

export const createTyping = (): Scene => {
  const pressedUntil = new Map<Cap, number>();
  let now = 0;
  let lastReal = -10;
  let idleAt = 0;
  let idleIndex = 0;

  const press = (ch: string, real: boolean) => {
    const k = capFor(ch);
    if (!k) return;
    pressedUntil.set(k, now + 0.14);
    if (ch !== ch.toLowerCase()) SHIFT.forEach((s) => pressedUntil.set(s, now + 0.14));
    if (real) lastReal = now;
  };

  window.addEventListener("term:key", (e) => press(String((e as CustomEvent).detail ?? ""), true));

  const render = (time: number): Frame => {
    now = time;
    // 本物の打鍵が2秒ないときは、ひとりでに打つ
    if (time - lastReal > 2 && time >= idleAt) {
      const ch = IDLE_TEXT[idleIndex % IDLE_TEXT.length];
      idleIndex++;
      press(ch, false);
      idleAt = time + (ch === "\n" ? 1.6 : ch === " " ? 0.32 : 0.12 + Math.random() * 0.18);
    }
    const isDown = (k: Cap) => (pressedUntil.get(k) ?? -1) > time;

    // ゆっくり左右に振れながら、斜め上（70度ほど）から見下ろす
    const yaw = -0.08 + 0.1 * Math.sin(time * 0.22);
    const dist = 17;
    const eye: V3 = [Math.sin(yaw) * dist * 0.34, dist * 0.94, Math.cos(yaw) * dist * 0.34];
    const cam = lookAt(eye, [0, 0, 0.3], 54, 0.5, 0.6);
    const o = cam.eye;

    const fr = newFrame();
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const d = rayDir(cam, col, row);
        let best = Infinity;
        let ch = " ";
        let hot = false;

        // キーの上面（上がっているキーと、押されたキー）
        if (d[1] < 0) {
          for (const h of [TOP, PRESSED]) {
            const t = (h - o[1]) / d[1];
            if (t <= 0 || t >= best) continue;
            const x = o[0] + d[0] * t;
            const z = o[2] + d[2] * t;
            const k = capAt(x, z);
            if (!k || isDown(k) !== (h === PRESSED)) continue;
            // 縁は面が少し傾いているとして明るさを変え、キーの形が見えるようにする
            const lz = z - Z0 - k.row;
            const nx = x < k.x0 + INSET + BEVEL ? -0.6 : x > k.x1 - INSET - BEVEL ? 0.6 : 0;
            const nz = lz < INSET + BEVEL ? -0.6 : lz > 1 - INSET - BEVEL ? 0.6 : 0;
            best = t;
            hot = h === PRESSED;
            if (nx === 0 && nz === 0) ch = hot ? "=" : " ";
            else {
              const n = Math.hypot(nx, 1, nz);
              ch = shade((nx * LIGHT[0] + LIGHT[1] + nz * LIGHT[2]) / n, 0.2, 1.6);
            }
          }
        }

        // キーの手前の面
        if (d[2] > 0) {
          for (let r = 0; r < 5; r++) {
            const zf = Z0 + r + 1 - INSET;
            const t = (zf - o[2]) / d[2];
            if (t <= 0 || t >= best) continue;
            const y = o[1] + d[1] * t;
            if (y < 0) continue;
            const x = o[0] + d[0] * t;
            const k = capAt(x, zf - 0.01);
            if (!k || y > (isDown(k) ? PRESSED : TOP)) continue;
            best = t;
            hot = isDown(k);
            ch = "%";
          }
        }

        // ケースの上面と手前の面
        if (best === Infinity && d[1] < 0) {
          const t = -o[1] / d[1];
          const x = o[0] + d[0] * t;
          const z = o[2] + d[2] * t;
          if (x >= CASE.x0 && x <= CASE.x1 && z >= CASE.z0 && z <= CASE.z1) {
            best = t;
            ch = Math.abs(x) > 7.7 || z < -2.7 || z > 2.7 ? ":" : ".";
          }
        }
        if (best === Infinity && d[2] > 0) {
          const t = (CASE.z1 - o[2]) / d[2];
          const x = o[0] + d[0] * t;
          const y = o[1] + d[1] * t;
          if (x >= CASE.x0 && x <= CASE.x1 && y <= 0 && y >= CASE.y0) ch = "=";
        }

        const i = row * COLS + col;
        if (hot) fr.over.set(i, span("g-arc", ch === " " ? "=" : ch));
        else fr.chars[i] = ch;
      }
    }

    // キーの刻印（上面の真ん中に、文字を置く）
    for (const k of CAPS) {
      const down = isDown(k);
      const p = toScreen(cam, [(k.x0 + k.x1) / 2, down ? PRESSED : TOP, Z0 + k.row + 0.5]);
      if (!p) continue;
      const r = Math.round(p.r);
      if (r < 0 || r >= ROWS) continue;
      const start = Math.round(p.c - k.label.length / 2);
      for (let j = 0; j < k.label.length; j++) {
        const c = start + j;
        if (c < 0 || c >= COLS) continue;
        fr.over.set(r * COLS + c, span(down ? "g-now" : k === SPACE ? "g-pin" : "g-label", k.label[j]));
      }
    }
    return fr;
  };

  return { render, still: 0 };
};
