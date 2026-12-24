// 文字の動き（飾り）。DESIGN.md 3章「モーション」
//
// [data-seq] の中の [data-step] を、上から順に実行する。[data-seq] は画面に入ったときに始まる。
//   data-step="type"      中の文字を1文字ずつ打つ（色付きの span もそのまま保つ）
//   data-step="show"      表示する。data-lines があれば子要素を1行ずつ出す。data-before で出す前に待つ
//                         （プロンプトの行に付けると、前の出力が出終わってから次のプロンプトが現れる）
//   data-step="scramble"  乱数の文字から本来の文字に収束させる
//   data-step="wait"      data-ms ミリ秒待つ
// [data-caret-home] は、最後にカーソルを置く場所。
//
// 中身は最初から全部 HTML にある。html.motion（JS が動き、動きを減らす設定でない）のときだけ隠して動かす。
// [data-skip] のボタンか Esc キーで、残りを一度に出す。

const motion = document.documentElement.classList.contains("motion");
// このスクリプトが動いた印。動かなかったら Layout の head のスクリプトが html.motion を外し、中身を全部出す
document.documentElement.dataset.term = "ready";
let skipping = false;
const caret = document.createElement("span");
caret.className = "caret";
caret.setAttribute("aria-hidden", "true");

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    if (skipping) return resolve();
    const id = window.setTimeout(resolve, ms);
    skipWaiters.add(() => {
      window.clearTimeout(id);
      resolve();
    });
  });
const skipWaiters = new Set<() => void>();

// スキップのボタンを隠す。ボタンにフォーカスがあったら、同じウィンドウの最初のリンクへ移す（フォーカスを見失わないように）
const hideSkip = () => {
  document.querySelectorAll<HTMLElement>("[data-skip]").forEach((b) => {
    const focused = document.activeElement === b;
    b.hidden = true;
    if (!focused) return;
    const win = b.closest("section, article, div.glass") ?? document.getElementById("main");
    // 残りを出し終えてから移す（見えていないリンクにはフォーカスできない）
    setTimeout(() => win?.querySelector<HTMLElement>("a[href], button:not([hidden])")?.focus(), 80);
  });
};

const skipAll = () => {
  if (skipping) return;
  skipping = true;
  skipWaiters.forEach((fn) => fn());
  skipWaiters.clear();
  document.querySelectorAll<HTMLElement>("[data-seq]").forEach((seq) => run(seq));
  hideSkip();
};

async function typeRich(el: HTMLElement) {
  const speed = Number(el.dataset.speed ?? 28);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; text: string }[] = [];
  // 打っている途中で行が折り返して箱が高くなると、下の要素が動く。打ち終えたときの高さを先に取っておく
  const box = el.parentElement;
  if (box) box.style.minHeight = `${box.offsetHeight}px`;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    nodes.push({ node, text: node.data });
    node.data = "";
  }
  el.classList.add("is-typing");
  for (const { node, text } of nodes) {
    node.parentNode?.insertBefore(caret, node.nextSibling);
    for (let i = 0; i < text.length; i++) {
      if (skipping) {
        node.data = text;
        break;
      }
      node.data = text.slice(0, i + 1);
      const ch = text[i];
      // 背景のキーボードに、どのキーを打ったかを知らせる（src/scripts/bg/typing.ts）
      window.dispatchEvent(new CustomEvent("term:key", { detail: ch }));
      // 人が打つように、少しゆらぎを入れ、改行と句読点では間を置く
      const pause = ch === "\n" ? speed * 5 : /[,;。、]/.test(ch) ? speed * 3 : 0;
      await sleep(speed * (0.5 + Math.random()) + pause);
    }
  }
  if (box) box.style.minHeight = "";
}

const ASCII_NOISE = "!<>-_/[]{}=+*^?#$%&@";
const KANA_NOISE = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";

