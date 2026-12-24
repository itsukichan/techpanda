---
title: GitHub のアカウントを2つ、SSH で使い分ける
description: 仕事用と個人用のように GitHub のアカウントが2つあると、どの鍵で入るかを決めないと認証に失敗する。~/.ssh/config に Host を分けて書く。
pubDate: 2025-10-15
tags: [GitHub, Git]
draft: true
---

GitHub のアカウントを2つ使うことになり、SSH の設定でつまずいたので、手順と失敗したところを残します。

## 鍵をアカウントごとに作る

```bash
ssh-keygen -t ed25519 -C "you@example.com" -f ~/.ssh/id_ed25519_work
ssh-keygen -t ed25519 -C "you@example.com" -f ~/.ssh/id_ed25519_private
chmod 600 ~/.ssh/id_ed25519_work ~/.ssh/id_ed25519_private
```

`-f` で名前を変えておくと、どの鍵がどのアカウントのものかが分かります。`.pub` の付いた公開鍵の中身を、それぞれのアカウントの Settings → SSH and GPG keys に登録します。

## ~/.ssh/config で Host を分ける

```text
Host github-work
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_work
  IdentitiesOnly yes

Host github-private
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_private
  IdentitiesOnly yes
```

`Host` の名前は自分で決める呼び名で、つなぐ先はどちらも `github.com` です。`IdentitiesOnly yes` を書くと、ここで指定した鍵だけを使います。

つながるかは、呼び名で確かめます。

```bash
ssh -T github-private
```

`Hi ユーザー名! You've successfully authenticated` と出れば、その鍵でそのアカウントに入れています。

## clone するときも呼び名を使う

```bash
git clone git@github-private:ユーザー名/リポジトリ.git
```

`git@github.com:` のところを、config に書いた呼び名に変えます。すでにある clone は `git remote set-url origin git@github-private:ユーザー名/リポジトリ.git` で書き換えます。

## Permission denied (publickey) が出たとき

自分がはまったのは、リモートの URL が `git@github.com:` のままだったことです。`IdentitiesOnly yes` を書いていると、`github.com` という Host にはどの鍵も結びついていないので、認証に失敗します。

ほかには公開鍵を登録し忘れている、鍵のファイルの権限が広すぎる、といった原因がありました。

## コミットの名前も分ける

SSH の鍵で決まるのは、どのアカウントで push するかだけです。コミットに記録される名前とメールアドレスは、Git の設定から入ります。個人用のリポジトリではリポジトリごとに設定し直します。

```bash
git config user.name "名前"
git config user.email "private@example.com"
```
