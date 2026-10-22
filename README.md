# seikan-renovation-site

仮想のリフォーム会社「星環リノベーション株式会社」の静的サイトです。  
GitHub Pages にデプロイする前提で、以下の 4 ページ構成になっています。

- トップ
- 企業概要
- 施工事例
- お問い合わせ

## 特徴

- 落ち着いた紫と余白、大きな施工写真を中心にしたレイアウト
- 施工事例は `before / after` のフォルダ構成から自動で `manifest.json` を生成する
- 施工後／施工前のタブで写真一覧を切り替え、写真を選ぶと拡大できる
- 問い合わせページは Google Forms / Microsoft Forms の URL を設定ファイルで差し替えできる
- GitHub Actions で GitHub Pages に自動デプロイできる

## ディレクトリ構成

```text
images/
  case-01/
    before/
      living-before.png
    after/
      living-after.png
  case-02/
    before/
      kitchen-before.png
    after/
      kitchen-after.png
src/
  index.html
  about.html
  works.html
  contact.html
  contact.js
  inquiry-sheet-template.csv
  google-apps-script-sample.js
  works.js
  site-data.json
  styles.css
scripts/
  generate-site.mjs
docs/
  contact-ops.md
dist/
  ...
```

## 施工事例の追加方法

案件ごとに以下のような構成で画像を置きます。

```text
images/
└ case-03/
   ├ before/
   │  ├ room-before-1.jpg
   │  └ room-before-2.jpg
   └ after/
      ├ room-after-1.jpg
      └ room-after-2.jpg
```

その後、以下を実行します。

1. 初回のみ `npm ci`
2. `npm run generate`
3. `npm run check`

### 写真が多い場合の表示

- 各案件は施工後の写真から表示します。施工後が空なら施工前を表示します。
- 3枚以上はPCで3列、スマートフォンで2列。最初に6枚、続きは最大12枚ずつ追加表示します。
- 8枚なら「さらに2枚を見る」で全体を見渡せます。表示枚数と総枚数を常に表示します。
- 拡大ビューでは写真を切り取らず、前後ボタン・左右キー・スワイプ・サムネイルで移動できます。Escまたは閉じるボタンで一覧に戻ります。
- 施工前後は独立した一覧です。枚数や撮影順が違っても、同じ番号を同一箇所の写真として自動対応させません。
- 写真はファイル名の数字順（`photo-2` → `photo-10`）に並びます。見せたい順に番号を付けてください。
- JPEG・PNG・静止WebPは、生成時に320・800・1600px幅のWebPを作成します（元画像より拡大しません）。一覧では画面幅に応じた画像を遅延読み込みし、拡大ビューでは元画像を表示します。GIF・SVG・アニメーションWebPは元画像を使用します。
- 一覧の続きは操作時に追加するため、大量の写真を一度に表示しません。

## 問い合わせフォームの差し替え

`src/site-data.json` の URL を実際のフォームに差し替えてください。

```json
{
  "contact": {
    "preferredPlatform": "google",
    "googleFormUrl": "https://docs.google.com/forms/d/e/xxxxx/viewform",
    "microsoftFormUrl": "https://forms.office.com/r/xxxxx"
  }
}
```

フォーム送信後のスプレッドシート管理や通知メール運用は [docs/contact-ops.md](docs/contact-ops.md) に整理しています。
また、公開サイト上から直接参照できるテンプレートとして以下も置いています。

- `contact-form-spec.txt`: フォーム項目仕様の簡易版
- `inquiry-sheet-template.csv`: 問い合わせ管理シートのひな形
- `google-apps-script-sample.js`: Google Form 送信後に通知と自動返信を行う Apps Script サンプル
- `auto-reply-template.txt`: 自動返信メール文面
- `internal-notification-template.txt`: 社内通知メール文面

Google 運用の受け皿としては、`responses` タブを持つ問い合わせ管理シートを前提にしています。

## ローカル確認

1. `npm run generate`
2. プロジェクトルートでローカルサーバーを起動
   - 例: `python -m http.server 8000`
3. `http://localhost:8000/dist/` を開く

## コマンド

- `npm run generate`: `dist/` と `manifest.json` を再生成
- `npm run check`: 現在の `images/` 構成と `dist/manifest.json` が一致するか確認

## GitHub Pages

`main` ブランチへ push すると、`.github/workflows/deploy-pages.yml` により GitHub Pages へ自動デプロイされます。
