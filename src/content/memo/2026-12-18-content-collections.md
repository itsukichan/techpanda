---
title: Astro の Content Collections で、記事を Markdown で書けるようにした
description: microCMS から Markdown に移したときの手順と、下書きを本番に出さない仕組み。
pubDate: 2026-12-18
tags: [Astro, Markdown]
draft: true
---

ポートフォリオを作り直すにあたって、記事と作品の置き場所を microCMS から Markdown に移しました。API キーが要らなくなり、ビルドが外部のサービスに左右されなくなります。

## コレクションを定義する

Astro 5 では `src/content.config.ts` でコレクションを定義します。`glob()` ローダーで読み込むファイルを指定し、Front Matter の形を zod のスキーマで決めます。

```ts
const memo = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/memo" }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});
```

`[^_]*.md` としているので、名前が `_` で始まるファイルは読み込まれません。記事のひな形は `_template.md` という名前で同じフォルダに置いています。

## 下書きを本番に出さない

`getCollection()` の第2引数で絞り込みます。開発中（`import.meta.env.DEV`）だけ下書きも出すと、書きかけの記事を実際の画面で確かめられます。

```ts
const posts = await getCollection("memo", ({ data }) => import.meta.env.DEV || !data.draft);
```

## やってみて

- Front Matter の型がスキーマで決まるので、日付の書き間違いはビルドの時点で止まる
- 画像は `image()` で受けると、Astro が大きさをそろえて WebP にしてくれる
- 記事を書くのはエディタだけで済む。管理画面にログインしなくてよくなった
