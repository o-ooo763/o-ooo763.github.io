'use strict';
let mode='home',level=1,design=standard(),game=athlete(design),pointer=null,endTime=0,last=0,acc=0,capture=null,finalBlob,volume=false,ac,activeRun=0,finalName='',sample=athlete(standard()),time0=0;
const N=n=>Math.round(n).toLocaleString('en-US'),dist=d=>d<1000?N(d)+' m':(d<1e5?(d/1000).toFixed(2):N(d/1e3))+' km',speed=v=>N(v*3.6)+' km/h';
function show(m){
 mode=m;$('game').dataset.mode=m;
 for(let [k,s] of [['home','home'],['edit','editor'],['play','play'],['result','result']])$(s).hidden=k!==m;
 $('hit').style.cursor=m==='edit'?'grab':'default';
 pointer=null;last=0
}
function openBox(title,html){$('pTitle').textContent=title;$('pBody').innerHTML=html;if(!$('popup').open)$('popup').showModal()}
$('close').onclick=()=>$('popup').close();
$('popup').onclick=e=>{if(e.target===$('popup')&&(e.offsetX<0||e.offsetX>e.target.offsetWidth||e.offsetY<0||e.offsetY>e.target.offsetHeight))$('popup').close()};
$('language').onclick=()=>{openBox('Language','<div id="languages">'+names.map((s,i)=>'<button class="'+(lang===Object.keys(messages)[i]?'play':'light')+'">'+s+'</button>').join('')+'</div>');
 qAll('#languages button').forEach((b,i)=>b.onclick=()=>{translate(Object.keys(messages)[i]);put('lang',lang);$('popup').close();if(mode==='result')receipt()})};
