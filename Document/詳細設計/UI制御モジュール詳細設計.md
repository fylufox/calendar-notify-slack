# UI制御モジュール詳細設計

## 1. 役割

Google Apps ScriptのUIメニュー機能を提供し、スプレッドシート開時のメニュー作成と各機能の統合実行を担当する。

## 2. 関数

### 2.1 onOpen()

**概要**: スプレッドシート開時に自動実行されるメニュー作成関数

**シグネチャ**:

```typescript
function onOpen(): void
```

**戻り値**:

- `void`

**処理フロー**:

1. SpreadsheetAppからUIオブジェクトを取得
2. カスタムメニューを作成
3. メニュー項目の追加
4. メニューをスプレッドシートに設定

**作成メニュー**:

- カレンダー読み込み（getDisplayList関数を実行）
- 表示更新（setSlackDisplay関数を実行）

### 2.2 setSlackDisplay()

**概要**: Slack表示名更新のメイン制御関数

**シグネチャ**:

```typescript
function setSlackDisplay(): void
```

**戻り値**:

- `void`

**処理フロー**:

1. DisplaySheetの存在確認
2. getDisplayEvent()を呼び出して現在表示予定を取得
3. 表示予定が空の場合はB1セルのフォールバック値を使用
4. postSlackDisplay()を呼び出してSlack更新
5. 処理結果のログ出力

**エラーハンドリング**:

- DisplaySheet未存在時のエラー処理
- Slack API呼び出し失敗時の処理

### 2.3 getDisplayList()

**概要**: カレンダー読み込みのメイン制御関数

**シグネチャ**:

```typescript
function getDisplayList(): void
```

**戻り値**:

- `void`

**処理フロー**:

1. DisplaySheetの存在確認・取得
2. 既存データのクリア（5行目以降）
3. getEventList()を呼び出してカレンダー予定を取得
4. 取得した予定をスプレッドシートに出力
5. 処理完了メッセージの表示

**データ出力形式**:

- A列: 開始日時
- B列: 終了日時
- C列: タイトル
- D列: 表示文字列

## 3. データ構造

## 4. プロパティ/変数
