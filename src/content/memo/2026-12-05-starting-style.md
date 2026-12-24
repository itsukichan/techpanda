---
title: "@starting-style で、表示の切り替えに CSS だけで動きをつける"
description: display:none から表示に切り替える要素に、JavaScript なしで入退場の動きをつける方法。
pubDate: 2026-12-05
tags: [CSS]
draft: true
---

`display: none` から表示に切り替えた要素には、これまで CSS の transition で動きをつけられませんでした。表示した瞬間には「変化する前の状態」が無いからです。

## @starting-style で「前の状態」を書く

`@starting-style` の中に、表示した直後の見た目を書きます。

```css
.toast {
  opacity: 1;
  translate: 0 0;
  transition: opacity 0.3s, translate 0.3s;

  @starting-style {
    opacity: 0;
    translate: 0 8px;
  }
}
```

## 消えるときも動かす

消すときは `display` を `allow-discrete` で遷移させると、動きが終わるまで要素が残ります。

```css
.toast {
  transition: opacity 0.3s, display 0.3s allow-discrete;
}
.toast[hidden] {
  opacity: 0;
}
```

## 気をつけること

- 対応していないブラウザでは、動きがないだけで表示は切り替わる。困ることはない
- `prefers-reduced-motion: reduce` のときは transition を外す