updateSpeaker();
$('sound').onclick=$('liveSound').onclick=()=>sound(!volume,mode==='play'?game.t:0);
audioTrack.onended=()=>{if(volume&&(mode==='home'||mode==='edit'))resumeTrack(0)};
function tone(hz,len,gain,to){if(!volume||!ac)return;let o=ac.createOscillator(),b=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+len);b.gain.setValueAtTime(gain,t);b.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(b);b.connect(ac.destination);o.start();o.stop(t+len+.02)}
$('rules').onclick=()=>openBox(T(3),'<p>'+T(28)+'</p>');
function edit(){if(mode==='result')audioTrack.pause();show('edit');level=1}
$('design').onclick=$('redraw').onclick=edit;
$('reset').onclick=()=>{design=standard();tone(220,.09,.06,320)};
$('back').onclick=()=>{level=1;show('home')};
$('hit').onpointerdown=e=>{
 if(mode!=='edit'||pointer)return;
 let x=e.clientX,y=e.clientY;
 let h=handles.reduce((a,b)=>hypot(b.p[0]-x,b.p[1]-y)<hypot(a.p[0]-x,a.p[1]-y)?b:a);
 if(hypot(h.p[0]-x,h.p[1]-y)>max(45,unit*.95))return;
 pointer={id:e.pointerId,h,x,y,v:design[h.i].slice(),u:unit};
 $('hit').setPointerCapture(e.pointerId)
};
$('hit').onpointermove=e=>{
 if(pointer?.id!==e.pointerId||mode!=='edit')return;
 let {x,y,u,v,h:{i,j}}=pointer,a=design[i],dx=(e.clientX-x)/(u*co),dy=((e.clientY-y)/u+si*ts*dx)/tc;
 let xx=clamp(v[j]+dx,i?-1:-1.47,i?1.46:1.07),yy=clamp(v[j+1]+dy,j?1.05:.38,j?4.08:2.48);
 if(j){yy=max(a[1]+.39,yy);let l=hypot(xx-a[0],yy-a[1]);if(l>2.63){xx=a[0]+(xx-a[0])*2.63/l;yy=a[1]+(yy-a[1])*2.63/l}}
 else yy=min(a[3]-.38,yy);
 a[j]=xx;a[j+1]=yy
};
$('hit').onpointerup=$('hit').onpointercancel=$('hit').onlostpointercapture=e=>{if(e.pointerId===pointer?.id)pointer=null};
function launch(on){
 show('play');activeRun++;game=athlete(design);capture=null;finalBlob=null;level=1;acc=0;soundAt=-100;last=performance.now();sound(on,0);rush(900,.16,.44)
}
$('go').onclick=()=>launch(true);
$('silent').onclick=()=>launch(false);
$('again').onclick=()=>launch(volume);
document.addEventListener('visibilitychange',()=>{
 last=0;acc=0;
 if(document.hidden){audioTrack.pause();if(ac)ac.suspend().catch(()=>{})}
 else if(volume&&mode!=='result')resumeTrack(mode==='play'?game.t:audioTrack.currentTime)
});
function changeStage(s){level=s;rush(1120+s*172,.18+s*.018,.45+s*.06);tone(125,.21,.087,42)}
function footstep(g,x,i){
 if(g.stage>=6)return;
 tone(94+14*(i%2),.069,.074,38);g.dust.push({x:cx+(x+.38+(i<2?-.32:.24))*unit,y:ground,b:g.t,water:g.stage===5})
}
function metrics(u,x,y,g,a,t){
 unit=u;cx=x;base=y;ground=g;ang=a;tilt=t;co=cos(a);si=sin(a);tc=cos(t);ts=sin(t)
}
function setScene(){
 let u,x,y,g,l=level;
 if(mode==='edit'){
  u=min(W/(wide?14:7.3),H/(wide?11.5:14.25));x=W*(wide?.71:.47);y=H*(wide?.54:.555);g=y+u*(.32+max(design[0][3],design[1][3]));
  metrics(u,x,y,g,.255,.052);blueprint();ellipse(bg,x,g,3*u,.25*u,.62);
  actor([1,1,1,1].map((_,i)=>[...design[i%2],0]),0,.04);return
 }
 if(mode==='home'){
  let t=clock*.93;u=min(W/(wide?15.6:7.8),H/(wide?11.1:19.7));x=W*(wide?.735:.49);g=H*(wide?.866:.711);
  sample.phase=t;sample.v=6;sample.y=2.65+.075*sin(4*PI*t);sample.angle=.028*cos(TAU*t);
  y=g-sample.y*u;
  metrics(u,x,y,g,.398,.092);panorama(1,clock*29);ellipse(bg,x,g,u*3.65,u*.33,.84);actor(poseFor(sample),sample.angle,.26);return
 }
 if(mode==='result'){
  if(endTime<2.77){landing();return}
  u=min(W/(wide?14.5:7.9),H/(wide?11.9:20.4));x=W*(wide?.738:.5);g=H*(wide?.85:.475);
  metrics(u,x,g,g,.38,.075);panorama(1,0);ellipse(bg,x,g,u*3.7,u*.38,.89);
  actor([],0,.045);return
 }
 cinematic()
}
function landing(){
 const duration=level>=4?1.29:.78,t=endTime,p=sat(t/duration),b=sat((t-duration)/(level>=4?1.06:.69)),f=.12+.51*sat(game.run/31)+.76*(1-exp(-game.d/85000000));
 const high=level>=4,scale=high?1+1.24*f*sin(PI*p)**5:1;
 let u=min(W/(wide?14.5:7.9),H/(wide?11.9:20.4))*scale,tr=exp(-b*6)*min(1,b*24),x=W*(wide?.738:.5)+sin(t*78)*tr*f*15-W*.53*(1-p),g=H*(wide?.85:.475)+sin(t*96)*tr*f*17;
 let y=lerp(-H*.18,g,p**1.38)-sin(PI*b*2)*u*.35*(1-b);
 metrics(u,x,y,g,.34,.079);panorama(1,0);
 if(t<duration){
  let s=u*(2.5+f*2.84),len=H*(.21+f*.44);
  bg.fillStyle='rgba(8,15,39,'+(.34*sat(f)*(1-p**3))+')';bg.fillRect(0,0,W,H);
  bg.save();bg.translate(x,y-u*1.17);bg.rotate(-.335);bg.globalCompositeOperation='lighter';
  for(let i=0;i<floor(42+f*80);i++){
   let v=fract(t*1.91+rand(i+122)),r=sin(i*1242)*s*(1-v*.89)*.71,h=v*len,sz=(1-v)*s*(.16+rand(i)*.19);
   burst(bg,r,-h,sz,'rgba(255,205,69,'+(.11+v*.085)+')','#ff5a111a')
  }
  for(let i=0;i<floor(f*58);i++){
   let v=fract(t*1.25+rand(i)),r=sin(i*837)*s*.84,h=v*len;
   stroke(bg,r,-h,r,-h-u*(.3+rand(i)*.8),'#ffce77a8',1.4)
  }
  bg.restore();burst(bg,x,y-1.38*u,s*1.37,'#ffffe6','#ff7205aa');
 }else{
  const maxR=(.48+f*.79)*max(W,H),count=1+floor(f*3.25);
  if(!game.boom){game.boom=true;tone(132,.99,.22+f*.14,22);rush(550,.21+f*.22,1.05)}
  for(let i=0;i<count;i++){
   let c=sat((b-i*.089)*1.3),r=maxR*(1-(1-c)**2);shock(fx,x,g,r,(1-c)*.88,.37)
  }
  for(let i=0;i<floor(26+84*f);i++){
   let j=sin(i*187),xx=x+j*(2.2+8*b*f)*u,yy=g-u*abs(cos(i*77))*sin(PI*b)*(1+f*1.93),r=(.14+b*.58)*u;
   fx.fillStyle='rgba(218,206,183,'+(.49*(1-b))+')';fx.beginPath();fx.arc(xx,yy,r,0,TAU);fx.fill()
  }
  for(let i=0;i<floor(80*f);i++){
   let k=rand(i*21),dx=(k-.5)*u*(9+f*8),dy=u*f*(.6+rand(i+11)*6.5),q=b*.92,xx=x+dx*q,yy=g-4*dy*q*(1-q);
   if(q<.83)stroke(fx,xx,yy,xx+dx*.026,yy-dy*.096*(1-2*q),'rgba(255,230,150,'+(1-b)+')',1+rand(i)*2.4)
  }
  fx.fillStyle='rgba(255,249,227,'+max(0,min(.86,.27+f*.66)-b*4.7)+')';fx.fillRect(0,0,W,H)
 }
 ellipse(bg,x,g,3.26*u,.45*u,.8);actor([],sin(p*PI)*-.34,1-p);

}
function take(){
 let c=document.createElement('canvas'),p=c.getContext('2d');c.width=$('bg').width;c.height=$('bg').height;
 for(let s of ['bg','model','fx'])p.drawImage($(s),0,0);
 capture=c
}
function receipt(){
 $('finish').textContent=T(12)+'   ·   Lv.'+level+' '+T(level+17);
 $('best').textContent=dist(game.d);
 $('brief').textContent=T(14)+' '+speed(game.peak)+(level===6?'   /   '+T(29)+' '+(game.d/40075000).toFixed(2):'');
}
function finish(){
 show('result');receipt();let r=activeRun;put('pb',max(round(game.d),Number(get('pb'))||0));tone(340,.32,.09,720);
 if(!capture)return;
 let c=capture.getContext('2d'),w=capture.width,h=capture.height;
 fadeShare(c,w,h);capture.toBlob(b=>{if(activeRun===r)finalBlob=b},'image/png')
}
function fadeShare(c,w,h){
 let s=min(w,h),u=s*.05;
 c.fillStyle='#0c2037ed';c.fillRect(0,h-u*3.65,w,u*3.65);
 label(c,T(0)+'   /   '+T(30),w*.5,h-2.72*u,u*.72,'#fff',w*.92);
 label(c,dist(game.d)+'    '+T(14)+' '+speed(game.peak),w*.5,h-1.64*u,u*.88,'#ffe243',w*.94);
 label(c,'GAME CENTER-O     •     Lv.'+level+'  '+T(17+level),w*.5,h-.6*u,u*.54,'#eef7ff')
}
function run(t){
 let dt=last?max(0,(t-last)/1000):0;last=t;clock+=dt;
 if(mode==='play'){
  if(volume&&!audioTrack.paused&&audioTrack.readyState>=2&&Math.abs(audioTrack.currentTime-(game.t+dt))>.38)audioTrack.currentTime=Math.min(30,game.t+dt);
  acc+=min(30,dt);while(acc>=1/120&&game.t<30){step(game,1/120);acc-=1/120}
 }else if(mode==='result'&&endTime<2.77){endTime+=dt;if(endTime>=2.77)audioTrack.pause()}
 clear();setScene();
 if(mode==='play'&&game.t>=30){take();endTime=0;finish();rush(1650,.26,1.36);tone(580,1.34,.067,96)}
 requestAnimationFrame(run)
}
const siteURL='https://game-center-o.pages.dev/games/uchi-sanpo/',announcement='';
const textForShare=()=>[T(0)+'　'+T(30)+'　Lv.'+level+' '+T(17+level)+'　'+dist(game.d)+'　'+T(14)+' '+speed(game.peak),'#GAMECENTER_O',announcement||siteURL].join('\n');
function download(){
 let a=document.createElement('a');a.href=finalBlob?URL.createObjectURL(finalBlob):capture.toDataURL();a.download='uchi-sanpo.png';a.click();if(finalBlob)setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('save').onclick=download;
$('post').onclick=async()=>{
 let text=textForShare(),file=finalBlob&&new File([finalBlob],'uchi-sanpo.png',{type:'image/png'});
 if(file&&navigator.canShare?.({files:[file],text})){
  try{await navigator.share({files:[file],text});return}catch(e){if(e.name==='AbortError')return}
 }
 openBox(T(11),'<p>'+T(40)+'</p><div class="row"><button id="down" class="light">'+T(31)+'</button><a class="dark" style="font-size:16px;min-width:0;height:46px" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'">'+T(41)+'</a></div>');
 $('down').onclick=download
};
const key='sb_publishable_WvLJOzY6gaQuaG4PlwYm_A_3oWfLtHK';
async function ranking(player){
 let l=$('board');l.textContent='…';
 try{
  let r=await fetch('https://hfxeeliebgszguzuuvxu.supabase.co/rest/v1/rpc/gco_uchisanpo_rank',{method:'POST',headers:{'Content-Type':'application/json',apikey:key},body:JSON.stringify(player?{n:player,s:max(1,round(game.d))}:{})});
  if(!r.ok)throw Error();let data=await r.json();l.textContent=data.length?'':T(26);
  data.forEach((row,i)=>{let li=document.createElement('li'),v=document.createElement('b');li.textContent=(i+1)+'. '+row.player;v.textContent=dist(row.score);li.append(v);l.append(li)});
  if(player){put('name',player);let f=$('join');if(f)f.hidden=true}
 }catch{l.textContent=T(27)}
}
qAll('.ranking').forEach(el=>el.onclick=()=>{
 openBox(T(42),'<div>'+T(39)+'　'+dist(+get('pb')||0)+'</div><ol id="board"></ol>'+(mode==='result'?'<form id="join" class="row"><input required maxlength="12" placeholder="'+T(24)+'" autocomplete="nickname"><button class="play">'+T(25)+'</button></form>':''));
 if($('join')){let input=$('join').querySelector('input');input.value=get('name')||'';$('join').onsubmit=async e=>{e.preventDefault();if(input.value.trim()){let b=e.currentTarget.querySelector('button');b.disabled=true;await ranking(input.value.trim());b.disabled=false}}}
 ranking()
});
setup().then(()=>{show('home');run(performance.now());$('loader').hidden=true}).catch(e=>{$('loader').textContent='読み込みに失敗しました。タップで再読込 / Retry';$('loader').onclick=()=>location.reload();console.error(e)});

