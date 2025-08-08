# Calendar連携モジュール詳細設計

## 1. 役割

Google Calendar APIを使用してカレンダーの予定を取得し、表示対象となる予定をフィルタリングして、表示用のデータ構造に変換する役割を担う。

## 2. 関数

### 2.1 getEventList()

**概要**: Googleカレンダーから表示対象予定を取得・加工するメイン関数

**シグネチャ**:

```typescript
export function getEventList(): EventDisplay[]
```

**戻り値**:

- `EventDisplay[]`: 表示対象予定の配列

**処理フロー**:

1. 現在日時から3週間後までの期間を計算
2. Calendar Events.list APIを呼び出し
3. 取得した予定から表示対象をフィルタリング
4. 各予定に対して表示文字列を生成
5. EventDisplay配列として返却

**エラーハンドリング**:

- Calendar API呼び出し失敗時のエラーログ出力
- 予定データの不正値チェック

### 2.2 generateSlackDisplay()

**概要**: 予定情報から表示文字列を生成する内部関数

**シグネチャ**:

```typescript
function generateSlackDisplay(
  event_title: string,
  event_description: string,
  start_date: Date,
  end_date: Date,
  event_allday: boolean
): string
```

**パラメータ**:

- `event_title`: 予定タイトル
- `event_description`: 予定説明
- `start_date`: 開始日時
- `end_date`: 終了日時
- `event_allday`: 終日イベントフラグ

**戻り値**:

- `string`: フォーマット済み表示文字列

**処理内容**:

1. カスタム表示タグの解析
2. 変数置換処理（${no_data}, ${title}）
3. 日時フォーマット処理
4. 最終表示文字列の生成

## 3. データ構造

### 3.1 EventDisplay

```typescript
interface EventDisplay {
  start: Date;        // 予定開始日時
  end: Date;          // 予定終了日時
  title: string;      // 予定タイトル
  preview: string;    // 表示プレビュー
}
```

## 4. プロパティ/変数

### 4.1 モジュール内定数

### 4.2 内部変数
