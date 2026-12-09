'use strict';

const soundFiles = ['assets/clash.wav', 'assets/grind.wav', 'assets/parry.wav'];
const extraFiles = ['assets/horn.mp3', 'assets/ambience.mp3', 'assets/slash.mp3'];
const audioData = new Map();
let audio = null;
let sound = true;

function fetchAudio(url) {
  if (!audioData.has(url)) {
    const request = fetch(url).then(response => {
      if (!response.ok) throw new Error('音声を読み込めませんでした: ' + url);
      return response.arrayBuffer();
    }).catch (error => {
      audioData.delete(url);
      throw error;
    });
    audioData.set(url, request);
  }
  return audioData.get(url);
}

function decodeSound(url) {
  return fetchAudio(url).then(buffer => audio.decodeAudioData(buffer.slice(0)));
}

// 再生開始時の待ち時間を減らすため、先に音声データだけ読み込む。
for (const url of [...soundFiles, ...extraFiles]) {
  fetchAudio(url).catch (() => {
  });
}

let extraLoad = null, extraBuffers = null, ambienceNode = null, hornNode = null, cutNode = null, assistNode = null, nextHorn = Infinity, sessionAudio = false, extraToken = 0, comboSoundNodes = new Set();
function loadExtra() {
  if (!audio || !sound) return null;
  if (!extraLoad) extraLoad = Promise.all(extraFiles.map(decodeSound)).then(b => extraBuffers = b).catch (() => {
    extraLoad = null;
    return null
  });
  return extraLoad;
}
function startAmbience() {
  sessionAudio = true;
  if (!sound) return;
  initAudio();
  const ready = loadExtra(), token = extraToken;
  if (!ready) return;
  ready.then(b => {
    if (!b || !sound || !sessionAudio || token !== extraToken || ambienceNode) return;
    ambienceNode = source(b[1], true, .55);
    ambienceNode.start();
    nextHorn = audio.currentTime + 5 + Math.random() * 7;
  });
}
function stopExtra() {
  extraToken++;
  for (const n of [ambienceNode, hornNode, cutNode, assistNode, ...comboSoundNodes]) stopNode(n);
  comboSoundNodes.clear();
  ambienceNode = hornNode = cutNode = assistNode = null;
  nextHorn = Infinity;
}
function tickAmbience() {
  if (!sound || !ambienceNode || !extraBuffers || audio.state !== 'running') return;
  if (audio.currentTime >= nextHorn) {
    stopNode(hornNode);
    hornNode = source(extraBuffers[0], false, .75);
    hornNode.start();
    nextHorn = audio.currentTime + extraBuffers[0].duration + 9 + Math.random() * 13;
  }
}
function cutSound() {
  if (cutPlayed) return;
  cutPlayed = true;
  if (!sound) return;
  const ready = loadExtra(), token = extraToken, round = audioToken;
  if (!ready) return;
  ready.then(b => {
    if (!b || !sound || token !== extraToken || round !== audioToken || !['won', 'lost'].includes(mode)) return;
    stopNode(cutNode);
    cutNode = source(b[2], false, .95);
    cutNode.start();
  });
}
function comboCutSound() {
  if (!sound) return;
  const ready = loadExtra(), token = extraToken, round = audioToken;
  if (!ready) return;
  ready.then(b => {
    if (!b || !sound || token !== extraToken || round !== audioToken || mode !== 'won') return;
    const n = source(b[2], false, .92);
    comboSoundNodes.add(n);
    const old = n.onended;
    n.onended = () => {
      comboSoundNodes.delete(n);
      old?.()
    };
    n.start();
  });
}
function assistClang() {
  if (!sound) return;
  const ready = initAudio(), token = audioToken;
  if (!ready) return;
  ready.then(b => {
    if (!b || !sound || token !== audioToken || mode !== 'play' || assistArrived === 0) return;
    stopNode(assistNode);
    assistNode = source(b[0], false, 1.05);
    assistNode.start();
  });
}
let audioBuffers = [], audioLoad = null, impactNode = null, grindNode = null, finishNode = null, audioToken = 0, grindToken = 0, grindOn = false, roundSoundPlayed = false;
function initAudio() {
  if (!sound) return;
  if (!audio) {
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      return
    }
  }
  if (audio.state === 'suspended') audio.resume().catch (() => {
  });
  if (!audioLoad) audioLoad = Promise.all(soundFiles.map(decodeSound)).then(b => {
    audioBuffers = b;
    return b
  }).catch (() => {
    audioLoad = null;
    return null
  });
  return audioLoad;
}
function stopNode(n) {
  if (n) try {
    n.stop()
  } catch (e) {
  }
}
function pauseGrind() {
  if (!grindOn && !grindNode) return;
  grindToken++;
  grindOn = false;
  stopNode(grindNode);
  grindNode = null;
}
function stopGrind() {
  audioToken++;
  pauseGrind();
  stopNode(impactNode);
  impactNode = null;
}
function stopFinish() {
  stopNode(finishNode);
  finishNode = null;
}
function source(buffer, loop = false, volume = 1) {
  let n = audio.createBufferSource(), g = audio.createGain();
  g.gain.value = volume;
  n.buffer = buffer;
  n.loop = loop;
  n.level = g;
  n.connect(g);
  g.connect(audio.destination);
  n.onended = () => {
    n.disconnect();
    g.disconnect()
  };
  return n;
}
function playImpactCue() {
  if (!sound || mode !== 'play' || roundSoundPlayed) return;
  let token = ++audioToken, ready = initAudio();
  if (!ready) return;
  roundSoundPlayed = true;
  ready.then(b => {
    if (!b || token !== audioToken || !sound || mode !== 'play') return;
    stopFinish();
    if (impactNode) {
      try {
        impactNode.stop()
      } catch (e) {
      }
    }
    impactNode = source(b[0]);
    impactNode.start(audio.currentTime + .012);
  });
}
function startGrindLoop() {
  if (!sound || mode !== 'play' || grindOn) return;
  grindOn = true;
  let token = ++grindToken, ready = initAudio();
  if (!ready) {
    grindOn = false;
    return
  }
  ready.then(b => {
    if (!b || token !== grindToken || !sound || mode !== 'play' || !grindOn) {
      if (token === grindToken) grindOn = false;
      return
    }
    if (grindNode) {
      try {
        grindNode.stop()
      } catch (e) {
      }
    }
    grindNode = source(b[1], true);
    grindNode.start(audio.currentTime + .012);
  });
}
function roundClash() {
  playImpactCue();
}
function clang(kind = 0) {
  if (kind !== 1) return;
  pauseGrind();
  stopNode(impactNode);
  impactNode = null;
  stopNode(assistNode);
  assistNode = null;
  if (!sound) return;
  const token = audioToken;
  const play = b => {
    if (!b || !b[2] || token !== audioToken || !sound || !['won', 'lost', 'result'].includes(mode)) return;
    stopFinish();
    finishNode = source(b[2], false, .98);
    finishNode.start(audio.currentTime);
    if (ambienceNode?.level) {
      const g = ambienceNode.level.gain, t = audio.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(.16, t);
      g.setValueAtTime(.16, t + .17);
      g.linearRampToValueAtTime(.55, t + .48);
    }
    if (hornNode?.level) {
      const g = hornNode.level.gain, t = audio.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(.12, t);
      g.linearRampToValueAtTime(.75, t + .50);
    }
  };
  if (audioBuffers[2]) play(audioBuffers);
  else {
    const ready = initAudio();
    if (ready) ready.then(play);
  }
}
