// 背景の場面を切り替えて描く本体
// - 画面の真ん中あたりにある [data-bg] の要素に合わせて場面を選ぶ。なければ <body data-bg> の場面
// - 切り替えるときは、文字が化けてから新しい場面に収まる（見出しの演出と同じ考え方）
// - 描くのはいつも1つの場面だけ。タブが裏にあるときと、動きを減らす設定では止める
import { COLS, ROWS, newFrame, type Frame, type Scene } from "./common";
import { createGlobe } from "./globe";
import { createLaptop, type LaptopScene } from "./laptop";
import { createPainter } from "./paint";
import { createTyping } from "./typing";

type Name = "typing" | "laptop" | "globe";

const FPS = 24;
const SWITCH = 0.7; // 切り替えにかける秒数
const NOISE = "!<>-_\\/[]{}=+*^?#";

export const startBackground = (canvas: HTMLCanvasElement) => {
  const painter = createPainter(canvas);
  painter.measure();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = new Map<Name, Scene>();
  const get = (name: Name): Scene => {
    let s = scenes.get(name);
    if (!s) {
      s = name === "globe" ? createGlobe() : name === "laptop" ? createLaptop() : createTyping();
      scenes.set(name, s);
    }
    return s;
  };
  const laptop = () => get("laptop") as LaptopScene;

  const isName = (v: string | undefined): v is Name => v === "typing" || v === "laptop" || v === "globe";
  const fallback: Name = isName(document.body.dataset.bg) ? document.body.dataset.bg : "typing";

  let current: Name = fallback;
  let started = 0; // 今の場面を見せ始めた時刻
  let t = 0;
  let prev: Frame | null = null; // 切り替える前の場面の最後のコマ
  let switchAt = -Infinity;
  let last: Frame = newFrame();
  const order = Float32Array.from({ length: COLS * ROWS }, () => Math.random());

  const frameAt = (time: number) => {
    const scene = get(current);
    const local = reduce.matches ? scene.still : time - started;
    const next = scene.render(local);
    const p = (time - switchAt) / SWITCH;
    if (!prev || p >= 1 || reduce.matches) return next;
    // マスごとに順番をばらして、古い文字 → 化けた文字 → 新しい文字 と変える
    const out = newFrame();
    for (let i = 0; i < out.chars.length; i++) {
      const k = order[i] * 0.65;
      if (p < k) {
        out.chars[i] = prev.chars[i];
        const o = prev.over.get(i);
        if (o) out.over.set(i, o);
      } else if (p < k + 0.3) {
        out.chars[i] = prev.chars[i] === " " && next.chars[i] === " " && !next.over.has(i) ? " " : NOISE[(Math.random() * NOISE.length) | 0];
      } else {
        out.chars[i] = next.chars[i];
        const o = next.over.get(i);
        if (o) out.over.set(i, o);
      }
    }
    return out;
  };

  const render = () => {
    last = frameAt(t);
    painter.paint(last);
  };

  const switchTo = (name: Name) => {
    if (name === current) return;
    prev = last;
    switchAt = t;
    current = name;
    started = t;
    if (reduce.matches) render();
  };

  // 上端が画面の上から 7 割の所を越えた [data-bg] のうち、いちばん下のものの場面にする
  // （真ん中の帯で判定すると、ページの最後のセクションが帯まで上がってこない）
  const sections = [...document.querySelectorAll<HTMLElement>("[data-bg]")];
  let pending = false;
  const pick = () => {
    pending = false;
    const line = window.innerHeight * 0.7;
    let name: string | undefined;
    for (const el of sections) {
      const r = el.getBoundingClientRect();
      if (r.top < line && r.bottom > 0) name = el.dataset.bg;
    }
    switchTo(isName(name) ? name : fallback);
  };
  const onScroll = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(pick);
  };
  if (sections.length) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    pick(); // 途中の位置で読み込み直したとき
  }
  // 画面の大きさや字体が変わったら、マスの大きさを測り直す
  let resizing = 0;
  const remeasure = () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      painter.measure();
      painter.paint(last);
    });
  };
  window.addEventListener("resize", remeasure);
  document.fonts?.ready.then(remeasure);

  // パソコンの画面に映す画像。最初はページの最初の作品、カーソルやフォーカスが乗ったらその作品
  const images = document.querySelectorAll<HTMLElement>("[data-bg-image]");
  if (images.length) laptop().setImage(images[0].dataset.bgImage ?? null);
  images.forEach((el) => {
    const show = () => laptop().setImage(el.dataset.bgImage ?? null);
    el.addEventListener("pointerenter", show);
    el.addEventListener("focusin", show);
  });

  let raf = 0;
  let lastNow = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - lastNow < 1000 / FPS) return;
    t += lastNow ? Math.min(now - lastNow, 100) / 1000 : 0;
    lastNow = now;
    render();
  };
  const start = () => {
    cancelAnimationFrame(raf);
    lastNow = 0;
    render();
    if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(loop);
  };
  document.addEventListener("visibilitychange", () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  reduce.addEventListener("change", start);
  start();
};
