---
title: CSSコンテナクエリ：柔軟なレスポンシブデザインの新手法
description: CSSコンテナクエリ（@container）は、親要素のサイズに基づいてスタイルを適用する新しいCSSの機能です。この記事では、コンテナクエリの基本的な使い方から応用例、メディアクエリとの違いまでを解説します。
pubDate: 2025-03-07
tags: [CSS]
---

## CSSコンテナクエリ（@container）とは？

コンテナクエリは、**親要素や祖先要素のサイズに基づいてスタイルを定義できるCSSの新機能**です。従来のメディアクエリ（`@media`）がビューポートサイズを基準にしていたのに対し、コンテナクエリは**要素のサイズを基準にスタイルを切り替える**ことができます。これにより、コンポーネント単位でのレスポンシブデザインが容易になり、より柔軟で再利用可能なUIを構築できます。

## 基本的な使い方

### 1. コンテナの設定

まず、基準となる親要素（コンテナ）に`container-type`プロパティを設定します。

```css
.container {
  container-type: inline-size;
}
```

`container-type`の値には以下のオプションがあります

- `normal`: 通常の動作
- `size`: インライン軸（横幅）とブロック軸（縦幅）を基準にする
- `inline-size`: インライン軸（横幅）のみを基準にする（最も一般的）

### 2. コンテナクエリの記述

`@container`ルールを使って、コンテナのサイズに応じたスタイルを定義します。

```css
@container (min-width: 600px) {
  h1 {
    color: green;
    font-size: 32px;
  }
}
```

## 応用的な使い方

### コンテナに名前を付ける

`container-name`プロパティを使ってコンテナに名前を付けることができます。

```css
.container-a {
  container-type: inline-size;
  container-name: containerA;
}

@container containerA (min-width: 300px) {
  .box {
    background-color: lightblue;
  }
}
```

### 一括指定

`container`プロパティを使うと `container-type`と `container-name`を一括指定できます。

```css
.container {
  container: inline-size / containerName;
}
```

## メディアクエリとの違い

|  | メディアクエリ（@media） | コンテナクエリ（@container） |
|---|---|---|
| 基準 | ビューポートやブラウザのサイズ | 要素のサイズ |
| 適した用途 | サイト全体のレイアウト変更 | コンポーネントなど小さな要素の変更 |

メディアクエリはビューポートやブラウザのサイズに応じてスタイルを切り替えるのに対し、コンテナクエリは要素のサイズに応じてスタイルを切り替えます。**サイト全体のレイアウト変更にはメディアクエリ**が適しており、**コンポーネントなど小さな要素の変更にはコンテナクエリ**が適しています。

## 実用例

親要素の幅に応じてカードレイアウトを変更する例:

```html
<div class="container">
  <div class="card">カード1</div>
  <div class="card">カード2</div>
</div>
```

```css
.container {
  container-type: inline-size;
}

.card {
  display: block;
}

@container (min-width: 400px) {
  .card {
    display: flex;
  }
}
```

この例では、コンテナが400px以上になると、カードが横並びのフレックスレイアウトに切り替わります。

## ブラウザ対応状況

コンテナクエリは現在、主要なブラウザ（Chrome、Edge、Safari、Firefox）で対応しているため、安心して使用することができます。

## まとめ

コンテナクエリを活用することで、より柔軟で再利用可能なコンポーネントを作成でき、CSSの保守性と拡張性が向上します。コンテナクエリを理解し、積極的に活用することで、より効率的で洗練されたWebサイトを構築できるでしょう。
