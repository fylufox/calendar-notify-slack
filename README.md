<!--
Copyright 2025 Nakatani Naoya

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

      http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
-->
# Calendar Notify Slack

Googleカレンダーの予定情報を自動的にSlackのプロフィール表示名に反映させるGoogle Apps Script（GAS）プロジェクトです。

## 概要

このツールは以下の機能を提供します：

- Googleカレンダーから特定の予定を自動取得
- 取得した予定情報をSlackプロフィールの表示名に自動反映
- Googleスプレッドシートを使った予定管理とプレビュー機能
- カスタム表示形式の設定

## 主な機能

### 🗓️ カレンダー連携

- Googleカレンダーの予定を自動取得（3週間分）
- 終日イベントと時間指定イベントの両方に対応
- `<slack-display>` タグまたは不在予定（outOfOffice）の自動検出

### 💬 Slack連携

- Slack Web APIを使用したプロフィール表示名の自動更新
- リアルタイム表示名変更

### 📊 スプレッドシート管理

- 予定一覧の可視化
- 表示内容のプレビュー機能
- 手動実行メニューの提供

## セットアップ

### 前提条件

- Node.js 22以上
- Google Apps Script環境
- Slackワークスペースの管理者権限
- Google Cloud Platform プロジェクト

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Google Apps Script設定

#### Calendar API有効化

1. Google Cloud Console でCalendar API v3を有効化
2. Google Apps Scriptプロジェクトに権限を付与

#### 認証設定

Google Apps Scriptで以下のスコープが必要です：

- `https://www.googleapis.com/auth/calendar.readonly`
- `https://www.googleapis.com/auth/spreadsheets`
- `https://www.googleapis.com/auth/script.external_request`

### 3. Slack設定

#### Slack Appの作成

1. [Slack API](https://api.slack.com/apps)でアプリを作成
2. 以下のスコープを設定：
   - `users.profile:write`
   - `users:read`

#### トークンの設定

Google Apps Scriptのプロパティサービスに以下を設定：

```javascript
// スクリプトプロパティに設定
PropertiesService.getScriptProperties().setProperties({
  'slack_token': 'xoxb-your-slack-bot-token',
  'slack_user': 'your-slack-user-id'
});
```

### 4. スプレッドシート設定

#### シート構成

プロジェクトでは「DisplaySheet」という名前のシートが必要です：

| セル | 内容 |
|------|------|
| B1 | ベース表示名（例：「田中太郎」） |
| A5以降 | 予定開始日時 |
| B5以降 | 予定終了日時 |
| C5以降 | 予定タイトル |
| D5以降 | 表示プレビュー |

## ビルド・デプロイ

### 開発環境へのデプロイ

```bash
npm run deploy
```

### 本番環境へのデプロイ

```bash
npm run deploy:prod
```

### 手動ビルド

```bash
npm run build
```

## 使用方法

### 1. カレンダー予定の設定

#### 方法1: 説明欄にタグを追加

予定の説明欄に以下のタグを追加：

```html
<slack-display>会議中</slack-display>
```

#### 方法2: 不在予定として設定

Googleカレンダーで「不在」として予定を作成

### 2. スプレッドシートでの操作

#### カレンダー読み込み

1. スプレッドシートを開く
2. メニュー「SlackDisplay」→「カレンダー読み込み」を実行
3. 予定一覧とプレビューが表示される

#### 表示更新

1. メニュー「SlackDisplay」→「表示更新」を実行
2. 現在有効な予定がSlackプロフィールに反映される

### 3. 自動実行の設定

Google Apps Scriptのトリガー機能で定期実行を設定：

```javascript
// 10分おきに実行する例
ScriptApp.newTrigger('setSlackDisplay')
  .timeBased()
  .everyMinutes(10)
  .create();
```

## カスタム表示の例

### 基本的な表示

```html
<slack-display>会議中</slack-display>
```

結果: `8日 10時 会議中`

### 日時表示を省略

```html
<slack-display>${no_data}外出中</slack-display>
```

結果: `外出中`

### イベントタイトルを使用

```html
<slack-display>${title}対応中</slack-display>
```

結果: `8日 14時 重要会議対応中`

## 表示形式

### 時間指定イベント

- フォーマット: `[日]日 [時間] [表示内容]`
- 例: `8日 14時 会議中`、`8日 14時半 MTG中`

### 終日イベント

- 単日: `[日]日 [表示内容]`
- 複数日: `[開始日]日から[終了日]日 [表示内容]`
- 例: `8日 休暇中`、`8日から10日 夏期休暇`

## 開発

### コード品質管理

```bash
# リント実行
npm run lint

# テスト実行
npm run test

# フォーマット確認
npm run prettier
```

### ファイル構成

```
src/
├── index.ts              # メイン処理・UI制御
├── getEventList.ts       # カレンダー予定取得
├── getDisplayEvent.ts    # 表示予定選択
└── postSlackDisplay.ts   # Slack API連携
```

### TypeScript設定

- ターゲット: ES2020
- Google Apps Script型定義を使用
- 厳密な型チェックを実施

## トラブルシューティング

### よくある問題

#### 1. 権限エラー

**症状**: Calendar APIアクセスエラー
**解決**: Google Cloud Console でCalendar API v3が有効化されているか確認

#### 2. Slack API エラー

**症状**: プロフィール更新失敗
**解決**:

- Slackトークンの有効性を確認
- ユーザーIDが正しいか確認
- Slack Appの権限設定を確認

#### 3. シートが見つからない

**症状**: `Sheet 'DisplaySheet' not found`
**解決**: スプレッドシートに「DisplaySheet」シートを作成

### ログ確認

Google Apps Scriptの実行ログで詳細なエラー情報を確認できます：

```javascript
console.log('Debug info:', JSON.stringify(debugData));
```

## ライセンス

Apache License 2.0
