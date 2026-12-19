// 背景のパソコンの画面に映す、作品の小さな画像の URL（data-bg-image に入れる）
// 文字にするときは 112×64 マスまで縮めるので、元の画像は小さくてよい
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

export const bgImageUrl = async (cover?: ImageMetadata, coverUrl?: string) => {
  if (cover) return (await getImage({ src: cover, width: 240 })).src;
  // microCMS の画像は、URL の w で縮めた画像を返す
  if (coverUrl) return `${coverUrl}${coverUrl.includes("?") ? "&" : "?"}w=240`;
  return undefined;
};
