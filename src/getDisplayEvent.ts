/**
 * Copyright 2025 Nakatani Naoya
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
export function getDisplayEvent(sheet: GoogleAppsScript.Spreadsheet.Sheet) {
  let slack_display = '';
  const today = new Date();

  // シート上のイベントデータを取得
  while (sheet.getRange(5, 1).getValue() !== '') {
    const start: Date = new Date(sheet.getRange(5, 1).getValue());
    const end: Date = new Date(sheet.getRange(5, 2).getValue());

    if (today <= end) {
      // 終了日時より前のイベント
      slack_display = sheet.getRange(5, 4).getValue();
      break;
    } else if (today <= start) {
      // 開始日時より前のイベント
      break;
    } else {
      // 不要になったイベントを削除
      sheet.deleteRow(5);
      sheet.insertRowAfter(sheet.getLastRow());
    }
  }
  return slack_display;
}
