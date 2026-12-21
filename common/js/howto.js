(() => {
  const site = window.GameCenter;
  const labels = {
    ja:['次に遊ぶ','ゲーム一覧','自己ベスト'],en:['Play next','All games','Best'],
    ko:['다음 게임','게임 목록','최고 기록'],'zh-CN':['接着玩','游戏列表','最高纪录'],
    'zh-TW':['繼續玩','遊戲列表','最佳紀錄'],es:['Jugar ahora','Todos los juegos','Récord'],
    pt:['Jogar agora','Todos os jogos','Recorde'],fr:['Jeu suivant','Tous les jeux','Record'],
    de:['Weiter','Alle Spiele','Bestwert']
  };
  const playedKey='site.played';
  function readHistory(){
    try {const ids=JSON.parse(localStorage.getItem(playedKey));return Array.isArray(ids)?ids:[]}
    catch{return []}
  }
  site.remember = id => {
    try{localStorage.setItem(playedKey,JSON.stringify([id,...readHistory().filter(x=>x!==id)].slice(0,500)))}catch{}
  };
  let catalog;
  function loadCatalog(){
    if(!catalog) catalog=site.catalog?Promise.resolve(site.catalog):
      fetch(site.root+'games/games.json',{cache:'no-cache'}).then(r=>{
        if(!r.ok)throw Error('catalog '+r.status);
        return r.json();
      }).catch(()=>{catalog=null;return site.fallback});
    return catalog;
  }
  site.labels=lang=>labels[lang]||labels.en;
  site.recommend=async (target,lang,count)=>{
    const tag=target.dataset.render=String(Math.random());
    const list=await loadCatalog();
    if(target.dataset.render!==tag)return;
    const history=readHistory();
    const score=g=>history.includes(g.id)?1000-history.indexOf(g.id):g.category===site.category?0:1;
    const games=list.filter(g=>g.id!==site.game).sort((a,b)=>score(a)-score(b));
    const [next,all]=site.labels(lang);
    const more=document.createElement('a');
    more.href=site.home+'games/';more.textContent=all+' ↗';more.className='catalogLink';
    target.replaceChildren();
    for(const g of games.slice(0,count)){
      const a=document.createElement('a'),name=document.createElement('b'),img=new Image();
      a.href=site.home+g.path;a.className='nextGame';
      name.textContent=g.title[lang]||g.title.en;
      img.alt='';img.src=g.image;img.decoding='async';
      if(count===1){
        const small=document.createElement('small');small.textContent=next;
        name.prepend(small);
      }
      a.append(img,name);
      a.onclick=()=>{site.remember(g.id);site.track('select_game',{destination:g.id})};
      target.append(a);
    }
    target.append(more);
  };
  site.help=($,put,openModal,labels)=>{
    $('help').onclick=()=>{
      put('words',labels().guide);
      const nav=document.createElement('nav');nav.className='moreGames';
      $('words').append(nav);
      site.recommend(nav,document.documentElement.lang,4);
      openModal(labels().help,'words');
    };
    $('stream').onclick=()=>{put('words',labels().rules);openModal(labels().stream,'words')};
  };
})();
