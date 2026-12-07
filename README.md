# Food Manager(食品・消費/賞味期限管理アプリ)
  
家庭内の食材の賞味期限・消費期限を一元管理するフルスタックWebアプリケーションです。  
期限の記載がない生鮮食品や冷凍食品でも、**Google Gemini API** を活用して保存方法に応じた目安の期限を自動推定・キャッシュし、食品ロスの削減をサポートします。
  
> **⚠️ 開発ステータス・注意事項**  
> 本アプリケーションは**個人学習用として現在も開発・改修を進めている途中のプロダクト**です。    
> エラーハンドリングやバリデーションの一部が未実装であり、操作手順や環境によっては予期せぬエラーが発生し、正常に動作しなくなる可能性があります。あらかじめご了承ください。  
  
## 主な機能

* **食材の登録・一覧表示・詳細確認・編集・削除（CRUD）**
* **賞味期限 / 消費期限の切り替え管理**：商品に記載がある場合は日付と期限種別を指定して登録・編集可能
* **AIによる期限の自動推定**：期限記載がない食材は Gemini API で目安日数を推定し、`expirationRules.json` に学習・保存することで2回目以降のAPI呼び出しを削減
* **カテゴリ別の自動アイコン表示**：登録されたカテゴリ（野菜・肉・魚介類・冷凍食品など12種類）に応じたイラストを自動割り当て

## ディレクトリ構成

```text
FoodManager/
├── foodmanagement/   # フロントエンド（React）
├── backend/          # バックエンド（Node.js / Express / Gemini API）
├── systemImage       # アプリ起動中のレイアウトスクショ
├── .gitignore
└── README.md

* [フロントエンド詳細 README](./foodmanagement/README.md)
* [バックエンド詳細 README](./backend/README.md)

## 使用技術

* **Frontend**: React, React Router, Axios
* **Backend**: Node.js, Express
* **AI**: Google Gemini API (`@google/genai`)
* **Data Storage**: JSONファイルベース

---

## 導入・セットアップ方法

本アプリは **バックエンド（Express）** と **フロントエンド（React）** の2つのサーバーを同時に起動して動作します。

### 0. 前提環境

* **Node.js**
* **Google Gemini API キー**（[Google AI Studio](https://aistudio.google.com/) にて取得）

### 1. リポジトリのクローン

```bash
git clone https://github.com/<あなたのユーザー名>/FoodManager.git
cd FoodManager
```

### 2. バックエンドのセットアップ・起動（ターミナル1つ目）

`backend` フォルダへ移動し、インストールします。

```bash
cd backend
npm install
```

`backend` フォルダ直下に `.env` ファイルを作成し、ご自身の Gemini API キーを設定します。

```env
GEMINI_API_KEY=あなたのGemini_API_KEY
```

バックエンドサーバーを起動します（`http://localhost:3001` で待機します）。

```bash
node server.js
```

### 3. フロントエンドのセットアップ・起動（ターミナル2つ目）

**別の新しいターミナルを開き**、`foodmanagement` フォルダへ移動してインストールします。

```bash
cd FoodManager/foodmanagement
npm install
```

フロントエンドを起動します。

```bash
npm start
```