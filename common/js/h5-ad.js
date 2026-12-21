(() => {
  const site=window.GameCenter;
  if(!site.ads.h5Games.includes(site.game))return;
  if(site.ads.client && location.protocol==="https:" && document.querySelector("#ad ins"))window.adBreak=window.adBreak||((params)=>(window.adsbygoogle=window.adsbygoogle||[]).push(params));
  site.beforeReplay=resume=>{
    if(!site.ads.client||location.protocol!=='https:'||typeof window.adBreak!=='function')return resume();
    let done=false;
    const finish=()=>{if(!done){done=true;resume()}};
    try{window.adBreak({type:'next',name:'replay',adBreakDone:finish})}catch{finish()}
  };
})();
