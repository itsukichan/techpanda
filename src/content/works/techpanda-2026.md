---
title: techpanda
description: このサイト。開くとエディタにコードが自動で打ち込まれ、ターミナルにその実行結果として自己紹介が出る、ターミナル風のポートフォリオ
releaseDate: 2026-12-19
url: https://techpanda.netlify.app
stack: [Astro, Tailwind CSS, TypeScript, Markdown, Netlify]
cover: ../../assets/works/techpanda-2026/cover.webp
coverAlt: techpanda のトップ画面。パソコンとスマートフォンで、エディタに書かれたコードとターミナルに出た名前が見える
shots:
  - src: ../../assets/works/techpanda-2026/home.webp
    alt: techpanda のホーム画面
    caption: ホーム。左のエディタでコードが書かれ、右のターミナルに実行結果として自己紹介が出る
  - src: ../../assets/works/techpanda-2026/about.webp
    alt: techpanda の経歴の画面
    caption: 経歴。git log に見立て、背景には宮崎から東京へ足跡が進む地球が出る
  - src: ../../assets/works/techpanda-2026/post.webp
    alt: techpanda の記事の画面
    caption: 記事。Markdown のファイルを cat で開いたように、Front Matter と目次から始まる
  - src: ../../assets/works/techpanda-2026/home-mobile.webp
    alt: techpanda のホーム画面（スマートフォン）
    caption: スマートフォン
    mobile: true
---

2024年に作ったプロフィールサイト（作品「[techpanda 2024](/works/techpanda/)」）を、2026年12月に作り直したものです。あわせて技術ブログの TechLog（作品「[TechLog](/works/techlog/)」）もこのサイトに統合し、記事は備忘録に書くようにしました。リリース日は作り直しを始めた日で、公開した日ではありません。

## 作ったもの

- トップ：ページを開くと、左のエディタにコードが1文字ずつ自動で打ち込まれ、右のターミナルにその実行結果として自己紹介が出る
- 背景：文字だけで描いた3つの場面がセクションに合わせて切り替わる。打った文字のキーが沈むキーボード、作品を画面に映すパソコン、宮崎（生まれた所）から東京（今いる所）へパンダの足跡が進む地球
- 画面の部品：ヘッダーは tmux、記事の一覧は fzf、作品の詳細は man ページ、経歴は git log に見立てた
- 記事：Markdown で書き、Astro の Content Collections で読み込む。下書きは本番に出ない

## こだわったこと

- 文字の動きは飾りにとどめた。中身は最初から HTML にあり、JavaScript が動かなくても、動きを減らす設定でも全部読める
- すりガラスのウィンドウ越しに背景がにじむようにしつつ、文字は濃い面の上に置いて読みやすさを保った
- アニメーションのライブラリは使わず、素の JavaScript と CSS で作った
