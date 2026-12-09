'use strict';

let enemyColor = red, enemyIndex = 0;
let contactPoint = [0, 1.53, .15];
let mode = 'title';
let wins = 0, pressure = .5, swipes = 0, required = 12;
let dir = 0, lastX = 0, lastY = 0, anchor = 0, active = false, lastHit = -10;
let shake = 0, beat = 0, elapsed = 0, phase = 0;
let particles = [];

let t0 = performance.now();
let W = 0, H = 0, dpr = 1, vp;
const $ = id => document.getElementById(id);
function resize() {
  dpr = Math.min(1.7, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  canvas.width = fx.width = Math.round(W * dpr);
  canvas.height = fx.height = Math.round(H * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  if (fallback) fallback.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
addEventListener('resize', resize);
resize();
function setHint(play = true, musou = false) {
  const h = $('hint');
  if (!h) return;
  if (musou) {
    h.innerHTML = '<div id="arrows">／　＼</div><b>刀をスライドして折る</b><small>時間内に何本折れるか挑戦せよ</small>';
    h.style.display = 'block';
  } else if (play) {
    h.innerHTML = '<div id="arrows">‹　›</div><b>左右に素早くスライド</b><small>往復して敵を押し返せ</small>';
    h.style.display = 'block';
  } else {
    h.style.display = 'none';
  }
}
let roundLimit = 11;
let assistAt = Infinity, assistStart = -1;
let assistJoined = false, assistSide = -1, assistCount = 0;
let assistWaves = [], assistArrived = 0;
let cutPlayed = false, lossReason = '';
let peopleCount = 0, assistKillsTotal = 0, roundAssistKills = 0;

let musouStart = -1, musouTargets = [], musouDebris = [];
let musouBroken = 0, musouDone = false, musouEndAt = Infinity;
let musouDuration = 0, musouBonus = 0, musouGeneration = 0;

let slashFx = [];
let assistCombo = false, bonusAfterCombo = 0;
let comboAngles = [], comboHits = 0, parryPlayed = false;

function comboSlash(angle) {
  const dx = Math.cos(angle), dy = -Math.sin(angle), cx = W * .5, cy = H * .49, L = Math.min(W, H) * .47;
  slashFx.push({x1: cx - dx * L, y1: cy - dy * L, x2: cx + dx * L, y2: cy + dy * L, life: .27, max: .27});
  comboCutSound();
  shake = .15;
}
function comboPose(angle, progress, wide) {
  const dx = Math.cos(angle), dy = Math.sin(angle), f = clamp(progress, 0, 1), s = 2 * f - 1;
  const a = angle + Math.PI * (.83 - 1.35 * f);
  return {h: vec3(dx * s * .27 * wide, 1.52 + dy * s * .29, .37 - .09 * Math.sin(f * Math.PI)), d: normalizeVector([Math.cos(a) * .91, Math.sin(a) * .91, -.42])};
}
function makeAssistWaves(count) {
  if (!count) return [];

  const waveCount = Math.min(3, count);
  const waves = [];
  let firstSword = 0;
  let delay = 0;

  for (let i = 0; i < waveCount; i++) {
    const size = i === 0 ? 1 : Math.floor((count - firstSword) / (waveCount - i));
    const angle = waveCount === 1 ? 1.15 : [-1.48, 1.48, 0][i];

    waves.push({first: firstSword, size, delay, angle, joined: false});
    firstSword += size;
    delay += 1.0 + Math.random() * .4;
  }
  return waves;
}

function additionalSwipes(base, size) {
  return Math.max(4, Math.ceil(base * .22)) + 2 * (size - 1);
}
function tickAssist() {
  if (assistStart < 0 || elapsed >= roundLimit) return;
  for (const wave of assistWaves) {
    if (wave.joined || elapsed - assistStart < wave.delay + .26) continue;
    wave.joined = true;
    assistArrived += wave.size;
    required += additionalSwipes(Math.min(30, 9 + wins * 2), wave.size);
    shake = .22;
    beat = 1;
    queueSparks(34);
    assistClang();
    $('assistNotice').classList.add('on');
  }
  assistJoined = assistCount > 0 && assistArrived === assistCount;
}
function spawnAutoSlash(n = 1, hitPoint = null) {
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2, dx = Math.cos(angle), dy = Math.sin(angle), L = Math.hypot(W, H) * (.42 + Math.random() * .17);
    const cx = hitPoint ? hitPoint[0] * .72 + W * .5 * .28: W * (.3 + Math.random() * .4), cy = hitPoint ? hitPoint[1] * .72 + H * .5 * .28: H * (.3 + Math.random() * .4);
    slashFx.push({x1: cx - dx * L, y1: cy - dy * L, x2: cx + dx * L, y2: cy + dy * L, life: .26, max: .26, musou: true});
  }
  if (slashFx.length > 36) slashFx.splice(0, slashFx.length - 36);
}
function drawMusouSlash(s, f) {
  const age = 1 - f, dx = s.x2 - s.x1, dy = s.y2 - s.y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const travel = clamp(age / .20, 0, 1), end = Math.max(.035, 1 - Math.pow(1 - travel, 3));
  const opacity = Math.pow(f, .82), width = 3.8 * (.58 + .42 * f), ex = s.x1 + dx * end, ey = s.y1 + dy * end;
  const g = ctx.createLinearGradient(s.x1, s.y1, ex, ey);
  g.addColorStop(0, 'rgba(185,215,255,0)');
  g.addColorStop(.17, `rgba(211,229,255,${opacity*.65})`);
  g.addColorStop(.53, `rgba(255,255,255,${opacity})`);
  g.addColorStop(.86, `rgba(239,247,255,${opacity*.83})`);
  g.addColorStop(1, 'rgba(220,238,255,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(153,191,255,${opacity*.16})`;
  ctx.lineWidth = width * 2.8;
  ctx.shadowColor = '#d6e9ff';
  ctx.shadowBlur = 9 * opacity;
  ctx.beginPath();
  ctx.moveTo(s.x1, s.y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.shadowBlur = 3 * opacity;
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let j = 0; j <= 16; j++) {
    const u = j / 16, half = width * .5 * Math.pow(Math.sin(Math.PI * u), .65);
    const x = s.x1 + dx * end * u + nx * half, y = s.y1 + dy * end * u + ny * half;
    if (j === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let j = 16; j >= 0; j--) {
    const u = j / 16, half = width * .5 * Math.pow(Math.sin(Math.PI * u), .65);
    ctx.lineTo(s.x1 + dx * end * u - nx * half, s.y1 + dy * end * u - ny * half);
  }
  ctx.closePath();
  ctx.fill();
  if (age < .28) {
    const hx = s.x1 + dx * end * .91, hy = s.y1 + dy * end * .91;
    const r = 5 + 7 * (1 - age / .28);
    const flare = ctx.createRadialGradient(hx, hy, 0, hx, hy, r);
    flare.addColorStop(0, `rgba(255,255,255,${opacity*.65})`);
    flare.addColorStop(.25, `rgba(205,228,255,${opacity*.25})`);
    flare.addColorStop(1, 'rgba(150,190,255,0)');
    ctx.fillStyle = flare;
    ctx.fillRect(hx - r, hy - r, r * 2, r * 2);
  }
  ctx.restore();
}
const musouPoses = [
  {h: [-.50, 1.12, .18], d: [.30, .95, -.02]},
  {h: [.50, 1.12, .18], d: [-.30, .95, -.02]},
  {h: [-.58, 1.46, .18], d: [.99, .10, 0]},
  {h: [.58, 1.46, .18], d: [-.99, .10, 0]},
  {h: [-.48, 1.80, .20], d: [.76, -.65, 0]},
  {h: [.48, 1.80, .20], d: [-.76, -.65, 0]},
  {h: [-.18, 1.06, .18], d: [0, .99, -.02]},
  {h: [.18, 1.86, .20], d: [0, -.99, 0]},
  {h: [-.58, 1.26, .18], d: [.62, .78, 0]},
  {h: [.58, 1.26, .18], d: [-.62, .78, 0]},
  {h: [-.30, 1.72, .20], d: [.92, -.38, 0]},
  {h: [.30, 1.72, .20], d: [-.92, -.38, 0]}
];
function newMusouTarget(i, refresh = false) {
  const live = (typeof musouTargets !== 'undefined' && Array.isArray(musouTargets)) ? musouTargets.filter(t => t && !t.broken): [];
  let best = null, bestScore = -1;
  for (let tries = 0; tries < 20; tries++) {
    const p = musouPoses[Math.floor(Math.random() * musouPoses.length)];
    const j = (Math.random() - .5) * .12, k = (Math.random() - .5) * .12;
    const h = vec3(p.h[0] + j, p.h[1] + k, p.h[2] + Math.random() * .08);
    const d = normalizeVector([p.d[0] + (Math.random() - .5) * .24, p.d[1] + (Math.random() - .5) * .24, p.d[2] + (Math.random() - .5) * .04]);
    let score = Math.random() * .08;
    for (const t of live) {
      const align = Math.abs(dot(d, t.d));
      score += Math.max(0, .88 - align) * 2.2;
      score += Math.min(.42, Math.hypot(h[0] - t.h[0], h[1] - t.h[1])) * .7;
    }
    if (score > bestScore) {
      bestScore = score;
      best = {h, d, broken: false, seg: null};
    }
    if (live.length && bestScore > 2.2) break;
  }
  return best || {h: vec3(0, 1.5, .2), d: normalizeVector([1, 0, 0]), broken: false, seg: null};
}
function enterMusou(bonus) {
  musouBonus = bonus;
  musouDuration = 5 + musouBonus;
  musouEndAt = performance.now() + musouDuration * 1000;
  mode = 'musou';
  phase = 0;
  dir = 0;
  musouBroken = 0;
  musouDone = false;
  musouGeneration = 1;
  musouStart = elapsed;
  slashFx.length = 0;
  pauseGrind();
  $('assistNotice').classList.remove('on');
  $('musouNotice').classList.add('on');
  setHint(false, true);
  musouDebris.length = 0;
  musouTargets = Array.from({length: assistCount}, (_, i) => newMusouTarget(i));
  updateHud();
}
function musouRemaining(now = performance.now()) {
  return Math.max(0, (musouEndAt - now) / 1000);
}
function finishMusou() {
  if (mode !== 'musou') return;
  musouDone = true;
  assistJoined = false;
  $('musouNotice').classList.remove('on');
  $('flash').style.opacity = 0;
  startRound();
}
function drawSpeedLines(time) {
  const cx = W * .5, cy = H * .49;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996323, dx = Math.cos(a), dy = Math.sin(a), edge = Math.min(W * .5 / Math.max(.001, Math.abs(dx)), H * .51 / Math.max(.001, Math.abs(dy)));
    const f = (time * (1.25 + (i % 7) * .19) + i * .61803399) % 1;
    const out = edge * (.68 + f * .54), inn = Math.max(edge * .40, out - edge * (.13 + (i % 5) * .035));
    const fade = Math.sin(Math.PI * f);
    const g = ctx.createLinearGradient(cx + dx * inn, cy + dy * inn, cx + dx * out, cy + dy * out);
    g.addColorStop(0, 'rgba(255,245,210,0)');
    g.addColorStop(.64, `rgba(255,237,194,${fade*.24})`);
    g.addColorStop(1, `rgba(255,255,245,${fade*.72})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = .7 + (i % 4) * .5;
    ctx.beginPath();
    ctx.moveTo(cx + dx * inn, cy + dy * inn);
    ctx.lineTo(cx + dx * out, cy + dy * out);
    ctx.stroke();
  }
  ctx.restore();
}

function breakMusouTarget(i, p, f = .5) {
  const mt = musouTargets[i];
  if (mode !== 'musou' || !mt || mt.broken) return;
  if (musouRemaining() <= 0) {
    finishMusou();
    return;
  }
  mt.broken = true;
  mt.brokenAt = phase;
  mt.breakIndex = breakFractions.reduce((best, v, k) => Math.abs(v - f) < Math.abs(breakFractions[best] - f) ? k: best, 0);
  const h = mt.drawH || mt.h;
  mt.breakH = h.slice();
  musouDebris.push(mt);
  musouTargets[i] = newMusouTarget(i, true);
  if (p) {
    const old = visibleContact;
    visibleContact = p;
    sparks(26);
    visibleContact = old;
  }
  musouBroken++;
  assistKillsTotal++;
  peopleCount++;
  spawnAutoSlash(1, p);
  shake = .12;
  beat = 1;
  playMusouCut();
  updateHud();
}
function playMusouCut() {
  if (!sound) return;
  const ready = loadExtra(), token = extraToken;
  if (ready) ready.then(b => {
    if (b && sound && token === extraToken && mode === 'musou') {
      const n = source(b[2], false, .8);
      n.start();
    }
  });
}

function edgeCross(a, b, c, d) {
  let u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]], q = [c[0] - a[0], c[1] - a[1]], det = u[0] * v[1] - u[1] * v[0];
  if (Math.abs(det) < 1e-8) return null;
  let t = (q[0] * v[1] - q[1] * v[0]) / det, k = (q[0] * u[1] - q[1] * u[0]) / det;
  return t >= 0 && t <= 1 && k >= 0 && k <= 1 ? [a[0] + t * u[0], a[1] + t * u[1]]: null;
}
function segDist(p, a, b) {
  let vx = b[0] - a[0], vy = b[1] - a[1], wx = p[0] - a[0], wy = p[1] - a[1], c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  let c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(p[0] - b[0], p[1] - b[1]);
  let t = c1 / c2, px = a[0] + t * vx, py = a[1] + t * vy;
  return Math.hypot(p[0] - px, p[1] - py)
}
function project(p) {
  let x = p[0], y = p[1], z = p[2], m = vp, w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * W * .5 + W * .5, H * .5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * H * .5]
}
let sparkFlash = 0, sparkOrigin = [0, 0], sparkClock = 0, pendingSparks = 0, visibleContact = null, lastOutcome = '', sparkBursting = false;
function queueSparks(n = 16) {
  pendingSparks = Math.min(56, pendingSparks + n)
}
function sparks(n = 16) {
  if (!visibleContact) return;
  let p = visibleContact;
  sparkOrigin = p;
  sparkFlash = Math.min(1, sparkFlash + .62);
  let scale = Math.max(.65, Math.min(1.5, H / 700));
  for (let i = 0; i < n; i++) {
    let a = (Math.random() < .78 ? (Math.random() - .5) * 2.6: Math.random() * 6.283), v = (75 + Math.pow(Math.random(), .65) * 530) * scale, life = .12 + Math.random() * .48;
    particles.push({x: p[0] + (Math.random() - .5) * 1.8, y: p[1] + (Math.random() - .5) * 1.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 45 * scale, life, max: life, size: .4 + Math.random() * 1.15, drag: 1 + Math.random() * 2})
  }
  if (particles.length > 360) particles.splice(0, particles.length - 360)
}
function updateHud() {
  $('round').textContent = mode === 'musou' ? '無双斬り': `第 ${wins+1} 戦`;
  $('wins').textContent = `${peopleCount} 人抜き`;
  $('counter').textContent = mode === 'musou' ? `無双撃破 ${musouBroken} 人` : `${Math.min(swipes,required)} / ${required} スライド`;
  $('timebox').textContent = mode === 'musou' ? `残り ${musouRemaining().toFixed(1)} 秒`: `残り ${Math.max(0,roundLimit-elapsed).toFixed(1)} 秒`;
  $('timebox').classList.toggle('urgent', mode === 'musou' ? musouRemaining() <= 2: roundLimit - elapsed <= 2)
}
function startGame() {
  resetShareImage();
  dragPointer = null;
  keydir = 0;
  t0 = performance.now();
  stopGrind();
  stopFinish();
  initAudio();
  wins = 0;
  peopleCount = 0;
  assistKillsTotal = 0;
  roundAssistKills = 0;
  lastOutcome = '';
  startRound();
  $('overlay').classList.remove('result-loss');
  $('overlay').style.display = 'none';
  $('hud').style.display = 'block';
  setHint(true, false);
  $('resultbtns').style.display = 'none';
  startAmbience();
}
function startRound() {
  stopGrind();
  particles.length = 0;
  sparkFlash = 0;
  pendingSparks = 0;
  sparkClock = 0;
  roundSoundPlayed = false;
  mode = 'play';
  pressure = .5;
  swipes = 0;
  required = Math.min(30, 9 + wins * 2);
  roundLimit = Math.max(7, 13 - wins * .6);
  if (wins === 2) {
    assistCount = 1;
  } else if (wins >= 4 || (wins === 3 && Math.random() < .45)) {
    assistCount = 1 + Math.floor(Math.random() * 10);
  } else {
    assistCount = 0;
  }
  assistAt = assistCount ? roundLimit * (.08 + Math.random() * .14): Infinity;
  assistStart = -1;
  assistJoined = false;
  assistWaves = makeAssistWaves(assistCount);
  assistArrived = 0;
  assistSide = Math.random() < .5 ? -1: 1;
  cutPlayed = false;
  lossReason = '';
  roundAssistKills = 0;
  assistCombo = false;
  bonusAfterCombo = 0;
  comboAngles = [];
  comboHits = 0;
  parryPlayed = false;
  musouStart = -1;
  musouTargets = [];
  musouDebris.length = 0;
  musouBroken = 0;
  musouDone = false;
  slashFx.length = 0;
  $('assistNotice').classList.remove('on');
  $('musouNotice').classList.remove('on');
  setHint(true, false);
  elapsed = 0;
  dir = 0;
  active = false;
  lastHit = -10;
  enemyIndex = wins % 4;
  enemyColor = [
    [.23, .055, .035],
    [.10, .19, .17],
    [.16, .13, .25],
    [.35, .24, .10]
  ][enemyIndex];
  updateHud();
  lastOutcome = '';
  playImpactCue();
  queueSparks(20);
}
function winRound(fromMusou = false) {
  assistCombo = !fromMusou && assistJoined && assistCount > 0;
  comboHits = 0;
  const first = Math.floor(Math.random() * 8);
  comboAngles = [first * Math.PI / 4, (first + ([3, 4, 5][Math.floor(Math.random() * 3)])) * Math.PI / 4];
  $('assistNotice').classList.remove('on');
  $('musouNotice').classList.remove('on');
  const extra = fromMusou ? 0: (assistJoined ? assistCount: 0);
  roundAssistKills = fromMusou ? musouBroken: extra;
  peopleCount += 1 + extra;
  assistKillsTotal += extra;
  wins++;
  lastOutcome = 'won';
  mode = 'won';
  phase = 0;
  active = false;
  shake = .04;
  parryPlayed = false;
  stopGrind();
  $('flash').textContent = '勝利';
  $('flash').style.opacity = 0;
  $('wins').textContent = `${peopleCount} 人抜き`;
  setHint(false, false)
}
function loseRound() {
  $('assistNotice').classList.remove('on');
  $('musouNotice').classList.remove('on');
  lastOutcome = 'lost';
  mode = 'lost';
  phase = 0;
  active = false;
  shake = .3;
  clang(1);
  $('flash').textContent = '敗北';
  $('flash').style.opacity = 0;
  setHint(false, false)
}
function showResult() {
  particles.length = 0;
  sparkFlash = 0;
  pendingSparks = 0;
  slashFx.length = 0;
  mode = 'result';
  $('flash').style.opacity = 0;
  $('hud').style.display = 'none';
  $('overlay').style.display = 'flex';
  $('overlay').classList.toggle('result-loss', lastOutcome === 'lost');
  $('heading').textContent = `${peopleCount} 人抜き`;
  $('desc').textContent = `助太刀を切った人数：${assistKillsTotal}人`;
  $('start').textContent = 'もう一度';
  $('resultbtns').style.display = 'flex';
  recordRankingResult();
  shareCapturePending = true;
  $('share').disabled = true;
}
function showTitle() {
  resetShareImage();
  stopGrind();
  stopFinish();
  $('assistNotice').classList.remove('on');
  $('musouNotice').classList.remove('on');
  mode = 'title';
  lastOutcome = '';
  $('overlay').classList.remove('result-loss');
  $('heading').textContent = '鍔迫り合い';
  $('desc').innerHTML = '制限時間内に左右の連続スライドで敵を押し返せ。';
  $('start').textContent = 'いざ、勝負';
  $('resultbtns').style.display = 'none';
  $('overlay').style.display = 'flex';
  $('hud').style.display = 'none';
  setHint(false, false)
}
$('start').onclick = () => {
  try {
    startGame();
  } catch (error) {
    reportGameError(error);
  }
};

function reportGameError(error) {
  console.error(error);
  mode = 'error';
  stopExtra();
  const notice = $('error');
  notice.textContent = 'ゲーム処理エラー：' + (error.message || String(error));
  notice.style.display = 'grid';
  notice.style.cursor = 'pointer';
  notice.onclick = () => location.reload();
}
$('back').onclick = showTitle;
$('sound').onclick = () => {
  sound = !sound;
  $('sound').textContent = '音 ' + (sound ? 'ON': 'OFF');
  if (sound) {
    initAudio();
    startAmbience()
  } else {
    stopGrind();
    stopFinish();
    stopExtra()
  }
};
// リザルトの描画が終わったフレームで共有用の画像を作る。
const shareBackground = new Image();
shareBackground.src = 'assets/background.jpg';
let shareCapturePending = false;
let shareFile = null, shareImageUrl = '', shareVersion = 0;
let shareMessage = '';
const shareDialog = document.createElement('dialog');
shareDialog.id = 'shareDialog';
shareDialog.style.cssText = [
  'width:min(92vw,440px)',
  'max-height:85dvh',
  'overflow:auto',
  'touch-action:pan-y',
  'background:#1c1a16',
  'color:#f5eee2',
  'border:1px solid #b89c65',
  'border-radius:8px',
  'padding:18px',
  'text-align:center'
].join(';');
shareDialog.innerHTML = [
  '<h2>画像付きでポスト</h2>',
  '<p>画像と投稿文を保存・コピーして、Xの投稿画面に貼り付けてください。</p>',
  '<img alt="鍔迫り合いのリザルト" style="display:block;max-width:100%;max-height:28vh;margin:0 auto 12px">',
  '<div style="display:grid;gap:8px">',
  '<a id="saveShareImage" download="tsubazeriai-result.png" style="color:#f5e7cf;border:1px solid #b89c65;padding:12px;border-radius:4px">画像を保存</a>',
  '<button id="copyShareImage">画像をコピー</button>',
  '<button id="copyShareText">投稿文をコピー</button>',
  '<textarea id="shareText" readonly rows="4" style="width:100%;font:14px system-ui;touch-action:manipulation"></textarea>',
  '<a href="https://x.com/compose/post" target="_blank" rel="noopener noreferrer" style="color:#f5e7cf">Xを開く（画像を添付）</a>',
  '<p id="shareStatus" role="status" style="margin:0;font-size:13px"></p>',
  '<button id="closeShareDialog">閉じる</button>',
  '</div>'
].join('');
document.body.append(shareDialog);

function resetShareImage() {
  shareVersion++;
  shareCapturePending = false;
  shareFile = null;
  if (shareImageUrl) URL.revokeObjectURL(shareImageUrl);
  shareImageUrl = '';
  if (shareDialog.open) shareDialog.close();
  $('share').disabled = false;
}

function captureShareImage() {
  shareCapturePending = false;
  const version = ++shareVersion;
  const url = location.protocol.startsWith('http') ? location.origin + location.pathname : '';
  shareMessage = `鍔迫り合いで ${peopleCount}人抜き！ 助太刀斬り${assistKillsTotal}人！ #鍔迫り合い #ブラウザゲーム` + (url ? '\n' + url : '');
  const image = document.createElement('canvas');
  const scale = Math.min(1080 / W, 1440 / H, 2);
  image.width = Math.max(1, Math.round(W * scale));
  image.height = Math.max(1, Math.round(H * scale));
  const imageCtx = image.getContext('2d');
  if (!imageCtx) {
    $('share').disabled = false;
    return;
  }
  const width = image.width, height = image.height;
  imageCtx.fillStyle = '#151714';
  imageCtx.fillRect(0, 0, width, height);
  if (shareBackground.complete && shareBackground.naturalWidth) {
    const ratio = Math.max(width / shareBackground.naturalWidth, height / shareBackground.naturalHeight);
    const backgroundWidth = shareBackground.naturalWidth * ratio, backgroundHeight = shareBackground.naturalHeight * ratio;
    imageCtx.drawImage(shareBackground, (width - backgroundWidth) / 2, (height - backgroundHeight) / 2, backgroundWidth, backgroundHeight);
  }
  // WebGLの描画バッファが消える前に同じフレーム内で合成する。
  imageCtx.drawImage(canvas, 0, 0, width, height);
  imageCtx.drawImage(fx, 0, 0, width, height);
  const shade = imageCtx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, '#080806e8');
  shade.addColorStop(.43, '#08080640');
  shade.addColorStop(1, '#080806c0');
  imageCtx.fillStyle = shade;
  imageCtx.fillRect(0, 0, width, height);
  const size = Math.min(width, height);
  imageCtx.textAlign = 'center';
  imageCtx.textBaseline = 'middle';
  imageCtx.shadowColor = '#000';
  imageCtx.shadowBlur = size * .025;
  imageCtx.fillStyle = '#e9d5aa';
  imageCtx.font = `bold ${Math.round(size * .056)}px serif`;
  imageCtx.fillText('鍔迫り合い', width / 2, height * .09, width * .92);
  imageCtx.fillStyle = '#fff2dc';
  imageCtx.font = `bold ${Math.round(size * .13)}px serif`;
  imageCtx.fillText(`${peopleCount} 人抜き`, width / 2, height * .20, width * .92);
  imageCtx.font = `${Math.round(size * .045)}px sans-serif`;
  imageCtx.fillText(`助太刀を切った人数：${assistKillsTotal}人`, width / 2, height * .31, width * .92);
  if (url) {
    imageCtx.font = `${Math.round(size * .032)}px sans-serif`;
    imageCtx.fillText(url.split('://').pop(), width / 2, height * .94, width * .92);
  }
  image.toBlob(blob => {
    if (version !== shareVersion || mode !== 'result') return;
    if (blob) {
      shareFile = new File([blob], 'tsubazeriai-result.png', {type: 'image/png'});
      shareImageUrl = URL.createObjectURL(blob);
    }
    $('share').disabled = false;
  }, 'image/png');
}

function openShareDialog() {
  if (!shareFile) {
    alert('リザルト画像を作成できませんでした。');
    return;
  }
  shareDialog.querySelector('img').src = shareImageUrl;
  $('saveShareImage').href = shareImageUrl;
  $('shareText').value = shareMessage;
  $('shareStatus').textContent = '';
  if (!shareDialog.open) shareDialog.showModal();
}

$('share').onclick = async () => {
  if (!shareFile) {
    openShareDialog();
    return;
  }
  const data = {files: [shareFile], text: shareMessage};
  try {
    if (navigator.share && navigator.canShare && navigator.canShare(data)) {
      await navigator.share(data);
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
  openShareDialog();
};

$('copyShareImage').onclick = async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({'image/png': shareFile})]);
    $('shareStatus').textContent = '画像をコピーしました。';
  } catch {
    $('shareStatus').textContent = '画像コピーに対応していません。画像を保存してください。';
  }
};

$('copyShareText').onclick = async () => {
  try {
    await navigator.clipboard.writeText(shareMessage);
    $('shareStatus').textContent = '投稿文をコピーしました。';
  } catch {
    $('shareText').focus();
    $('shareText').select();
    $('shareStatus').textContent = '選択した投稿文をコピーしてください。';
  }
};
$('closeShareDialog').onclick = () => shareDialog.close();
function registerSwipe() {
  if (mode !== 'play' || elapsed - lastHit < .032) return;
  if (elapsed + Math.max(0, (performance.now() - t0) / 1000) >= roundLimit) {
    lossReason = 'time';
    loseRound();
    return
  }
  lastHit = elapsed;
  swipes = Math.min(swipes + 1, required);
  pressure = clamp(.5 + .5 * (swipes / required - elapsed / roundLimit), 0, 1);
  shake = .11;
  beat = 1;
  queueSparks();
  updateHud();
  if (swipes >= required) {
    if (assistCount && !assistJoined) {
      if (assistStart < 0) assistStart = elapsed;
    } else {
      const remaining = Math.max(0, roundLimit - elapsed - Math.max(0, (performance.now() - t0) / 1000));
      bonusAfterCombo = assistJoined && assistCount >= 5 && remaining >= 1 ? remaining: 0;
      winRound(false)
    }
  }
}
let dragPointer = null;
function pointerXY(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) * W / Math.max(1, r.width), (e.clientY - r.top) * H / Math.max(1, r.height)];
}
function swipeBlade(a, b) {
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) return;
  for (let i = 0; i < musouTargets.length && mode === 'musou'; i++) {
    const mt = musouTargets[i];
    if (mt.broken || !mt.seg) continue;
    const [c, d] = mt.seg;
    const p = edgeCross(a, b, c, d);
    const tolerance = Math.max(15, Math.min(26, W * .04));
    if (p || Math.min(segDist(a, c, d), segDist(b, c, d), segDist(c, a, b), segDist(d, a, b)) <= tolerance) {
      const q = p || b;
      let u = d[0] - c[0], v = d[1] - c[1], f = clamp(((q[0] - c[0]) * u + (q[1] - c[1]) * v) / Math.max(1, u * u + v * v), .12, .88);
      breakMusouTarget(i, [c[0] + f * u, c[1] + f * v], f);
    }
  }
}
canvas.addEventListener('pointerdown', e => {
  if (!['play', 'musou'].includes(mode) || dragPointer !== null) return;
  initAudio();
  dragPointer = e.pointerId;
  active = true;
  [lastX, lastY] = pointerXY(e);
  anchor = lastX;
  dir = 0;
  try {
    canvas.setPointerCapture(e.pointerId)
  } catch (_) {
  }
  e.preventDefault()
});
canvas.addEventListener('pointermove', e => {
  if (!active || e.pointerId !== dragPointer || !['play', 'musou'].includes(mode)) return;
  const events = e.getCoalescedEvents?.() || [];
  for (const ev of events.length ? events: [e]) {
    let [x, y] = pointerXY(ev), threshold = Math.max(12, Math.min(34, W * .045));
    if (mode === 'play') {
      if (dir === 0) {
        if (Math.abs(x - anchor) >= threshold) {
          dir = Math.sign(x - anchor);
          registerSwipe();
          anchor = x;
        }
      } else if ((x - anchor) * dir > 0) {
        anchor = x;
      } else if ((anchor - x) * dir >= threshold) {
        dir = -dir;
        anchor = x;
        registerSwipe();
      }
    } else if (mode === 'musou') {
      swipeBlade([lastX, lastY], [x, y]);
    }
    lastX = x;
    lastY = y;
  }
  e.preventDefault()
});
function end(e) {
  if (e.pointerId !== dragPointer) return;
  if (e.type === 'pointerup' && mode === 'musou' && active) swipeBlade([lastX, lastY], pointerXY(e));
  dragPointer = null;
  active = false;
  dir = 0;
}
canvas.addEventListener('pointerup', end);
canvas.addEventListener('pointercancel', end);
canvas.addEventListener('lostpointercapture', end);
let keydir = 0;
addEventListener('keydown', e => {
  if (mode === 'play' && ['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
    e.preventDefault();
    let k = ['ArrowLeft', 'a', 'A'].includes(e.key) ? -1: 1;
    if (k !== keydir && !e.repeat) {
      keydir = k;
      registerSwipe()
    }
  }
});
function updateGame(now, realDt) {
  if (mode === 'play') {
    elapsed += realDt;
    if (assistStart < 0 && elapsed >= assistAt) assistStart = elapsed;
    if (assistStart >= 0 && !assistJoined) tickAssist();
    if (assistStart >= 0) {
      const latest = assistWaves.filter(w => w.joined).at(-1);
      if (latest && elapsed - assistStart > latest.delay + .91) $('assistNotice').classList.remove('on');
    }
    pressure = clamp(.5 + .5 * (swipes / required - elapsed / roundLimit), 0, 1);
    if (elapsed >= roundLimit) {
      pressure = 0;
      lossReason = 'time';
      loseRound()
    }
    updateHud()
  } else if (mode === 'musou') {
    if (musouRemaining(now) <= 0) {
      finishMusou();
    } else {
      pressure = musouRemaining(now) / musouDuration;
      musouDebris = musouDebris.filter(mt => phase - mt.brokenAt < .62);
      updateHud();
    }
  } else if (mode === 'won' && phase > (assistCombo ? 2.58: 1.83)) {
    $('flash').style.opacity = 0;
    if (bonusAfterCombo > 0) {
      const bonus = bonusAfterCombo;
      bonusAfterCombo = 0;
      enterMusou(bonus);
    } else {
      startRound();
      $('hint').style.display = 'block'
    }
  } else if (mode === 'lost' && phase > 1.55) showResult();
}

function animate(now) {
  const realDt = Math.max(0, (now - t0) / 1000);
  const dt = Math.min(.05, realDt);
  t0 = now;
  phase += (['won', 'lost'].includes(mode) ? Math.min(.12, realDt): dt);
  let t = now / 1000;
  tickAmbience();
  updateGame(now, realDt);
  shake = Math.max(0, shake - dt * 1.9);
  beat = Math.max(0, beat - dt * 5);
  let sway = Math.sin(t * 2.2) * .004;
  let sh = shake * (Math.random() - .5) * .025;
  let won = mode === 'won' ? Math.min(1, phase * 1.6): 0;
  let lost = mode === 'lost' ? Math.min(1, phase * 1.5): 0;
  let resultLost = mode === 'result' && lastOutcome === 'lost';
  let push = (pressure - .5) * .20;
  let aspect = W / H;
  let fov = aspect < .85 ? 1.03: .83;
  let resultDistance = Math.max(.48, 1.26 / (2 * Math.tan(fov / 2) * aspect));
  let eye;
  if (resultLost) {
    eye = [0, 1.55, .24 + resultDistance];
  } else if (mode === 'musou') {
    eye = [0, 1.56, Math.max(1.36, .18 + 1.55 / (2 * Math.tan(fov / 2) * aspect))];
  } else {
    eye = [sh + sway, 1.79 + sh, 1.05 - lost * .12];
  }
  vp = multiplyMatrices(perspectiveMatrix(fov, aspect, .045, 80), viewMatrix(eye, resultLost ? [0, 1.55, .24]: mode === 'musou' ? [0, 1.52, .18]: [0, 1.55, .09]));
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(U.VP, false, vp);
  gl.uniform3fv(U.Eye, eye);
  // 刀の根元から約3分の1の位置で刃を交差させる。
  let tremor = beat * Math.sin(t * 43) * .023;
  let lean = (pressure - .5) * .18 + tremor;
  contactPoint = [Math.sin(t * 3) * .006 + sh, 1.56 + lean * .14, .16 - push];
  let pd = normalizeVector([.38 + lean, .81, -.44]), ed = normalizeVector([-.33 + lean, .83, .45]);
  let plane = normalizeVector(cross(pd, ed));
  if (dot(plane, sub(eye, contactPoint)) < 0) plane = mul(plane, -1);
  const section = [[-.50, .18], [-.45, .48], [.18, .42], [.50, 0], [.18, -.42], [-.45, -.48], [-.50, -.18]];
  function clearance(axis, toward) {
    let x = normalizeVector(cross(axis, [0, 0, 1])), z = cross(x, axis), best = 0;
    for (let i = 0; i <= 96; i++) {
      let t = i / 96, l = .043 + .732 * t;
      if (Math.abs(l - .17) > .067) continue;
      let w = 1 - .15 * t, c = .48 * t * t, point = Math.max(.004, Math.min(1, (1 - t) / .085)), shift = (1 - point) * - .28;
      for (let [u, v] of section) {
        let q = add(mul(x, .032 * (u * w * point + c + shift)), mul(z, .0065 * v * Math.sqrt(point) * w));
        best = Math.max(best, dot(q, toward));
      }
    }
    return best + .0002;
  }
  let ph = add(add(contactPoint, mul(pd, -.17)), mul(plane, clearance(pd, mul(plane, -1))));
  let eh = add(add(contactPoint, mul(ed, -.17)), mul(plane, -clearance(ed, plane)));
  function edgeOutline(h, d) {
    let x = normalizeVector(cross(d, [0, 0, 1])), z = cross(x, d), out = [];
    for (let i = 0; i <= 96; i++) {
      let t = i / 96, l = .043 + .732 * t, w = 1 - .15 * t, c = .48 * t * t, pt = Math.max(.004, Math.min(1, (1 - t) / .085)), shift = (1 - pt) * - .28;
      let pts = fallback ? [[-.5, 0], [.5, 0]]: section;
      let ring = pts.map(([u, v]) => project(add(add(add(h, mul(d, l)), mul(x, .032 * (u * w * pt + c + shift))), mul(z, .0065 * v * Math.sqrt(pt) * w))));
      out.push(ring.reduce((a, b) => b[0] > a[0] ? b: a));
    }
    return out;
  }

  if (mode === 'play' || mode === 'title' || pendingSparks) {
    let a = edgeOutline(ph, pd), b = edgeOutline(eh, ed), center = project(contactPoint), best = null, dist = Infinity;
    for (let i = 0; i < a.length - 1; i++) {
      if (Math.abs(a[i][1] - center[1]) > H * .13) continue;
      for (let j = 0; j < b.length - 1; j++) {
        if (Math.abs(b[j][1] - center[1]) > H * .13) continue;
        let q = edgeCross(a[i], a[i + 1], b[j], b[j + 1]);
        if (q) {
          let dd = Math.hypot(q[0] - center[0], q[1] - center[1]);
          if (dd < dist) {
            best = q;
            dist = dd
          }
        }
      }
    }
    visibleContact = best;
  }
  let reinforcements = [], assistVisible = (mode === 'play' && assistStart >= 0) || ((won || lost) && assistStart >= 0);
  if (mode === 'musou') {
    for (let i = 0; i < musouTargets.length; i++) {
      const mt = musouTargets[i];
      if (mt.broken) continue;
      const mh = add(mt.h, [Math.sin(t * 2.1 + i) * .008, Math.cos(t * 1.7 + i) * .006, 0]);
      reinforcements.push({h: mh, d: mt.d, exit: [0, 0, 0], musou: mt, index: i});
      mt.seg = [project(add(mh, mul(mt.d, .043))), project(add(mh, mul(mt.d, .775)))];
      mt.drawH = mh
    }
    visibleContact = null;
  } else if (assistVisible) {
    for (const wave of assistWaves) {
      if (elapsed - assistStart < wave.delay) continue;
      const progress = wave.joined ? 1: clamp((elapsed - assistStart - wave.delay) / .26, 0, 1), arrival = 1 - Math.pow(1 - progress, 3);
      for (let i = wave.first; i < wave.first + wave.size; i++) {
        const spread = wave.size > 1 ? .9: 0;
        const angle = assistSide * (wave.angle + spread * ((i - wave.first + .5) / wave.size - .5));
        let ad = normalizeVector([Math.sin(angle) * .92, Math.cos(angle) * .92, .40]);
        const target = add(contactPoint, mul(pd, .025 + (i - (assistCount - 1) / 2) * .011));
        let ap = normalizeVector(cross(pd, ad));
        if (dot(ap, sub(eye, target)) < 0) ap = mul(ap, -1);
        let ah = add(add(target, mul(ad, -.19)), mul(ap, -clearance(ad, ap) - clearance(pd, mul(ap, -1)) - .009));
        const direction = normalizeVector([-ad[0], -ad[1], -.38]);
        ah = add(ah, mul(direction, (1 - arrival) * .90));
        reinforcements.push({h: ah, d: ad, exit: direction, index: i});
        if (wave.joined && mode === 'play' && visibleContact === null) visibleContact = project(target);
      }
    }
  }
  if (pendingSparks) {
    sparks(pendingSparks);
    pendingSparks = 0;
  }
  // 弾く、振りかぶる、袈裟斬りの順に動かす。
  const ease = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x)
  };
  const actionPhase = won ? Math.max(0, phase - .28): phase;
  if (won || lost) {
    const playerAttacks = !!won, side = playerAttacks ? 1: -1;
    const repel = 1 - Math.pow(1 - clamp(actionPhase / .17, 0, 1), 3), raise = ease((actionPhase - .10) / .28), cut = ease((actionPhase - .38) / .25);
    const wide = clamp(aspect / .65, .64, 1.25);
    if (playerAttacks) {
      // 一瞬引いてから横に弾き、相手の刀を飛ばす。
      const wind = ease(phase / .075), strike = ease((phase - .075) / .095), fly = 1 - Math.pow(1 - clamp((phase - .075) / .32, 0, 1), 3);
      const recoil = ease((phase - .17) / .15), follow = 1 - ease(actionPhase / .28);
      const flick = (wind * .047 - strike * .23 + recoil * .10) * follow;
      ph = add(ph, [flick, .035 * strike * follow, -.05 * strike * follow]);
      pd = normalizeVector(mix(pd, normalizeVector([-.43, .87, -.30]), strike * .72 * follow));
      eh = add(eh, [-fly * .82, fly * .15 - recoil * .26, -fly * .48]);
      const spin = ease((phase - .075) / .24), ang = Math.atan2(ed[1], ed[0]) + spin * 1.65;
      ed = normalizeVector(mix(ed, [Math.cos(ang) * .95, Math.sin(ang) * .95, .18], spin));
      if (phase >= .075 && !parryPlayed) {
        parryPlayed = true;
        clang(1);
        shake = .32;
        const old = visibleContact;
        visibleContact = old || project(contactPoint);
        sparks(42);
        visibleContact = old;
      }
    }
    else {
      ph = add(ph, [repel * .65, -repel * .31, repel * .20]);
      pd = normalizeVector(mix(pd, [.98, -.17, -.08], repel));
    }
    const shoulder = vec3(side * .23 * wide, 1.76, playerAttacks ? .37: .21);
    const finish = vec3(-side * .24 * wide, 1.23, playerAttacks ? .30: .46);
    const angle = (56 + cut * 165) * Math.PI / 180;
    const raisedAxis = normalizeVector([side * Math.cos(angle) * .84, Math.sin(angle) * .84, playerAttacks ? -.54: .54]);
    if (playerAttacks) {
      ph = mix(ph, shoulder, raise);
      ph = mix(ph, finish, cut);
      pd = normalizeVector(mix(pd, raisedAxis, raise));
    }
    else {
      eh = mix(eh, shoulder, raise);
      eh = mix(eh, finish, cut);
      ed = normalizeVector(mix(ed, raisedAxis, raise));
    }
    if (playerAttacks && assistCombo) {
      const prepStart = .64, firstStart = 1.14, firstEnd = 1.27, secondStart = 1.37, secondEnd = 1.50;
      const a0 = comboAngles[0], a1 = comboAngles[1], p0 = comboPose(a0, 0, wide), p1 = comboPose(a0, 1, wide), q0 = comboPose(a1, 0, wide), q1 = comboPose(a1, 1, wide);
      if (actionPhase >= prepStart) {
        let pose;
        if (actionPhase < firstStart) {
          const f = ease((actionPhase - prepStart) / .50);
          pose = {h: mix(ph, p0.h, f), d: normalizeVector(mix(pd, p0.d, f))};
        }
        else if (actionPhase < firstEnd) pose = comboPose(a0, ease((actionPhase - firstStart) / .13), wide);
        else if (actionPhase < secondStart) {
          const f = ease((actionPhase - firstEnd) / .10);
          pose = {h: mix(p1.h, q0.h, f), d: normalizeVector(mix(p1.d, q0.d, f))};
        }
        else if (actionPhase < secondEnd) pose = comboPose(a1, ease((actionPhase - secondStart) / .13), wide);
        else pose = q1;
        ph = pose.h;
        pd = pose.d;
      }
      if (actionPhase >= 1.20 && comboHits === 0) {
        comboHits = 1;
        comboSlash(a0);
      }
      if (actionPhase >= 1.43 && comboHits === 1) {
        comboHits = 2;
        comboSlash(a1);
      }
      for (const a of reinforcements) {
        const firstGroup = a.index < Math.ceil(assistCount / 2), hitAt = firstGroup ? 1.20: 1.43, ang = firstGroup ? a0: a1;
        const f = ease((actionPhase - hitAt) / .27);
        a.h = add(a.h, [Math.cos(ang) * f * .80, Math.sin(ang) * f * .60, -f * .65]);
        a.d = normalizeVector(mix(a.d, [Math.cos(ang), Math.sin(ang), .17], f));
        a.gone = actionPhase > hitAt + .32;
      }
      reinforcements = reinforcements.filter(a => !a.gone);
    }
    if (lost) {
      const settle = ease((actionPhase - .68) / .45);
      ph = mix(ph, vec3(.23, 1.24, .28), settle);
      pd = normalizeVector(mix(pd, vec3(-1, 0, 0), settle));
    }
    if (actionPhase >= .50) cutSound();
    if (actionPhase > (playerAttacks && assistCombo ? 1.76: .88)) $('flash').style.opacity = 1;
    const out = ease(actionPhase / .16);
    for (const a of reinforcements) {
      if (!playerAttacks || !assistCombo) a.h = add(a.h, mul(a.exit, out * 1.65));
    }
    if (!playerAttacks && actionPhase >= .16) reinforcements = [];
  }
  if (resultLost) {
    const span = 2 * resultDistance * Math.tan(fov / 2);
    ph = vec3(.248, 1.55 - span * .25, .24);
    pd = vec3(-1, 0, 0);
  }
  if (fallback) fallback.clearRect(0, 0, W, H);
  if (mode === 'musou') {
    for (const a of reinforcements) drawSword(a.h, a.d, false);
    for (const mt of musouDebris) {
      const age = phase - mt.brokenAt;
      if (age > .62) continue;
      const pivot = add(mt.breakH, mul(mt.d, .043 + .732 * breakFractions[mt.breakIndex]));
      for (let side = 0; side < 2; side++) {
        const sign = side ? 1: -1, ang = age * sign * 2.8, co = Math.cos(ang), si = Math.sin(ang), d = vec3(mt.d[0] * co - mt.d[1] * si, mt.d[0] * si + mt.d[1] * co, mt.d[2]);
        const h = add(sub(pivot, mul(d, .043 + .732 * breakFractions[mt.breakIndex])), [sign * age * .3, -age * age * 1.7, side ? -age * .12: age * .08]);
        drawSword(h, d, false, undefined, {index: mt.breakIndex, side});
      }
    }
  } else {
    if (!resultLost) {
      for (const a of reinforcements) drawSword(a.h, a.d, false);
      drawSword(eh, ed, false);
    }
    drawSword(ph, pd, true);
  }
  if (mode === 'play' && elapsed - lastHit < .16) {
    sparkClock += dt;
    sparkBursting = true;
    if (sparkClock > .045) {
      sparkClock = 0;
      sparks(4)
    }
  } else {
    sparkClock = 0;
    sparkBursting = false;
  }
  ctx.clearRect(0, 0, W, H);
  if (mode === 'musou') drawSpeedLines(t);
  ctx.globalCompositeOperation = 'lighter';
  if (sparkFlash > 0) {
    let [x, y] = (mode === 'play' && visibleContact) || sparkOrigin, r = 5 + sparkFlash * 10;
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,245,200,${sparkFlash*.65})`);
    g.addColorStop(.18, `rgba(255,185,65,${sparkFlash*.25})`);
    g.addColorStop(1, 'rgba(255,100,15,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    sparkFlash = Math.max(0, sparkFlash - dt * 12)
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue
    }
    let drag = Math.exp(-p.drag * dt);
    p.vx *= drag;
    p.vy = p.vy * drag + 700 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    let f = clamp(p.life / p.max, 0, 1), tail = .018 + .015 * f, tx = p.x - p.vx * tail, ty = p.y - p.vy * tail;
    let g = ctx.createLinearGradient(tx, ty, p.x, p.y);
    g.addColorStop(0, 'rgba(255,66,8,0)');
    g.addColorStop(.6, `rgba(255,${Math.floor(75+105*f)},25,${f*.8})`);
    g.addColorStop(1, `rgba(255,${Math.floor(170+80*f)},${Math.floor(35+170*f)},${Math.min(1,f*1.8)})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = p.size * (.5 + .7 * f);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    if (f > .55) {
      ctx.fillStyle = `rgba(255,242,205,${f*.85})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * .5, 0, Math.PI * 2);
      ctx.fill()
    }
  }
  let sparksAlive = mode === 'play' && (particles.length > 0 || sparkFlash > .02);
  if (sparksAlive) startGrindLoop();
  else pauseGrind();
  for (let i = slashFx.length - 1; i >= 0; i--) {
    const s = slashFx[i];
    s.life -= dt;
    if (s.life <= 0) {
      slashFx.splice(i, 1);
      continue
    }
    const f = clamp(s.life / s.max, 0, 1);
    if (s.musou) {
      drawMusouSlash(s, f);
      continue;
    }
    ctx.save();
    ctx.strokeStyle = `rgba(255,242,207,${f*.85})`;
    ctx.lineWidth = 1 + 4 * f;
    ctx.shadowColor = '#ffba52';
    ctx.shadowBlur = 10 * f;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
  if ((won || lost) && actionPhase >= .42 && actionPhase < .72) {
    let v = 1 - Math.abs(actionPhase - .53) / .19;
    v = clamp(v, 0, 1);
    let side = won ? 1: -1;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    let x1 = W * (.5 + side * .36), x2 = W * (.5 - side * .36), y1 = H * .17, y2 = H * .82;
    let g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, 'rgba(255,240,205,0)');
    g.addColorStop(.5, `rgba(255,244,217,${v*.55})`);
    g.addColorStop(1, 'rgba(255,240,205,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2 + v * 3;
    ctx.shadowColor = '#ffdfac';
    ctx.shadowBlur = 10 * v;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }
  if (lost && phase >= .51 && phase < .90) {
    let v = Math.max(0, 1 - (phase - .51) / .39);
    ctx.fillStyle = `rgba(76,15,12,${v*.28})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (shareCapturePending && mode === 'result') captureShareImage();
  requestAnimationFrame(gameFrame)
}

function gameFrame(now) {
  try {
    animate(now);
  } catch (error) {
    reportGameError(error);
  }
}
requestAnimationFrame(gameFrame);
