'use strict';
const canvas=document.getElementById('ice'),ctx=canvas.getContext('2d');
const W=560,H=720, X=280, START=615,TARGET=158,R=84,MAX=582;
const $=id=>document.getElementById(id); let best=0;try{best=Number(localStorage.getItem('penguin-curling-best'))||0}catch(e){}$('best').textContent=best;
let state='ready',py=START,power=0,gesture=null,launchAt=0,duration=0,distance=0,score=0,particles=[],now=0,finishedAt=0;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function resize(){const dpr=Math.min(window.devicePixelRatio||1,2.5);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}resize();window.addEventListener('resize',resize);
function ellipse(x,y,rx,ry,fill,stroke,line=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function path(points,fill,stroke,line=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function line(x,y,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
function penguin(x,y,s,angle,cheer,t,player=false){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(angle);const wave=cheer?Math.sin(t*.006+x*.1)*.35:0;ellipse(2,8,24,31,'#16455b24'); // feet
ellipse(-10,24,9,5,'#f5ac4f','#d88d3d',1);ellipse(10,24,9,5,'#f5ac4f','#d88d3d',1);
for(const sign of [-1,1]){ctx.save();ctx.translate(sign*16,0);ctx.rotate(sign*(.35+wave));ellipse(sign*5,7,6,19,'#203d52');ctx.restore()}
ellipse(0,4,19,26,'#203d52','#102a3b',1.5);ellipse(0,9,14,18,'#f8fdff');ellipse(0,-17,17,16,'#203d52');ellipse(-6,-15,8,10,'#f8fdff');ellipse(6,-15,8,10,'#f8fdff');ellipse(-5,-19,2.4,3,'#122b3c');ellipse(5,-19,2.4,3,'#122b3c');path([[-5,-13],[5,-13],[0,-7]],'#f4a94a');ellipse(-5,-20,0.9,1,'white');ellipse(5,-20,.9,1,'white');if(player){ctx.strokeStyle='#ee685f';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-15,-4);ctx.quadraticCurveTo(0,3,15,-4);ctx.stroke();path([[11,-1],[18,11],[12,16],[7,0]],'#ee685f')}
ctx.restore()}
function text(txt,x,y,size,color,weight='700',align='center'){ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(txt,x,y)}
function draw(t){ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#c4e9f3');bg.addColorStop(1,'#e3f6fb');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
// snow banks, grandstand terraces
for(const side of [-1,1]){let edge=side<0?0:W;ctx.save();ctx.translate(edge,0);ctx.scale(-side,1);ctx.fillStyle='#d0edf5';ctx.fillRect(0,0,112,H);for(let i=0;i<8;i++){const yy=45+i*96;ellipse(13,yy,25,22,'#f4fcff');ellipse(35,yy+18,36,25,'#e6f7fb');}ctx.fillStyle='#8dc9de';ctx.fillRect(83,0,15,H);ctx.fillStyle='#e9fbff';ctx.fillRect(80,0,7,H);ctx.restore()}
// ice rink border and surface
ctx.fillStyle='#6bb3cd';ctx.fillRect(98,0,364,H);ctx.fillStyle='#f4fdff';ctx.fillRect(104,0,352,H);let ice=ctx.createLinearGradient(110,0,450,0);ice.addColorStop(0,'#c8ebf8');ice.addColorStop(.5,'#ecfaff');ice.addColorStop(1,'#c8ebf8');ctx.fillStyle=ice;ctx.fillRect(110,0,340,H);
for(let i=0;i<31;i++){let y=(i*71+31)%H,xx=120+(i*101)%305;line(xx,y,Math.min(xx+20+(i%4)*12,442),y-6,'#fff8',1.2)}
// center guide and markings
ctx.save();ctx.setLineDash([5,11]);line(X,0,X,H,'#71abc34b',1.5);ctx.restore();line(110,290,450,290,'#d47a814f',2);line(110,565,450,565,'#d47a8170',2);line(110,650,450,650,'#69a6bb66',2);
// house
ellipse(X,TARGET,R+4,R+4,'#b4deec');ellipse(X,TARGET,R,R,'#438bc6','#3479b5',1.5);ellipse(X,TARGET,R*.75,R*.75,'#f5fcff');ellipse(X,TARGET,R*.5,R*.5,'#e76f73');ellipse(X,TARGET,R*.22,R*.22,'#fff8f3');ellipse(X,TARGET,3,3,'#dd6269');line(X-R,TARGET,X+R,TARGET,'#2c75952b');line(X,TARGET-R,X,TARGET+R,'#2c75952b');text('100',X,49,18,'#226682','900');text('TARGET',X,67,10,'#4e93ac','800');
// audience, facing lane
for(const side of [-1,1]){const bx=side<0?52:508;for(let i=0;i<8;i++){const y=69+i*85;const xx=bx+(i%2?side*10:0);const jumping=(state==='sliding'||(state==='done'&&score>0))?Math.abs(Math.sin(t*.007+i*1.1))*5:Math.sin(t*.003+i)*1.5;penguin(xx,y-jumping,.66+(i%3)*.035,side*.23,true,t);if(i===1||i===5){let fx=xx+side*15;line(fx,y+3,fx,y-28,'#4d8298',2);path([[fx,y-28],[fx+side*16,y-23],[fx,y-17]],i===1?'#ee7880':'#68a7de')}}}
// starting zone
if(state==='ready'||state==='aim'){ellipse(X,START,39,45,'#ffffff65','#7dbbd26e',1.5);for(let i=0;i<3;i++){let a=(t*.0016+i*.33)%1,y=START-54-i*17-9*a;ctx.globalAlpha=.25+.5*(1-a);ctx.lineWidth=3;ctx.strokeStyle='#4b9bb7';ctx.beginPath();ctx.moveTo(X-10,y+6);ctx.lineTo(X,y-4);ctx.lineTo(X+10,y+6);ctx.stroke()}ctx.globalAlpha=1;text('START',X,677,12,'#538ea4','800');if(state==='aim'){ctx.save();ctx.setLineDash([6,8]);line(X,START-40,X,Math.max(20,START-MAX*power),'#2f94b9',3);ctx.restore()}}
// trail and ice spray
if(state==='sliding'){for(let i=1;i<=7;i++){ctx.globalAlpha=(1-i/8)*.5;ellipse(X+(i%2?7:-7),py+i*11,4+i*.5,10,'#fff');}ctx.globalAlpha=1}
if(state==='done'){ellipse(X,py,24,29,null,score>0?'#f2bb56':'#6399ad',2);}
const tilt=state==='sliding'?0.035*Math.sin(t*.022):0;penguin(X,py,state==='sliding'?1.03:1.08,tilt,false,t,true);
if(state==='done'&&score>0){for(const p of particles){let age=(t-finishedAt)/1000;if(age<1.6){ctx.globalAlpha=Math.max(0,1-age/1.6);ellipse(X+p.vx*age,py+p.vy*age+80*age*age,p.r,p.r,p.color)}}ctx.globalAlpha=1}
}
function setPower(p){power=clamp(p,0,1);$('bar').style.width=(power*100)+'%';$('percent').textContent=Math.round(power*100)+'%'}
function point(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height,t:performance.now()}}
function strength(g,p){const dy=Math.max(0,g.start.y-p.y),dt=Math.max(24,p.t-g.start.t);const speed=dy/dt;return clamp(dy/360*.40+speed*.60,0,1)}
canvas.addEventListener('pointerdown',e=>{if(state!=='ready'||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();const p=point(e);gesture={id:e.pointerId,start:p,last:p};state='aim';canvas.setPointerCapture(e.pointerId);$('hint').textContent='上へフリックして離してください。'});
canvas.addEventListener('pointermove',e=>{if(state!=='aim'||gesture?.id!==e.pointerId)return;let p=point(e);gesture.last=p;setPower(strength(gesture,p))});
canvas.addEventListener('pointerup',e=>{if(state!=='aim'||gesture?.id!==e.pointerId)return;const p=point(e),dy=gesture.start.y-p.y;const pow=strength(gesture,p);gesture=null;if(dy<8||pow<.025){reset();return}launch(pow)});
canvas.addEventListener('pointercancel',()=>{if(state==='aim')reset()});canvas.addEventListener('lostpointercapture',()=>{if(state==='aim')reset()});
function launch(p){setPower(p);distance=MAX*power;duration=550+power*2200;launchAt=performance.now();state='sliding';$('hint').textContent='すべっています…';$('result').classList.remove('show')}
function finish(){state='done';finishedAt=performance.now();const d=Math.abs(py-TARGET);score=d>R?0:Math.round(100*(1-d/R));$('score').textContent=score;$('message').textContent=score===100?'パーフェクト！':score>=80?'ナイスカーリング！':score>0?'円の中に入った！':py>TARGET?'もう少し強く！':'少し強すぎた！';if(score>best){best=score;$('best').textContent=best;try{localStorage.setItem('penguin-curling-best',best)}catch(e){}}particles=Array.from({length:22},(_,i)=>({vx:Math.cos(i*2.399)*65,vy:Math.sin(i*2.399)*65-36,r:2+i%3,color:['#e76f73','#f4bd58','#61b5d9'][i%3]}));$('share').disabled=false;$('result-actions').prepend($('retry'));$('result').classList.add('show');$('hint').textContent='もう一度で再挑戦できます。'}
function reset(){$('bottom').append($('retry'));$('share').disabled=true;state='ready';py=START;gesture=null;setPower(0);$('result').classList.remove('show');$('hint').innerHTML='ペンギンを上へフリック！<br>円の中心で止めると100点。'}$('retry').addEventListener('click',reset);
$('share').addEventListener('click',()=>{if(state!=='done')return;const params=new URLSearchParams({text:`ペンギンカーリングで ${score} / 100点 獲得！🐧🥌`,hashtags:'ペンギンカーリング'});if(['https:','http:'].includes(location.protocol)&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)){const url=new URL(location.href);url.hash='';params.set('url',url.href)}window.open('https://x.com/intent/tweet?'+params.toString(),'_blank','noopener,noreferrer')});
function frame(t){now=t;if(state==='sliding'){const q=clamp((t-launchAt)/duration,0,1);py=START-distance*(1-(1-q)*(1-q));if(q>=1)finish()}draw(t);requestAnimationFrame(frame)}requestAnimationFrame(frame);
