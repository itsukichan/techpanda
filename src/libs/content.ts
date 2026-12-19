import { getCollection } from "astro:content";

// draft: true は開発中（npm run dev）だけ出し、本番のビルドからは外す
const isVisible = (data: { draft: boolean }) => import.meta.env.DEV || !data.draft;

export async function getPosts() {
  const posts = await getCollection("posts", ({ data }) => isVisible(data));
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getWorks() {
  const works = await getCollection("works", ({ data }) => isVisible(data));
  return works.sort((a, b) => b.data.releaseDate.valueOf() - a.data.releaseDate.valueOf());
}

// 読むのにかかる時間の目安（分）。日本語は1分に約500字として、コードや記号も含めて数える
export function readingMinutes(body: string | undefined) {
  return Math.max(1, Math.round((body ?? "").length / 500));
}
