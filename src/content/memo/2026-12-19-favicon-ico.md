---
title: favicon の ICO を、PNG から手で組み立てる
description: ICO は、小さな見出しのあとに PNG を並べただけの形にできる。変換の道具を入れずに、16・32・48px の PNG から favicon.ico を作った。
pubDate: 2026-12-19
tags: [Node.js, HTML]
draft: true
---

サイトの favicon を作り直しました。ロゴを SVG で描き、そこから `favicon.svg`、`favicon.ico`、iPhone のホーム画面用の `apple-touch-icon.png` を作っています。PNG は sharp で書き出せますが、ICO を作るために道具を増やしたくなかったので、ファイルの形を調べて自分で組み立てました。

## ICO の中身

ICO は複数の大きさの画像を1つにまとめるファイルです。今のブラウザは中に PNG をそのまま入れた ICO を読めます。形は次の3つを順に並べるだけです。

1. 6バイトの見出し：種類（アイコンは 1）と、入っている画像の数
2. 画像1つにつき16バイトの目次：幅、高さ、データの大きさ、ファイルの先頭から何バイト目にあるか
3. PNG のデータを、目次の順に

## Node で組み立てる

```js
const sizes = [16, 32, 48];
const pngs = await Promise.all(
  sizes.map((n) => sharp(svg, { density: 1200 }).resize(n, n).png().toBuffer()),
);
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = pngs.map((png, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(sizes[i], 0);
  e.writeUInt8(sizes[i], 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(png.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += png.length;
  return e;
});
fs.writeFileSync("public/favicon.ico", Buffer.concat([header, ...dir, ...pngs]));
```

数値はすべてリトルエンディアンで書きます。目次の「何バイト目にあるか」は見出しと目次のぶんを足したところから数え始め、PNG を1つ置くたびにその大きさを足していきます。

## HTML での指定

```html
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```

SVG を読めるブラウザは SVG を、読めないブラウザは ICO を使います。`apple-touch-icon` は角を丸めずに四角いまま書き出しました。ホーム画面では iPhone が角を丸めるためです。

16px では細かい形がつぶれるので、大きさごとに並べて見比べてから決めました。
