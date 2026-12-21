(() => {
  const site=window.GameCenter;
  const script=name=>{
    const s=document.createElement('script');
    s.async=false; s.src=site.root+'common/js/'+name+'.js?v='+site.versions[name];
    document.head.append(s);
  };
  if(!site.bundled){
    script('result-ad');
    if(site.ads.h5Games.includes(site.game))script('h5-ad');
  }
  site.beforeReplay=site.beforeReplay||((go)=>go());
  site.finish=(value,lang,format)=>{
    site.remember(site.game);
    let best=value;
    try{
      const key='game.best:'+site.game;
      best=Math.max(value,Number(localStorage.getItem(key))||0);
      localStorage.setItem(key,String(best));
    }catch{}
    document.querySelector('#best').textContent=site.labels(lang)[2]+'  '+format(best);
    site.recommend(document.querySelector('#nextGame'),lang,1);
    site.track('level_end',{score:value});
  };
})();
window.GameCenter.sharePanel = function($,makeCanvas,grad,oval,paintPhone,openModal,getSession,setImage){
  function generateCard() {
    const {run,L}=getSession();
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
    setImage(blob);
    
  }
  $('share').onclick = async () => {
    const {run,lang,L}=getSession();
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
    if (!getSession().shareBlob) {
      const data = generateCard().toDataURL('image/png').split(',')[1];
      setShareImage(
        new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/png' }),
      );
    }
    try {
      const files = [new File([getSession().shareBlob], 'kawara.png', { type: 'image/png' })];
      if (navigator.share && navigator.canShare?.({ files })) {
        await navigator.share({ text: str, files });
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    $('save').href = $('card').src = getSession().shareURL;
    $('intent').href = 'https://x.com/intent/post?text=' + encodeURIComponent(str);
    openModal($('share').ariaLabel, 'posting');
  };
  return {generateCard,setShareImage};
};