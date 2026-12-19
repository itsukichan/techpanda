---
title: techpanda
description: このサイト。ターミナルでプログラムを書いて実行すると、その出力で自己紹介が出るポートフォリオ
releaseDate: 2026-12-19
url: https://techpanda.netlify.app
stack: [Astro, Tailwind CSS, TypeScript, Markdown]
cover: ../../assets/works/techpanda-2026.png
coverAlt: techpanda のトップ画面。エディタでコードが書かれ、ターミナルに名前が出ている
---

2024年に作ったプロフィールサイト（作品「Profile」）を、2026年12月に作り直したものです。リリース日は作り直しを始めた日で、公開した日ではありません。

## 作ったもの

- トップ：左のエディタでコードが1文字ずつ書かれ、右のターミナルで実行すると、その出力として自己紹介が出る
- 背景：文字だけで描いた3つの場面がセクションに合わせて切り替わる。打った文字のキーが沈むキーボード、作品を画面に映すパソコン、宮崎（生まれた所）から東京（今いる所）へパンダの足跡が進む地球
- 画面の部品：ヘッダーは tmux、記事の一覧は fzf、作品の詳細は man ページ、経歴は git log に見立てた
- 記事：Markdown で書き、Astro の Content Collections で読み込む。下書きは本番に出ない

## こだわったこと

- 文字の動きは飾りにとどめた。中身は最初から HTML にあり、JavaScript が動かなくても、動きを減らす設定でも全部読める
- すりガラスのウィンドウ越しに背景がにじむようにしつつ、文字は濃い面の上に置いて読みやすさを保った
- アニメーションのライブラリは使わず、素の JavaScript と CSS で作った

## Crafted with

- [Astro](https://astro.build/)
- [Tailwind CSS](https://tailwindcss.com/)
