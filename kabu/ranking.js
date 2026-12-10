'use strict';

const ranking = (() => {
  const config = KABU_RANKING_CONFIG;
  const get = id => document.getElementById(id);
  const limit = 50;
  const gameId = 'kabu';
  const endpoint = config.url + '/rest/v1/game_scores';
  const headers = {apikey: config.publishableKey};
  let dialog, entry, saved = false, sending = false, resultView = false;
  let requestNumber = 0;
  let returnFocus = null;

  function isConfigured() {
    return /^https:\/\/[^/]+\/?$/.test(config.url) && Boolean(config.publishableKey);
  }

  async function read(query) {
    const response = await fetch(endpoint + '?' + query, {
      headers, cache: 'no-store'
    });
    if (!response.ok) throw new Error('Ranking API: ' + response.status);
    return response.json();
  }

  async function submit(record, name) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal'},
      body: JSON.stringify({game_id: gameId, id: record.id, name, score: record.score})
    });
    if (response.status === 409) {
      const rows = await read('game_id=eq.' + gameId + '&id=eq.' + encodeURIComponent(record.id) + '&select=id,name,score');
      if (rows.some(row => row.id === record.id && row.name === name && row.score === record.score)) return;
    }
    if (!response.ok) throw new Error('Ranking API: ' + response.status);
  }

  function setup() {
    dialog = document.createElement('div');
    dialog.id = 'kabuRankingOverlay';
    dialog.hidden = true;
    dialog.innerHTML = `
      <section id="kabuRanking" role="dialog" aria-modal="true" aria-labelledby="rankHeading">
        <h2 id="rankHeading">ランキング TOP 50</h2>
        <p class="rank-description">全プレイヤー共通・手取り額順</p>
        <p id="rankCurrent"></p>
        <form id="rankForm" hidden>
          <input id="rankName" aria-label="ニックネーム" placeholder="ニックネーム"
            maxlength="20" autocomplete="nickname" required>
          <button id="rankSubmit" type="submit">登録</button>
        </form>
        <p id="rankNotice" role="status"></p>
        <ol id="rankList"></ol>
        <button id="rankClose" type="button">閉じる</button>
      </section>
    `;
    document.body.append(dialog);
    get('rankClose').addEventListener('click', close);
    get('rankForm').addEventListener('submit', register);
    dialog.addEventListener('keydown', handleKeys);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', fitViewport);
      window.visualViewport.addEventListener('scroll', fitViewport);
    }
    window.addEventListener('resize', fitViewport);
  }

  function handleKeys(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key !== 'Tab') return;

    const controls = [...dialog.querySelectorAll('button, input')]
      .filter(element => !element.disabled && !element.closest('[hidden]'));
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function fitViewport() {
    if (!dialog || dialog.hidden) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    dialog.style.top = viewport.offsetTop + 'px';
    dialog.style.left = viewport.offsetLeft + 'px';
    dialog.style.width = viewport.width + 'px';
    dialog.style.height = viewport.height + 'px';
  }

  function close() {
    const active = document.activeElement;
    if (active && dialog.contains(active)) active.blur();
    dialog.hidden = true;
    ++requestNumber;
    get('game').inert = false;
    if (returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll: true});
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
      score.textContent = formatSales(row.score) + '円';
      if (resultView && entry && entry.id === row.id) li.className = 'rank-own';
      li.append(position, nickname, score);
      list.append(li);
    });
  }

  async function load(message = '') {
    const request = ++requestNumber;
    const notice = get('rankNotice');
    get('rankList').replaceChildren();
    get('rankCurrent').textContent = resultView && entry ? '今回の手取り額：' + formatSales(entry.score) + '円（' + formatCount(entry.score) + '個）' : '';
    updateForm();

    if (!isConfigured()) {
      notice.textContent = '共通ランキングはサーバー未接続です。現在は登録できません。';
      return;
    }
    notice.textContent = '読み込み中…';
    try {
      const rows = await read('game_id=eq.' + gameId + '&select=id,name,score&order=score.desc,created_at.asc,id.asc&limit=' + limit);
      if (!Array.isArray(rows)) throw new Error('Invalid ranking response');
      if (request !== requestNumber) return;
      drawRows(rows);
      const rank = resultView && entry ? rows.findIndex(row => row.id === entry.id) + 1 : 0;
      if (rank) get('rankCurrent').textContent += ' ／ ' + rank + '位';
      notice.textContent = resultView && saved && !rank ? (message ? message + ' ' : '') + '50位圏外です。' : message || (resultView && saved ? '登録済みです。' : '');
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
      await submit(record, name);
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
      updateForm();
      returnFocus = document.activeElement;
      if (returnFocus && returnFocus !== document.body) returnFocus.blur();
      get('game').inert = true;
      dialog.hidden = false;
      fitViewport();
      get('kabuRanking').scrollTop = 0;
      get('rankClose').focus({preventScroll: true});
      load();
    }
  };
})();
