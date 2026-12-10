// ランキング
const recordRankingResult = (() => {
  'use strict';
  const endpoint = ''; // Supabase project URL
  const publicKey = ''; // Publishable or anon key only
  let entry = null, registered = false, sending = false, requestId = 0;
  function el(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const button = el('button', 'ランキング');
  button.id = 'rankButton';
  button.type = 'button';
  $('resultbtns').insertBefore(button, $('share'));
  const dialog = el('dialog');
  dialog.id = 'rankDialog';
  dialog.setAttribute('aria-labelledby', 'rankTitle');
  const heading = el('h2', 'ランキング TOP 50');
  heading.id = 'rankTitle';
  const note = el('p', '世界ランキング・上位50件');
  const current = el('p');
  const form = el('form');
  const name = el('input');
  name.placeholder = 'ニックネーム';
  name.setAttribute('aria-label', 'ニックネーム');
  name.maxLength = 20;
  name.required = true;
  name.autocomplete = 'nickname';
  const register = el('button', '登録');
  register.type = 'submit';
  form.append(name, register);
  const notice = el('p');
  notice.setAttribute('role', 'status');
  const list = el('ol');
  const close = el('button', '閉じる');
  close.type = 'button';
  close.className = 'close';
  dialog.append(heading, note, current, form, notice, list, close);
  document.body.append(dialog);
  async function rpc(name, data = {}) {
    if (!endpoint || !publicKey) throw Error('Ranking not configured');
    const response = await fetch(endpoint.replace(/\/$/, '') + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {'apikey': publicKey, 'Content-Type': 'application/json'},
      body: JSON.stringify(data),
      cache: 'no-store'
    });
    if (!response.ok) throw Error('Ranking request failed');
    return response.json();
  }
  async function render(message = '') {
    const request = ++requestId;
    form.hidden = !entry || registered;
    current.textContent = entry ? '今回の記録：' + entry.score + '人抜き' : '';
    list.replaceChildren();
    notice.textContent = 'ランキングを取得中…';
    let rows;
    try {
      rows = await rpc('tsubazeriai_top50');
      if (!Array.isArray(rows)) throw Error('Invalid ranking response');
    } catch {
      if (request === requestId) notice.textContent = (message ? message + ' ' : '') + 'ランキングを読み込めませんでした。';
      return;
    }
    if (request !== requestId) return;
    const rank = entry ? rows.findIndex(r => r.id === entry.id) + 1: 0;
    current.textContent = entry ? '今回の記録：' + entry.score + '人抜き' + (rank ? ' ／ ' + rank + '位': ''): '';
    form.hidden = !entry || registered;
    if (!rows.length) {
      const item = el('li', 'まだ記録がありません。');
      item.className = 'empty';
      list.append(item);
    }
    rows.forEach((r, i) => {
      const item = el('li');
      item.append(el('span', (i + 1) + '位'), el('span', r.name), el('strong', r.score + '人抜き'));
      if (entry && entry.id === r.id) item.className = 'current';
      list.append(item);
    });
    notice.textContent = message || (registered ? (rank ? '登録済みです。': '50位圏外です。'): '');
  }
  button.addEventListener('click', () => {
    render();
    if (!dialog.open) dialog.showModal();
  });
  close.addEventListener('click', () => dialog.close());
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!entry || registered || sending || mode !== 'result') return;
    const nickname = name.value.trim();
    if (!nickname) {
      notice.textContent = 'ニックネームを入力してください。';
      return;
    }
    const pending = entry;
    sending = true;
    register.disabled = true;
    notice.textContent = '登録中…';
    try {
      const ok = await rpc('tsubazeriai_register', {
        p_id: pending.id, p_name: nickname, p_score: pending.score
      });
      if (ok !== true) throw Error('Registration rejected');
      if (entry === pending) {
        registered = true;
        await render('登録しました。');
      }
    } catch {
      if (entry === pending) notice.textContent = '登録できませんでした。通信状況をご確認ください。';
    } finally {
      sending = false;
      register.disabled = false;
    }
  });
  return function recordResult() {
    ++requestId;
    entry = {id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID(): Date.now() + '-' + Math.random(), score: peopleCount, time: Date.now()};
    registered = false;
    name.value = '';
    notice.textContent = '';
  };
})();
