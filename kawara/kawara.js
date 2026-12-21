(() => {
  'use strict';
  const languages = {
    ja: '日本語',
    en: 'English',
    ko: '한국어',
    'zh-CN': '简体中文',
    'zh-TW': '繁體中文',
    es: 'Español',
    pt: 'Português',
    fr: 'Français',
    de: 'Deutsch',
  };
  const messages = {
    ja: {
      motto: 'スマホは割るな！',
      tiles: '割った瓦',
      unit: '枚',
      prize: '賞金',
      power: 'パワー',
      new: '買いたて',
      rank: 'ランキング',
      tap: 'タップで割る',
      stream: '配信について',
      screen: 'スマホ',
      peak: '衝撃力',
      before: '没収額',
      retry: 'もう一度',
      post: 'にポスト',
      world: '世界トップ50',
      send: '登録',
      manual: 'この端末では画像を直接共有できません。画像を保存して、Xの投稿に添付してください。',
      save: '画像を保存',
      open: 'Xを開く',
      help: '遊び方',
      audio: '音声',
      rules:
        '実況も動画投稿もご自由にどうぞ。収益化している場合も、事前の連絡は不要です。\n\nゲーム本体の再配布・販売は禁止です。',
      guide:
        '瓦の下に、買ったばかりのスマホが一台。\n\n右のゲージが白線に重なったら、画面を一度タップ。パソコンならクリックかスペースキーで打てます。\n\n下の瓦ほど賞金アップ。100枚で賞金1,000万円。\n\nただし、画面にヒビが入ったら全額没収。拳が届かなくても、衝撃や破片で割れることがあります。',
      safe: '無傷',
      shard: '破片が直撃',
      shock: '衝撃でヒビ',
      direct: '拳が直撃',
      lost: '全額没収',
      win: 'スマホは無傷！',
      perfect: '100枚、無傷！',
      wait: 'ヒビは…？',
      nickname: '名前（12文字以内）',
      loading: '読み込み中…',
      none: 'まだ記録がありません。',
      offline: 'ランキングを読み込めませんでした。',
      done: '登録しました。',
      failed: '登録できませんでした。もう一度お試しください。',
      scoreRule: '同じ名前は自己ベストのみ。同じIPからは直近3件まで。',
      all: '100枚割り！',
      noPrize: '賞金が0円のときは登録できません。',
      previous: '前の記録を下回ったため、自己ベストを残しました。',
      miss: '一枚も割れず',
      close: '閉じる',
    },
    en: {
      motto: 'Don’t crack the phone!',
      tiles: 'Tiles',
      unit: '',
      prize: 'Prize',
      power: 'POWER',
      new: 'Brand new',
      rank: 'Ranking',
      tap: 'Tap to strike',
      stream: 'Streaming',
      screen: 'Screen',
      peak: 'Force',
      before: 'Forfeited',
      retry: 'Try again',
      post: 'Post',
      world: 'World top 50',
      send: 'Submit',
      manual: 'Image sharing is unavailable here. Save the image and attach it to your post on X.',
      save: 'Save image',
      open: 'Open X',
      help: 'How to play',
      audio: 'Sound',
      rules:
        'Feel free to stream or post gameplay, even on monetized channels. No need to ask first. Please don’t sell or redistribute the game.',
      guide:
        'Tap when the gauge hits the white line. On a computer, click or press Space.\n\nThe lower the tile, the more it pays. All 100 are worth ¥10,000,000 in game.\n\nOne crack and you lose it all. Even if your fist stops short, the shock or a flying shard can break the screen.',
      safe: 'Intact',
      shard: 'Hit by a shard',
      shock: 'Cracked on impact',
      direct: 'Direct hit',
      lost: 'Prize lost',
      win: 'Phone saved!',
      perfect: '100 tiles. No cracks!',
      wait: 'Any cracks?',
      nickname: 'Name (12 max.)',
      loading: 'Loading…',
      none: 'No scores yet.',
      offline: 'World ranking unavailable. Check your connection and try again.',
      done: 'Submitted. Only your best prize is shown.',
      failed: 'Submission failed. Check your name and connection.',
      scoreRule: 'Best per name. Latest 3 per IP.',
      all: '100 tiles!',
      noPrize: 'Only prizes above ¥0 can be submitted.',
      previous: 'Your previous score was higher. We kept it.',
      miss: 'No tiles broken',
      close: 'Close',
    },
    ko: {
      motto: '폰은 깨지 마!',
      tiles: '격파 수',
      unit: '장',
      prize: '획득 상금',
      power: '파워',
      new: '새 폰',
      rank: '랭킹',
      tap: '탭해서 격파',
      stream: '방송 안내',
      screen: '화면 상태',
      peak: '최대 충격력',
      before: '몰수 전 상금',
      retry: '다시 하기',
      post: '에 게시',
      world: '세계 랭킹 상위 50명',
      send: '등록',
      manual: '이미지를 직접 공유할 수 없습니다. 이미지를 저장한 후 X에 첨부하세요.',
      save: '이미지 저장',
      open: 'X 열기',
      help: '게임 방법',
      audio: '소리',
      rules:
        '수익 창출 여부와 관계없이 방송 및 영상 게시가 자유롭습니다. 사전 연락도 필요 없습니다. 게임 재배포 및 판매는 금지됩니다.',
      guide:
        '게이지가 흰 선에 닿을 때 한 번 탭하세요. 클릭이나 스페이스 키도 가능합니다.\n\n아래 기와일수록 상금이 큽니다. 100장을 깨고 폰이 무사하면 1천만 엔!\n\n충격, 파편, 직접 타격으로 화면이 깨지면 상금은 전액 몰수됩니다.',
      safe: '무사함',
      shard: '파편에 맞음',
      shock: '충격으로 파손',
      direct: '주먹 직격',
      lost: '전액 몰수',
      win: '폰 무사!',
      perfect: '100장, 폰도 무사!',
      wait: '금이 갔나?',
      nickname: '이름 (최대 12자)',
      loading: '불러오는 중…',
      none: '기록이 없습니다.',
      offline: '연결을 확인하고 다시 시도하세요.',
      done: '등록 완료. 같은 이름은 최고액만 표시합니다.',
      failed: '등록 오류. 이름과 연결을 확인하세요.',
      scoreRule: '이름별 최고 기록, IP별 최신 3개.',
      all: '100장 격파!',
      noPrize: '상금이 있어야 등록할 수 있습니다.',
      previous: '이전 최고 기록을 유지했어요.',
      miss: '0장 격파',
      close: '닫기',
    },
    'zh-CN': {
      motto: '别把手机砸了！',
      tiles: '击碎数量',
      unit: '片',
      prize: '获得奖金',
      power: '力度',
      new: '刚买的',
      rank: '排行榜',
      tap: '点击出拳',
      stream: '直播须知',
      screen: '屏幕状态',
      peak: '最大冲击力',
      before: '没收前奖金',
      retry: '再来一次',
      post: '发帖',
      world: '全球前50名',
      send: '提交',
      manual: '设备不支持直接分享图片。请保存图片并在 X 上发帖时添加。',
      save: '保存图片',
      open: '打开 X',
      help: '玩法',
      audio: '声音',
      rules: '可自由直播及发布视频，无需提前联系，允许营利。禁止转售或再次分发游戏本体。',
      guide:
        '当力度指针到达白线时点一下，也可点击鼠标或按空格键。\n\n越靠下的瓦片奖金越高。打碎100片且手机完好可得1000万日元。\n\n拳头、碎片和冲击都有可能使屏幕破裂。一旦破裂，奖金全部没收。',
      safe: '完好无损',
      shard: '碎片击破',
      shock: '冲击震裂',
      direct: '拳头击中',
      lost: '全部没收',
      win: '手机完好！',
      perfect: '100片，手机完好！',
      wait: '屏幕裂了吗？',
      nickname: '名字（最多12字）',
      loading: '加载中…',
      none: '暂无记录。',
      offline: '全球排行连接失败，请检查网络后重试。',
      done: '提交成功。同名只保留最高奖金。',
      failed: '无法提交，请检查名字和网络。',
      scoreRule: '同名只记最高分，同一IP保留最新3条。',
      all: '100片全碎！',
      noPrize: '有奖金才能提交。',
      previous: '已保留之前的更高分。',
      miss: '一片没碎',
      close: '关闭',
    },
    'zh-TW': {
      motto: '別砸破手機！',
      tiles: '擊碎數量',
      unit: '片',
      prize: '獲得獎金',
      power: '力道',
      new: '剛買的',
      rank: '排行榜',
      tap: '點擊出拳',
      stream: '直播須知',
      screen: '螢幕狀態',
      peak: '最大衝擊力',
      before: '沒收前獎金',
      retry: '再來一次',
      post: '發文',
      world: '全球前50名',
      send: '登錄',
      manual: '裝置不支援直接分享圖片。請先儲存圖片，再附加至 X 貼文。',
      save: '儲存圖片',
      open: '開啟 X',
      help: '玩法',
      audio: '音效',
      rules: '可自由直播與發布影片，無需事前聯絡，允許營利。禁止販售或重新散布遊戲本體。',
      guide:
        '力道指標到達白線時點一下，也可以按滑鼠或空白鍵。\n\n越下面的瓦片獎金越高。擊碎100片且手機完好可得1000萬日圓。\n\n拳頭、碎片或衝擊都可能造成螢幕破裂。螢幕一破，獎金全部沒收。',
      safe: '完好無損',
      shard: '碎片擊破',
      shock: '衝擊震裂',
      direct: '拳頭擊中',
      lost: '全部沒收',
      win: '手機完好！',
      perfect: '100片，手機沒事！',
      wait: '螢幕裂了嗎？',
      nickname: '名稱（最多12字）',
      loading: '載入中…',
      none: '尚無紀錄。',
      offline: '全球排行連線失敗，請確認網路後重試。',
      done: '已登錄。同名只保留最高獎金。',
      failed: '無法登錄，請確認名稱及網路。',
      scoreRule: '同名只記最高分，同一IP保留最新3筆。',
      all: '100片全碎！',
      noPrize: '有獎金才能登錄。',
      previous: '已保留之前的更高分。',
      miss: '一片都沒破',
      close: '關閉',
    },
    es: {
      motto: '¡Cuidado con el móvil!',
      tiles: 'Rotas',
      unit: '',
      prize: 'Premio',
      power: 'POTENCIA',
      new: '¡NUEVO!',
      rank: 'Ranking',
      tap: 'Toca para golpear',
      stream: 'Directos',
      screen: 'Pantalla',
      peak: 'Fuerza',
      before: 'Perdido',
      retry: 'Otra vez',
      post: 'Publicar',
      world: 'Top 50 mundial',
      send: 'Enviar',
      manual: 'No se puede compartir la imagen directamente. Guárdala y adjúntala en X.',
      save: 'Guardar',
      open: 'Abrir X',
      help: 'Cómo jugar',
      audio: 'Sonido',
      rules:
        'Puedes emitir partidas y publicar vídeos, monetizados o no, sin avisar. No se permite vender ni redistribuir el juego.',
      guide:
        'Toca, haz clic o pulsa Espacio cuando el indicador alcance la línea blanca.\n\nLas tejas inferiores valen más. Rompe las 100 sin dañar el móvil y gana ¥10 000 000.\n\nUn golpe directo, un fragmento o la vibración pueden romper la pantalla. Si se agrieta, pierdes todo.',
      safe: 'Intacta',
      shard: 'Fragmento',
      shock: 'Vibración',
      direct: 'Golpe directo',
      lost: '¡Sin premio!',
      win: '¡A salvo!',
      perfect: '¡100 sin grietas!',
      wait: '¿Alguna grieta?',
      nickname: 'Nombre (máx. 12)',
      loading: 'Cargando…',
      none: 'Aún no hay marcas.',
      offline: 'Comprueba tu conexión e inténtalo otra vez.',
      done: 'Enviado. Se conserva tu mejor premio.',
      failed: 'Error. Revisa el nombre y la conexión.',
      scoreRule: 'Mejor por nombre. Últimos 3 por IP.',
      all: '¡100 tejas!',
      noPrize: 'Solo se admiten premios superiores a ¥0.',
      previous: 'Se mantiene tu mejor marca.',
      miss: 'Ni una teja',
      close: 'Cerrar',
    },
    pt: {
      motto: 'Cuidado com o celular!',
      tiles: 'Quebradas',
      unit: '',
      prize: 'Prêmio',
      power: 'FORÇA',
      new: 'NOVO!',
      rank: 'Ranking',
      tap: 'Toque para bater',
      stream: 'Transmissões',
      screen: 'Tela',
      peak: 'Força',
      before: 'Perda',
      retry: 'Tentar de novo',
      post: 'Postar',
      world: 'Top 50 mundial',
      send: 'Enviar',
      manual: 'Não é possível compartilhar a imagem diretamente. Salve e anexe à sua publicação no X.',
      save: 'Salvar imagem',
      open: 'Abrir X',
      help: 'Como jogar',
      audio: 'Som',
      rules:
        'Pode transmitir e publicar vídeos com ou sem monetização e sem avisar. É proibido vender ou redistribuir o jogo.',
      guide:
        'Toque, clique ou pressione Espaço ao atingir a linha branca.\n\nAs telhas de baixo valem mais. Quebre todas as 100 sem danificar o celular para ganhar ¥10.000.000.\n\nO punho, fragmentos ou o impacto podem rachar a tela. Se rachar, você perde tudo.',
      safe: 'Intacta',
      shard: 'Estilhaço',
      shock: 'Impacto',
      direct: 'Soco direto',
      lost: 'Perdeu tudo!',
      win: 'Celular salvo!',
      perfect: '100 sem um risco!',
      wait: 'Alguma rachadura?',
      nickname: 'Nome (até 12)',
      loading: 'Carregando…',
      none: 'Sem registros.',
      offline: 'Verifique a conexão e tente novamente.',
      done: 'Enviado. Vale o seu maior prêmio.',
      failed: 'Falha ao enviar. Confira o nome e a conexão.',
      scoreRule: 'Melhor por nome. Últimos 3 por IP.',
      all: '100 telhas!',
      noPrize: 'Envie apenas prêmios acima de ¥0.',
      previous: 'Seu recorde anterior foi mantido.',
      miss: 'Nenhuma telha',
      close: 'Fechar',
    },
    fr: {
      motto: 'Attention au téléphone !',
      tiles: 'Brisées',
      unit: '',
      prize: 'Gain',
      power: 'FORCE',
      new: 'NEUF !',
      rank: 'Classement',
      tap: 'Touchez pour frapper',
      stream: 'Diffusion',
      screen: 'Écran',
      peak: 'Force',
      before: 'Perte',
      retry: 'Rejouer',
      post: 'Publier',
      world: 'Top 50 mondial',
      send: 'Envoyer',
      manual: 'Partage direct indisponible. Enregistrez l’image et joignez-la à votre post sur X.',
      save: 'Enregistrer',
      open: 'Ouvrir X',
      help: 'Comment jouer',
      audio: 'Son',
      rules:
        'Les diffusions et vidéos, même monétisées, sont libres et sans préavis. Vente et redistribution du jeu interdites.',
      guide:
        'Touchez, cliquez ou appuyez sur Espace au passage du trait blanc.\n\nLes tuiles du bas valent plus. Brisez les 100 avec un téléphone intact pour gagner 10 000 000 ¥.\n\nUn éclat, le choc ou le poing peut fissurer l’écran. La moindre fissure vous fait tout perdre.',
      safe: 'Intact',
      shard: 'Éclat',
      shock: 'Onde de choc',
      direct: 'Coup direct',
      lost: 'Tout perdu !',
      win: 'Écran intact !',
      perfect: '100 sans casse !',
      wait: 'Une fissure ?',
      nickname: 'Nom (12 max.)',
      loading: 'Chargement…',
      none: 'Aucun score.',
      offline: 'Connexion impossible. Veuillez réessayer.',
      done: 'Envoyé. Seul le meilleur gain est conservé.',
      failed: 'Échec. Vérifiez le nom et la connexion.',
      scoreRule: 'Meilleur par nom. Les 3 derniers par IP.',
      all: '100 tuiles !',
      noPrize: 'Seuls les gains supérieurs à 0 ¥ sont acceptés.',
      previous: 'Votre meilleur score reste enregistré.',
      miss: 'Aucune tuile',
      close: 'Fermer',
    },
    de: {
      motto: 'Schone dein Handy!',
      tiles: 'Zerbrochen',
      unit: '',
      prize: 'Gewinn',
      power: 'KRAFT',
      new: 'NEU!',
      rank: 'Rangliste',
      tap: 'Zuschlagen!',
      stream: 'Streaming',
      screen: 'Display',
      peak: 'Schlagkraft',
      before: 'Verloren',
      retry: 'Noch einmal',
      post: 'Posten',
      world: 'Weltweite Top 50',
      send: 'Eintragen',
      manual: 'Direktes Teilen nicht möglich. Speichere das Bild und füge es auf X hinzu.',
      save: 'Bild speichern',
      open: 'X öffnen',
      help: 'Spielanleitung',
      audio: 'Ton',
      rules:
        'Streams und Videos sind auch mit Einnahmen ohne Anmeldung erlaubt. Verkauf und Weitergabe des Spiels sind verboten.',
      guide:
        'Tippe, klicke oder drücke die Leertaste an der weißen Linie.\n\nJe tiefer der Ziegel, desto mehr ist er wert. Schaffe alle 100 ohne Handyschaden für 10.000.000 ¥.\n\nSplitter, Erschütterung oder die Faust können das Display beschädigen. Bei einem Riss verlierst du alles.',
      safe: 'Intakt',
      shard: 'Splitter',
      shock: 'Erschütterung',
      direct: 'Fausttreffer',
      lost: 'Alles verloren!',
      win: 'Handy gerettet!',
      perfect: '100 ohne Riss!',
      wait: 'Ein Riss?',
      nickname: 'Name (max. 12)',
      loading: 'Laden…',
      none: 'Keine Einträge.',
      offline: 'Keine Verbindung. Bitte erneut versuchen.',
      done: 'Eingetragen. Nur der Bestwert zählt.',
      failed: 'Fehler. Name und Verbindung prüfen.',
      scoreRule: 'Bestwert pro Name. Letzte 3 pro IP.',
      all: '100 Ziegel!',
      noPrize: 'Nur Gewinne über 0 ¥ eintragen.',
      previous: 'Dein bisheriger Rekord bleibt.',
      miss: 'Kein Treffer',
      close: 'Schließen',
    },
  };
  const getPref = (key) => {
    try {
      return localStorage.getItem('kw100.' + key);
    } catch {
      return null;
    }
  };
  function savePref(key, val) {
    try {
      localStorage.setItem('kw100.' + key, val);
    } catch {}
  }
  let lang = getPref('lang') || navigator.language || 'ja';
  if (/^zh/i.test(lang)) lang = /tw|hk|mo|hant/i.test(lang) ? 'zh-TW' : 'zh-CN';
  else lang = lang.slice(0, 2).toLowerCase();
  if (!Object.hasOwn(messages, lang)) lang = 'en';
  let L;
  function translate() {
    L = messages[lang];
    document.querySelector('.close').setAttribute('aria-label', L.close);
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = L[e.dataset.t]));
    $('share').ariaLabel = lang === 'ja' ? 'Xにポスト' : 'X ' + L.post;
    $('name').placeholder = L.nickname;
    $('name').ariaLabel = L.nickname;
    $('mute').ariaLabel = L.audio;
    $('help').ariaLabel = L.help;
    $('lang').value = lang;
    $('locale').textContent = languages[lang];
    $('motto').style.letterSpacing = lang === 'ja' ? '.04em' : '0';
    $('motto').style.fontSize = '';
    $('strike').style.letterSpacing = lang === 'ja' ? '.07em' : '0';
    requestAnimationFrame(fitLabels);
  }

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const ease = (t) => 1 - (1 - clamp(t)) ** 3;
  const money = (n) => n * (1000 + n * (90 + 9 * n));
  function seededRandom(x) {
    return () => {
      x = (Math.imul(1664525, x) + 1013904223) >>> 0;
      return x / 4294967296;
    };
  }
  const resistance = (i) => Math.round(i * (106 + 0.78 * i));
  function gauge(elapsedMs) {
    const a = 1 - Math.abs(((elapsedMs / 980) % 2) - 1);
    return 0.5 - 0.5 * Math.cos(Math.PI * a);
  }
  // 描画間隔が変わっても、破片と液晶の接触は同じ刻み幅で判定する。
  const STEP = 1 / 240;
  const MAX_FORCE = 20000;
  const SHARD_LIMIT = 13700000;
  const SHOCK_LIMIT = 316;
  const SCREEN_DEPTH = 55;

  class Strike {
    constructor(force) {
      this.force = force;
      this.remaining = force;
      this.time = -0.255;
      this.broken = 0;
      this.depth = 0;
      this.stoppedAt = -1;
      this.speed = 0;
      this.chips = [];
      this.events = [];
      this.rng = seededRandom(63561 + Math.round(force / 11) * 37);
      this.cause = '';
      this.hitX = 0;
      this.hitZ = 0;
      this.hardest = 0;
    }
    get sinceStop() {
      return this.stoppedAt < 0 ? -1 : this.time - this.stoppedAt;
    }
    get tip() {
      if (this.time < 0)
        return (
          -68 -
          42 * Math.sin(Math.PI * smooth((this.time + 0.255) / 0.255)) +
          68 * Math.pow(clamp(1 + this.time / 0.145), 2)
        );
      if (this.stoppedAt < 0) return this.depth;
      const u = this.sinceStop;
      return (
        this.depth -
        (this.depth % 4) +
        this.sink * ease(u / 0.094) -
        smooth((u - 0.116) / 0.43) * (this.depth + 480)
      );
    }
    finish() {
      this.stoppedAt = this.time;
      this.sink = this.broken < 100 ? this.remaining / 88 : Math.min(58, 5 + this.remaining * 0.08);
      this.speed = 0;
    }
    fracture() {
      const rnd = this.rng,
        n = ++this.broken;
      this.events.push({ n, speed: this.speed });
      if (n < 98) return;
      for (let i = 0; i < 4; i++) {
        const side = rnd() < 0.5 ? 1 : -1;
        const size = 2 + rnd() * 5;
        this.chips.push({
          x: side * (n === 100 ? 12 + rnd() * 118 : 196 + rnd() * 8),
          y: n * 4,
          z: rnd() * 152 - 76,
          vx: side * (n === 100 ? rnd() * 770 - 180 : rnd() * 450 - 400),
          vz: rnd() * 330 - 165,
          vy: -150 + rnd() * 440 + this.speed * 0.17,
          size,
          a: rnd() * 6,
          spin: rnd() * 32 - 16,
          dead: false,
        });
      }
    }
    advance() {
      this.time += STEP;
      if (this.time < 0) return;
      if (this.stoppedAt < 0) {
        this.speed = 148 + Math.sqrt(52 * this.remaining);
        if (this.broken === 0 && this.remaining < resistance(1)) this.finish();
        else {
          this.depth += this.speed * STEP;
          while (this.depth >= (this.broken + 1) * 4 && this.stoppedAt < 0) {
            const cost = resistance(this.broken + 1) - resistance(this.broken);
            this.remaining -= cost;
            this.fracture();
            if (
              this.broken === 100 ||
              this.remaining < resistance(this.broken + 1) - resistance(this.broken)
            )
              this.finish();
          }
        }
      }
      for (const p of this.chips) {
        if (p.dead) continue;
        p.vy += 2500 * STEP;
        p.x += p.vx * STEP;
        p.y += p.vy * STEP;
        p.z += p.vz * STEP;
        p.a += p.spin * STEP;
        if (p.y < 400 && Math.abs(p.x) < 195 && p.y > 4 * this.broken) {
          p.vy = -Math.abs(p.vy) * 0.45;
          p.vx += Math.sign(p.x) * 260;
          p.y = 4 * this.broken;
        }
        if (p.y >= 455 - p.size && p.y < 460 && Math.abs(p.x) < 128 && Math.abs(p.z) < 55 && p.vy > 0) {
          const impulse = p.size * p.size * p.vy * p.vy * (1 + this.remaining / 1250);
          if (impulse > this.hardest) {
            this.hardest = impulse;
            if (impulse > SHARD_LIMIT && this.cause !== 'direct' && this.cause !== 'shock') {
              this.cause = 'shard';
              this.hitX = p.x / 265;
              this.hitZ = p.z / 121;
            }
          }
          p.y = 453 - p.size;
          p.vy *= -0.24;
          p.vx *= 0.6;
        }
        if (p.y > 484) p.dead = true;
      }
      if (this.sinceStop >= 0.094 && this.broken === 100) {
        if (this.sink >= SCREEN_DEPTH) {
          this.cause = 'direct';
          this.hitX = -0.07;
          this.hitZ = 0.05;
        } else if (this.remaining >= SHOCK_LIMIT) {
          this.cause = 'shock';
          this.hitX = 0.4;
          this.hitZ = -0.27;
        }
      }
    }
  }

  const $ = (id) => document.getElementById(id);
  const stage = $('stage'),
    canvas = $('field'),
    ctx = canvas.getContext('2d'),
    hand = $('hand'),
    tile = $('clay');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let verticalScale, W, H, aspect, dpr, portrait, sceneScale, mid, stackTop, stack, cap, base, phoneFace;
  let rubble = [],
    confetti = [],
    dust = [],
    lines = [],
    cracks = [],
    flecks = [],
    shake = 0,
    shine = 0;
  function makeCanvas(w, h, paint) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    paint(g);
    return c;
  }
  function grad(g, x, y, u, v, stops) {
    const c = g.createLinearGradient(x, y, u, v);
    for (const [k, b] of stops) c.addColorStop(k, b);
    return c;
  }
  function path(g, pts, fill, line, w = 1) {
    g.beginPath();
    let k = 0;
    for (const p of pts) g[k++ ? 'lineTo' : 'moveTo'](...p);
    if (fill) {
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = w;
      g.stroke();
    }
  }
  function round(g, x, y, w, h, r, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function oval(g, x, y, rx, ry, fill) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
  }
  function resize() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    aspect = W / H;
    portrait = aspect < 0.925;
    dpr = Math.min(2.5, window.devicePixelRatio || 1, 2400 / Math.max(W, H));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    mid = W * 0.5;
    sceneScale = Math.min(H / 1000, W / (portrait ? 875 : 1110));
    verticalScale = portrait ? H * 0.00108 : H * 0.001075;
    stackTop = H * 0.804 - 455 * verticalScale;
    stage.style.backgroundSize = aspect < 1.62 && !portrait ? 'auto 100%' : '100% 100%';
  }
  function prepareArtwork() {
    let rand = seededRandom(462888);
    const sw = 1200;
    // 6種類の断面を切り出し、100段分を一度だけ描いておく。
    stack = makeCanvas(sw, 1344, (g) => {
      const strips = [];
      for (let i = 0; i < 6; i++) {
        strips.push(
          makeCanvas(sw, 24, (c) => {
            for (let x = 0; x < sw; x++) {
              const u = x / sw,
                v = 2 * u - 1,
                arch = 29 * Math.pow(Math.abs(v), 1.68);
              const top = 53 + 33.32 * i + arch - 1;
              c.drawImage(
                tile,
                (0.009 + u * 0.982) * tile.naturalWidth,
                (top * tile.naturalHeight) / 286,
                1.8,
                (34 * tile.naturalHeight) / 286,
                x,
                0,
                1,
                24,
              );
            }
          }),
        );
      }
      const faces = strips.map((strip) =>
        makeCanvas(sw, 90, (c) => {
          c.fillStyle = '#17181e';
          for (let x = 0; x < sw; x += 3) {
            const u = x / sw,
              bend = Math.pow(Math.abs(u * 2 - 1), 1.68);
            const y = Math.round(3 + 72 * bend);
            c.fillRect(x, y, 3, 14);
            c.drawImage(strip, x, 0, 3, 24, x, y, 3, 13);
          }
        }),
      );
      for (let i = 99; i >= 0; i--) {
        const face = faces[Math.floor(rand() * faces.length)];
        g.drawImage(face, Math.floor(rand() * 10) - 5, i * 12);
      }
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = grad(g, 0, 0, sw, 0, [
        [0, '#0003'],
        [0.02, '#da9b6820'],
        [0.08, '#0001'],
        [0.4, '#0000'],
        [0.75, '#0003'],
        [0.93, '#0005'],
        [0.99, '#ffb56633'],
        [1, '#0006'],
      ]);
      g.fillRect(0, 0, sw, g.canvas.height);
    });
    cap = makeCanvas(sw, 125, (g) => {
      for (let x = 0; x < sw; x += 2) {
        const u = x / sw,
          v = 2 * u - 1,
          arch = Math.pow(Math.abs(v), 1.68);
        const cut = 54 + 29 * arch;
        g.drawImage(
          tile,
          u * tile.naturalWidth,
          0,
          (tile.naturalWidth / sw) * 2,
          (cut * tile.naturalHeight) / 286,
          x,
          0,
          2,
          66 + 72 * arch - 14 * arch,
        );
      }
    });
    base = makeCanvas(1500, 450, (g) => {
      g.scale(3, 3);
      g.translate(250, 0);
      let sh = g.createRadialGradient(0, 0, 0, 0, 0, 250);
      sh.addColorStop(0, '#0d0503fe');
      sh.addColorStop(0.68, '#0e0402d1');
      sh.addColorStop(1, '#10050100');
      g.save();
      g.translate(0, 113);
      g.scale(1, 0.115);
      g.fillStyle = sh;
      g.fillRect(-250, -250, 500, 500);
      g.restore();
      for (const side of [-1, 1]) {
        g.save();
        g.scale(side, 1);
        g.translate(149, 40);
        g.shadowColor = '#140600';
        g.shadowBlur = 10;
        path(
          g,
          [
            [0, 0],
            [62, 0],
            [78, 20],
            [76, 73],
            [-2, 73],
            [-4, 19],
          ],
          '#37180e',
          '#110a06',
          3,
        );
        g.shadowBlur = 0;
        path(
          g,
          [
            [0, 0],
            [65, 0],
            [78, 18],
            [-4, 18],
          ],
          '#b16c37',
          '#371a0e',
          1.5,
        );
        g.fillStyle = grad(g, 0, 18, 0, 75, [
          [0, '#eba15a'],
          [0.04, '#814322'],
          [0.21, '#96512b'],
          [0.91, '#4d2412'],
          [1, '#23110b'],
        ]);
        g.fillRect(-2, 18, 78, 55);
        for (let i = 0; i < 460; i++) {
          let y = 18 + rand() * 54,
            x = rand() * 75;
          path(
            g,
            [
              [x, y],
              [Math.min(76, x + 3 + rand() * 66), y + rand() * 2 - 1],
            ],
            null,
            rand() > 0.4 ? '#30120a63' : '#fab86748',
            rand() * 1.5,
          );
        }
        for (let i = 0; i < 5; i++) {
          g.strokeStyle = '#29100174';
          g.lineWidth = 0.76;
          g.beginPath();
          g.ellipse(33, 47, 3 + i * 6, 1 + i * 1.4, 0.035, 0, Math.PI * 2);
          g.stroke();
        }
        g.restore();
      }
    });
    phoneFace = makeCanvas(1200, 548, (g) => {
      g.scale(4, 4);
      round(
        g,
        0,
        0,
        300,
        137,
        21,
        grad(g, 0, 0, 300, 130, [
          [0, '#f8f2d8'],
          [0.15, '#515062'],
          [0.49, '#c4b29a'],
          [0.71, '#fefcf9'],
          [0.9, '#4d4338'],
          [1, '#dbc9ac'],
        ]),
      );
      round(g, 1.7, 1.7, 296.6, 133.6, 19.3, '#060608');
      round(g, 5, 5, 290, 127, 15.5, '#2431d6');
      g.save();
      g.clip();
      g.fillStyle = grad(g, 20, 150, 203, -24, [
        [0, '#090937'],
        [0.25, '#0e278c'],
        [0.42, '#008ff9'],
        [0.5, '#74ffff'],
        [0.51, '#055adb'],
        [0.69, '#160951'],
        [1, '#1577df'],
      ]);
      g.fillRect(0, 0, 300, 137);
      g.translate(201, 94);
      g.rotate(-0.62);
      for (let i = 0; i < 3; i++) {
        let sg = g.createRadialGradient(5, 19, 3, -20, -58, 140);
        sg.addColorStop(0, '#07032f');
        sg.addColorStop(0.52, '#0c1174');
        sg.addColorStop(0.87, i === 0 ? '#325ded' : '#105eff');
        sg.addColorStop(0.977, '#58e8ff');
        sg.addColorStop(1, '#b6faff');
        oval(g, 0, 0, 144, 92, sg);
        g.translate(87, 24);
        g.rotate(0.32);
      }
      g.restore();
      round(g, 10, 52, 9, 33, 5, '#050508');
      oval(g, 14.6, 59, 2.7, 2.7, '#172441');
      g.fillStyle = 'white';
      g.textAlign = 'center';
      g.font = 'bold 39px Arial,sans-serif';
      g.fillText('9:41', 150, 75);
      g.strokeStyle = 'white';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(150, 27, 4, Math.PI, Math.PI * 2);
      g.stroke();
      round(g, 144, 26, 12, 8, 1.5, 'white');
      for (let i = 0; i < 4; i++) g.fillRect(249 + 2.8 * i, 18 - i * 1.5, 2, 2 + i * 1.5);
      round(g, 263, 14, 10, 6, 1.3, '#fff');
      round(g, 116, 123, 68, 2, 1, '#fff');
      g.save();
      g.beginPath();
      g.roundRect(5, 5, 290, 127, 16);
      g.clip();
      path(
        g,
        [
          [0, 0],
          [146, 0],
          [76, 137],
          [0, 137],
        ],
        grad(g, 0, 0, 80, 120, [
          [0, '#fffb'],
          [0.32, '#ffffff36'],
          [1, '#ffffff0c'],
        ]),
      );
      path(
        g,
        [
          [149, 0],
          [160, 0],
          [90, 137],
          [79, 137],
        ],
        '#fff1',
      );
      g.restore();
    });
    for (let i = 0; i < 63; i++)
      lines.push([rand() * 6.28, rand() * 0.1, 0.24 + rand() * 0.31, rand() * 0.6]);
    for (let i = 0; i < 30; i++) flecks.push([rand(), rand(), rand(), rand(), rand()]);
  }
  function paintPhone(x, y, w, tilt, rotation, damage, g = ctx) {
    g.save();
    g.translate(x, y);
    g.rotate(rotation);
    g.scale(w / 300, w / 300);
    const depth = 13 * (1 - tilt * 0.78);
    g.save();
    g.translate(0, depth + 2);
    g.scale(1, tilt);
    g.shadowColor = 'black';
    g.shadowBlur = 14;
    round(g, -150, -68.5, 300, 137, 21, '#060504');
    g.restore();
    const edge = grad(g, -150, 0, 150, 0, [
      [0, '#26242b'],
      [0.025, '#dcd7ce'],
      [0.06, '#6b686a'],
      [0.29, '#222431'],
      [0.4, '#a1a8af'],
      [0.62, '#383943'],
      [0.91, '#797976'],
      [0.96, '#efe1cc'],
      [1, '#373334'],
    ]);
    for (let j = depth; j > 0; j -= 1) {
      g.save();
      g.translate(0, j);
      g.scale(1, tilt);
      round(g, -150, -68.5, 300, 137, 21, edge);
      g.restore();
    }
    round(g, -77, tilt * 68 + depth * 0.29, 38, 3.2, 1.5, '#16161d');
    round(g, 35, tilt * 68 + depth * 0.3, 17, 3, 1.5, '#111118');
    g.scale(1, tilt);
    g.drawImage(phoneFace, -150, -68.5, 300, 137);
    g.beginPath();
    g.roundRect(-145, -63.5, 290, 127, 16);
    g.clip();
    if (damage > 0) {
      g.fillStyle = 'rgba(0,6,18,' + Math.min(0.55, damage * 0.45) + ')';
      g.fillRect(-150, -69, 300, 138);
      const xx = run.hitX * 280,
        yy = run.hitZ * 124;
      if (damage > 0.44) {
        for (let j = 0; j < 11; j++) {
          g.fillStyle = ['#3bf4', '#f2d5', '#fff3', '#0eb6'][j % 4];
          g.fillRect(xx + Math.sin(j * 78.98) * 45, yy, 1 + (j % 3) * 0.3, 126);
        }
      }
      oval(g, xx, yy, 3.9 * damage, 5 * damage, '#111927');
      for (const line of cracks) {
        if (line.start >= damage) continue;
        const count = Math.min(line.points.length, Math.floor((damage - line.start) * 66) + 2);
        g.globalAlpha = clamp((damage - line.start) * 19);
        const a = line.points.slice(0, count);
        path(g, a, null, '#040617cc', line.width * 2.15);
        path(g, a, null, '#effdff', line.width);
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }
  function buildCracks() {
    cracks = [];
    let rng = seededRandom(577 + run.force);
    const ox = run.hitX * 280,
      oy = run.hitZ * 124;
    for (let i = 0; i < 19; i++) {
      let x = ox,
        y = oy,
        a = ((i + rng() * 0.7) * 2 * Math.PI) / 19,
        p = [[x, y]],
        start = rng() * 0.47;
      for (let j = 1; j < 57; j++) {
        const dist = 1.5 + rng() * (j < 6 ? 4 : 11),
          dir = a + (rng() - 0.5) * 1.14;
        x += Math.cos(dir) * dist;
        y += Math.sin(dir) * dist;
        p.push([x, y]);
        a += (rng() - 0.5) * 0.25;
        if (rng() < 0.36) {
          const q = [[x, y]];
          let xx = x,
            yy = y,
            b = dir + (rng() > 0.5 ? 1 : -1) * (0.45 + rng());
          for (let k = 0; k < 2 + rng() * 8; k++) {
            b += rng() - 0.5;
            xx += Math.cos(b) * (2 + rng() * 5);
            yy += Math.sin(b) * (2 + rng() * 5);
            q.push([xx, yy]);
          }
          cracks.push({ start: start + j / 66 + 0.07, points: q, width: 0.16 + rng() * 0.38 });
        }
        if (Math.abs(y) > 69 || Math.abs(x) > 154) break;
      }
      cracks.push({ points: p, width: 0.37 + rng() * 0.67, start });
    }
    for (let r = 4; r <= 29; r += 4) {
      let q = [[ox + r, oy]];
      for (let i = 1; i < 18; i++) {
        let a = (i * 6.283) / 17,
          d = r * (0.72 + rng() * 0.47);
        q.push([ox + d * Math.cos(a), oy + d * Math.sin(a)]);
        if (rng() < 0.18) {
          cracks.push({ points: q, width: 0.43, start: r / 55 });
          q = [[ox + d * Math.cos(a), oy + d * Math.sin(a)]];
        }
      }
      cracks.push({ points: q, width: 0.36, start: r / 57 });
    }
  }
  function scatterTiles(event) {
    const rand = Math.random,
      speed = event.speed;
    for (let sign of [-1, 1]) {
      let length = 88 + rand() * 94;
      rubble.push({
        x: sign * (200 - length * 0.5),
        y: event.n * 4 + 2,
        z: rand() * 32,
        vx: sign * (342 + rand() * 695 + speed * 0.1),
        vy: -(rand() * 400 + 80),
        a: sign * rand() * 0.21,
        spin: sign * (rand() * 10 + 3),
        len: length,
        th: 4 + rand() * 7,
        t: 0,
        layer: Math.floor(rand() * 6),
        bounce: 0,
        sign,
      });
      for (let i = 0; i < 4; i++)
        dust.push({
          x: sign * (85 + rand() * 116),
          y: event.n * 4,
          vx: sign * (125 + rand() * 1130),
          vy: rand() * 690 - 465,
          w: rand() * 10 + 1,
          t: 0,
          color: ['#231d20', '#696572', '#ffb432', '#ffe5a2'][i],
          type: i,
        });
    }
    if (event.n % 3 === 1) shake = reduce ? 0 : 10;
  }
  function celebrate() {
    confetti = Array.from({ length: 160 }, (_, i) => ({
      x: i % 2 ? W * 0.03 : W * 0.97,
      y: H * 0.83,
      vx: (i % 2 ? 1 : -1) * W * (0.05 + Math.random() * 0.58),
      vy: -(0.6 + Math.random() * 0.63) * H,
      a: Math.random() * 6,
      s: Math.random() * 10 + 4,
      col: ['#ef370e', '#fff3ac', '#eda600', '#ffcc29', '#ff633c'][i % 5],
    }));
  }
  function drawDebris(dt) {
    const g = ctx;
    for (let r of rubble) {
      r.t += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 1840 * dt;
      r.a += r.spin * dt;
      if (r.y > 480 + r.z && r.vy > 0) {
        r.y = 480 + r.z;
        r.vy *= -0.25;
        r.vx *= 0.3;
        r.spin *= 0.4;
        r.bounce++;
      }
      if (Math.abs(r.x) * sceneScale > W * 0.64 || r.bounce > 3) {
        r.t = 2;
        continue;
      }
      g.save();
      g.translate(r.x, r.y);
      g.rotate(r.a);
      g.scale(r.sign, 1);
      g.globalAlpha = clamp((1.42 - r.t) * 3);
      const l = r.len / 2,
        h = r.th;
      path(
        g,
        [
          [-l, -h],
          [-l * 0.86, -h * 1.5],
          [l, -h * 0.7],
          [l, h],
          [-l * 0.96, h],
          [-l * 0.9, h * 0.4],
        ],
        '#232330',
        '#0c0c0f',
        1.1,
      );
      g.save();
      g.clip();
      g.drawImage(
        tile,
        0,
        (0.08 + r.layer * 0.11) * tile.naturalHeight,
        tile.naturalWidth * 0.5,
        tile.naturalHeight * 0.15,
        -l,
        -h * 1.5,
        l * 2,
        h * 2.38,
      );
      g.restore();
      path(
        g,
        [
          [-l, -h],
          [-l * 0.86, -h * 1.5],
          [-l * 0.75, -h * 0.3],
          [-l * 0.82, h * 0.7],
          [-l * 0.96, h],
          [-l * 0.9, h * 0.4],
        ],
        '#ac8772',
        '#29232b',
        0.6,
      );
      path(
        g,
        [
          [-l, -h],
          [-l * 0.86, -h * 1.5],
          [l, -h * 0.75],
        ],
        null,
        '#fddea4',
        0.8,
      );
      g.restore();
    }
    rubble = rubble.filter((r) => r.t < 1.45);
    for (let p of dust) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 1550 * dt;
      g.globalAlpha = clamp(1.3 - p.t * 2);
      let a = p.w;
      if (p.type < 2)
        path(
          g,
          [
            [p.x - a, p.y - a],
            [p.x + a, p.y - 0.24 * a],
            [p.x, p.y + a],
          ],
          p.color,
          '#151414',
          0.7,
        );
      else
        path(
          g,
          [
            [p.x, p.y],
            [p.x + p.vx * 0.044, p.y + p.vy * 0.044],
            [p.x + 2, p.y + 2],
          ],
          p.color,
        );
    }
    g.globalAlpha = 1;
    dust = dust.filter((p) => p.t < 0.66);
  }
  function drawParticles(now, dt) {
    const g = ctx;
    if (phase !== 'check' && phase !== 'result')
      for (let [u, v, t, k, a] of flecks) {
        let f = reduce ? 0 : now * 0.001,
          x = ((u + f * (0.012 + 0.045 * k)) % 1) * W,
          y = ((v - f * (0.023 + 0.054 * a) + 1000) % 1) * H;
        if (y > H * 0.87) continue;
        g.save();
        g.translate(x, y);
        g.rotate(5 * t + f * 0.89);
        let s = sceneScale * (1.45 + t * 4.3);
        path(
          g,
          [
            [-s * 1.7, 0],
            [s * 0.6, -s * 0.6],
            [s * 2, 0],
            [s * 0.67, s * 0.65],
          ],
          y > H * 0.56 ? '#ffc36a' : '#a6260ab0',
        );
        g.restore();
      }
    for (let p of confetti) {
      p.x += dt * p.vx;
      p.y += dt * p.vy;
      p.vy += H * 0.75 * dt;
      p.a += dt * p.s;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = p.col;
      g.fillRect(0, 0, sceneScale * p.s * 0.69, sceneScale * Math.cos(p.a * 1.63) * p.s * 1.8);
      g.restore();
    }
    confetti = confetti.filter((p) => p.y < H * 1.2);
  }

  function drawSleeve(g, x, y, w, h) {
    g.save();
    g.translate(x, y);
    g.scale(w / 300, h / 400);
    const cloth = grad(g, 70, 0, 324, 22, [
      [0, '#563226'],
      [0.13, '#c29873'],
      [0.27, '#f6e3bb'],
      [0.32, '#b18560'],
      [0.43, '#f6deb2'],
      [0.65, '#fff1d6'],
      [0.86, '#d9b792'],
      [1, '#533225'],
    ]);
    g.beginPath();
    g.moveTo(19, -970);
    g.lineTo(415, -970);
    g.lineTo(324, -79);
    g.quadraticCurveTo(308, -45, 316, -30);
    g.lineTo(300, 58);
    g.bezierCurveTo(247, 21, 134, 6, 74, 22);
    g.lineTo(82, -16);
    g.lineTo(73, -37);
    g.lineTo(86, -71);
    g.closePath();
    g.fillStyle = cloth;
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#1e0f0d';
    g.stroke();
    g.clip();
    for (const fold of [
      [
        [86, -18],
        [118, -209],
        [89, -74],
        [79, -299],
      ],
      [
        [88, -61],
        [146, -330],
        [102, -81],
        [165, -170],
      ],
      [
        [119, -35],
        [153, -106],
        [189, -378],
        [166, -96],
      ],
      [
        [171, -37],
        [210, -165],
        [223, -329],
        [214, -232],
      ],
      [
        [237, -12],
        [303, -295],
        [274, -108],
        [306, -173],
      ],
      [
        [282, 19],
        [320, -171],
        [297, 7],
      ],
    ])
      path(g, fold, '#603a2485', '#492b1c', 1.1);
    for (let i = 0; i < 6; i++) {
      const yy = [-25, -22, -13, 2, 9, 13][i];
      g.beginPath();
      g.moveTo(69, yy);
      g.bezierCurveTo(151, yy - 19, 248, yy + 4, 311, yy + 34);
      g.strokeStyle = i === 1 ? '#ffefd1' : i === 0 ? '#2b170f' : '#72533e';
      g.lineWidth = i === 0 ? 3.5 : 1.3;
      g.stroke();
    }
    g.restore();
  }
  function render(now, dt) {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const hit = phase === 'hit',
      checking = phase === 'check',
      res = phase === 'result';
    const anim = checking || res;
    const z = res ? 1 : checking ? smooth(checkTime / 0.59) : 0,
      r = res ? smooth((checkTime - revealAt) / 0.4) : 0;
    const n = run ? run.broken : 0;
    const shakeX = shake * (Math.random() - 0.5),
      shakeY = shake * (Math.random() - 0.5);
    shake *= Math.exp(-dt * 21);
    if (anim) {
      g.fillStyle = 'rgba(16,9,5,' + 0.78 * z + ')';
      g.fillRect(0, 0, W, H);
    }
    if (!anim || z < 1) {
      g.save();
      g.translate(mid + shakeX, stackTop + shakeY);
      g.scale(sceneScale, verticalScale);
      g.globalAlpha = 1 - z;
      g.drawImage(base, -250, 358, 500, 150);
      if (n < 100) {
        let top = n * 4;
        g.imageSmoothingQuality = 'medium';
        g.drawImage(stack, 0, 3, 1200, (100 - n) * 12 + 76, -200, top, 400, (100 - n) * 4 + 25.33);
        g.drawImage(cap, -200, top - 18, 400, 41.66);
        if (hit && run.stoppedAt < 0) {
          let x = (1 + Math.sin(n * 15)) * 14;
          path(
            g,
            [
              [-15, top - 17],
              [x, top - 9],
              [x - 21, top - 6],
              [x - 7, top + 1],
            ],
            null,
            '#16130f',
            2,
          );
        }
      }
      g.restore();
    }
    let phoneWidth = lerp(sceneScale * 271, Math.min(W * 0.795, H * 0.97), z);
    let phoneX = mid,
      phoneY = lerp(H * 0.804, H * 0.505, z);
    if (res) {
      phoneWidth = lerp(
        phoneWidth,
        portrait ? Math.min(W * 0.74, H * 0.68) : Math.min(W * 0.41, H * 0.87),
        r,
      );
      phoneX = lerp(mid, (portrait ? 0.5 : 0.255) * W, r);
      phoneY = lerp(phoneY, H * (portrait ? 0.191 : 0.5), r);
    }
    if (z > 0) {
      g.save();
      g.globalAlpha = 0.73 * z;
      let aura = g.createRadialGradient(phoneX, phoneY, 0, phoneX, phoneY, phoneWidth * 0.74);
      aura.addColorStop(0, '#da8d47b0');
      aura.addColorStop(1, '#39090200');
      g.fillStyle = aura;
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    const damaged = anim && run.cause ? clamp((checkTime - crackAt) / 1.08) : 0;
    paintPhone(
      phoneX + shakeX,
      phoneY + shakeY,
      phoneWidth,
      lerp(0.474, 0.988, z),
      -0.034 - z * 0.082,
      damaged,
    );
    if (!anim || z < 1) {
      g.save();
      g.translate(mid + shakeX, stackTop + shakeY);
      g.scale(sceneScale, verticalScale);
      if (!anim) {
        const bottom = run ? run.tip : -66 + (reduce ? 0 : Math.sin(now / 285) * 7);
        const fw = portrait ? Math.min(312, (280 * verticalScale) / sceneScale) : 300;
        const fh = ((fw * 4) / 3) * (portrait ? Math.min(1, (sceneScale / verticalScale) * 1.39) : 1);
        if (hit && bottom > 0) {
          const trail = g.createLinearGradient(0, bottom - fh - 180, 0, bottom);
          trail.addColorStop(0, '#fff0');
          trail.addColorStop(0.6, '#ffbd7544');
          trail.addColorStop(1, '#fed387ee');
          for (let i = -5; i <= 5; i++) {
            let x = i * 30;
            path(
              g,
              [
                [x - 10, -650],
                [x + Math.sin(i) * 17, -650],
                [x * 0.88, bottom - 35],
              ],
              trail,
            );
          }
        }
        const armX = -fw * 0.478,
          armY = bottom - fh;
        g.drawImage(hand, armX, armY, fw, fh);
        if (armY + fh * 0.15 > -stackTop / verticalScale - 20) drawSleeve(g, armX, armY, fw, fh);
        if (hit) {
          if (run.time >= 0 && run.sinceStop < 0.2) {
            let glow = g.createRadialGradient(0, bottom, 0, 0, bottom, 210);
            glow.addColorStop(0, '#fff6ca70');
            glow.addColorStop(0.68, '#ffbe4319');
            glow.addColorStop(1, '#ee730000');
            g.fillStyle = glow;
            g.fillRect(-210, bottom - 210, 420, 420);
          }
          drawDebris(dt);
          for (let p of run.chips)
            if (!p.dead) {
              g.save();
              g.translate(p.x, p.y + p.z * 0.18);
              g.rotate(p.a);
              let s = p.size;
              path(
                g,
                [
                  [-s, -s * 0.68],
                  [s, -s * 0.8],
                  [s * 0.8, s * 0.7],
                  [-s * 0.45, s],
                ],
                '#49434a',
                '#e9b677',
                0.9,
              );
              g.restore();
            }
        }
      }
      g.restore();
    }
    if (hit && run.time >= 0 && run.sinceStop < 0.24 && !reduce) {
      const cx = mid,
        cy = stackTop + run.depth * verticalScale;
      g.save();
      g.globalAlpha = 0.64 * (1 - clamp(run.sinceStop / 0.24));
      for (let [a, j, l, d] of lines) {
        let s = Math.sin(a),
          c = Math.cos(a),
          out = Math.max(W, H) * 1.2,
          inner = sceneScale * (290 + l * 190 + j * Math.sin(now * 0.06) * 850),
          sw = d * 52;
        path(
          g,
          [
            [cx + inner * c, cy + inner * s],
            [cx + out * c - sw * s, cy + out * s + sw * c],
            [cx + out * c, cy + out * s],
          ],
          d < 0.25 ? '#fff9cb' : '#100a05',
        );
      }
      g.restore();
    }
    if (shine > 0 && !reduce) {
      g.fillStyle = 'rgba(255,237,172,' + shine + ')';
      g.fillRect(0, 0, W, H);
      shine *= Math.exp(-dt * 18);
    }
    drawParticles(now, dt);
  }

  let phase = 'loading',
    gaugeStart = 0,
    run = null,
    lastTime = 0,
    accumulator = 0,
    checkTime = 0,
    crackAt = 0,
    revealAt = 0;
  let audio,
    noise,
    master,
    sound = false,
    mutedSince = 0,
    boardRequest = 0,
    shareBlob,
    shareURL;
  const numbers = new Intl.NumberFormat('en-US');
  const fmt = (x) => numbers.format(x);
  const yen = (n) => '¥' + fmt(n);
  const dialog = $('modal');
  const put = (id, str) => ($(id).textContent = str);
  const setPhase = (p) => {
    stage.dataset.scene = phase = p;
    $('inspection').hidden = p !== 'check';
    $('result').hidden = p !== 'result';
  };
  function fitLabels() {
    for (const [el, max] of [
      [$('motto'), 0.84],
      [document.querySelector('.power'), 0.8],
      [$('strike').querySelector('span'), 0.66],
    ]) {
      el.style.fontSize = '';
      const size = parseFloat(getComputedStyle(el).fontSize),
        width = el === $('strike').querySelector('span') ? $('strike').clientWidth : el.clientWidth;
      let range = document.createRange();
      range.selectNodeContents(el);
      const rw = range.getBoundingClientRect().width;
      if (rw > width * max && width) el.style.fontSize = (size * width * max) / rw + 'px';
    }
  }
  for (const [code, name] of Object.entries(languages)) $('lang').add(new Option(name, code));
  $('lang').onchange = (e) => {
    lang = e.target.value;
    savePref('lang', lang);
    translate();
  };
  function toggleAudio() {
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        master = audio.createGain();
        master.gain.value = 0.63;
        master.connect(audio.destination);
        const len = audio.sampleRate * 3;
        noise = audio.createBuffer(1, len, audio.sampleRate);
        const buf = noise.getChannelData(0);
        for (let i = 0; i < len; i++) buf[i] = Math.random() * 2 - 1;
      }
      if (audio.state === 'suspended') audio.resume();
      sound = !sound;
      master.gain.value = sound ? 0.63 : 0;
      $('speaker').setAttribute('href', sound ? '#soundOn' : '#soundOff');
      $('mute').setAttribute('aria-pressed', sound);
      if (sound) note(640, 0.12, 0.2, 0, 960);
    } catch {}
  }
  function note(hz, seconds, amp, wait = 0, end = hz, type = 'sine', attack = 0.004) {
    if (!sound) return;
    const at = audio.currentTime + wait,
      v = audio.createGain();
    v.connect(master);
    v.gain.setValueAtTime(0.0001, at);
    v.gain.linearRampToValueAtTime(amp, at + attack);
    v.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    let s;
    if (type === 'noise') {
      s = audio.createBufferSource();
      s.buffer = noise;
      const f = audio.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(hz, at);
      f.frequency.exponentialRampToValueAtTime(end, at + seconds);
      f.Q.value = 0.85;
      s.connect(f).connect(v);
      s.start(at, Math.random() * 0.32);
    } else {
      s = audio.createOscillator();
      s.type = type;
      s.frequency.setValueAtTime(hz, at);
      s.frequency.exponentialRampToValueAtTime(end, at + seconds);
      s.connect(v);
      s.start(at);
    }
    s.stop(at + seconds + 0.05);
    s.onended = () => {
      s.disconnect();
      v.disconnect();
    };
  }
  function clash() {
    note(148, 0.45, 0.76, 0, 36);
    note(620, 0.32, 0.6, 0, 112, 'noise');
  }
  function roar() {
    note(870, 2.55, 0.63, 0.04, 1280, 'noise', 0.39);
    for (let i = 0; i < 22; i++)
      note(
        215 + Math.random() * 405,
        0.74 + Math.random() * 1.44,
        0.033,
        Math.random() * 0.43,
        560 + Math.random() * 320,
        'triangle',
        0.24,
      );
    for (let i = 0; i < 26; i++) note(1490, 0.14, 0.18, Math.random() * 1.2, 3100, 'noise');
    [392, 494, 587, 784].forEach((n, i) => note(n, 0.68, 0.13, i * 0.09, n, 'triangle'));
  }
  function glass() {
    for (let j = 0; j < 19; j++) {
      let t = j === 0 ? 0 : Math.pow(Math.random(), 1.3) * 0.96,
        f = 950 + Math.random() * 3400;
      note(f, 0.058, 0.4, t, 5300, 'noise');
      note(f, 0.16, 0.086, t, f * 0.9);
    }
    note(142, 0.56, 0.38, 0.62, 33);
  }
  $('mute').onclick = toggleAudio;
  $('mute').setAttribute('aria-pressed', 'false');
  function updateScore(n) {
    put('broken', n);
    put('amount', fmt(money(n)));
    $('cash').style.fontSize = n === 100 ? 'min(5.9cqh,4.1cqw)' : '';
  }
  function updateGauge(k) {
    const pct = (1 - k) * 100 + '%';
    $('needle').style.top = pct;
    $('shade').style.height = pct;
    put('percent', Math.floor(k * 100) + '%');
    $('percent').style.color = k > 0.94 ? '#ff6044' : '#fff';
  }
  function restart() {
    setPhase('ready');
    gaugeStart = performance.now();
    lastTime = gaugeStart;
    run = null;
    accumulator = 0;
    shine = shake = 0;
    confetti = [];
    rubble = [];
    dust = [];
    checkTime = 0;
    updateScore(0);
    updateGauge(0);
    $('strike').disabled = false;
    if (shareURL) URL.revokeObjectURL(shareURL);
    shareBlob = shareURL = null;
    boardRequest++;
  }
  function strike() {
    if (phase !== 'ready' || dialog.open) return;
    setPhase('hit');
    $('strike').disabled = true;
    const now = performance.now(),
      k = gauge(now - gaugeStart);
    run = new Strike(Math.round(k * MAX_FORCE));
    updateGauge(k);
    put('impact', fmt(run.force) + ' N');
    lastTime = now;
    if (sound && audio.state === 'suspended') audio.resume();
    note(240, 0.26, 0.45, 0, 1680, 'noise', 0.17);
  }
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || phase !== 'ready') return;
    if (e.target.closest('button:not(#strike),select,label,dialog,a,input')) return;
    strike();
  });
  $('strike').onclick = (e) => {
    if (e.detail === 0) strike();
  };
  $('retry').onclick = restart;
  document.addEventListener('keydown', (e) => {
    if (dialog.open || e.repeat || e.target.closest('input,select')) return;
    if (
      e.code === 'Space' &&
      phase === 'ready' &&
      (!e.target.closest('button') || e.target.id === 'strike')
    ) {
      e.preventDefault();
      strike();
    } else if (e.code === 'Space' && phase === 'result' && !e.target.closest('button')) {
      e.preventDefault();
      restart();
    }
  });
  function inspect() {
    setPhase('check');
    checkTime = 0;
    crackAt = run.broken === 100 ? 2.26 : 1.08;
    revealAt = crackAt + (run.cause ? 1.31 : 0.62);
    const label = document.createElement('span');
    label.textContent = run.broken === 100 ? L.all : L.tiles + '  ' + run.broken + L.unit;
    const peak = document.createElement('small');
    peak.textContent = fmt(run.force) + ' N';
    label.append(peak);
    $('award').replaceChildren(label, document.createTextNode(yen(money(run.broken))));
    put('testState', L.wait);
    $('testState').style.animation = '';
    $('testState').style.color = '';
    buildCracks();
    if (run.broken === 100) {
      celebrate();
      roar();
    } else note(530, 0.12, 0.1);
  }
  function reveal() {
    setPhase('result');
    put('outcome', run.cause ? L.lost : run.broken === 100 ? L.perfect : run.broken ? L.win : L.miss);
    put('rTiles', run.broken + ' / 100' + L.unit);
    put('rPower', fmt(run.force) + ' N');
    put('rState', L[run.cause || 'safe']);
    $('rState').style.color = run.cause ? '#b7230d' : '#116942';
    $('loss').hidden = !run.cause;
    put('rLoss', yen(money(run.broken)));
    put('rCash', yen(run.cause ? 0 : money(run.broken)));
    if (run.cause) note(115, 0.74, 0.4, 0, 31);
    else if (run.broken > 0) [524, 659, 784, 1048].forEach((hz, i) => note(hz, 0.49, 0.15, i * 0.08));
    if (run.broken === 100 && !run.cause) celebrate();
    const current = run;
    generateCard().toBlob((blob) => {
      if (current === run && blob && !shareBlob) setShareImage(blob);
    }, 'image/png');
  }
  function loop(now) {
    let dt = clamp((now - lastTime) / 1000, 0, 0.065);
    lastTime = now;
    if (dialog.open) {
      gaugeStart += dt * 1000;
      requestAnimationFrame(loop);
      return;
    }
    if (phase === 'ready') updateGauge(gauge(now - gaugeStart));
    else if (phase === 'hit') {
      const prev = run.time;
      let scale = 1;
      if (run.broken > 92 && run.sinceStop < 0.05) scale = 0.37;
      else if (run.time > 0 && run.sinceStop < 0) scale = 0.75;
      dt *= scale;
      accumulator += dt;
      while (accumulator >= STEP) {
        run.advance();
        accumulator -= STEP;
      }
      if (prev < 0 && run.time >= 0) {
        clash();
        shine = 0.37;
        shake = reduce ? 0 : 19;
      }
      if (run.events.length) {
        updateScore(run.broken);
        for (const e of run.events) scatterTiles(e);
        for (let i = 0; i < Math.min(4, run.events.length); i++) {
          const delay = i * 0.004;
          note(2000 + Math.random() * 2800, 0.085, 0.34, delay, 500, 'noise');
          note(440 + Math.random() * 400, 0.11, 0.09, delay, 184, 'triangle');
        }
        if (run.broken === 100) {
          shine = 0.43;
          clash();
        }
        run.events.length = 0;
      }
      if (run.sinceStop >= 0.69) inspect();
    } else {
      const prev = checkTime;
      checkTime += dt;
      if (phase === 'check') {
        if (prev < crackAt && checkTime >= crackAt) {
          if (run.cause) {
            glass();
            shake = reduce ? 0 : 8;
          } else {
            note(959, 0.39, 0.16);
            note(1438, 0.51, 0.1, 0.12);
          }
        }
        if (checkTime >= crackAt + (run.cause ? 0.48 : 0)) {
          put('testState', L[run.cause || 'safe']);
          $('testState').style.animation = 'none';
          $('testState').style.color = run.cause ? '#ff6948' : '#feec93';
        }
        if (checkTime >= revealAt) reveal();
      }
    }
    render(now, dt);
    requestAnimationFrame(loop);
  }
  function openModal(title, body) {
    put('mtitle', title);
    for (const id of ['words', 'board', 'posting']) $(id).hidden = id !== body;
    dialog.showModal();
  }
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      dialog.close();
  });
  dialog.onclose = () => {
    boardRequest++;
  };
  $('help').onclick = () => {
    put('words', L.guide);
    openModal(L.help, 'words');
  };
  $('stream').onclick = () => {
    put('words', L.rules);
    openModal(L.stream, 'words');
  };
  const rankApi = 'https://hfxeeliebgszguzuuvxu.supabase.co/rest/v1/rpc/kawara_rank';
  const publicKey = 'sb_publishable_WvLJOzY6gaQuaG4PlwYm_A_3oWfLtHK';
  async function showBoard(nickname) {
    const page = ++boardRequest;
    const submit = !!nickname;
    $('entries').replaceChildren();
    put('msg', L.loading);
    $('send').disabled = true;
    const ctrl = new AbortController(),
      timer = setTimeout(() => ctrl.abort(), 8500);
    try {
      const res = await fetch(rankApi, {
        method: 'POST',
        headers: { apikey: publicKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(submit ? { n: nickname, c: run.broken } : {}),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error('Request failed');
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error('Invalid scores');
      if (boardRequest !== page) return;
      if (submit) {
        savePref('name', nickname);
        $('submitForm').hidden = true;
      }
      const personalBest = rows.find((row) => row.player === nickname);
      const msg = submit
        ? personalBest?.broken > run.broken
          ? L.previous
          : L.done
        : phase === 'result' && !eligible()
          ? L.noPrize
          : L.scoreRule;
      put('msg', msg + (rows.length ? '' : ' ' + L.none));
      rows.forEach((entry, i) => {
        const line = document.createElement('div');
        line.className = 'row';
        for (const [tag, str] of [
          ['b', i + 1],
          ['span', entry.player],
          ['strong', yen(entry.score)],
        ]) {
          const el = document.createElement(tag);
          el.textContent = str;
          line.append(el);
        }
        if (nickname === entry.player) line.style.backgroundColor = '#ffdb70';
        $('entries').append(line);
      });
    } catch {
      if (boardRequest === page) put('msg', submit ? L.failed : L.offline);
    } finally {
      clearTimeout(timer);
      if (boardRequest === page) $('send').disabled = false;
    }
  }
  function eligible() {
    return phase === 'result' && !run.cause && run.broken > 0;
  }
  $('rank').onclick = $('rRank').onclick = () => {
    $('name').value = getPref('name') || '';
    $('submitForm').hidden = !eligible();
    openModal(L.rank, 'board');
    showBoard();
  };
  $('submitForm').onsubmit = (e) => {
    e.preventDefault();
    const name = $('name').value.trim();
    if (!eligible() || $('send').disabled) return;
    if (!name) {
      put('msg', L.failed);
      return;
    }
    showBoard(name);
  };
  function generateCard() {
    const card = makeCanvas(1200, 675, (g) => {
      g.fillStyle = grad(g, 0, 0, 810, 600, [
        [0, '#3f0d06'],
        [0.35, '#1c110a'],
        [1, '#0f0906'],
      ]);
      g.fillRect(0, 0, 1200, 675);
      oval(g, 292, 312, 265, 265, '#c0200c');
      g.save();
      g.translate(294, 188);
      g.rotate(-0.086);
      g.drawImage($('logo'), -222, -145, 444, 296);
      g.restore();
      paintPhone(292, 466, 452, 0.94, -0.095, run.cause ? 1 : 0, g);
      g.fillStyle = '#fff0d5';
      g.font = 'bold 25px sans-serif';
      g.textAlign = 'center';
      g.fillText('GAME CENTER-O', 292, 630);
      g.fillStyle = '#ffc459';
      g.font = '900 64px serif';
      g.fillText($('outcome').textContent, 862, 132, 568);
      [
        [L.tiles, 'rTiles'],
        [L.peak, 'rPower'],
        [L.screen, 'rState'],
        [L.before, 'rLoss'],
      ].forEach(([key, id], i) => {
        if (i === 3 && !run.cause) return;
        g.fillStyle = '#fff2d7';
        g.textAlign = 'left';
        g.font = 'bold 30px sans-serif';
        g.fillText(key, 595, 213 + i * 68, 241);
        g.textAlign = 'right';
        g.font = 'bold 34px sans-serif';
        g.fillText($(id).textContent, 1140, 213 + i * 68, 279);
      });
      g.fillStyle = '#fff2d7';
      g.fillRect(595, 452, 545, 3);
      g.textAlign = 'left';
      g.font = 'bold 32px sans-serif';
      g.fillText(L.prize, 595, 510, 445);
      g.fillStyle = '#ffc459';
      g.font = '102px Hit';
      g.textAlign = 'right';
      g.fillText($('rCash').textContent, 1140, 614, 545);
    });
    return card;
  }
  function setShareImage(blob) {
    shareBlob = blob;
    shareURL = URL.createObjectURL(blob);
  }
  $('share').onclick = async () => {
    const url = document.querySelector('link[rel="canonical"]').href;
    const caption =
      lang === 'ja'
        ? [
            run.broken + '枚割り。' + (run.cause ? 'スマホも割れた。' : 'スマホは無傷。'),
            '賞金 ' + $('rCash').textContent + '　' + $('rPower').textContent,
          ]
        : [
            L.tiles + ' ' + $('rTiles').textContent + '　' + $('rPower').textContent,
            L.screen + ' ' + $('rState').textContent + '　' + L.prize + ' ' + $('rCash').textContent,
          ];
    const str = [...caption, '#瓦割チキン破壊', url].join('\n');
    if (!shareBlob) {
      const data = generateCard().toDataURL('image/png').split(',')[1];
      setShareImage(
        new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/png' }),
      );
    }
    try {
      const files = [new File([shareBlob], 'kawara.png', { type: 'image/png' })];
      if (navigator.share && navigator.canShare?.({ files })) {
        await navigator.share({ text: str, files });
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    $('save').href = $('card').src = shareURL;
    $('intent').href = 'https://x.com/intent/post?text=' + encodeURIComponent(str);
    openModal($('share').ariaLabel, 'posting');
  };
  translate();
  document.fonts.ready.then(fitLabels);
  new ResizeObserver(() => {
    resize();
    fitLabels();
  }).observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      mutedSince = performance.now();
      if (audio) audio.suspend();
    } else {
      lastTime = performance.now();
      gaugeStart += lastTime - mutedSince;
      if (sound) audio.resume();
    }
  });
  Promise.all([hand.decode(), tile.decode(), $('logo').decode()]).then(() => {
    resize();
    prepareArtwork();
    restart();
    requestAnimationFrame(loop);
  });
})();
