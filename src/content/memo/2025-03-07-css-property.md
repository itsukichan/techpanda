---
title: 型指定されたCSS変数（@property）の使い方
description: CSS変数の高度な活用法、@property による型指定について解説します。アニメーションの実現、値の検証、計算の正確性向上など、型指定のメリットと具体的な使用例を紹介します。
pubDate: 2025-03-07
updatedDate: 2026-12-24
tags: [CSS]
---

CSS変数（カスタムプロパティ）は通常、**単純な値の保存と再利用**に使われますが、**型指定されたCSS変数**を使うことで、より高度な機能が実現できます。

## `@property`による型指定

型指定されたCSS変数は、 `@property` を使って定義します。これにより、変数に以下の特性を付与できます

```css
@property --my-color {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}

@property --my-length {
  syntax: "<length-percentage>";
  inherits: false;
  initial-value: 100%;
}
```

設定できる属性は以下のとおりです：

- `syntax` : **変数の型を指定**します。例えば、 `<color>`などがあります。
- `inherits` : **親要素から値を継承するかどうか**を `true`または `false`で指定します。
- `initial-value` : **変数の初期値**を設定します。

### 型指定のメリット

型指定には、以下のようなメリットがあります

1. **アニメーションの実現**: 通常のCSS変数はトランジションやアニメーションができませんが、**型指定することで可能になります**。

   ```css
   @property --gradient-angle {
     syntax: "<angle>";
     inherits: false;
     initial-value: 0deg;
   }

   .button {
     background: linear-gradient(var(--gradient-angle), blue, purple);
     transition: --gradient-angle 0.3s;
   }

   .button:hover {
     --gradient-angle: 90deg;
   }
   ```

   上記の例では、 `--gradient-angle` というカスタムプロパティを定義し、ボタンにグラデーションの角度を適用しています。 `transition`プロパティを使って、 `--gradient-angle`の変化を0.3秒かけてアニメーションさせています。

2. **値の検証と型安全性**: **型を指定することで、不正な値が代入されるのを防ぎ、予期せぬスタイルの崩れを防止**できます。
3. **計算の正確性向上**: **数値型などを明示的に指定することで、`calc()`などの計算関数での使用時に正確な結果**が得られます。

### 使用例

以下に、型指定されたCSS変数の使用例をいくつか示します

- **カラーテーマの管理**

```css
@property --primary-color {
  syntax: "<color>";
  inherits: true;
  initial-value: #007bff;
}

:root {
  --primary-color: #007bff;
}

.dark-theme {
  --primary-color: #6610f2;
}

button {
  background-color: var(--primary-color);
  transition: background-color 0.3s;
}
```

この例の色の切り替えは `@property` がなくても動きます。型を指定しておくと、色でない値を入れたときにその指定が無効になります。

- **アニメーションの高度な制御**

```css
@property --progress {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}

.progress-bar {
  width: var(--progress);
  transition: --progress 1s ease-out;
}

.progress-bar.complete {
  --progress: 100%;
}
```

この例では、 `--progress`というカスタムプロパティを定義し、プログレスバーの幅に適用しています。 `transition`プロパティを使って、 `--progress`の変化を1秒かけてアニメーションさせています。

## ブラウザ対応状況

型指定されたCSS変数（`@property`）は比較的新しい機能です。2025年3月現在、Chrome、Edge、Safari、Firefox（2024年7月のバージョン128から）の主要ブラウザでサポートされています。ただし、実装する際は最新の対応状況を確認することをお勧めします。

## まとめ

型指定されたCSS変数は、単なる値の保存場所としてだけでなく、**アニメーションや型安全性を提供する強力な機能**です。特にトランジションやアニメーションを適用したい場合や、より堅牢なスタイリングシステムを構築したい場合に非常に有用です。
