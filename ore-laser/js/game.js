'use strict';
const $=id=>document.getElementById(id),cv=$('view'),g=cv.getContext('2d'),wv=$('wheel'),wg=wv.getContext('2d');
const W=640,H=480; g.setTransform(1.5,0,0,1.5,0,0); g.imageSmoothingEnabled=false;
let state='menu',wave=1,kills=0,barricadeHp=240,maxBarricade=240,energy=120,maxEnergy=120,clock=0,last=performance.now(),bannerUntil=0;
let zombies=[],rows=[],charging=false,chargeAngle=0,dragAngle=null,bossAt=11+Math.floor(Math.random()*4),transition=0,scoreSaved=false;
let aim={x:320,y:190};
let bgm=false;
const audio=new Audio();
audio.loop=true;audio.preload="auto";audio.volume=0.6;
audio.src="assets/audio/maou_bgm_neorock81.mp3";
let bgmRequest=0;
const beam={damage:95,use:4};
const road={cx:320,topY:105,bottomY:320,topHalf:52,bottomHalf:275,barricadeY:312};
const supportLines={
far:['がんばれ！！','いけるいける！！','自分を信じて！！'],
mid:['よく狙えって！！','お前の眼は尻についてんのか！？','脳と腕のどっちが悪い！？'],
near:['もうお前が突っ込んで自爆しろ！！','このハゲー！！！','マッチョが銃使ってんじゃねぇ！！']
};
function r(a,b){return a+Math.random()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function show(id,on){$(id).classList.toggle('hidden',!on)}
function setText(id,t){$(id).textContent=t}
function banner(t){setText('banner',t);$('banner').classList.add('show');bannerUntil=clock+1.15}
function hud(){setText('stats',`WAVE ${wave}　KILL ${kills}`);setText('hpNum',`${Math.ceil(barricadeHp)} / ${maxBarricade}`);setText('enNum',`${Math.floor(energy/maxEnergy*100)}%`);setText('pct',`${Math.floor(energy/maxEnergy*100)}%`);$('hpBar').style.width=(barricadeHp/maxBarricade*100)+'%';$('enBar').style.width=(energy/maxEnergy*100)+'%';$('stop').disabled=energy<=0}
function randLanes(n){const pool=[-0.88,-0.68,-0.48,-0.28,-0.08,0.08,0.28,0.48,0.68,0.88];for(let i=pool.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,n).sort((a,b)=>a-b)}
function roadX(lane,p){return road.cx + lane*lerp(road.topHalf*0.92,road.bottomHalf*0.92,p)}
function roadY(p){return lerp(road.topY+10,road.barricadeY+5,p)}
function scaleAt(p){return lerp(0.30,1.38,p)}
function clearZombies(){zombies=[]}
function launch(){rows=[];transition=0;const rowCount=wave;const n=Math.min(2+Math.floor((wave-1)/2),6);const boss=wave<=10?wave%5===0:wave===bossAt;for(let i=0;i<rowCount;i++)rows.push({t:clock+i*1.2,n,boss:boss&&i===0});banner(boss?`BOSS WAVE ${wave}`:`WAVE ${wave}`)}
function spawn(row){const lanes=randLanes(row.n);for(let i=0;i<row.n;i++)zombies.push({lane:lanes[i],p:0,h:34,max:34,boss:false,phase:r(0,6.28),atk:r(0,6.28),hit:0});if(row.boss)zombies.push({lane:0,p:0,h:250,max:250,boss:true,phase:r(0,6.28),atk:r(0,6.28),hit:0})}
function startGame(){state='play';wave=1;kills=0;barricadeHp=maxBarricade=240;energy=maxEnergy=120;bossAt=11+Math.floor(Math.random()*4);clock=0;transition=0;clearZombies();charging=false;scoreSaved=false;$('charge').classList.remove('open');show('menu',false);show('over',false);show('ranking',false);show('hud',true);show('tip',true);launch();hud()}
function endGame(){state='over';charging=false;$('charge').classList.remove('open');show('hud',false);show('tip',false);setText('result',`到達 WAVE ${wave} ／ 撃破 ${kills} 体`);show('over',true)}
let runStartAngle=0;
function startCharge(){runStartAngle=chargeAngle;charging=true;$('charge').classList.add('open');dragAngle=null}
function stopCharge(){if(energy>0){charging=false;$('charge').classList.remove('open')}}
function screenPos(z){const p=clamp(z.p,0,1),y=roadY(p),x=roadX(z.lane,p),s=scaleAt(p)*(z.boss?1.38:1);return{x,y,s}}
function gunPose(){
 const h=238,k=h/330,bob=state==='play'?Math.sin(clock*3):0;
 const left=Math.round(166-248*k/2),top=Math.round(515-h+bob),width=Math.round(248*k),sx=width/248;
 // Fixed original weapon sprite; beam starts inside the muzzle face and is masked by the foreground sprite.
 return {left,top,width,h,x:left+242*sx,y:top+85*k};
}
function getBeamOrigin(){const p=gunPose();return{x:p.x,y:p.y}}
function getSpeechState(){if(state!=='play'||charging||energy<=0||!zombies.length)return null;const nearest=Math.max(...zombies.map(z=>z.p));let tier='far',lines=supportLines.far,size={w:252,h:114,font:27,x:208,y:135};if(nearest>=0.72){tier='near';lines=supportLines.near;size={w:176,h:79,font:18,x:310,y:210}}else if(nearest>=0.40){tier='mid';lines=supportLines.mid;size={w:218,h:98,font:22,x:252,y:172}}const idx=Math.floor(clock/1.15)%lines.length;return{tier,text:lines[idx],nearest,size}}
function hitZombie(z,line){if(!line)return false;const sp=screenPos(z),w=20*sp.s,h=35*sp.s,cx=sp.x,cy=sp.y-36*sp.s;const dx=line.x2-line.x1,dy=line.y2-line.y1;const t=clamp(((cx-line.x1)*dx+(cy-line.y1)*dy)/((dx*dx+dy*dy)||1),0,1);const px=line.x1+t*dx,py=line.y1+t*dy;const d=((cx-px)/w)**2+((cy-py)/h)**2;return d<1.1||((((aim.x-cx)/w)**2+((aim.y-cy)/h)**2)<.95)}
function update(dt){clock+=dt;if(bannerUntil<clock)$('banner').classList.remove('show');while(rows.length&&rows[0].t<=clock)spawn(rows.shift());if(!charging){energy=Math.max(0,energy-dt*beam.use);if(energy<=0)startCharge()}const origin=getBeamOrigin();const line=!charging&&energy>0?{x1:origin.x,y1:origin.y,x2:aim.x,y2:aim.y}:null;for(const z of zombies){if(z.p<1)z.p=Math.min(1,z.p+dt/7.0);if(z.hit>0)z.hit-=dt;if(line&&hitZombie(z,line)){z.h-=dt*beam.damage;z.hit=.07}if(z.h>0&&z.p>=1)barricadeHp=Math.max(0,barricadeHp-dt*(z.boss?7.8:2.1))}zombies=zombies.filter(z=>{if(z.h>0)return true;kills++;return false});if(barricadeHp<=0){endGame();return}if(!rows.length&&!zombies.length){transition+=dt;if(transition>=1){if(wave===bossAt)bossAt+=1+Math.floor(Math.random()*4);wave++;launch()}}else transition=0;hud()}

const assets={};
const artData = {
  "heroA": "assets/images/heroA.png",
  "heroB": "assets/images/heroB.png",
  "zWalk": "assets/images/zWalk.png",
  "zAttack": "assets/images/zAttack.png",
  "zOther": "assets/images/zOther.png",
  "runner": "assets/images/runner.png",
  "bg": "assets/images/bg.png",
  "wall": "assets/images/wall.png",
  "heroBase": "assets/images/heroBase.png",
  "heroIdle": "assets/images/heroIdle.png",
  "rigidGun": "assets/images/rigidGun.png",
  "heroCheer": "assets/images/heroCheer.png",
  "runCycle": "assets/images/runCycle.png"
};

const loaded=Promise.all(Object.entries(artData).map(([k,v])=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{assets[k]=im;resolve()};im.onerror=reject;im.src=v;})));
function sprite(ctx,img,x,y,w,h,flip=false){if(!img)return;ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip){ctx.translate(w,0);ctx.scale(-1,1)}ctx.drawImage(img,0,0,Math.round(w),Math.round(h));ctx.restore()}
function drawBackground(){if(assets.bg)g.drawImage(assets.bg,0,0,W,H);else{g.fillStyle='#24232a';g.fillRect(0,0,W,H)}}
function drawBarricade(){if(assets.wall)g.drawImage(assets.wall,0,road.barricadeY,W,100);const damage=1-barricadeHp/maxBarricade;if(damage>0){g.fillStyle=`rgba(24,18,19,${damage*.26})`;g.fillRect(0,road.barricadeY+8,W,92);g.strokeStyle='#302b27';g.lineWidth=2;for(let i=0;i<Math.floor(damage*11);i++){let x=27+i*56;g.beginPath();g.moveTo(x,road.barricadeY+8);g.lineTo(x+9,road.barricadeY+28);g.lineTo(x-2,road.barricadeY+44);g.lineTo(x+16,road.barricadeY+75);g.stroke()}}}
function drawDefender(x,y,leftGuy){if(!leftGuy)return;const p=gunPose(),img=assets.heroA;if(img)g.drawImage(img,p.left,p.top,p.width,p.h)}
function drawSupportHero(){const img=assets.heroCheer;if(!img)return;const h=226,w=h*img.width/img.height;sprite(g,img,473-w/2,515-h,w,h,false)}
function wrapText(ctx,text,maxWidth){const chars=[...text];const lines=[];let line='';for(const ch of chars){const test=line+ch;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=ch}else line=test}if(line)lines.push(line);return lines}
function drawSpeechBubble(){
 const speech=getSpeechState();if(!speech)return;
 const s=speech.size,jx=Math.sin(clock*9)*1.5,jy=Math.cos(clock*11)*1.2;
 const cx=s.x+s.w/2+jx,cy=s.y+s.h/2+jy,rx=s.w/2,ry=s.h/2;
 g.save();g.fillStyle='#fffdf6';g.strokeStyle='#161315';g.lineWidth=2.7;g.lineJoin='round';
 // Jagged manga shout balloon, with a long spike aimed at the speaking character.
 g.beginPath();const count=40;
 for(let i=0;i<count;i++){const a=-Math.PI/2+i*2*Math.PI/count;
 const outer=i%2===0,rad=outer?(1.00+0.035*Math.sin(i*8.2)):.79;
 let x=cx+rx*Math.cos(a)*rad,y=cy+ry*Math.sin(a)*rad;
 if(i===16){x=453;y=324;} // speech tail aimed near the side-facing hero's mouth, avoiding the neck
 if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}
 g.closePath();g.fill();g.stroke();
 g.fillStyle='#161315';g.textAlign='center';g.textBaseline='middle';
 const phrases={
 'がんばれ！！':['がんばれ！！'], 'いけるいける！！':['いける','いける！！'], '自分を信じて！！':['自分を信じて！！'],
 'よく狙えって！！':['よく狙えって！！'], 'お前の眼は尻についてんのか！？':['お前の眼は尻に','ついてんのか！？'], '脳と腕のどっちが悪い！？':['脳と腕の','どっちが悪い！？'],
 'もうお前が突っ込んで自爆しろ！！':['もうお前が','突っ込んで','自爆しろ！！'], 'このハゲー！！！':['このハゲー！！！'], 'マッチョが銃使ってんじゃねぇ！！':['マッチョが','銃使ってんじゃ','ねぇ！！']};
 const lines=phrases[speech.text]||[speech.text];let font=s.font;const maxW=s.w*.73,maxH=s.h*.70;
 do{g.font=`900 ${font}px 'Noto Sans CJK JP','Yu Gothic',Meiryo,sans-serif`;if(lines.length*font*1.08<=maxH&&lines.every(l=>g.measureText(l).width<=maxW))break;font--;}while(font>10);
 lines.forEach((line,i)=>g.fillText(line,cx,cy+(i-(lines.length-1)/2)*font*1.08));g.restore();
}
function drawZombie(z){const sp=screenPos(z),attack=z.p>=1,step=Math.sin(clock*8+z.phase),strike=Math.sin(clock*7+z.atk),reaching=attack&&strike>.0;const img=assets[reaching?'zAttack':z.phase>3.14?'zOther':'zWalk'];if(!img)return;const h=72*sp.s,w=h*img.width/img.height;const bx=sp.x+(!attack?step*1.3:0),by=sp.y+(!attack?Math.abs(step)*1.7:reaching?2:0);g.fillStyle='rgba(18,14,18,.32)';g.beginPath();g.ellipse(bx,sp.y,w*.44,Math.max(2,h*.08),0,0,Math.PI*2);g.fill();sprite(g,img,bx-w/2,by-h,w,h,!attack&&z.phase<3.14&&step<0);if(z.hit>0){g.fillStyle='#b5ffff';g.fillRect(bx-2,by-h*.53,4,4)}if(z.boss){g.fillStyle='#edab57';g.font='bold 8px monospace';g.textAlign='center';g.fillText('BOSS',bx,by-h-9)}g.fillStyle='#1b161a';g.fillRect(bx-w*.44,by-h-5,w*.88,3);g.fillStyle=z.boss?'#e8a34a':'#a4d282';g.fillRect(bx-w*.44,by-h-5,w*.88*Math.max(0,z.h/z.max),3)}
function drawBeam(){if(state!=='play'||charging||energy<=0)return;const p=gunPose();g.save();g.lineCap='butt';for(const [w,col] of [[13,'#51c8db44'],[6,'#45edffbb'],[2,'#e3ffff']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(aim.x,aim.y);g.stroke()}g.fillStyle='#d9ffff';g.fillRect(aim.x-2,aim.y-2,4,4);g.restore()}
function drawCharge(){wg.clearRect(0,0,wv.width,wv.height);wg.fillStyle='#202629';wg.fillRect(0,0,220,220);wg.save();wg.translate(110,106);wg.rotate(chargeAngle);for(let i=0;i<24;i++){wg.rotate(Math.PI/12);wg.fillStyle=i%2?'#776d60':'#a89b7e';wg.fillRect(-3,72,6,12)}wg.strokeStyle='#746e62';wg.lineWidth=12;wg.beginPath();wg.arc(0,0,79,0,Math.PI*2);wg.stroke();wg.strokeStyle='#b9a587';wg.lineWidth=3;wg.stroke();wg.restore();const im=assets.runCycle;if(im){const frame=Math.floor((chargeAngle-runStartAngle)*8/2.0+1e-6)%8;const fw=192,fh=200;wg.save();wg.imageSmoothingEnabled=false;wg.drawImage(im,(frame%4)*fw,Math.floor(frame/4)*fh,fw,fh,52,69,116,120);wg.restore()}wg.fillStyle='#3b3b36';wg.fillRect(21,186,178,12)}
function draw(){g.clearRect(0,0,W,H);drawBackground();zombies.slice().sort((a,b)=>a.p-b.p).forEach(drawZombie);drawBarricade();drawBeam();drawDefender(166,515,true);if(!charging)drawSupportHero();if(!charging)drawSpeechBubble()}
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(state==='play')update(dt);draw();if(charging)drawCharge();requestAnimationFrame(loop)}loaded.then(()=>requestAnimationFrame(loop));
function setAimFromEvent(e){const r=cv.getBoundingClientRect();aim.x=clamp((e.clientX-r.left)/r.width*W,12,W-12);aim.y=clamp((e.clientY-r.top)/r.height*H,90,road.barricadeY-4)}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(state==='play'&&!charging)setAimFromEvent(e)});cv.addEventListener('pointermove',e=>{if((e.pointerType==='mouse'||e.buttons||e.pointerType==='touch')&&state==='play'&&!charging)setAimFromEvent(e)});
function ang(e){const r=wv.getBoundingClientRect();return Math.atan2((e.clientY-r.top)/r.height*220-110,(e.clientX-r.left)/r.width*220-110)}
wv.addEventListener('pointerdown',e=>{if(charging){wv.setPointerCapture(e.pointerId);dragAngle=ang(e)}});wv.addEventListener('pointermove',e=>{if(!charging||dragAngle===null)return;const a=ang(e);let d=Math.atan2(Math.sin(a-dragAngle),Math.cos(a-dragAngle));dragAngle=a;chargeAngle+=Math.abs(d);energy=Math.min(maxEnergy,energy+Math.abs(d)*20);hud();if(energy>=maxEnergy)stopCharge()});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>wv.addEventListener(ev,()=>dragAngle=null));$('stop').onclick=()=>stopCharge();
$('start').onclick=startGame;$('retry').onclick=()=>{show('over',false);show('menu',true);state='menu'};
const rankKey='oreLaser2DRefinedRank';function readRank(){try{return JSON.parse(localStorage.getItem(rankKey)||'[]')}catch{return []}}
function openRank(){const a=readRank();setText('scores',a.length?a.slice(0,12).map((v,i)=>`${String(i+1).padStart(2,'0')}　${v.name}　WAVE ${v.wave} / ${v.kills}体`).join('\n'):'まだ記録がありません');show('menu',false);show('over',false);show('ranking',true);state='rank'}
$('rank').onclick=openRank;$('back').onclick=()=>{show('ranking',false);show('menu',true);state='menu'};$('save').onclick=()=>{if(scoreSaved)return;scoreSaved=true;const a=readRank();a.push({name:$('name').value.trim()||'名無し',wave,kills});a.sort((x,y)=>y.wave-x.wave||y.kills-x.kills);localStorage.setItem(rankKey,JSON.stringify(a.slice(0,100)));openRank()};
$('sound').onclick=async()=>{const request=++bgmRequest;bgm=!bgm;setText('sound','♪ BGM '+(bgm?'ON':'OFF'));if(!bgm){audio.pause();return}try{await audio.play();if(request!==bgmRequest&&!bgm)audio.pause()}catch(e){if(request===bgmRequest){bgm=false;setText('sound','♪ BGM OFF');console.warn('BGM playback failed',e)}}};
hud();loaded.then(draw);

function buildXPost(){
 const intent=new URL('https://twitter.com/intent/tweet');
 intent.searchParams.set('text',`『俺と滑車とレーザービーム』で WAVE ${wave} に到達！\nゾンビ撃破数：${kills}体\n#俺と滑車とレーザービーム`);
 const page=new URL(window.location.href);
 // ローカル環境のURLは公開しない。
 if(['http:','https:'].includes(page.protocol)&&!['localhost','127.0.0.1','[::1]','0.0.0.0'].includes(page.hostname)){
  page.search='';page.hash='';intent.searchParams.set('url',page.href);
 }
 return intent.href;
}
$('shareX').onclick=()=>{if(state==='over')window.open(buildXPost(),'_blank','noopener,noreferrer')};
