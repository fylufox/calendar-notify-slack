/**
 * Copyright 2023 Google LLC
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
import { postSlackDisplay } from './postSlackDisplay';
import { getDisplayEvent } from './getDisplayEvent';
import { getEventList } from './getEventList';

function onOpen() {
  const ui = SpreadsheetApp.getUi();

  //メニュー名を決定
  const menu: GoogleAppsScript.Base.Menu = ui.createMenu('SlackDisplay');

  //メニューに実行ボタン名と関数を割り当て: その1
  menu.addItem('カレンダー読み込み', 'getDisplayList');

  //メニューに実行ボタン名と関数を割り当て: その2
  menu.addItem('表示更新', 'setSlackDisplay');

  //スプレッドシートに反映
  menu.addToUi();
}

function setSlackDisplay() {
  const sheet =
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName('DisplaySheet');
  if (!sheet) {
    throw new Error("Sheet 'DisplaySheet' not found");
  }

  let slack_display: string = getDisplayEvent(sheet);

  if (slack_display === '') {
    slack_display = sheet.getRange('B1').getValue();
  }

  postSlackDisplay(slack_display);
}

function getDisplayList() {
  const sheet =
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName('DisplaySheet');
  if (!sheet) {
    throw new Error("Sheet 'DisplaySheet' not found");
  }

  const last_row = sheet.getLastRow();
  sheet.getRange(5, 1, last_row - 3, 4).clear();

  const slack_display_base = sheet.getRange('B1').getValue();

  const event_list = getEventList(slack_display_base) || [];
  for (let i = 0; i < event_list.length; i++) {
    const event = event_list[i];
    const preview = `${slack_display_base} (${event.preview})`;
    sheet.getRange(5 + i, 1).setValue(event.start);
    sheet.getRange(5 + i, 2).setValue(event.end);
    sheet.getRange(5 + i, 3).setValue(event.title);
    sheet.getRange(5 + i, 4).setValue(preview);
  }
}
