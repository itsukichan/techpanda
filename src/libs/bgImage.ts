// 背景のパソコンの画面に映す、作品の小さな画像の URL（data-bg-image に入れる）
// 文字にするときは 112×64 マスまで縮めるので、元の画像は小さくてよい
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

// サムネイルは窓枠を合成した絵なので、キャプチャ（shots）があれば先頭のパソコンの画面を使う
export const bgImageUrl = async (
  cover?: ImageMetadata,
  coverUrl?: string,
  shots: { src: ImageMetadata; mobile: boolean }[] = [],
) => {
  const shot = shots.find((s) => !s.mobile)?.src;
  if (shot ?? cover) return (await getImage({ src: (shot ?? cover)!, width: 240 })).src;
  // microCMS の画像は、URL の w で縮めた画像を返す
  if (coverUrl) return `${coverUrl}${coverUrl.includes("?") ? "&" : "?"}w=240`;
  return undefined;
};
