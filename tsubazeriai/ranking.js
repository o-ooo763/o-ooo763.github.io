// ランキング
const recordRankingResult = (() => {
  'use strict';
  const key = 'tsubazeriai-ranking-v1', cap = 50;
  let entry = null, registered = false;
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
  const note = el('p', 'このブラウザ内の記録・上位50件');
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
  function sorted(rows) {
    rows.sort((a, b) => b.score - a.score || a.time - b.time || a.id.localeCompare(b.id));
    return rows.slice(0, cap);
  }
  function read() {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(raw)) return [];
    return sorted(raw.filter(r => r && typeof r.id === 'string' && typeof r.name === 'string' && Number.isSafeInteger(r.score) && r.score >= 0 && Number.isFinite(r.time)));
  }
  function render(message = '') {
    list.replaceChildren();
    let rows;
    try {
      rows = read();
    } catch {
      notice.textContent = 'ランキングを読み込めませんでした。';
      return;
    }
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
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!entry || registered || mode !== 'result') return;
    const nickname = name.value.trim();
    if (!nickname) {
      notice.textContent = 'ニックネームを入力してください。';
      return;
    }
    try {
      const rows = sorted([...read().filter(r => r.id !== entry.id), {...entry, name: nickname}]);
      localStorage.setItem(key, JSON.stringify(rows));
      registered = true;
      render(rows.some(r => r.id === entry.id) ? '登録しました。': '50位圏外です。');
    } catch {
      notice.textContent = '保存できませんでした。ブラウザの保存設定をご確認ください。';
    }
  });
  return function recordResult() {
    entry = {id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID(): Date.now() + '-' + Math.random(), score: peopleCount, time: Date.now()};
    registered = false;
    name.value = '';
    notice.textContent = '';
  };
})();
