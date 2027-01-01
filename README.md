# fit-balance

筋トレと食事を記録し、1日のカロリー収支と、目標のPFC（たんぱく質、脂質、炭水化物）までの残りが分かるWebアプリです。スマホの画面に合わせて作っています。

> まだ公開していません。架空の20人のデータで動きます。本物の個人情報は入力しないでください。

## できること

- 筋トレの記録：30種目から選び、重量、回数、セット数から消費カロリーを計算。種目の追加もできる
- 有酸素運動と日常の運動の記録
- 食事のカロリーとPFCの記録
- 1日の目標カロリー、PFCの達成状況、カロリー収支の表示
- カレンダーから過去の日を選んで、記録を見る、追加する
- 体重の記録と、体に合わせた目標の調整

## 2つの版

| 版 | 記録の保存先 | 使う場面 |
|---|---|---|
| サーバー版 | Node.jsのサーバーとSQLite | 自分のパソコンで動かす |
| 公開版 | 見る人のブラウザの中 | GitHub Pagesに置く。サーバーは不要 |

画面、計算、入力の検査は同じコードを使い、同じテストで両方の動きを確かめています。公開版の記録はほかの人には見えず、ブラウザのデータを消すと消えます。

## 使っている技術

| 場所 | 技術 |
|---|---|
| 画面 | React、TypeScript、Vite |
| サーバー | Node.js、Express、TypeScript、Zod |
| データベース | SQLite（node:sqlite） |
| テスト、公開 | Vitest、GitHub Actions、GitHub Pages |

## 動かし方

Node.js 26が必要です。

```
npm ci --prefix client
npm ci --prefix server
node server/src/seed.ts
```

最後の行は、架空の20人と30日分の記録を入れます。もう一度実行すると、自分で加えた記録は消えます。

ターミナルを2つ開いて、それぞれで実行し、http://localhost:5173/ を開きます。

```
npm run dev --prefix server
```

```
npm run dev --prefix client
```

同じWi-Fiのスマホで見るときは、2つ目を `npm run dev --prefix client -- --host` に変え、表示された `Network` のアドレスをスマホで開きます。

## テスト

```
npm test --prefix server
```

計算と、APIの動き（入力の範囲、ほかの人の記録を変えられないこと、変更の回数の上限など）を確かめます。GitHubに送るたびに、書き方、型、ビルドと一緒に自動で確認します。

## 設計書

- [要件定義書](docs/01_要件定義書.md)
- [基本設計書](docs/02_基本設計書.md)
- [詳細設計書](docs/03_詳細設計書.md)

## 計算の出典

消費カロリーと基礎代謝は推定値です。

- 運動の強さ（METs）：Herrmann SD, et al. [2024 Adult Compendium of Physical Activities](https://pacompendium.com/). J Sport Health Sci. 2024;13(1):6-12.
- 基礎代謝：Mifflin MD, St Jeor ST, et al. Am J Clin Nutr. 1990;51(2):241-247.

## ライセンス

MIT License
