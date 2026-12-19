# techpanda

Astro で作った個人のポートフォリオサイトです。画面はターミナル風で、エディタにコードが打ち込まれ、それを実行すると自己紹介が表示されます。背景ではキーボード・ノートパソコン・地球の ASCII アートが動きます。

https://techpanda.netlify.app/

## 特徴

- 記事と作品は Markdown で書く（Astro の Content Collections）
- ターミナル風の文字のアニメーションは飾りで、中身は最初から HTML にある。JavaScript が動かなくても、動きを減らす設定にしていても読める
- 背景の ASCII アートは canvas に描き、セクションごとに切り替わる
- ダークテーマのみ。検索エンジンには載せない（`noindex`）

## 自分用に変えるには

`src/site.config.ts` を書き換えます。サイト名・URL・名前・肩書き・紹介文・アバター・リンク・経歴・地球の上を歩く始点と終点は、すべてここから読み込みます。

| 変えたいもの | 場所 |
|---|---|
| 名前・プロフィール・リンク・経歴 | `src/site.config.ts` |
| 備忘録（自分用のメモ） | `src/content/memo/*.md`（`_template.md` をコピーして書く） |
| 作品 | `src/content/works/*.md` |
| アバターの画像 | `src/images/`（ファイル名を `profile.avatar` に書く） |
| 色とフォント | `src/styles/global.css`（`DESIGN.md` を参照） |

## コマンド

Node.js 24 が必要です（`.nvmrc`）。

| コマンド | 内容 |
|---|---|
| `npm install` | 依存パッケージを入れる |
| `npm run dev` | 開発サーバーを `localhost:4321` で起動する（下書きの記事も表示される） |
| `npm run build` | `./dist/` にサイトを書き出す |
| `npm run preview` | 書き出したサイトを確認する |

## 使っている技術

- [Astro](https://astro.build/) 5
- [Tailwind CSS](https://tailwindcss.com/) 3
- Netlify で公開
