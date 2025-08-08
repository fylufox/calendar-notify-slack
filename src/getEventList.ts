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
interface EventDisplay {
  start: Date;
  end: Date;
  title: string;
  preview: string;
}

export function getEventList() {
  const event_list: EventDisplay[] = [];
  const display_description_flag_string = '&lt;slack-display&gt;';
  // デフォルトカレンダーを取得
  const calendar: GoogleAppsScript.Calendar.Calendar =
    CalendarApp.getDefaultCalendar();

  // イベント一覧取得
  const today: Date = new Date();
  today.setHours(0, 0, 0, 0);
  const end_day: Date = new Date();
  end_day.setDate(today.getDate() + 21); //3 weeks later

  const events: GoogleAppsScript.Calendar.Schema.Events = Calendar.Events!.list(
    calendar.getId(),
    {
      timeMin: today.toISOString(),
      timeMax: end_day.toISOString(),
      maxResults: 100,
      singleEvents: true,
      orderBy: 'startTime',
    }
  );

  // イベント情報の取得
  if (!events.items) return;
  for (let i = 0; i < events.items.length; i++) {
    let event_allday = false;
    let event_start: Date;
    let event_end: Date;

    const event: GoogleAppsScript.Calendar.Schema.Event = events.items[i];
    const event_title: string = event.summary || '';
    const event_description: string = event.description || '';
    const event_type: string = event.eventType || '';

    // 表示対象のチェック
    if (
      event_description.match(display_description_flag_string) ||
      event_type === 'outOfOffice'
    ) {
      // *****日付処理*****
      if (event.start?.date !== undefined && event.end?.date !== undefined) {
        event_allday = true;
        event_start = new Date(event.start.date);
        event_end = new Date(event.end.date);
        event_start.setHours(0, 0, 0, 0);
        event_end.setHours(0, 0, 0, 0);
      } else if (
        event.start?.dateTime !== undefined &&
        event.end?.dateTime !== undefined
      ) {
        event_allday = false;
        event_start = new Date(event.start.dateTime || '');
        event_end = new Date(event.end.dateTime || '');

        // start, endが00:00の場合は終日イベントとして扱う
        event_allday =
          event_start.getHours() === 0 &&
          event_start.getMinutes() === 0 &&
          event_end.getHours() === 0 &&
          event_end.getMinutes() === 0;
      } else {
        console.error('Event start or end date is undefined');
        continue;
      }
      // *****日付処理 ここまで*****

      // Slack表示データの生成
      const event_display = generateSlackDisplay(
        event_title,
        event_description,
        event_start,
        event_end,
        event_allday
      );

      // イベント情報を格納
      event_list.push({
        start: event_start,
        end: event_end,
        title: event_title,
        preview: event_display,
      });
    }
  }
  return event_list;
}

function generateSlackDisplay(
  event_title: string,
  event_description: string,
  start_date: Date,
  end_date: Date,
  event_allday: boolean
): string {
  const display_end_date: Date = new Date(end_date);
  let slack_display = '';

  // 日付表示加工
  function formatDate(date: Date): string {
    // 年と月を省略し、日だけ「D日」と表記
    const d = date.getDate();
    return `${d}日`;
  }

  // 時間表示加工
  function formatTime(date: Date): string {
    const h = date.getHours();
    const min = date.getMinutes();
    if (min === 0) {
      return `${h}時`;
    } else if (min === 30) {
      return `${h}時半`;
    } else {
      return `${h}時${min}分`;
    }
  }

  // Google Calendar APIのend_dateは翌日になるため、1日引く
  if (event_allday) {
    display_end_date.setDate(display_end_date.getDate() - 1);
  }

  // カスタム表示文字列の取得
  const display_string = event_description.match(
    '&lt;slack-display&gt;.*&lt;/slack-display&gt;' // <slack-display>${カスタム表示}</slack-display>
  );
  if (display_string !== null) {
    // カスタム表示の抽出
    slack_display = display_string[0].replace(/&lt;slack-display&gt;/, '');
    slack_display = slack_display.replace(/&lt;\/slack-display&gt;/, '');

    // カスタム変数の処理はここで行う
    // `${no_data}` 日時表示を省略
    // `${title}` イベントタイトルを挿入
  } else {
    slack_display = event_title;
  }

  // 日時表示の生成
  if (event_allday) {
    // 終日イベント
    const startStr = formatDate(start_date);
    const endStr = formatDate(display_end_date);

    if (startStr === endStr) {
      // 開始日と終了日が同じ場合
      slack_display = `${startStr} ${slack_display}`;
    } else {
      // 開始日と終了日が異なる場合
      slack_display = `${startStr}から${endStr} ${slack_display}`;
    }
  } else {
    // 時間指定イベント
    const dateStr = formatDate(start_date);
    const timeStr = formatTime(start_date);
    slack_display = `${dateStr} ${timeStr} ${slack_display}`;
  }

  return slack_display.trim();
}
