---
title: CSS新セレクタ :has(), :is(), :where() の使い方
description: CSSの新しいセレクタは、コーディングをより効率的かつ柔軟にする強力なツールです。これらのセレクタは主要ブラウザでサポートされており、2023年末にはFirefoxも:has()に対応したことで、実務でも安心して使用できるようになりました。
pubDate: 2025-03-07
updatedDate: 2026-12-24
tags: [CSS]
---

## 1. `:has()` セレクタ

`:has()`は**「親セレクタ」**とも呼ばれ、特定の子要素を持つ親要素を選択できます。

### 基本的な使い方

```css
/* 子要素に h1, h2, h3 のいずれかを持つ section に適用 */
section:has(h1, h2, h3) {
  color: #000;
}

/* span を子要素に持つ div に適用 */
div:has(span) {
  background-color: yellow;
}
```

### 応用例

- 画像を含むカードには特別なスタイルを適用

```css
.card:has(img) {
  display: flex;
}
```

- チェックボックスがチェックされた時に送信ボタンのスタイルを変更

```css
form:has(input[type="checkbox"]:checked) .submit-button {
  background-color: blue;
}
```

- 子要素がホバーされた時に親要素のスタイルを変更

```css
.parent:has(.child:hover) {
  background-color: lightblue;
}
```

## 2. `:is()` セレクタ

`:is()`は**複数のセレクタをグループ化**して、コードを短く保ちながら複数の要素に同じスタイルを適用できます。

### 基本的な使い方

```css
/* section 内の h1, p, div に同じスタイルを適用 */
section :is(h1, p, div) {
  color: #000;
}

/* ホバー時とフォーカス時に同じスタイルを適用 */
:is(a, button):is(:hover, :focus) {
  border-color: red;
}
```

## 3. `:where()` セレクタ

`:where()`は`:is()` と似ていますが、**詳細度（優先度）が0である**という重要な違いがあります。

### 基本的な使い方

```css
/* section 内の h1, p, div に同じスタイルを適用（低詳細度） */
section :where(h1, p, div) {
  color: #000;
}
```

## 4. `:is()`と`:where()`の違い

最大の違いは**詳細度（CSSの優先度）**です:

- `:is()`は引数内の最も高い詳細度を継承します
- `:where()`は詳細度が0で、他のスタイルで簡単に上書きできます

```css
/* :is() の中の p も数えるので、後ろの p より詳細度が高い */
section :is(h1, p, div) {
  color: blue;
}

p {
  color: green; /* section の中の p は blue のまま */
}
```

```css
/* :where() の中は数えないので、後ろの p と詳細度が同じ */
section :where(h1, p, div) {
  color: red;
}

p {
  color: green; /* 後ろに書いたこちらが優先される */
}
```

これらの新しいセレクタを活用することで、**JavaScriptを使わずにCSSだけで複雑なスタイリングが可能**になり、コードの量を減らしながら柔軟性を高めることができます。
