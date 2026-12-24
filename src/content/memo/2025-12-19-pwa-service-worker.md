---
title: PWA に要るものと、Service Worker の一生
description: PWA は、Web サイトにアプリのような機能を足す仕組み。要るのは Service Worker とマニフェストと HTTPS で、Service Worker は install・activate・fetch の順に動く。
pubDate: 2025-12-19
tags: [PWA, JavaScript]
draft: true
---

PWA（Progressive Web Apps）について調べました。アプリを作る道具の Capacitor と比べていて、何が違うのかがはっきりしなかったのがきっかけです。

Capacitor は Web の技術でネイティブアプリを作る道具で、PWA は Web サイトをアプリのように使えるようにする仕組みです。PWA はアプリストアを通しません。

## PWA に要るもの

- Service Worker：ページとは別に動くスクリプト。通信を横取りしてキャッシュから返せるので、電波がなくても開ける
- マニフェスト（`manifest.json`）：アプリの名前、アイコン、表示の仕方を書く。ホーム画面に追加できるようになる
- HTTPS：前提条件。手元で試すときの `localhost` だけは例外

今あるサイトに、オフライン対応だけ、次にホーム画面への追加、と少しずつ足していけるのが良いところです。ただ、ブラウザごとに使える機能が違い、とくに iPhone の Safari には制限があります。

## Service Worker の登録

```js
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
```

`sw.js` はサイトの一番上に置きます。置いた場所より下のページだけを受け持つためです。

## install・activate・fetch

Service Worker はページとは別に動くので、`window` や `document` は使えません。代わりに、自分の出来事を `self.addEventListener()` で受け取ります。

```js
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("v1").then((c) => c.addAll(["/", "/style.css"])));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(names.filter((n) => n !== "v1").map((n) => caches.delete(n)))),
  );
});
self.addEventListener("fetch", (event) => {
  event.respondWith(caches.match(event.request).then((r) => r || fetch(event.request)));
});
```

- install：初めて登録されたときと、新しいバージョンに変わったときに1回だけ動く。最初のキャッシュを作る
- activate：古い Service Worker がいなくなってから動く。古いキャッシュを消す
- fetch：ページが何かを読み込むたびに動く。キャッシュから返すか、取りに行くかを決める

`event.waitUntil()` は、渡した Promise が終わるまでその段階を終わらせない、という意味です。

## 更新がすぐに効かない理由

`sw.js` を直しても、古い Service Worker が動いているあいだ、新しいバージョンは待たされます。ページをすべて閉じて開き直すと、新しいバージョンの activate が動きます。「直したのに変わらない」と思ったら、この待ちを疑います。
