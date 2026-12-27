/* Numbers follow https://kendama.or.jp/tricks/123-2/ . This game recognises
   observable landings and rotations, not an official grading examination. */
(() => {
  'use strict';

  const catalog = Object.freeze([
    [10, '大皿', '大きい方の皿に乗せる'],
    [11, '小皿', '小さい方の皿に乗せる'],
    [12, '中皿', '持ち手の底の皿に乗せる'],
    [22, 'とめけん', '下げた玉をまっすぐ上げて、けんに入れる'],
    [19, 'もしかめ', '大皿 → 中皿 → 大皿と交互に移す'],
    [20, '大波小波', '左右に大きく振って大皿 → 中皿 → 大皿'],
    [44, '村一周', '大皿 → けん'],
    [46, '県一周', '中皿 → けん'],
    [48, '日本一周', '小皿 → 大皿 → けん（大小逆も可）'],
    [49, '世界一周', '小皿 → 大皿 → 中皿 → けん（大小逆も可）'],
    [51, 'ヨーロッパ一周', '小皿 → けん → 大皿 → けん → 中皿 → けん（大小逆も可）'],
    [37, 'ふりけん', '下げた玉を振り出し、手前に1回転させてけんへ'],
    [39, 'うらふりけん', '下げた玉を引き寄せ、奥に1回転させてけんへ'],
    [75, '地球まわし', 'けんから玉を抜き、手前に1回転させてけんへ'],
    [76, 'うら地球まわし', 'けんから玉を抜き、奥に1回転させてけんへ']
  ].map(([id, name, how]) => Object.freeze({id, name, how})));
  const names = new Map(catalog.map(t => [t.id, t.name]));
  const cups = new Map([['big', 10], ['small', 11], ['base', 12]]);
  const spike = 'spike';
  const valid = target => cups.has(target) || target === spike;
  const trip = [
    [51, ['small', spike, 'big', spike, 'base', spike]],
    [51, ['big', spike, 'small', spike, 'base', spike]],
    [49, ['small', 'big', 'base', spike]],
    [49, ['big', 'small', 'base', spike]],
    [48, ['small', 'big', spike]],
    [48, ['big', 'small', spike]],
    [46, ['base', spike]],
    [44, ['big', spike]]
  ];

  function newRun() {
    // A route records consecutive physical contacts. A hanging restart or a
    // break in continuity cannot complete a sequence from a previous throw.
    const route = [];
    let alternations = 0;
    let wideTransfers = 0;
    function clear() {
      route.length = 0;
      alternations = wideTransfers = 0;
    }

    function identify({target, from = null, turns = 0, swing = false}) {
      if (!from || from !== route[route.length - 1]) clear();
      const prev = route[route.length - 1];
      route.push(target);
      if (route.length > 6) route.shift();

      if ((prev === 'big' && target === 'base') ||
          (prev === 'base' && target === 'big' && alternations > 0)) {
        alternations++;
        wideTransfers = swing ? wideTransfers + 1 : 0;
        if (alternations >= 2) return wideTransfers >= 2 ? 20 : 19;
      } else {
        alternations = wideTransfers = 0;
      }
      if (cups.has(target)) return cups.get(target);

      // Check the longest chain first. 世界一周 and ヨーロッパ一周 both end in 県一周.
      for (const [id, chain] of trip) {
        const start = route.length - chain.length;
        if (start >= 0 && chain.every((cup, i) => route[start + i] === cup)) return id;
      }
      // Only accept an actual full turn, with a little angular tolerance.
      if (Math.abs(Math.abs(turns) - 1) <= 0.15) {
        if (prev === spike) return turns > 0 ? 75 : 76;
        if (!from && swing) return turns > 0 ? 37 : 39;
      }
      if (!from && !swing && Math.abs(turns) <= 0.15) return 22;
      return 0; // A valid spike with no matching named trick.
    }

    const run = {
      score: 0, combo: 0, bestCombo: 0, lives: 3, history: [],
      land(event) {
        if (!run.lives || !event || !valid(event.target)) return null;
        const id = identify(event);
        const combo = ++run.combo;
        const points = 100 * combo;
        const level = combo >= 10 ? 6 : Math.min(5, combo);
        run.score += points;
        run.bestCombo = Math.max(run.bestCombo, combo);
        const result = {id, name: names.get(id) || 'けん', points, level, combo};
        run.history.push(result);
        return result;
      },
      miss() {
        if (run.lives) {
          run.lives--;
          run.combo = 0;
          clear();
        }
        return run.lives;
      }
    };
    return run;
  }
  globalThis.KTricks = Object.freeze({catalog, newRun});
})();
