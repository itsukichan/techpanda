---
title: テックの栞
description: テックニュースのダイジェストを、人の手を介さずに毎日公開するサイト。集める・要約する・検査する・公開するまでを自動で回している
releaseDate: 2026-09-13
url: https://ai-tech-log.itkdv.workers.dev
stack: [Astro, TypeScript, Tailwind CSS, Vitest, GitHub Actions, Cloudflare Workers]
cover: ../../assets/works/tech-shiori/cover.webp
coverAlt: テックの栞のトップ画面。パソコンとスマートフォンで、その日のダイジェストの見出しと話題の一覧が見える
shots:
  - src: ../../assets/works/tech-shiori/top.webp
    alt: テックの栞のトップ画面
    caption: トップ。最新号の見出しと、その日の話題を出典と一緒に並べる
  - src: ../../assets/works/tech-shiori/digest.webp
    alt: テックの栞の記事の画面
    caption: 記事。要約は読むかどうかを決める材料にとどめ、元の記事へのリンクを主役にした
  - src: ../../assets/works/tech-shiori/archive.webp
    alt: テックの栞の月別アーカイブの画面
    caption: 月別アーカイブ。月ごとの記事とトピックの数が分かる
  - src: ../../assets/works/tech-shiori/top-mobile.webp
    alt: テックの栞のトップ画面（スマートフォン）
    caption: スマートフォン
    mobile: true
---

テックニュースのダイジェストを、毎日自動で公開しているサイトです。技術と、技術に関わる人の仕事や日々（AI・開発・ツール・業界・キャリア・働き方）を扱います。

## 仕組み

- 公開されているフィードからニュースを集め、生成 AI でダイジェストを書く
- ダイジェストが更新されると、GitHub Actions で型チェック・テスト・ビルド・公開前チェックが走り、通ったものだけを Cloudflare Workers に公開する
- 途中で失敗したときは公開せず、本番のサイトは前の状態のまま残る

## こだわったこと

- 誰も公開前に読まないので、出力のほうを機械で確かめる。リンク先のドメインが素材の記事のものか、HTML に危ないものが混ざっていないかを検査してから公開する（「[AI が書いた要約のリンクを、素材のドメインで検査する](/memo/2026-09-20-digest-link-check/)」）
- 要約は元の記事を読むかどうかの判断材料にとどめ、出典を主役にした
- 記事は Astro の Content Layer の自作のローダーで読み込む。TypeScript は strict で書き、Vitest のテストを置いた
- 設計と検証は自分で判断し、実装には AI エージェントを使った
