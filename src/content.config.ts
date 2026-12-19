import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// 記事（最近のテック記事）。src/content/posts/*.md
// ファイル名がそのまま URL になる（例: 2026-12-20-hello.md → /posts/2026-12-20-hello/）
const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/posts" }),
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
      url: z.string().url().optional(),
      stack: z.array(z.string()).default([]),
      // 手元の画像（src/assets/works/ に置いて相対パスで指す）を優先する
      cover: image().optional(),
      // 手元に無いときは、画像の URL を直接指す（旧サイトの microCMS の画像など）
      coverUrl: z.string().url().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { posts, works };
