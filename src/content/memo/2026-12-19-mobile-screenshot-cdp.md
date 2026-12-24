---
title: ヘッドレス Chrome でスマホの画面を撮るなら、端末を再現する
description: ウィンドウの幅を 390px にしただけでは、スマホの表示にならなかった。DevTools Protocol で、画面の大きさ・タッチ・UA をまとめて再現した。
pubDate: 2026-12-19
tags: [Chrome, 自動化]
draft: true
---

作品のページに、作ったサイトをスマホで開いたときの画面を載せることにしました。ヘッドレスの Chrome に `--window-size=390,844` を付けて撮ったところ、撮れた画像はスマホの表示ではなく、PC 向けのレイアウトの左側が切り取られたものでした。

## ウィンドウを狭くしても、スマホにはならない

撮れた画像を見ると、本来は縦に並ぶはずのメニューが横に並び、右側が途中で切れていました。ウィンドウの幅は指定どおりの 390px で描かれていなかったようです。

それに、仮に幅が 390px になっても、スマホの表示とは同じになりません。スマホでは画面の密度（1px を何ドットで描くか）、タッチで操作するかどうか、User-Agent も変わります。サイトによっては、これらを見て表示を変えています。

## DevTools Protocol で端末を再現する

Chrome の開発者ツールで「デバイスのモード」に切り替えたときと同じことを、DevTools Protocol（CDP）で行いました。Chrome を `--remote-debugging-port` 付きで起動し、Node の WebSocket から命令を送ります。

```js
await send("Emulation.setDeviceMetricsOverride", {
  width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
});
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Network.setUserAgentOverride", { userAgent: "（iPhone の Safari の UA）" });
await send("Emulation.setEmulatedMedia", {
  features: [{ name: "prefers-color-scheme", value: "dark" }],
});
await send("Page.navigate", { url });
```

`send` は、命令に番号を付けて WebSocket に送り、同じ番号の返事を待つだけの小さな関数です。Node 22 からは WebSocket が最初から使えるので、ライブラリは入れていません。

## 撮る前に、はみ出していないかを見る

撮る前に、ページの幅と画面の幅を比べています。

```js
const r = await send("Runtime.evaluate", {
  expression: "document.documentElement.scrollWidth + 'x' + innerWidth",
});
```

2つが同じ 390 なら、ページは画面の中に収まっています。違っていたら、撮り方かページのどちらかがおかしいので、画像を使う前に調べます。

一度こう撮り直してから、ウィンドウの幅だけで撮った画像は使わないことにしました。
