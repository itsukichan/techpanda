---
title: CSSカスタムプロパティで疑似要素を動的に変更する方法
description: CSS の ::before や ::after などの疑似要素は、かつて JavaScript での動的変更が難しいものでした。しかし、CSS カスタムプロパティを活用することで、JavaScript から柔軟にスタイルを制御できるようになりました。本記事ではその実装方法を解説します。
pubDate: 2025-02-22
tags: [CSS, JavaScript]
---

CSS の `::before` や `::after` などの疑似要素は、HTML 内に直接存在しない要素をスタイルで追加できる便利な機能です。しかし、かつては疑似要素の `content` や `background-color` などのスタイルを JavaScript で直接変更することは難しく、動的な更新には制限がありました。

しかし、CSS カスタムプロパティ（CSS 変数）の登場により、JavaScript を使って疑似要素のスタイルを動的に制御することが可能になりました。本記事では、この技術を活用して疑似要素のスタイルを変更する方法を解説します。

## 1. 基本的なHTMLを用意する

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ホバーエフェクトデモ</title>
</head>
<body>
    <button id="changeColor">色を変更</button>
    <div class="box">Hover me</div>
</body>
</html>
```

## 2. CSSカスタムプロパティを設定する

```css
:root {
    --pseudo-bg-color: red;
    --pseudo-content: "デフォルト";
}

.box {
    margin-top: 20px;
    position: relative;
    width: 300px;
    padding: 20px;
    background-color: lightgray;
    cursor: pointer;
}

.box::after {
    content: var(--pseudo-content);
    position: absolute;
    top: calc(100% + 10px);
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    padding: 10px 20px;
    color: white;
    border-radius: 5px;
    background-color: var(--pseudo-bg-color);
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
}

.box:hover::after {
    opacity: 1;
}
```

## 3. JavaScriptでカスタムプロパティを変更する

```javascript
const changeColorButton = document.getElementById("changeColor");

function generateRandomColor() {
    return `hsl(${Math.floor(Math.random() * 360)}, 100%, 50%)`;
}

function updatePseudoElement() {
    const root = document.documentElement;
    root.style.setProperty("--pseudo-bg-color", generateRandomColor());
    root.style.setProperty("--pseudo-content", '"新しいテキスト"');
}

changeColorButton.addEventListener("click", updatePseudoElement);
```

## 解説

### 1. CSSカスタムプロパティを利用する理由

通常、疑似要素の `content` や `background-color` は JavaScript の `element.style` では直接変更できません。しかし、CSSカスタムプロパティを使用することで、JavaScript から `documentElement.style.setProperty()` を使って変更できるようになります。

### 2. `content` プロパティの扱い

`content` プロパティに JavaScript から文字列を適用する場合は、`'"新しいテキスト"'` のように **ダブルクォートを含める** 必要があります。これを忘れると正常に反映されません。

### 3. `background-color` の動的変更

HSL（色相・彩度・輝度）を使ってランダムな色を生成し、疑似要素の背景色を変更する仕組みを組み込んでいます。

## まとめ

CSSカスタムプロパティを利用することで、疑似要素のスタイルを簡単に JavaScript から制御できます。本記事の実装を応用すれば、ユーザーの操作に応じて柔軟にスタイルを変更することが可能になります。

ぜひ試してみてください！
