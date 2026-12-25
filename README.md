# 東京農工大学将棋部 公式Webサイト

東京農工大学将棋部の公式Webサイトです。

ReactとTailwind CSSを使用し、紺・漆喰調の白〜灰・淡い緑・金と明朝体を基調とした和モダンなデザインで構築しています。初期HTMLはビルド時に全ページをプリレンダリングし、ブラウザではメニュー操作、CMS公開データの自動同期、トップページのオープニング・3D Hero演出・スクロール演出、連絡先表示などを軽量なJavaScriptで実行します。

## ページ一覧

| ページ | ファイル | 内容 |
|---|---|---|
| トップ | `index.html` | オープニング・Hero、新入部員募集、活動概要、見学・体験の流れ、お知らせ |
| お知らせ | `news.html` | お知らせ一覧・記事詳細（`?id=記事ID`、または静的生成時の`news/記事ID.html`） |
| 入部案内 | `entry.html` | 活動概要、新入生向け案内、活動場所・キャンパスマップ、入部・見学方法 |
| 大会記録 | `record.html` | 年度別の大会結果と公式結果リンク |
| 活動紹介 | `introduce.html` | 日頃の活動、大会・部内戦・レーティング、活動写真 |

旧URLの`top.html`は、トップページ`/`への互換転送ページです。

## 主な機能

- PC・タブレット・スマートフォン対応（320px幅〜デスクトップ）
- 固定ヘッダーと円形展開アニメーション付きモバイルメニュー
- 初回訪問時のオープニング演出（クリック・キー操作・スクロール等でスキップ可能）
- 漆喰背景に筆文字と「農工」の駒を配したHeroビジュアル（WebGPU対応ブラウザでは駒と筆文字を3D描画し、非対応環境ではSVG・CSSアニメーションに自動フォールバック）
- トップページ下層セクションがカードのように重なりながら進むスクロール演出（ScrollTimeline対応ブラウザではオフメインスレッド駆動）
- 新入部員募集ポイント・活動概要・見学手順の表示と公式XのDM導線
- 小金井キャンパスの部室案内図
- 年度別の大会結果表示（公開日時と表示順による自動整列・強調表示）
- CMS（Cloudflare Workers）のお知らせ・大会記録を初回表示時・5分ごと・タブ復帰時に自動同期（縮小WebPプレビュー配信、期限切れ添付画像の案内表示に対応）
- CMS障害時およびJavaScript無効時はプリレンダリング済みの静的データを表示
- キーボード操作と`prefers-reduced-motion`への対応
- 全5ページ（および静的登録されたお知らせ個別ページ）のビルド時プリレンダリング
- AVIF・WebPのレスポンシブ画像配信
- サブセット化したWebフォントのローカル配信と、初期描画を妨げない明朝体フォントの遅延読み込み
- canonical、OGP、Twitter Card、Organization構造化データ（JSON-LD）
- `sitemap.xml`と`robots.txt`の自動生成
- 検索エンジンとSNS等のリンクカード取得以外のクローラー（AI学習・収集botを含む）を`robots.txt`で拒否
- インラインスクリプトのSHA-256ハッシュ付き`Content-Security-Policy`（CSP）と`_headers`による、自サイトおよびCMS以外の外部スクリプト・通信の遮断
- メールアドレスはサイト・リポジトリともに平文で載せず、暗号化してフッターのボタンを人が押したときだけ表示（自動化ブラウザからの操作は拒否）
- Viteなしでも配信できる静的ビルド（GitHub Pages対応）

## 使用技術

- React 19
- JavaScript (ES Modules) / JSX
- Tailwind CSS 3 / PostCSS / Autoprefixer
- Vite 8
- WebGPU（対応ブラウザでのHero 3D描画）
- sharp（レスポンシブ画像・構造化データ用ロゴ生成）
- Playwright / html-validate / Lighthouse CI（自動テスト・品質検査）

## ディレクトリ構成

