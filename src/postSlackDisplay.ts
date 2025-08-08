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
export function postSlackDisplay(display_name: string) {
  const _token =
    PropertiesService.getScriptProperties().getProperty('slack_token');
  const _userId =
    PropertiesService.getScriptProperties().getProperty('slack_user');

  const profile = {
    profile: { user: _userId, real_name: display_name },
  };

  const fetchUrl = 'https://slack.com/api/users.profile.set';
  const fetchOpts: GoogleAppsScript.URL_Fetch.URLFetchRequestOptions = {
    method: 'post',
    headers: {
      'Authorization': 'Bearer ' + _token,
      'Content-Type': 'application/json; charset=utf-8',
    },
    payload: JSON.stringify(profile),
  };

  const response: GoogleAppsScript.URL_Fetch.HTTPResponse = UrlFetchApp.fetch(
    fetchUrl,
    fetchOpts
  );

  console.log('Slack API Status Code: ' + response.getResponseCode());
  console.log('Slack API Response:\n' + response.getContentText());
}
