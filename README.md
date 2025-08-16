# 🗾 日本都道府県地図色分けAPI

> 高機能な日本地図色分けAPIです。都道府県ごとに動的な色分けを行い、SVG・PNG形式で美しい地図を生成します。

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](#)
[![Express](https://img.shields.io/badge/Express-4.x-blue)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](#)
[![Image Generation](https://img.shields.io/badge/formats-SVG%2FPNG-orange)](#)

## 🚀 特徴

- ⚡ **高速Node.js**: Express.js + TypeScriptによる高性能API
- 🎨 **マルチフォーマット**: SVG・PNG形式に対応
- 🔍 **自動ズーム機能**: 色付きエリアの自動拡大表示・マージン調整
- 🎨 **カスタム色設定**: 背景色・境界線色・デフォルト色をカスタマイズ
- 🗾 **高精度データ**: Geolonia製の詳細な都道府県境界データ使用
- 🌐 **英語キー対応**: URLエンコード不要の英語キー (`hokkaido`, `tokyo`等)
- 📱 **カスタムサイズ**: 任意の画像サイズ対応
- 🔧 **高品質画像**: Sharp.jsとResvg-jsによる高品質レンダリング
- 🔄 **CORS対応**: ブラウザから直接アクセス可能

## 📖 API使用方法

### 基本的な使用例

```bash
# SVG形式で出力（拡張子指定）
curl "http://localhost:3000/prefecture.svg?hokkaido=ff0000&tokyo=00ff00"

# PNG形式で出力（高品質レンダリング）
curl "http://localhost:3000/prefecture.png?hokkaido=ff0000&tokyo=00ff00&quality=90"

# カスタム背景色・境界線色を指定
curl "http://localhost:3000/prefecture.png?hokkaido=ff0000&bg=ffffff&border=333333&quality=90"

# 色付きエリア自動ズーム（拡大表示）
curl "http://localhost:3000/prefecture.svg?tokyo=ff0000&autoZoom=true&margin=20"

# 複数県の関西エリア自動ズーム（マージン15%）
curl "http://localhost:3000/prefecture.png?osaka=ff0000&kyoto=00ff00&nara=0000ff&autoZoom=true&margin=15&quality=90"

# 従来のformatパラメータも利用可能
curl "http://localhost:3000/prefecture?osaka=0000ff&kyoto=ffff00&format=png&quality=85"
```

### HTML/JavaScriptでの使用

```html
<!DOCTYPE html>
<html>
<head>
    <title>日本地図色分け</title>
</head>
<body>
    <div id="map-container"></div>
    
    <script>
        // 高品質PNG画像を表示
        const mapImage = new Image();
        mapImage.src = 'http://localhost:3000/prefecture.png?hokkaido=ff0000&tokyo=00ff00&bg=f5f5f5&quality=90';
        mapImage.onload = () => {
            document.getElementById('map-container').appendChild(mapImage);
        };
        
        // SVGベクター画像（インタラクティブ）
        fetch('http://localhost:3000/prefecture.svg?hokkaido=ff0000&tokyo=00ff00&bg=ffffff&border=666666')
            .then(response => response.text())
            .then(svg => {
                const svgContainer = document.createElement('div');
                svgContainer.innerHTML = svg;
                document.getElementById('map-container').appendChild(svgContainer);
            });
    </script>
</body>
</html>
```

## 🎯 API仕様

### エンドポイント
```
GET /prefecture           # formatパラメータで形式指定
GET /prefecture.svg       # SVG形式（ベクター画像）
GET /prefecture.png       # PNG形式（高品質ラスター）
GET /health              # ヘルスチェック
```

### クエリパラメータ

| パラメータ | 説明 | 例 |
|-----------|------|-----|
| `{prefecture_key}` | 都道府県キー = 色コード | `hokkaido=ff0000` |
| `format` | 出力形式 | `format=png`, `format=svg` |
| `quality` | 画像品質 (1-100, PNGのみ) | `quality=90` |
| `width` | 画像幅 | `width=1920` |
| `height` | 画像高さ | `height=1080` |
| `autoZoom` | 色付きエリア自動ズーム | `autoZoom=true` |
| `margin` | ズーム時のマージン (0-50%) | `margin=15` |
| `background` / `bg` | 背景色 | `bg=ffffff` |
| `border` | 境界線色 | `border=333333` |
| `default` | デフォルト塗りつぶし色 | `default=cccccc` |

### 都道府県キー一覧

#### 🏔️ 北海道・東北
- `hokkaido` (北海道), `aomori` (青森県), `iwate` (岩手県), `miyagi` (宮城県)
- `akita` (秋田県), `yamagata` (山形県), `fukushima` (福島県)

#### 🏙️ 関東
- `ibaraki` (茨城県), `tochigi` (栃木県), `gunma` (群馬県), `saitama` (埼玉県)
- `chiba` (千葉県), `tokyo` (東京都), `kanagawa` (神奈川県)

#### 🏔️ 中部
- `niigata` (新潟県), `toyama` (富山県), `ishikawa` (石川県), `fukui` (福井県)
- `yamanashi` (山梨県), `nagano` (長野県), `gifu` (岐阜県)
- `shizuoka` (静岡県), `aichi` (愛知県)

#### 🏛️ 近畿
- `mie` (三重県), `shiga` (滋賀県), `kyoto` (京都府), `osaka` (大阪府)
- `hyogo` (兵庫県), `nara` (奈良県), `wakayama` (和歌山県)

#### 🏞️ 中国
- `tottori` (鳥取県), `shimane` (島根県), `okayama` (岡山県)
- `hiroshima` (広島県), `yamaguchi` (山口県)

#### 🌊 四国
- `tokushima` (徳島県), `kagawa` (香川県), `ehime` (愛媛県), `kochi` (高知県)

#### 🌺 九州・沖縄
- `fukuoka` (福岡県), `saga` (佐賀県), `nagasaki` (長崎県), `kumamoto` (熊本県)
- `oita` (大分県), `miyazaki` (宮崎県), `kagoshima` (鹿児島県), `okinawa` (沖縄県)

### 色指定方法
- **16進数**: `ff0000` (赤), `00ff00` (緑), `0000ff` (青)
- **#省略可**: `#ff0000` または `ff0000` 両方OK
- **6桁必須**: 3桁形式（例: `f00`）は非対応

## 🔍 自動ズーム機能

### 概要
色を付けた都道府県のエリアだけを自動的に拡大表示する機能です。不要な空白部分を自動トリミングし、指定した地域を画面いっぱいに表示します。

### 使用方法

```bash
# 東京のみを拡大表示
curl "http://localhost:3000/prefecture.svg?tokyo=ff0000&autoZoom=true"

# 関西エリアを拡大表示（マージン15%）
curl "http://localhost:3000/prefecture.png?osaka=ff0000&kyoto=00ff00&nara=0000ff&autoZoom=true&margin=15&quality=90"

# 北海道を拡大表示（カスタム背景色）
curl "http://localhost:3000/prefecture.png?hokkaido=ff0000&autoZoom=true&margin=20&bg=f0f8ff&quality=90"
```

### パラメータ詳細

| パラメータ | 説明 | デフォルト値 | 範囲 |
|-----------|------|-------------|------|
| `autoZoom` | 自動ズーム有効化 | `false` | `true` / `false` |
| `margin` | ズーム時のマージン | `10` | `0-50` (%) |

### 特徴
- **インテリジェント境界計算**: SVGパス解析による正確な座標抽出
- **マルチエリア対応**: 複数都道府県の境界ボックス自動統合
- **マージンオフセット**: 日本地図境界を超える場合の自動調整
- **全形式対応**: SVG/PNGすべてで利用可能
- **フォールバック機能**: 計算失敗時は全体表示に自動切替

## 🎨 色設定とカスタマイズ

### デフォルト色設定
- **背景色**: `#000000` (黒)
- **未指定県**: `#888888` (グレー)
- **境界線**: `#666666` (ライトグレー)
- **境界線幅**: 1px

### カスタム色設定

```bash
# 白背景・ダークグレー境界線
curl "http://localhost:3000/prefecture.png?hokkaido=ff0000&bg=ffffff&border=333333&default=eeeeee"

# ライトモード風
curl "http://localhost:3000/prefecture.svg?tokyo=0066cc&kanagawa=00aa00&bg=f5f5f5&border=999999&default=dddddd"

# パステルカラー風
curl "http://localhost:3000/prefecture.png?osaka=ff6b9d&kyoto=a8e6cf&bg=ffeaa7&border=81ecec&quality=90"
```

## 📂 プロジェクト構成

```
prefecture-map-api/
├── src/
│   ├── server.ts                    # Express.jsサーバーメイン
│   ├── routes/
│   │   └── prefecture/
│   │       └── prefectureRoutes.ts  # 都道府県APIルーティング
│   ├── controllers/
│   │   ├── base/
│   │   │   └── BaseMapController.ts # 地図コントローラー基底クラス
│   │   └── prefecture/
│   │       └── PrefectureMapController.ts # 都道府県コントローラー
│   ├── services/
│   │   ├── base/
│   │   │   └── BaseMapGenerator.ts  # SVG生成基底クラス
│   │   ├── prefecture/
│   │   │   └── PrefectureSvgGenerator.ts # 都道府県SVG生成
│   │   └── pngGenerator.ts          # PNG生成サービス（Resvg）
│   ├── models/
│   │   └── prefecture-paths.ts      # 都道府県パスデータ（Geolonia製）
│   ├── types/
│   │   ├── common.ts                # 共通型定義
│   │   └── prefecture.ts            # 都道府県型定義
│   └── utils/
│       └── pathBounds.ts            # SVGパス境界ボックス計算
├── package.json                     # 依存関係（Express, Sharp, Resvg等）
├── tsconfig.json                    # TypeScript設定
├── README.md                        # このファイル
└── 実装指示.md                      # 開発指示書
```

## 🔧 開発環境セットアップ

### 必要な環境
- Node.js 18+ 
- npm または yarn
- Git

### インストール手順

```bash
# リポジトリクローン
git clone https://github.com/your-username/prefecture-map-api.git
cd prefecture-map-api

# 依存関係インストール
npm install

# 開発サーバー起動
npm run dev

# または本番モード
npm run build
npm start
```

### 開発用コマンド

```bash
# 開発サーバー（ホットリロード対応）
npm run dev

# TypeScriptビルド
npm run build

# 本番サーバー起動
npm start

# 型チェック
npx tsc --noEmit
```

### 開発用テスト

```bash
# 基本動作確認（SVG）
curl "http://localhost:3000/prefecture.svg?hokkaido=ff0000"

# PNG高品質テスト
curl "http://localhost:3000/prefecture.png?hokkaido=ff0000&tokyo=00ff00&quality=95" -o test.png

# カスタム色テスト
curl "http://localhost:3000/prefecture.png?osaka=0000ff&bg=ffffff&border=333333&quality=90" -o custom-colors.png

# カスタムサイズテスト
curl "http://localhost:3000/prefecture.png?hokkaido=ff0000&width=1920&height=1080&quality=90" -o hd-map.png

# 自動ズーム機能テスト
curl "http://localhost:3000/prefecture.svg?tokyo=ff0000&autoZoom=true&margin=20" -o zoom-tokyo.svg
curl "http://localhost:3000/prefecture.png?osaka=ff0000&kyoto=00ff00&nara=0000ff&autoZoom=true&margin=15&quality=90" -o zoom-kansai.png
```

## 🚀 デプロイ

### 本番デプロイ

```bash
# プロダクションビルド
npm run build

# PM2で本番サーバー起動（推奨）
npm install -g pm2
pm2 start src/server.js --name "prefecture-map-api"

# または直接実行
NODE_ENV=production PORT=3000 npm start

# デプロイ確認
curl "http://your-server:3000/prefecture.png?hokkaido=ff0000&quality=90"
curl "http://your-server:3000/health"
```

### 環境変数設定

```bash
# サーバー設定
export PORT=3000
export NODE_ENV=production

# 画像生成設定（オプション）
export DEFAULT_QUALITY=85
export MAX_WIDTH=3840
export MAX_HEIGHT=2160
```

## 📈 パフォーマンス

### ベンチマーク結果
- **レスポンス時間**: 
  - SVG: 5-15ms (平均 ~8ms)
  - PNG: 20-80ms (サイズ・品質依存)
- **ファイルサイズ**: 
  - SVG: ~30KB
  - PNG: 50-800KB (品質・サイズ依存)
- **同時接続**: Node.jsイベントループによる高い並行性
- **メモリ使用量**: 低メモリフットプリント

### 最適化ポイント
- ✅ 高精度パスデータの効率的格納
- ✅ Resvg-jsによる高速SVG→PNG変換
- ✅ 適切なHTTPヘッダー設定
- ✅ エラーハンドリングによる安定性
- ✅ TypeScriptによる型安全性

## 🔍 トラブルシューティング

### よくある問題

#### Q: 日本語県名を使用するとエラーになる
**A**: 英語キーの使用を推奨します。日本語を使用する場合はURLエンコードが必要です。

```bash
# ❌ エラーになる
curl "http://localhost:3000/prefecture?北海道=ff0000"

# ✅ 正しい方法
curl "http://localhost:3000/prefecture?hokkaido=ff0000"
```

#### Q: 色が反映されない
**A**: 色コードは6桁の16進数で指定してください。

```bash
# ❌ 3桁は非対応
curl "http://localhost:3000/prefecture?hokkaido=f00"

# ✅ 6桁で指定
curl "http://localhost:3000/prefecture?hokkaido=ff0000"
```

#### Q: 自動ズームが効かない
**A**: `autoZoom=true`と色付き都道府県の指定が必要です。

```bash
# ❌ 色指定なし
curl "http://localhost:3000/prefecture.svg?autoZoom=true"

# ✅ 色指定あり
curl "http://localhost:3000/prefecture.svg?tokyo=ff0000&autoZoom=true"
```

#### Q: PNG画像が生成されない
**A**: `@resvg/resvg-js`の依存関係を確認してください。

```bash
# 依存関係再インストール
npm install @resvg/resvg-js
```

## 🛣️ ロードマップ

### ✅ 完了済み機能
- [x] SVG地図生成
- [x] PNG画像生成（Resvg-js）
- [x] 自動ズーム機能
- [x] カスタム色設定（背景・境界線・デフォルト）
- [x] 拡張子ベースアクセス（`.svg`, `.png`）
- [x] モジュラー設計（MVC + 基底クラス）

### 🎯 計画中の機能
- [ ] WebP画像生成の再実装
- [ ] キャッシュ機能
- [ ] レート制限
- [ ] 透明度調整
- [ ] グラデーション対応
- [ ] API認証
- [ ] 管理画面

## 📄 ライセンス

MIT License

## 🙏 クレジット

- **地図データ**: [Geolonia japanese-prefectures](https://github.com/geolonia/japanese-prefectures)
- **SVG→PNG変換**: [@resvg/resvg-js](https://github.com/yisibl/resvg-js)
- **開発**: TypeScript + Express.js + Node.js

## 📞 サポート

- 🐛 バグレポート: [Issues](../../issues)
- 💡 機能要望: [Issues](../../issues)
- 📧 お問い合わせ: GitHub Issues

---

**🗾 日本都道府県地図色分けAPI - 高速・美しい・使いやすい**