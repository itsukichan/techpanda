---
title: Next.js の typeof window === 'undefined' は何のためにあるか
description: Next.js のコードは、サーバーとブラウザの両方で動くことがある。window があるかを確かめるのは、エラーを避けるためだけではない。
pubDate: 2025-05-19
tags: [Next.js, JavaScript]
draft: true
---

Next.js のコードを読んでいて、次のような書き方をよく見かけました。

```ts
if (typeof window === "undefined") {
  return null;
}
const saved = localStorage.getItem("theme");
```

なぜこう書くのかを調べて、自分の言葉でまとめ直しました。

## 同じコードが、サーバーでもブラウザでも動く

Next.js はページの HTML をサーバーで先に作り（SSR）、そのあとブラウザで同じコンポーネントを動かします。1つのファイルが両方の場所で実行されることがあります。

`window` や `localStorage` はブラウザにしかありません。サーバーで `localStorage.getItem()` を呼ぶと、`localStorage is not defined` のエラーで止まります。

## typeof で確かめる理由

`window === undefined` と書くと、`window` という変数そのものが無いサーバーでは、比べる前にエラーになります。`typeof` は、無い変数に使ってもエラーにならず `"undefined"` を返すので、どちらの場所でも安全に確かめられます。

## エラーを避けるためだけではない

この1行は「ここから先はブラウザでだけ動かす」という意図を読む人に伝える目印にもなります。データの置き場所がブラウザの側にある、ということが、コードを見ただけで分かります。

## 気をつけること

サーバーとブラウザで描く結果が変わると、Next.js が「サーバーで作った HTML と、ブラウザで作った画面が一致しない」と警告することがあります。画面に出す値をブラウザだけで決めたいときは、`useEffect` の中で読むほうが安全です。`useEffect` は、ブラウザで画面を描いたあとにだけ動くためです。

```ts
const [theme, setTheme] = useState<string | null>(null);
useEffect(() => {
  setTheme(localStorage.getItem("theme"));
}, []);
```

`typeof window` で分けるのは、コンポーネントの外で動く関数のように、`useEffect` を使えない場所に向いていると理解しました。
