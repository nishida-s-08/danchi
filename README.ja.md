# danchi

**GitHubで何かした日だけ、窓に灯りがつく団地**

![夜の団地。窓1つがGitHubの1日](media/danchi.webp)

7階建てで、横に53部屋。GitHubの1年がちょうど入ります。窓1つが1日で、活動が多かった日ほど部屋が明るくなります。何もしなかった週は、上から下まで暗いままです。

[**ユーザー名を入れて見てみる**](https://nishida-s-08.github.io/danchi/?lang=ja) &nbsp; [English](README.md)

## 自分のプロフィールに置く

自分のユーザー名と同じ名前のリポジトリに、`.github/workflows/danchi.yml` を追加します。

```yaml
name: danchi
on:
  schedule: [{ cron: "0 15 * * *" }]
  workflow_dispatch:
  push: { branches: [main] }
permissions: { contents: write }
jobs:
  lights:
    runs-on: ubuntu-latest
    steps:
      - uses: nishida-s-08/danchi@v1
```

同じリポジトリの README に、この1行を足します。`USERNAME` は2か所とも自分の名前に変えてください。

```md
![My year on GitHub](https://raw.githubusercontent.com/USERNAME/USERNAME/danchi/danchi.svg)
```

毎晩0時ごろに描き直し、`danchi` というブランチのファイルを1つだけ上書きします。リポジトリのほかの場所には触りません。サーバーも使っていません。

### 絵が出ないとき

- `danchi` ブランチは、最初の1回が終わるまでありません。まだ動いていなければ、Actions タブで danchi を選び「Run workflow」を押してください
- 既定のブランチが `master` の人は、ワークフローの `main` を `master` に変えてください
- 公開リポジトリで60日間活動がないと、GitHub が定期実行を止めます。絵が変わらなくなったら、Actions タブで danchi を開き「Enable workflow」を押すと、また動きます

GitHub のプロフィールで非公開の活動も表示する設定にしていると、その分の灯りもつきます。

設定できる項目は [英語の README](README.md#options) にあります。

## しくみ

建物は three.js の場面で、ベランダの手すりから洗濯物、自転車まで全部コードで作りました。約20万枚の三角形です。これを、全室の灯りをつけた状態と消した状態の2回、光の跳ね返りを追う方法で描いてあります。

毎晩の処理は、暗い絵の上に明るい絵を重ね、活動した日の部屋の分だけ穴を開けた SVG を書き出すだけです。ベランダの天井や手すりに当たる光も明るい絵の側に入っているので、部屋ごとに周りまで明るくなります。水たまりは、その週の灯りの数に合わせて映り込みが濃くなります。

公開しているページでは、訪問数を [GoatCounter](https://www.goatcounter.com/) で数えています。送るのはページの場所と題名、どのサイトから来たか、画面の幅だけで、Cookie は使いません。ご自分で置いたページは数えません。

## ライセンス

MIT
