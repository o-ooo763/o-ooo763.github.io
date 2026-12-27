'use strict';
(()=>{
const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const fmt=n=>n.toLocaleString('ja-JP');
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('ken:'+k))??d}catch(_){return d}};
const save=(k,d)=>{try{localStorage.setItem('ken:'+k,JSON.stringify(d))}catch(_){}};
let craft;
try{craft=new Craft($('world'))}catch(e){console.error(e);$('unsupported').hidden=false;return}
const fx=new KFX($('fx'));
let mode=load('mode','normal'), best=load('best',{normal:0,hard:0}), found=new Set(load('found',[]));
let audio=null,audible=load('sound',true),sim,run,view='home',status='idle',tilt={x:0,y:0},steering=false;
let width,height,dpr,top,bottom,frame=null,landing=null,zoomCeiling=null;
let goTimer=0,hintTime=0,notifyTime=0,flashTime=0,silentTime=0,paused=false,buttonDown=null,longPress;
const yawPlay=.165,pitchPlay=-.083;
const playView=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitchPlay,yawPlay,0,'YXZ'));
const inverseView=playView.clone().invert();
const toKen=v=>new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(inverseView);
let screenAngle=0,sampledAt=0;
const motion=new KMotion({
 onStatus:s=>{status=s;if(view==='play'&&!paused){resize();if(sim.hanging)promptUser()}},
 onTilt:t=>{
   // The 3D camera looks slightly into the bowls. Undo that rotation so
   // projected gravity is still parallel to physical down on the display.
   tilt={...t,gravity:toKen(t.gravity),accel:toKen(t.accel)};
   sampledAt=performance.now();
   if(view==='play'&&sim.hanging&&Math.abs(t.gravity.x)>.15){
     $('guide').className='fade';hintTime=0;
   }
 },
 onThrow:e=>{launch({...e,pitch:tilt.y,physical:true,gravity:tilt.gravity},true)}
});
function syncSound(){
 $('sound').setAttribute('aria-pressed',String(audible));
 $('sound').setAttribute('aria-label',audible?'効果音をオフ':'効果音をオン');
}
function initSound(){
 if(!audible)return;
 try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch(_){}
}
// Short non-musical impact sound. A noisy attack excites decaying wood modes.
function knock(good,spike){
 if(!audio||!audible)return;
 const sr=audio.sampleRate,buffer=audio.createBuffer(1,Math.round(sr*.21),sr),d=buffer.getChannelData(0);
 const pitch=(spike?1.21:1)*(good?1:.65);
 for(let i=0;i<d.length;i++){
  const t=i/sr;
  d[i]=(.6*(Math.random()*2-1)*Math.exp(-960*t)+.33*Math.sin(pitch*3915*t)*Math.exp(-59*t)+
   .23*Math.sin(pitch*8197*t)*Math.exp(-84*t)+.12*Math.sin(pitch*16273*t)*Math.exp(-147*t)+
   .26*Math.sin(1960*t)*Math.exp(-83*t))*(good?.96:.61);
 }
 const node=audio.createBufferSource();node.buffer=buffer;node.connect(audio.destination);node.start();
}
function choose(k){
 mode=k==='hard'?'hard':'normal';save('mode',mode);
 for(const el of ['normal','hard'])$(el).setAttribute('aria-pressed',String(el===mode));
 $('modeNote').textContent=mode==='hard'?'けんを大きく映したまま、カメラは固定':'玉の動きに合わせて自動ズーム';
 $('record').textContent=fmt(best[mode]);
 $('found').textContent=found.size+' / '+KTricks.catalog.length;
}
function resize(){
 const angle=Number(screen.orientation?.angle??window.orientation??0);
 // DeviceMotion remains in native phone axes even if the OS rotates the page.
 // Keep the playfield, the camera, and pointer gestures in the same frame.
 screenAngle=view==='play'&&mobile&&status==='ready'?(angle+360)%360:0;
 const swap=(screenAngle===90||screenAngle===270);
 const style=$('app').style;
 style.width=swap?'100dvh':'';style.height=swap?'100vw':'';
 style.transform=screenAngle?'translate(-50%,-50%) rotate(-'+screenAngle+'deg)':'';
 style.left=screenAngle?'50%':'';style.top=screenAngle?'50%':'';
 style.position=screenAngle?'absolute':'';
 width=$('app').clientWidth;height=$('app').clientHeight;dpr=Math.min(devicePixelRatio||1,2.25,Math.sqrt(3300000/(width*height)));
 if(!width||!height)return;
 craft.resize(width,height,dpr);fx.resize(width,height,dpr);
 top=Math.max(80,$('hud').offsetTop+$('hud').offsetHeight+12);
 bottom=height-16;
 frame=null;
}
function scene(dt,clock){
 let cx,cy,scale,yaw,pitch;
 if(view==='home'){
  const phone=matchMedia('(max-aspect-ratio:1/1),(max-width:690px) and (min-height:550px)').matches;
  const low=phone?$('start').parentNode.getBoundingClientRect().top-22:height*.925;
  const high=phone?Math.max(67,height*.105):height*.085;
  scale=Math.min((low-high)/320,width*(phone?.57:.425)/106);
  cx=width*(phone?.635:.705);
  cy=(high+low)/2-54*scale;
  yaw=.34+Math.sin(clock*.59)*.085;pitch=-.138;
  const ball=sim.p;ball.x=6+Math.sin(clock*1.1)*5;ball.y=-184+ball.x*ball.x/457;
  ball.tilt=.025*Math.sin(clock);ball.spin=-.13;
 }else{
  const space=bottom-top, hard=mode==='hard';
  const base=Math.min(space/324,width*.85/110);
  cx=width/2;
  yaw=yawPlay;pitch=pitchPlay;
  if(hard){
    scale=Math.min(space*.926/168,width*.89/105);
    cy=(top+bottom)/2+23*scale;
  }else{
    cy=(top+bottom)/2-54*base;
    const p=sim.p;
    const fit=(left,right,up,down)=>Math.min(base,(width*.5-10)/Math.max(left,right),(cy-top)/up,(bottom-cy)/down);
    const fitBall=point=>{
      const projected=new THREE.Vector3(point.x,point.y,point.z).applyQuaternion(playView);
      return fit(33+Math.abs(projected.x),55,Math.max(107,projected.y+33),Math.max(61,33-projected.y));
    };
    const constrain=fitBall(p);
    let target=constrain;
    if(sim.hanging){
      const v=sim.v;
      target=Math.min(target,fitBall({x:p.x+.084*v.x,y:p.y+.084*v.y,z:p.z+.084*v.z}));
    }
    if(sim.phase==='air'&&zoomCeiling){
      const b=zoomCeiling;
      target=Math.min(target,fit(b.left,b.right,b.top,b.bottom));
    }
    if(sim.phase==='seat'||sim.phase==='damp')target=Math.min(target,frame?.scale||base);
    const prior=frame?.scale||base;
    scale=Math.min(constrain,prior+(target-prior)*(1-Math.exp(-dt*(target<prior?8:4.6))));
  }
 }
 const hanging=sim.hanging&&view==='play';
 const atBottom=hanging&&sim.p.y< -173;
 frame={cx,cy,scale,yaw,pitch,gravity:sim.gravity,taut:sim.taut,
    conceal:view==='play'&&mode==='hard'&&atBottom};
 const ball=craft.draw(sim.p,frame,dt);
 if(landing){
   fx.burst(landing.level,clamp(ball.x,10,width-10),clamp(ball.y,top,height-20));
   landing=null;
 }
}
function book(help){
 $('sheetTitle').textContent=help?'遊び方':'技帳';
 $('how').hidden=!help;$('collection').hidden=help;
 if(!help){
  $('bookIntro').textContent='成功した技　'+found.size+' / '+KTricks.catalog.length;
  $('entries').replaceChildren();
  for(const t of KTricks.catalog){
    const item=document.createElement('li');const ok=found.has(t.id);
    item.innerHTML='<span>'+(ok?'✓':String(t.id).padStart(2,'0'))+'</span><b>'+t.name+'</b><small>'+t.how+'</small>';
    if(ok)item.classList.add('done');
    $('entries').append(item);
  }
 }
 $('sheet').showModal();$('sheet').querySelector('.scroll').scrollTop=0;
}
function meters(){
 $('score').textContent=fmt(run.score);$('combo').textContent=run.combo;
 [...$('lives').children].forEach((e,i)=>e.classList.toggle('lost',i>=run.lives));
 $('lives').setAttribute('aria-label','残り'+run.lives+'回');
}
function promptUser(){
 const g=$('guide');
 if(!mobile&&status!=='ready')g.innerHTML='<span>フリックか矢印キーで振る<small>上でけん先、左右で皿、下で中皿</small></span>';
 else if(status==='waiting')g.innerHTML='<span>スマホを縦に構えてください</span>';
 else if(status==='ready')g.innerHTML='<span>右に傾けて左の大皿へ<small>玉が垂れたら、軽く振り上げてください</small></span>';
 else g.innerHTML='<span>フリックで振る<small>'+(status==='denied'?'モーションが許可されていません':status==='insecure'?'センサーには HTTPS 接続が必要です':'モーションを検出できません')+'</small></span>';
 g.style.top=mode==='hard'?'91%':'70%';g.className='';hintTime=4;
}
function start(){
 if($('summary').open)$('summary').close();
 initSound();paused=false;
 $('home').hidden=true;$('play').hidden=false;view='play';$('app').dataset.view=view;
 $('feedback').hidden=true;$('notice').textContent='';goTimer=0;flashTime=0;notifyTime=0;
 $('play').classList.toggle('fixed',mode==='hard');
 tilt={x:0,y:0};steering=false;sampledAt=0;run=KTricks.newRun();sim.reset();craft.initial=true;
 landing=null;fx.clear();meters();resize();silentTime=0;
 motion.arm(true);
 motion.start();
 promptUser();
}
function launch(gesture,physical){
 if(view!=='play'||paused||!sim.ready||!run.lives||goTimer>0)return;
 if(!sim.throw(gesture))return;
 steering=physical;
 zoomCeiling=sim.bound();
 motion.arm(false);$('guide').className='fade';hintTime=0;
 $('feedback').className='fade';$('notice').textContent='';silentTime=0;
}
function result(event){
 const fb=$('feedback');
 fb.hidden=false;fb.className='';flashTime=1.48;
 if(event){
  const hit=run.land(event);
  if(hit.id){found.add(hit.id);save('found',Array.from(found))}
  if(run.score>best[mode]){best[mode]=run.score;save('best',best)}
  fb.style.setProperty('--shine',['','#ffe8ab','#ffac83','#8dffed','#ffb3ff','#ffe663','#fff6da'][hit.level]);
  fb.style.top=event.target==='base'?'30%':mode==='hard'?'81%':'78%';
  $('callout').textContent=hit.name;
  $('earned').textContent=hit.combo+' 連続　+'+fmt(hit.points)+' 点';
  landing=hit;
  knock(true,event.target==='spike');
  if(audible&&navigator.vibrate)try{navigator.vibrate(hit.level>=5?[22,28,22]:18)}catch(_){}
 }else{
  run.miss();
  fb.classList.add('miss');fb.style.setProperty('--shine','#fff3d4');fb.style.top='38%';
  $('callout').textContent=sim.reason;$('earned').textContent='残り '+run.lives+' 回';
  knock(false,false);
  if(!run.lives){motion.stop();goTimer=1.28}
 }
 meters();
}
function showSummary(pause){
 paused=true;motion.arm(false);
 if(!pause)motion.stop();
 clearTimeout(longPress);buttonDown=null;
 $('summaryMode').textContent=mode==='hard'?'ハード':'ノーマル';
 $('finished').textContent=pause?'一時停止':'結果';
 $('total').textContent=fmt(run.score);
 $('stats').textContent='成功 '+run.history.length+' 回　 最長 '+run.bestCombo+' 連続';
 const list=Array.from(new Set(run.history.filter(v=>v.id>0).map(v=>v.name)));
 $('last').textContent=list.length?list.join('・'):!pause?'まっすぐ振り上げて、けん先を狙ってみよう。':'';
 $('retry').textContent=pause?'再開':'もう一度';
 if(!$('summary').open)$('summary').showModal();
}
function toHome(){
 motion.stop();$('summary').close();$('play').hidden=true;$('home').hidden=false;paused=false;
 view='home';$('app').dataset.view=view;sim.reset();fx.clear();craft.initial=true;
 landing=null;choose(mode);resize();
}
function proceed(){
 if(!run.lives){start();return}
 $('summary').close();paused=false;motion.arm(sim.ready);initSound();
}
function sensitivity(){
 motion.sensitivity=Number($('gain').value);
 $('factor').value=motion.sensitivity.toFixed(1)+' 倍';
 save('gain',motion.sensitivity);
}
$('normal').onclick=()=>choose('normal');$('hard').onclick=()=>choose('hard');
$('help').onclick=()=>book(true);$('book').onclick=()=>book(false);
$('close').onclick=()=>$('sheet').close();
$('sound').onclick=()=>{audible=!audible;save('sound',audible);syncSound();if(audible){initSound();knock(true,false)}};
$('gain').value=load('gain',1);$('gain').oninput=sensitivity;sensitivity();
$('start').onclick=start;$('retry').onclick=proceed;$('back').onclick=toHome;
$('summary').oncancel=e=>{e.preventDefault();if(run.lives)proceed();else toHome()};
document.addEventListener('keydown',e=>{
 if(view!=='play'||paused||e.repeat)return;
 if(e.key==='Escape'){e.preventDefault();if(run.lives)showSummary(true);return}
 const k=e.key.toLowerCase();
 if(!['arrowup','arrowdown','arrowleft','arrowright','z','x',' '].includes(k))return;
 e.preventDefault();
 const power=e.altKey?.1:e.shiftKey?.81:.56;
 launch({power,side:k==='arrowleft'?-.74:k==='arrowright'?.74:0,pitch:k==='arrowdown'?.77:0,spin:k==='z'?-1:k==='x'?1:0,swing:e.shiftKey},false);
});
$('play').addEventListener('pointerdown',e=>{
 if(paused||!e.isPrimary||e.button!==0||!run.lives)return;
 $('play').setPointerCapture(e.pointerId);
 buttonDown={x:e.clientX,y:e.clientY,t:performance.now()};
 longPress=setTimeout(()=>{if(buttonDown&&run.lives)showSummary(true)},730);
});
$('play').addEventListener('pointermove',e=>{
 if(buttonDown&&Math.hypot(e.clientX-buttonDown.x,e.clientY-buttonDown.y)>13)clearTimeout(longPress);
});
$('play').addEventListener('pointercancel',()=>{buttonDown=null;clearTimeout(longPress)});
$('play').addEventListener('contextmenu',e=>e.preventDefault());
$('play').addEventListener('pointerup',e=>{
 clearTimeout(longPress);
 if(!buttonDown||!e.isPrimary)return;
 const a=screenAngle*Math.PI/180,px=e.clientX-buttonDown.x,py=e.clientY-buttonDown.y;
 const dx=px*Math.cos(a)-py*Math.sin(a),dy=px*Math.sin(a)+py*Math.cos(a),span=Math.hypot(dx,dy),time=performance.now()-buttonDown.t;
 buttonDown=null;
 if(span<20)return;
 const side=Math.abs(dx)>Math.abs(dy)*.76;
 const angle=side?Math.sign(dx)*.74:dx/span*.44;
 const spin=!side&&dy<0&&Math.abs(dx)/span>.35?Math.sign(dx):0;
 const power=clamp(span/Math.min(280,width*.54)*.64+span/Math.max(95,time)*.15,0,1);
 launch({side:angle,pitch:!side&&dy>0?.8:0,power,spin,swing:!!spin},false);
});
let prev=performance.now(),lag=0;
function render(now){
 requestAnimationFrame(render);
 const dt=clamp((now-prev)/1000,0,.065);prev=now;
 if(paused||document.hidden||$('sheet').open)return;
 if(view==='play'){
  const was=sim.ready;lag+=dt;
  // Keep gravity live before the first lift, between throws and after a miss.
  // Discard transient accelerations if the sensor stream stalls.
  const input={...tilt};
  if(now-sampledAt>125)input.accel=null;
  if(!steering){input.x=sim.shot?.side||0;input.y=sim.shot?.pitch||0}
  while(lag>=1/144){
   sim.move(1/144,input);
   lag-=1/144;
  }
  if(!was&&sim.ready&&run.lives){motion.arm(true);silentTime=0}
  if(goTimer>0&&(goTimer-=dt)<=0){showSummary(false);return}
  if(hintTime>0&&(hintTime-=dt)<=0){hintTime=0;$('guide').className='fade'}
  if(flashTime>0&&(flashTime-=dt)<=0)$('feedback').classList.add('fade');
  if(notifyTime>0&&(notifyTime-=dt)<=0)$('notice').textContent='';
  if(sim.ready&&hintTime<=0&&silentTime<9&&(silentTime+=dt)>=9){
   $('notice').textContent='長押しで一時停止';notifyTime=3;
  }
 }
 scene(dt,now/1000);fx.draw(dt);
}
document.addEventListener('visibilitychange',()=>{
 prev=performance.now();
 if(document.hidden&&view==='play'&&!paused&&run.lives)showSummary(true);
});
sim=new KSim(result);syncSound();choose(mode);resize();
window.addEventListener('resize',resize);
screen.orientation?.addEventListener?.('change',resize);
window.addEventListener('orientationchange',resize);
$('start').disabled=false;
requestAnimationFrame(render);
})();