```text
mycraft/
├── src/
│   ├── App.jsx
│   ├── entry-server.jsx       # ビルド時プリレンダリング用エントリ
│   ├── client.js              # スタイル・遅延フォント読込、メニュー・演出制御、CMS同期
│   ├── contact-reveal.js      # 暗号化された連絡先メールアドレスの復号・表示
│   ├── hero-piece-webgpu.js   # WebGPUによるHeroの駒・筆文字3D描画
│   ├── hero-glyphs-decode.js  # 圧縮済み3Dグリフメッシュのデコード
│   ├── home-depth.js          # トップページのスクロール奥行き・カード重なり制御
│   ├── index.css              # 共通スタイル・Tailwind読込
│   ├── home-sections.css      # トップページ下層セクションのスタイル
│   ├── page-sections.css      # 下層ページ共通レイアウトのスタイル
│   ├── material.css           # ボタン・カード・リップル・モバイルメニュー
│   ├── mobile.css             # モバイル表示向けスタイル調整
│   ├── board-background.css   # 漆喰背景・盤面グリッド背景
│   ├── assets/
│   │   ├── fonts/             # サブセット化した配信用Webフォント
│   │   ├── generated/         # ビルド時に再生成する画像（responsive/はGit管理外）
│   │   ├── club-emblem.svg    # エンブレム・構造化データ用ロゴのベクター原画
│   │   ├── hero-emblem-brush.svg
│   │   ├── hero-shogibu-brush.svg
│   │   ├── hero-glyphs.bin    # WebGPU用の圧縮3Dグリフメッシュ
│   │   └── plaster.webp       # Heroの漆喰テクスチャ
│   ├── components/
│   │   ├── home/              # Hero、新入部員募集、活動概要・見学の流れ、お知らせ
│   │   ├── layout/            # Header、Footer
│   │   ├── news/              # お知らせ一覧・記事本文
│   │   └── pages/             # お知らせページ、入部案内・大会記録・活動紹介、共通枠
│   └── data/
│       ├── siteConfig.js      # サイト共通設定、ナビゲーション、募集ポイント
│       ├── pageDefinitions.js # 各ページのURL、title、description、canonical、構造化データ
│       ├── cms.js             # CMS公開APIからの取得・検証・正規化
│       ├── publication.js     # 公開日時判定、並び替え、URL検証、抜粋生成
│       ├── notices.js         # お知らせの静的初期データと検証
│       ├── records.js         # 大会記録の静的フォールバックデータ
│       ├── contact.js         # 暗号化した連絡先メールアドレス
│       └── imageAssets.js     # レスポンシブ画像のsrcset・サイズ定義
├── public/                    # OGP画像、構造化データ用ロゴ、favicon、_headers
├── templates/                 # プリレンダリング前のHTMLテンプレート
├── scripts/                   # 画像生成、プリレンダリング、CSP付与、SEO生成、配置、各種検査
├── tests/                     # 単体テストとPlaywrightテスト・スナップショット
├── design/                    # トップページ下層セクションの再設計メモ・確認用HTML
├── assets/                    # 静的配信用のビルド済みファイル
├── index.html                 # 静的配信用トップ
├── news.html                  # お知らせ一覧・詳細
├── entry.html                 # 入部案内
├── record.html                # 大会記録
├── introduce.html             # 活動紹介
├── top.html                   # `/`への互換転送
├── sitemap.xml
├── robots.txt
├── _headers
├── og-image.jpg
├── organization-logo.png
├── favicon.ico
├── hero-intro-preview.html    # オープニング演出プレビュー用HTML
├── package.json
├── vite.config.js
├── vite.hero-intro.config.js
├── tailwind.config.js
├── playwright.config.js
├── lighthouserc.mobile.json
└── lighthouserc.desktop.json
```

## 開発環境の準備

ローカルではNode.js 22以上（`.nvmrc`は`22`）、CIではNode.js 24系を使用します。ローカルでの静的サーバー配信やPlaywrightテストには`python3`も使用します。

```bash
npm install
```

`package-lock.json`のバージョンを厳密に使用する場合は、次のコマンドを使用します。

```bash
npm ci
```

## 開発サーバー

```bash
npm run dev
```

起動時にテンプレート復元・画像生成・プリレンダリング（`npm run prepare:site`）が自動実行されます。ターミナルに表示されたURLをブラウザで開いてください。

ローカル環境では既定でCMS同期を行いません。本番CMSの公開データと同期した状態を確認したい場合は、URLに`?cms-preview=1`を付けて開きます（例: `http://localhost:5173/news.html?cms-preview=1`）。

オープニング演出のプレビューを単体で確認する場合は、次を使用します。

```bash
npm run build:hero-intro
npm run preview:hero-intro
```

## 本番ビルド

```bash
npm run build
```

ビルドでは次の処理を行います。

1. `templates/`からHTMLテンプレートを復元し、`news/`出力先を初期化（`scripts/restore-templates.mjs`）
2. `sharp`でAVIF・WebPのレスポンシブ画像と構造化データ用ロゴ（`public/organization-logo.png`）を生成し、`favicon.ico`を`public/`へコピー（`scripts/optimize-images.mjs`。承認済みの`public/og-image.jpg`は静的アセットとして保持）
3. Reactの各ページ（全5ページ＋`src/data/notices.js`に公開記事がある場合は`news/<記事ID>.html`）をHTMLへプリレンダリングし、SEOメタタグ・構造化データを埋め込み（`scripts/prerender-pages.mjs`）
4. JSX、CSS、クライアント用JavaScriptをViteでビルドし、インラインスクリプトのSHA-256ハッシュを含む`Content-Security-Policy`メタタグを各HTMLへ自動付与（`vite build`、`scripts/csp.mjs`）
5. `sitemap.xml`と`robots.txt`を生成（`scripts/generate-seo-files.mjs`）
6. ビルド済みのHTML、`assets/`、`sitemap.xml`、`robots.txt`、`og-image.jpg`、`organization-logo.png`、`_headers`をプロジェクト直下へ配置（`scripts/deploy-root.mjs`）