async function scramble(el: HTMLElement) {
  const final = el.textContent ?? "";
  el.setAttribute("aria-label", final);
  const chars = [...final];
  const doneAt = chars.map(() => 6 + Math.floor(Math.random() * 18));
  // 化けた文字は幅が違い、行の数が変わる。そのたびに下の要素が動かないよう、化けている間は高さを固定する
  el.style.height = `${el.offsetHeight}px`;
  for (let frame = 0; frame <= 24; frame++) {
    if (skipping) break;
    el.textContent = chars
      .map((ch, i) => {
        if (frame >= doneAt[i] || /\s/.test(ch)) return ch;
        const pool = /[\x21-\x7e]/.test(ch) ? ASCII_NOISE : KANA_NOISE;
        return pool[Math.floor(Math.random() * pool.length)];
      })
      .join("");
    await sleep(32);
  }
  el.textContent = final;
  el.style.height = "";
  el.removeAttribute("aria-label");
}

function show(el: HTMLElement) {
  if (el.hasAttribute("data-lines")) {
    [...el.children].forEach((child, i) => (child as HTMLElement).style.setProperty("--i", String(i)));
    // 1行ごとの間隔（data-line-ms。既定は 55ms）
    if (el.dataset.lineMs) el.style.setProperty("--line-ms", `${el.dataset.lineMs}ms`);
    el.setAttribute("data-print", "");
    // 隠した状態（opacity: 0）を一度確定させてから is-printed を付け、transition を効かせる。
    // requestAnimationFrame 1回だけだと、同じフレームで2つの変化がまとめて計算され、
    // フェードせずにパッと出ることがある（スマホの Safari でそう見えたと、所有者から指摘があった）
    void el.getBoundingClientRect();
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-printed")));
  }
  el.classList.add("is-on");
}

const running = new WeakSet<HTMLElement>();
let lastHome: Element | null = null;

async function run(seq: HTMLElement) {
  if (running.has(seq) && !skipping) return;
  running.add(seq);
  seq.classList.add("is-running");
  for (const step of seq.querySelectorAll<HTMLElement>("[data-step]")) {
    if (step.dataset.done) continue;
    step.dataset.done = "1";
    const kind = step.dataset.step;
    if (kind === "type") await typeRich(step);
    else if (kind === "scramble") {
      show(step);
      await scramble(step);
    } else if (kind === "show") {
      if (step.dataset.before) await sleep(Number(step.dataset.before));
      show(step);
      // 1行ずつ出すものは、最後の行が出終わるまで待ってから次へ進む
      const lines = step.hasAttribute("data-lines") ? step.children.length : 0;
      await sleep(lines ? lines * Number(step.dataset.lineMs ?? 55) + 500 : Number(step.dataset.ms ?? 120));
    } else if (kind === "wait") await sleep(Number(step.dataset.ms ?? 300));
  }
  seq.classList.add("is-done");
  // カーソルは、最後に「待ち受け」になったプロンプトに戻す（無ければ消す）
  const home = seq.querySelector("[data-caret-home]");
  if (home) lastHome = home;
  if (lastHome) lastHome.appendChild(caret);
  else caret.remove();
  if (![...document.querySelectorAll("[data-seq]")].some((s) => !s.classList.contains("is-done"))) {
    hideSkip();
  }
}

// 画面に入ったセクションから順に動かす。同時に2つ動くと読みにくいので、前が終わるのを待つ
let queue = Promise.resolve();
const enqueue = (seq: HTMLElement) => {
  queue = queue.then(() => run(seq));
};

if (motion) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        enqueue(entry.target as HTMLElement);
      });
    },
    // 割合（threshold: 0.15 など）で決めると、画面より何倍も高い一覧（スマホの備忘録）がいつまでも始まらない。
    // 上の端が画面の下から15%の線を越えたら始める
    { threshold: 0, rootMargin: "0px 0px -15% 0px" }
  );
  document.querySelectorAll<HTMLElement>("[data-seq]").forEach((seq) => io.observe(seq));

  document.querySelectorAll<HTMLElement>("[data-skip]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", skipAll);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") skipAll();
  });
}

// tmux 風のステータスバーの時計
const clock = document.querySelector<HTMLElement>("[data-clock]");
if (clock) {
  const tick = () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    clock.textContent = `${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };
  tick();
  window.setInterval(tick, 15_000);
}
