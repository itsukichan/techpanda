import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// 記事（備忘録）。src/content/memo/*.md
// ファイル名がそのまま URL になる（例: 2026-12-20-hello.md → /memo/2026-12-20-hello/）
const memo = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/memo" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // true の記事は開発中（npm run dev）だけ表示し、本番のビルドには出さない
    draft: z.boolean().default(false),
  }),
});

// 作品。src/content/works/*.md
const works = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/works" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      releaseDate: z.coerce.date(),
      url: z.url().optional(),
      stack: z.array(z.string()).default([]),
      // 手元の画像（src/assets/works/ に置いて相対パスで指す）を優先する
      cover: image().optional(),
      // 手元に無いときは、画像の URL を直接指す（旧サイトの microCMS の画像など）
      coverUrl: z.url().optional(),
      coverAlt: z.string().optional(),
      // 画面のキャプチャ。詳細ページの SCREENSHOTS に並ぶ（mobile: true はスマートフォンの縦長の画面）
      // 先頭のパソコンの画面は、背景のパソコンにも映る
      shots: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            caption: z.string().optional(),
            mobile: z.boolean().default(false),
          }),
        )
        .default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { memo, works };
