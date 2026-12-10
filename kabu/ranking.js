'use strict';

const ranking = (() => {
  const config = KABU_RANKING_CONFIG;
  const get = id => document.getElementById(id);
  const limit = 50;
  let dialog, entry, saved = false, sending = false, resultView = false;
  let requestNumber = 0;

  function isConfigured() {
    return /^https:\/\/[^/]+\/?$/.test(config.url) && Boolean(config.publishableKey);
  }

  async function rpc(method, parameters) {
    if (!isConfigured()) throw new Error('Ranking is not configured');
    const key = config.publishableKey;
    const headers = {'apikey': key, 'Content-Type': 'application/json'};
    if (key.split('.').length === 3) headers.Authorization = 'Bearer ' + key;
    const response = await fetch(config.url.replace(/\/$/, '') + '/rest/v1/rpc/' + method, {
      method: 'POST', headers, body: JSON.stringify(parameters), cache: 'no-store'
    });
    if (!response.ok) throw new Error('Ranking API: ' + response.status);
    return response;
  }

  function setup() {
    dialog = document.createElement('dialog');
    dialog.id = 'kabuRanking';
    dialog.setAttribute('aria-labelledby', 'rankHeading');
    dialog.innerHTML = `
      <h2 id="rankHeading">ランキング TOP 50</h2>
      <p class="rank-description">全プレイヤー共通</p>
      <p id="rankCurrent"></p>
      <form id="rankForm">
        <input id="rankName" aria-label="ニックネーム" placeholder="ニックネーム"
          maxlength="20" autocomplete="nickname" required>
        <button id="rankSubmit" type="submit">登録</button>
      </form>
      <p id="rankNotice" role="status"></p>
      <ol id="rankList"></ol>
      <button id="rankClose" type="button">閉じる</button>
    `;
    document.body.append(dialog);
    get('rankClose').addEventListener('click', () => dialog.close());
    get('rankForm').addEventListener('submit', register);
  }

  function updateForm() {
    const canRegister = resultView && entry && !saved && isConfigured();
    get('rankForm').hidden = !canRegister;
    get('rankSubmit').disabled = sending;
    get('rankName').disabled = sending;
  }

  function drawRows(rows) {
    const list = get('rankList');
    list.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.className = 'rank-empty';
      empty.textContent = 'まだ記録がありません。';
      list.append(empty);
      return;
    }
    rows.slice(0, limit).forEach((row, index) => {
      const li = document.createElement('li');
      const position = document.createElement('span');
      const nickname = document.createElement('span');
      const score = document.createElement('strong');
      position.textContent = (index + 1) + '位';
      nickname.textContent = row.name;
      nickname.className = 'rank-name';
      score.textContent = row.score + '個';
      if (resultView && entry && entry.id === row.id) li.className = 'rank-own';
      li.append(position, nickname, score);
      list.append(li);
    });
  }

  async function load(message = '') {
    const request = ++requestNumber;
    const notice = get('rankNotice');
    get('rankList').replaceChildren();
    get('rankCurrent').textContent = resultView && entry ? '今回の記録：' + entry.score + '個' : '';
    updateForm();

    if (!isConfigured()) {
      notice.textContent = '共通ランキングはサーバー未接続です。現在は登録できません。';
      return;
    }
    notice.textContent = '読み込み中…';
    try {
      const response = await rpc('kabu_top_scores', {});
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error('Invalid ranking response');
      if (request !== requestNumber) return;
      drawRows(rows);
      const rank = resultView && entry ? rows.findIndex(row => row.id === entry.id) + 1 : 0;
      if (rank) get('rankCurrent').textContent += ' ／ ' + rank + '位';
      notice.textContent = message || (resultView && saved ? (rank ? '登録済みです。' : '50位圏外です。') : '');
    } catch (error) {
      if (request === requestNumber) notice.textContent = 'ランキングを読み込めませんでした。';
      console.warn(error);
    }
  }

  async function register(event) {
    event.preventDefault();
    if (!resultView || !entry || saved || sending || !isConfigured()) return;
    const name = get('rankName').value.trim();
    if (!name || name.length > 20) {
      get('rankNotice').textContent = 'ニックネームを1〜20文字で入力してください。';
      return;
    }
    const record = entry;
    sending = true;
    updateForm();
    get('rankNotice').textContent = '登録中…';
    try {
      await rpc('kabu_submit_score', {p_id: record.id, p_name: name, p_score: record.score});
      if (entry === record) {
        saved = true;
        await load('登録しました。');
      }
    } catch (error) {
      if (entry === record) get('rankNotice').textContent = '登録できませんでした。もう一度お試しください。';
      console.warn(error);
    } finally {
      sending = false;
      updateForm();
    }
  }

  return {
    record(score) {
      entry = {id: crypto.randomUUID(), score};
      saved = false;
      if (dialog) get('rankName').value = '';
    },
    show(fromResult) {
      if (!dialog) setup();
      resultView = fromResult;
      if (!dialog.open) dialog.showModal();
      load();
    }
  };
})();
