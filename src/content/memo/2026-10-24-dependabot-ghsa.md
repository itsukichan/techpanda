---
title: Dependabot のアラートを待たずに、GHSA を自分で確かめる
description: Dependabot のアラートが出るのは、脆弱性が GitHub Advisory Database にレビュー済みで載ってから。公表された直後の数日は出ないことがある。
pubDate: 2026-10-24
tags: [セキュリティ, GitHub]
draft: true
---

Next.js の脆弱性が公表されたのに Dependabot のアラートが出ない、という疑問を API で追った記事（[ラッコ株式会社、Zenn](https://zenn.dev/rakko_inc/articles/dependabot-cve-to-pr-flow)）を読みました。「公表された」と「自分のリポジトリに知らせが届いた」は別だ、と覚えておくための備忘録です。

## アラートが出るまでの5段階

1. メンテナが脆弱性を見つけて直す
2. メンテナがリポジトリの advisory を公開する
3. GitHub が advisory をレビューして、GitHub Advisory Database に載せる
4. Dependabot のアラートが Security タブに出る
5. 条件が合えば、Dependabot が修正の PR を作る

アラートを出すのは、3のレビューを経た「GitHub Reviewed」の advisory だけです。NVD から自動で入るレビュー前の advisory では出ません。

記事が Next.js の過去の advisory 68件を調べたところ、公開からレビューまでの中央値は1.3日でした。ただし2026年8月以降は7〜14日かかっていて、20日経っても載らないものもありました。公表から数日〜1週間は、アラートが出なくて当たり前と考えたほうがよさそうです。

## 自分で確かめる

GHSA の ID が分かっていれば、Advisory Database に載ったかどうかを確かめられます。

```bash
# 200 なら掲載済み、404 ならまだ載っていない
curl -s -o /dev/null -w '%{http_code}\n' https://api.github.com/advisories/GHSA-xxxx-xxxx-xxxx
```

ブラウザで `https://github.com/advisories/<GHSA の ID>` を開いて、404 かどうかを見ても同じです。

アラートが出たのに PR が来ないときは、Security タブのアラートの詳細に理由が出ます（security updates が無効、マニフェストに依存が書かれていない、ほかの依存とぶつかる、など）。

## 決めたこと

脆弱性の公表を見かけたら、アラートを待たずに GHSA の ID で確かめます。Dependabot は便利ですが、知らせが来ないことを「影響がない」と読まないようにしています。
