# FoodManager - Backend

`FoodManager` のバックエンドAPIサーバーです。Express を使用して食材データのCRUD処理を行い、期限記載がない食材については Google Gemini API を用いて目安期限を推定します。

## 環境変数（`.env`）

`backend/` 直下に `.env` ファイルを作成し、以下を設定してください（`.env` は `.gitignore` によりGit管理から除外されています）。

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

## 起動方法

```bash
npm install
node server.js
```

起動すると `http://localhost:3001` で待ち受けます。


## 期限推定の仕組み（Gemini API）

期限の記載がない食材（`isEstimated: true`）が登録された場合、以下のフローで無駄なAPIリクエストを抑えつつ期限を算出します。

1. `data/expirationRules.json` 内に同じ「食品名 × 保存方法」の組み合わせが存在するか検索
2. 存在する場合はキャッシュされた目安日数を即座に適用
3. 存在しない場合のみ Gemini API に問い合わせ、JSON Schema で検証した日数を `expirationRules.json` に保存したうえで登録日から期限日を算出