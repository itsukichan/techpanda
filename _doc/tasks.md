# 作業リスト — 自分のポートフォリオサイトのリニューアル

## 0. 着手前

- [x] life のメモから使える決まり・道具を指示書と `_doc/` に足す（2026-12-19）
- [x] 作業ブランチ `renewal-2026` を切る（2026-12-19）
- [x] `requirements.md` と `DESIGN.md` を読み、要約と質問リストを出す（2026-12-19。質問は `open-questions.md`）
- [x] `_doc/open-questions.md` の「決めてほしいこと」に答えてもらう（2026-12-19。残りは open-questions に）
- [x] ページ構成とデザイン方針（参考イメージの使い方）を提示する（`DESIGN.md` 2〜4章、2026-12-19）
- [x] 上の提案とデザイントークンに確認をもらい、`DESIGN.md` を確定にする（2026-12-19「一旦」）

## 1. 必要なページ・機能（ヒアリング）

> トップ、最近のテック記事、経歴、作品

- [x] 土台：レイアウト・デザイントークン・ヘッダー（パス風のナビ）・フッター・本文へのスキップリンク（2026-12-19）
- [ ] フォント：`npm install @fontsource/jetbrains-mono` をして、Layout で読み込む（エージェントの npm 実行が止められたので所有者が実行）
- [x] 背景の ASCII アニメーション（自作のパンダ。`aria-hidden`・動きを減らす設定で停止・タブが裏で停止）
- [x] トップ：ターミナル風の自己紹介（CSS のタイピング・スキップ）と、記事・作品の新着
- [x] 記事：Content Collections の定義、一覧 `/posts`、詳細 `/posts/[slug]`、0本のときの表示、ひな形 `src/content/posts/_template.md`
- [x] 経歴：`/about`（旧サイトの5行。内容の確認は open-questions）
- [x] 作品：一覧 `/works`、詳細 `/works/[id]`。旧サイトの2件を Markdown に移した
- [x] 404
- [x] TechLog へのリンクを消す（ヘッダー・プロフィールから。作品としては残している）
- [x] デザインの作り直し（2026-12-19。DESIGN.md 2〜4章）
- [ ] 作品の画像を手元に保存する（所有者が実行）：`mkdir -p src/assets/works` のあと、`src/content/works/*.md` の `coverUrl` の画像を `curl -o` で `src/assets/works/techpanda.jpg`・`techlog.png` に保存し、`coverUrl` を `cover: ../../assets/works/<ファイル名>` に替える
- [ ] OGP 画像（確認待ち）
- [ ] 本物の記事を1本書いたら、仮の記事 `src/content/posts/layout-check.md` を消す
- [ ] 使わなくなった旧部品を消す：`src/components/` の Avatar・Button・Card・ContentDetail・Feed・HamburgerButton・Heading・MainVisual・MobileMenu・NavigationLinks・Profile・Section・SiteLogo・SocialIcon・Tag・Text・ThemeToggleButton、`src/libs/microcms.ts`、`src/styles/cms.css`、`src/types/`、`src/utils/{debounce,styles}.ts`、`src/images/img-mainvisual.jpg`、`public/bg-graphic.jpg`。あわせて `npm uninstall microcms-js-sdk`（エージェントの削除が止められたので所有者の判断待ち）
- [ ] Netlify の環境変数（microCMS の `SERVICE_DOMAIN`・`API_KEY`）は不要になる。消すかは所有者が判断

## 2. 実装

- [ ] スマホ表示を先に成立させる
- [ ] PC表示を整える
- [ ] 実情報・素材の差し替え（仮置きを残さない）

## 3. 提出前

- [ ] `_doc/qa-checklist.md` を全項目確認する
- [ ] `DESIGN.md` のトークン表を確定値に更新する
- [ ] 未確認事項が質問リストとして残っているか確認する
- [ ] `webapp-security` スキルで点検する（Markdown の扱い・外部リンク・秘密情報）

## 4. 次にやること（2026-12-19 夜、所有者の依頼。会話を圧縮する前に書き出した）

- [x] 地球の場面の「宮崎 → 東京」の線を、点線から**足跡**にする（テクテク歩いて東京へ進む）。`src/scripts/bg/globe.ts` の線を引く所。元のロゴ（`src/scripts/bg/logo.ts`）は肉球にも見える
- [x] ヘッダーのトップへのリンクの表示 `0:~` を、見て分かる `0:home`（HOME か TOP）にする。`src/components/Header.astro`
- [x] Lighthouse（アクセシビリティ・パフォーマンス・ベストプラクティス・SEO）をできるだけ上げる。**アニメーションを切って点を上げるのはしない**（所有者の指定）。noindex は所有者が決めたので残す（SEO の減点は理由を書いて残す）
- [x] UI/UX の質を全ページ見直して直す（スマホ幅・キーボード操作・動きを減らす設定・記事ページの背景も）

### いまの状態（圧縮後の自分へ）

- ブランチ `renewal-2026`、未 commit。開発サーバーは `npx astro dev --port 4321` で起動中、Chrome のタブで確認している
- 背景は `src/components/AsciiBackground.astro` → `src/scripts/bg/engine.ts` が場面を切り替える。場面は `typing.ts`（キーボード。`keyboard.ts` という名前は書き込みが止められる）・`laptop.ts`（パソコン）・`globe.ts`（地球、陸地は `src/scripts/land.ts`）。`[data-bg]` の要素と `<body data-bg>`（Layout の `bg`）で選ぶ。パソコンに映す画像は `data-bg-image`（`src/libs/bgImage.ts`）
- ヒーローの打鍵は `src/scripts/terminal.ts` が `term:key` イベントで背景に送る
- 所有者に頼んでいること: `public/_tmp/`（ロゴ確認用の一時ファイル）を消す。エージェントの `rm` は止められる
- 文章を直したら yomiyasu で推敲する（グローバルの決まり）。推敲の記録 `.yomiyasu/` は `.gitignore` 済み

### 結果（2026-12-19 夜）

- Lighthouse 12 をローカルのビルド（gzip を付けた静的サーバー）に対して測った。モバイル・デスクトップとも、全ページで Performance 99〜100・Accessibility 100・Best Practices 100。SEO は noindex の減点で 66〜69（所有者が決めたので残す）
- 直したこと: 背景を canvas に変えた／トップの行番号のコントラスト／microCMS の画像を `w` と `fm=webp` の srcset に／作品一覧の最初の画像をすぐ読む／CSS を HTML に埋め込む／スキップのボタンが消えるときフォーカスを移す
- 本番（Netlify）では測っていない。公開したら PageSpeed Insights で測り直す
