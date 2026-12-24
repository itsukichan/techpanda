---
title: Next.jsでライトモード・ダークモードを切り替える方法
description: Next.jsを使用して、ライトモードとダークモードを切り替える方法を紹介します。今回は next-themes を利用します。
pubDate: 2025-02-20
updatedDate: 2026-12-24
tags: [Next.js, TypeScript, CSS]
---

> 2026年12月24日に、コードを Pages Router（`_app.tsx`）の書き方から App Router（`app/layout.tsx`）の書き方に直しました。

近年、多くのWebサイトやアプリがライトモード・ダークモードの切り替え機能を搭載するようになりました。その背景にはいくつかの要因があります。

1. **ユーザー体験の向上**
   ダークモードは夜間や暗い環境での目の疲れを軽減するため、ユーザーに快適な閲覧体験を提供します。一方で、明るい環境ではライトモードの方が視認性が高く、利便性が向上します。
2. **バッテリー消費の抑制**
   OLEDやAMOLEDディスプレイでは、黒い部分が発光しないため、ダークモードを使用するとバッテリー消費を抑えられる利点があります。
3. **アクセシビリティと健康への配慮**
   目の疲れを減らし、ブルーライトの影響を軽減することが期待されます。視覚的な感受性の異なるユーザーに配慮し、より多様な環境での利用を可能にします。
4. **ブランドイメージとカスタマイズ性**
   ユーザーが自身の好みに応じてカラースキームを変更できることで、エンゲージメントの向上やサイトの個性を強調できます。特にデザイン性を重視するアプリやWebサービスでは、ダークモードの採用が増えています。

こうした背景から、ライトモード・ダークモードの切り替えは標準的な機能として求められるようになっています。

では実装の手順です。

## 1. パッケージのインストール

まず、Next.jsのプロジェクトを作成し、必要なパッケージをインストールします。

```shell
npm install next-themes
```

`next-themes` は、ダークモードやカスタムテーマを簡単に管理できるライブラリです。

## 2. ThemeProviderの設定

`next-themes` を使うために、`app/layout.tsx` に `ThemeProvider` を追加します。

```tsx
import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class">{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

`attribute="class"` を指定することで、テーマの切り替え時に `class` 属性が `light` または `dark` に変更されます。

`next-themes` は読み込みの直後に `<html>` の `class` を書き換えるため、サーバーで作った HTML と食い違うという警告が出ます。`<html>` に `suppressHydrationWarning` を付けて、この警告を止めます。

## 3. ボタンでテーマを切り替える

`useTheme` フックを使用し、ボタンでライトモード・ダークモードを切り替えられるようにします。フックを使うので、`components/ThemeToggle.tsx` の先頭に `"use client"` を書きます。

```tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // サーバーサイドレンダリング対策

  return (
    <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      {resolvedTheme === "dark" ? "ライトモード" : "ダークモード"}
    </button>
  );
};

export default ThemeToggle;
```

ここで `useEffect` を使用して `mounted` 状態を管理し、クライアント側でのみテーマの切り替えを行えるようにしています。

`theme` ではなく `resolvedTheme` を見ているのは、最初の値が `system`（端末の設定に合わせる）になっているためです。`resolvedTheme` には、`system` のときも実際に使われている `light` か `dark` が入ります。

## 4. グローバルスタイルの設定

テーマの切り替えが適用されるように、`app/globals.css` に CSS を設定します。

```css
/* ダークモード設定 */
:root {
  --background-color: white;
  --text-color: black;
}

.dark {
  --background-color: black;
  --text-color: white;
}

body {
  background-color: var(--background-color);
  color: var(--text-color);
}
```

これで、`class="dark"` が適用されたときに背景色や文字色が変更されるようになります。

## 5. テーマ切り替えボタンをページに配置

作成した `ThemeToggle` コンポーネントを `app/page.tsx` に追加します。

```tsx
import ThemeToggle from "../components/ThemeToggle";

export default function Home() {
  return (
    <div>
      <h1>Next.jsのダークモード切り替え</h1>
      <ThemeToggle />
    </div>
  );
}
```

ボタンをクリックするとライトモードとダークモードが切り替わるはずです。

## まとめ

今回の記事では、`next-themes` を利用して Next.js でライトモード・ダークモードを切り替える方法を解説しました。

- `next-themes` をインストール
- `ThemeProvider` を `app/layout.tsx` に追加
- `useTheme` フックでボタンによるテーマ変更を実装
- CSS でダークモードのスタイルを適用

シンプルにテーマを切り替える機能を実装できるので、ぜひ試してみてください！
