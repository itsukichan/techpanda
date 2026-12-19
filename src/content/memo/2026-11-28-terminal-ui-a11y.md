---
title: ターミナル風の画面でも、読み上げとキーボード操作を壊さない
description: 文字が1文字ずつ出る演出と、読み上げ・キーボード操作を両立させるために決めたこと。
pubDate: 2026-11-28
tags: [アクセシビリティ, HTML]
---

ターミナル風の演出は、見た目の文字と中身がずれやすくなります。1文字ずつ出している途中で読み上げられると、途中までの文が読まれてしまいます。

## 決めたこと

1. 中身は最初から HTML に全部ある。演出はあとから隠して出し直しているだけにする
2. 飾りのコマンドは読み上げない。`ls ~` のような行には `aria-hidden="true"` を付ける
3. 文字化けの演出中は正しい文字を `aria-label` に置く。演出が終わったら外す
4. 止められるようにする。スキップボタンと Esc キーで、残りを一度に出す

## 動きを減らす設定

`prefers-reduced-motion: reduce` のときは、演出のための class をそもそも付けません。

```js
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("motion");
}
```

隠す CSS は `html.motion` が付いているときだけ効くので、JavaScript が動かなかったときも中身は全部見えます。
