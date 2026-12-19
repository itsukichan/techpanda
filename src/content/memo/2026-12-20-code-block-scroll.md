---
title: コードブロックの窓のヘッダーを、コードと一緒に流さない
description: pre に重ねて描いたヘッダーが、横スクロールで一緒に流れていた。Shiki の変換で、スクロールを中の code に移した。
pubDate: 2026-12-20
tags: [Astro, CSS]
---

このサイトの記事ではコードブロックを小さなウィンドウに見立てています。左上に3つの丸、右上に言語名を出しています。長い行を横にスクロールすると、この3つの丸と言語名までコードと一緒に流れていき、見ていて落ち着きませんでした。

## 何が起きていたか

3つの丸と言語名は、`pre` の `::before` と `::after` に `position: absolute` で描いていました。一方で、Astro がコードに色を付けるのに使う Shiki は、`pre` に `overflow-x: auto` を付けます。

スクロールする要素の中に絶対配置で置いたものは、中身と一緒にスクロールします。ヘッダーがスクロールする箱の中にいたのが原因でした。

## スクロールを code に移す

スクロールするのを `pre` の中の `code` だけにすれば、`pre` に描いたヘッダーは動きません。Shiki には作った HTML を書き換える transformer という仕組みがあるので、`astro.config.mjs` で付け替えました。

```js
markdown: {
  shikiConfig: {
    theme: "tokyo-night",
    transformers: [
      {
        pre(node) {
          node.properties.style = String(node.properties.style ?? "").replace(/overflow-x:\s*auto;?/, "");
          delete node.properties.tabindex;
        },
        code(node) {
          node.properties.tabindex = "0";
        },
      },
    ],
  },
},
```

`tabindex` も一緒に移しています。Shiki はキーボードでもスクロールできるように `pre` に `tabindex="0"` を付けます。スクロールする箱が `code` に変わったので、Tab で選ぶ先も `code` にしました。

CSS では余白を `code` 側に移し、`code` に `overflow-x: auto` を付けます。Tab で選んだときに枠が見えるように、`code:focus-visible` にも枠を付けました。

## 確かめ方

スマホの画面幅で長い行のあるコードブロックを開き、横にスクロールします。ヘッダーが動かないことと、ページ全体が横にはみ出していないことを見ます。キーボードでも、Tab でコードを選んで矢印キーで動かせるかを試します。