ビルド後のファイルは、Viteを使わない通常の静的Webサーバーでも配信できます。

```bash
python3 -m http.server
```

ブラウザで次を開きます。

```text
http://localhost:8000/
```

## テスト・品質検査

ビルド、SEO・CSP、成果物サイズ・リンク整合性、HTML構文、データ整列・3Dグリフ・連絡先平文混入防止を一括検査する場合は`npm test`を使用します。

```bash
npm test
```

個別の検査スクリプトは次のとおりです。

```bash
npm run check:seo        # SEOメタタグ、canonical、JSON-LD、CSP、robots.txt、sitemap.xmlの検査
npm run check:build      # プリレンダリング結果、参照アセット、画像・JS容量上限の検査
npm run check:html       # html-validateによる全HTML構文検査
npm run test:data-order  # データ整列、CMS正規化、3Dグリフ復号、平文メールアドレス混入防止の検査
```

ブラウザを使った操作・レイアウト・視覚回帰・JavaScript無効時・お知らせビルド・Lighthouse検査は、ビルド後に用途に応じて実行します。

```bash
npm run test:interaction
npm run test:layout
npm run test:visual
npm run test:no-js
npm run test:news
npm run test:lighthouse:mobile
npm run test:lighthouse:desktop
```

意図したデザイン変更をVisual Testへ反映する場合は、Linux（WSL）環境で更新後のPNGを確認してから次を実行します。

```bash
npm run test:visual:update
git diff -- tests/visual.spec.js-snapshots
```

## コンテンツの更新

### お知らせ・大会記録

お知らせと大会記録はCMS（`mycraft-cms` / Cloudflare Workers）から公開・同期できます。本番サイト（`tuatshogi.github.io`）では初回表示時・5分ごと・タブ復帰時に公開APIから最新データを取得します。

プリレンダリングおよびCMS障害時のフォールバック用静的データは、次のファイルで管理しています。

```text
src/data/records.js   # 年度別の大会記録データ
src/data/notices.js   # お知らせの静的初期データ（通常は空配列）
```

大会結果の手動更新手順は、次の手順書を参照してください。

```text
大会結果更新手順書.md
```

### サイト名・ナビゲーション・募集ポイント

次のファイルを編集します。

```text
src/data/siteConfig.js
```

ここでは以下を管理しています。

- 大学名、部名
- 公式X URL
- ナビゲーション項目
- 見学・活動紹介への導線リンク
- トップページ「新入部員募集中」のポイント

ページごとのURL、出力ファイル名、title、description、canonical、OGP画像情報、Organization構造化データは次で管理しています。

```text
src/data/pageDefinitions.js
```

### 連絡先メールアドレス

迷惑メール用のbotやAIに集められないよう、メールアドレスはサイトにもこのリポジトリにも平文で書きません。暗号化した値を`src/data/contact.js`に置き、フッターの「メールの連絡先を表示」を人が押したときだけ表示します。

アドレスを変えるときは、次を実行します（`contact.js`は自動で書き換わります）。

```bash
npm run contact:set -- 新しいメールアドレス
npm run build
```

平文のメールアドレスがリポジトリ内の追跡対象・未追跡ファイル（`.gitignore`対象を除く）に1か所でも含まれていると、`npm test`が失敗します。

### トップページ

```text
src/components/home/HeroSection.jsx
src/components/home/AboutSection.jsx
src/components/home/FeatureCard.jsx
src/components/home/HomeDetailsSection.jsx
src/components/home/NewsSection.jsx
src/components/home/SectionHeading.jsx
templates/index.html        # 初回訪問時のオープニング演出
src/hero-piece-webgpu.js    # WebGPU 3D描画
src/home-depth.js           # スクロールに応じたカード重なり・奥行き制御
```

### お知らせ・入部案内・大会記録・活動紹介

```text
src/components/pages/NewsPage.jsx
src/components/news/NoticeList.jsx
src/components/news/NoticeBody.jsx
src/components/pages/ContentPage.jsx
src/components/pages/EditorialPage.jsx
```

### ヘッダー・フッター

```text
src/components/layout/Header.jsx
src/components/layout/Footer.jsx
```

### スタイル

