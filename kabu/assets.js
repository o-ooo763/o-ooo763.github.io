'use strict';

async function readAssetGroup(name, count) {
  const files = Array.from({length: count}, (_, i) => 'assets/' + name + '-' + i + '.txt?v=17');
  const parts = await Promise.all(files.map(async file => {
    const response = await fetch(file);
    if (!response.ok) throw new Error(file + ': ' + response.status);
    return response.text();
  }));
  return JSON.parse(parts.join(''));
}

async function loadKabuAssets() {
  const [visualData, modelData, animalAudioData] = await Promise.all([
    readAssetGroup('visual', 2),
    readAssetGroup('models', 3),
    readAssetGroup('audio', 8)
  ]);
  return {visualData, modelData, animalAudioData};
}
