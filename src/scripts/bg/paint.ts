// 1コマ（Frame）を canvas に描く
// - 地の文字は1行ずつまとめて描き、グラデーションで塗る（1コマで ROWS 回）
// - 色の違う文字（over の <span class="g-…">）は、そのマスだけ別の色で描く
// - 大きさ・字体・色は canvas の CSS（AsciiBackground.astro）から読む。画面の大きさや字体が変わったら測り直す
import { COLS, ROWS, type Frame } from "./common";

type Cell = { cls: string; ch: string };

const SPAN = /^<span class="([^"]+)">(.*)<\/span>$/;
const unescape = (s: string) => (s === "&lt;" ? "<" : s === "&amp;" ? "&" : s);

export const createPainter = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext("2d", { alpha: true });
  const cells = new Map<string, Cell>(); // over の文字列 → 色の名前と文字（同じ文字列はくり返し出るので覚えておく）
  let cw = 0; // 1マスの幅
  let lh = 0; // 1行の高さ
  let sx = 1; // 横の伸び縮み
  let font = "";
  let thin = "";
  let gradient: CanvasGradient | string = "#fff";
  let colors: Record<string, string> = {};

  const cell = (html: string): Cell => {
    let c = cells.get(html);
    if (!c) {
      const m = SPAN.exec(html);
      c = m ? { cls: m[1], ch: unescape(m[2]) } : { cls: "", ch: unescape(html) };
      cells.set(html, c);
    }
    return c;
  };

  const measure = () => {
    if (!ctx) return;
    const cs = getComputedStyle(canvas);
    const size = parseFloat(cs.fontSize) || 10;
    const family = cs.fontFamily;
    font = `${cs.fontWeight} ${size}px ${family}`;
    thin = `400 ${size}px ${family}`;
    ctx.font = font;
    // 枠の大きさは CSS で決まっている。字体の実際の幅が 0.6em からずれていたら、横だけ伸び縮みさせて合わせる
    const w = canvas.clientWidth || size * 60;
    const h = canvas.clientHeight || size * 60;
    cw = w / COLS;
    lh = h / ROWS;
    const real = ctx.measureText("M".repeat(COLS)).width / COLS;
    sx = real > 0 ? cw / real : 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.font = font; // 大きさを変えると設定が消えるので入れ直す
    ctx.setTransform(dpr * sx, 0, 0, dpr, 0, 0);
    ctx.textBaseline = "top";
    const v = (name: string) => cs.getPropertyValue(name).trim();
    // CSS の linear-gradient(135deg, …) と同じ向き（左上 → 右下）
    const g = ctx.createLinearGradient(0, 0, w / sx, h);
    g.addColorStop(0.15, v("--g-from") || "#79e0ee");
    g.addColorStop(0.55, v("--g-mid") || "#b7a6ff");
    g.addColorStop(0.9, v("--g-to") || "#ff9ac1");
    gradient = g;
    colors = {
      "g-arc": v("--g-arc") || "#ffcf70",
      "g-now": v("--g-arc") || "#ffcf70",
      "g-pin": v("--g-pin") || "#ff9ac1",
      "g-label": v("--g-label") || "#e8e6f3",
    };
  };

  const paint = (fr: Frame) => {
    if (!ctx || !cw) return;
    ctx.clearRect(0, 0, (cw * COLS) / sx, lh * ROWS);
    // 地の文字（over のマスは空けておく）
    ctx.font = font;
    ctx.fillStyle = gradient;
    const row = new Array<string>(COLS);
    for (let r = 0; r < ROWS; r++) {
      let any = false;
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const ch = fr.over.has(i) ? " " : fr.chars[i];
        row[c] = ch;
        if (ch !== " ") any = true;
      }
      if (any) ctx.fillText(row.join(""), 0, r * lh);
    }
    // 色の違う文字
    for (const [i, html] of fr.over) {
      const { cls, ch } = cell(html);
      if (ch === " ") continue;
      ctx.font = cls === "g-label" ? thin : font;
      ctx.fillStyle = colors[cls] ?? gradient;
      ctx.fillText(ch, ((i % COLS) * cw) / sx, Math.floor(i / COLS) * lh);
    }
  };

  return { measure, paint };
};
