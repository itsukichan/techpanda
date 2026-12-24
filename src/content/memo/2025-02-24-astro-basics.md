---
title: Astroの基本的な使い方
description: Astroの基本的な使い方を解説し、インストールからページ・コンポーネントの作成、レイアウト適用、CSS設定、ビルドとデプロイまでの流れを紹介します。
pubDate: 2025-02-24
updatedDate: 2026-12-24
tags: [Astro]
---

Astroは、静的サイトジェネレーターであり、最小限のクライアントサイドJavaScriptを生成することを目的としたフレームワークです。コンポーネント駆動の開発が可能で、React、Vue、SvelteなどのUIフレームワークを組み合わせて使用することもできます。

## 1. Astroのインストール

まず、Astroのプロジェクトを作成します。ターミナルより以下のコマンドを入力

```shell
npm create astro@latest my-astro-project
```

セットアップウィザードに従ってプロジェクトを構成できます。

## 2. Astroのプロジェクト構成

Astroのプロジェクトは以下のようなディレクトリ構成になります。

```plaintext
my-astro-project/
│── src/
│   ├── pages/      # 各ページのコンテンツ
│   ├── layouts/    # レイアウトコンポーネント
│   ├── components/ # UIコンポーネント
│── public/         # 静的ファイル（画像、フォントなど）
│── astro.config.mjs # Astroの設定ファイル
│── package.json    # パッケージ管理ファイル
```

## 3. ページの作成

Astroでは `.astro` ファイルを作成することで、簡単にページを追加できます。

```astro
---
const title = "Astroの基本";
---

<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>{title}</title>
</head>
<body>
  <h1>Astroを使ったWebサイト</h1>
  <p>Astroは静的サイトのための強力なツールです！</p>
</body>
</html>
```

## 4. コンポーネントの作成

Astroのコンポーネントは `.astro` ファイルとして作成できます。

`---` で囲われた部分はフロントマターといって js を記述することができますが、ビルドしたときに静的なデータとして置き換えられるエリアです。

```astro
---
const siteTitle = "My Astro Site";
---
<header>
  <h1>{siteTitle}</h1>
</header>
```

これをページに組み込むには、以下のようにインポートします。

```astro
---
import Header from "../components/Header.astro";
---

<Header />
<p>コンポーネントを使うことで、コードを再利用できます。</p>
```

## 5. レイアウトの作成

レイアウトを定義し、各ページで共通の構造を持たせることができます。

`Astro.props` は親から子にデータを渡すときに使用します。

```astro
---
const { title } = Astro.props;
---

<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>{title}</title>
</head>
<body>
  <slot />
</body>
</html>
```

これをページで使用するには `src/pages/index.astro` にインポートします。

`BaseLayout.astro` に `title` の値を与えることができます

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
const title = "Astroの基本";
---

<BaseLayout title={title}>
  <h1>Astroを使ったWebサイト</h1>
  <p>Astroは静的サイトのための強力なツールです！</p>
</BaseLayout>
```

## 6. AstroでCSSを適用

Astroでは、コンポーネントごとにスタイルを定義できます。

```astro
<style>
  header {
    background: #333;
    color: white;
    padding: 10px;
    text-align: center;
  }
</style>
```

また、グローバルCSSを適用するには `src/styles/global.css` を作成し、レイアウトのフロントマターで `import "../styles/global.css";` と読み込みます。

```css
body {
  font-family: Arial, sans-serif;
}
```

## 7. Astroのビルドとデプロイ

ローカル開発サーバーを起動するには、以下を実行します。

```shell
npm run dev
```

ビルドしてデプロイ準備をするには、以下を実行します。

```shell
npm run build
```

出力された `dist/` フォルダの内容をホスティングサービスにアップロードすれば、公開できます。

## まとめ

- Astroは軽量な静的サイトジェネレーター
- `.astro` ファイルでページやコンポーネントを作成
- レイアウトを作成してコードの再利用性を向上
- CSSを組み込んでデザインを適用
- 簡単にビルド＆デプロイが可能

Astroを活用して、軽量で高速なWebサイトを作ってみましょう！
