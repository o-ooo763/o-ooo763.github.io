// The Japanese guide is in the original document. Isolate controls from game CSS.
(() => {
 const box=document.querySelector('gco-help');
 if(!box||box.shadowRoot)return;
 const root=box.attachShadow({mode:'open'});
 const content=box.innerHTML;
 box.replaceChildren();
 root.innerHTML=`<style>
 :host{all:initial!important;display:block!important;position:fixed!important;inset:0 auto auto 0!important;width:0!important;height:0!important;z-index:2147483646!important}
 *{box-sizing:border-box}button,a{font:inherit;cursor:pointer;touch-action:manipulation}
 button{border:none;border-radius:50%;background:#fffef9ed;color:#202b25;width:44px;height:44px;font:24px/1 system-ui;box-shadow:0 2px 10px #0003;display:grid;place-items:center}
 #open{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));pointer-events:auto}
 dialog{background:#fffef9;color:#1c2c25;border:0;border-radius:20px;width:min(390px,92vw);padding:0;max-height:84vh;max-height:84dvh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;pointer-events:auto;font:15px/1.75 system-ui,sans-serif;box-shadow:0 15px 60px #0004;text-align:left}
 dialog::backdrop{background:#101914a8}
 header{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;background:#eff5e8;position:sticky;top:0;gap:8px}
 header button{flex:none;font-size:21px;box-shadow:none}section{padding:0 21px 20px}
 h2{font-size:17px;color:#355a29;margin:16px 0 4px}p{margin:0;overflow-wrap:anywhere}
 a{display:block;padding:10px;color:#244d25;border:1px solid #b2c4ac;border-radius:12px;text-align:center;margin-top:12px;font-weight:bold}
 </style><button id="open" type="button" aria-label="遊び方・操作・コツ" aria-haspopup="dialog" title="遊び方"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><dialog aria-label="遊び方"><header><b></b><button aria-label="閉じる">×</button></header><section>${content}</section></dialog>`;
 root.querySelector('b').textContent=box.dataset.title;
 const btn=root.querySelector('#open'), dlg=root.querySelector('dialog');
 box.hidden=false;
 function place(){
   if(dlg.open)return;
   const rect=btn.getBoundingClientRect(),y=rect.top+22;
   const score=x=>document.elementsFromPoint(x,y).reduce((n,e)=>n+(e===box?0:e.closest('button,a,input,select,[role=button]')?100:e.matches('svg,span,b,strong,label')?5:0),0);
   const right=score(rect.left+22)>score(innerWidth-rect.left-22);
   btn.style.transform=right?'translateX(calc(100vw - 64px - env(safe-area-inset-left) - env(safe-area-inset-right)))':'';
 }
 btn.onclick=()=>{dlg.showModal();dlg.scrollTop=0};
 root.querySelector('header button').onclick=()=>dlg.close();
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 for(const t of ['pointerdown','pointerup','pointermove','mousedown','mouseup','touchstart','touchmove','touchend','click','keydown','keyup','wheel'])root.addEventListener(t,e=>e.stopPropagation());
 window.addEventListener('resize',place);requestAnimationFrame(place);
 new MutationObserver(()=>{if(!box.isConnected)document.body.append(box)}).observe(document.body,{childList:true});
})();