```text
src/index.css
src/home-sections.css
src/page-sections.css
src/material.css
src/mobile.css
src/board-background.css
tailwind.config.js
```

## 画像とフォント

| ファイル | 用途 |
|---|---|
| `src/assets/club-emblem.svg` | ヘッダー・フッターのエンブレムと構造化データ用ロゴ（`organization-logo.png`）の生成元 |
| `logo.png` | ヘッダーのロゴ画像の生成元 |
| `src/assets/hero-emblem-brush.svg` | トップページHeroの「農工」駒ベクター画像 |
| `src/assets/hero-shogibu-brush.svg` | トップページHeroの筆文字ベクター画像 |
| `src/assets/hero-glyphs.bin` | WebGPU対応環境で描画するHeroの圧縮済み3Dグリフメッシュ |
| `src/assets/plaster.webp` | トップページHeroの漆喰背景テクスチャ |
| `cumpasmap.jpg` | 入部案内のキャンパスマップ原画 |
| `20260709_180604.jpg` | 活動紹介の日頃の活動写真原画 |
| `20260524_191148.jpg` | 活動紹介の大会参加写真原画 |
| `top.png` | 旧Hero原画（`scripts/optimize-images.mjs`の画像生成入力） |
| `public/og-image.jpg` | OGP・SNS共有用の承認済み画像（ビルド時に`og-image.jpg`へ配置） |
| `Designer.png` | 旧エンブレム原画（保管用） |

配信用のレスポンシブ画像は`src/assets/generated/responsive/`へ毎回再生成され、参照されている画像・フォント・3DデータがViteによってハッシュ付きファイルとして`assets/`へ配置されます。`src/assets/generated/responsive/`はGit管理しません。元画像を変更した場合も、必ず`npm run build`を実行してください。

`src/assets/fonts/`には、サイト内の使用文字に合わせてサブセット化したShippori Mincho（400・700）やYuji SyukuなどのWOFF2フォントを配置しています（明朝体フォントは初期描画後に`src/client.js`から非同期で読み込みます）。本文や見出しへ新しい文字を追加した場合は、サブセットフォントに対象文字が含まれているか、表示崩れがないかを視覚テストとあわせて確認してください。

## Gitへ反映するときの注意

このリポジトリは、プロジェクト直下のHTML・SEO設定ファイルと`assets/`をGitHub Pagesの静的サイトとして配信します。CI（`.github/workflows/quality-check.yml`）はプルリクエストおよび`main`へのpush時に実行されます。

ソースを変更したら、次の順序でビルドと検査を通してから反映してください。

```bash
npm ci
npm test
git status
```

`assets/`内のファイル名には内容に応じたハッシュが付くため、ビルドすると古いファイルの削除と新しいファイルの追加が発生することがあります。ソースの変更とあわせて、ビルドで更新されたHTML（`index.html`、`news.html`、`entry.html`、`record.html`、`introduce.html`、`top.html`）、`assets/`、`sitemap.xml`、`robots.txt`、`_headers`などの配信ファイルを漏れなく一緒にコミットしてください（手元の未管理ファイルを誤って含めないよう、`git status`で確認してからステージしてください）。

`node_modules/`、`dist/`、`src/assets/generated/responsive/`、テストレポート・Lighthouse出力、PDF、ログ、一時ファイルは`.gitignore`で除外しています。

## 関連ドキュメント

| ファイル | 内容 |
|---|---|
| `university_shogi_site_requirements.md` | 初期サイト構成要件 |
| `university_shogi_site_detailed_design.md` | 初期詳細設計書 |
| `実装レポート.md` | 初期実装内容と検証結果 |
| `大会結果更新手順書.md` | 大会結果データの更新手順 |
| `cms-implementation-plan.md` | お知らせ・大会記録のCMS連携設計書 |
| `tuatshogi_seo_improvement_plan.md` | SEO改善計画 |
| `tuatshogi_web_improvement_plan.md` | 表示速度・品質改善計画 |
| `design/README.md` | トップページ下層セクションの再設計メモ |

## 連絡先

- X: [@tuatshogiclub](https://x.com/tuatshogiclub)
- Email: [公式サイト](https://tuatshogi.github.io/)のフッターにある「メールの連絡先を表示」から確認できます

## Copyright

© 東京農工大学将棋部
# 最後に
こんにちは、このページの作者の友兼です。
本ホームページは2026年07月に作成されました。このページが幾年にもわたって維持、更新されていくことを期待しています。将来の将棋部の皆さん。私の知る世代かどうかはわかりませんが、皆さんの成功を心からお祈りしています。<br>
友兼隆斗より
<br><br>

友兼隆斗の略歴<br>
2026年4月東京農工大学知能情報システム工学科入学<br>
同年　同大学将棋部入部<br>
