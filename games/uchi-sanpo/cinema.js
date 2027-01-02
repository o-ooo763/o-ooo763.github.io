'use strict';
const sat=x=>clamp(x,0,1),smooth=x=>sat(x)**2*(3-2*sat(x)),fract=x=>x-Math.floor(x);
const rand=n=>fract(Math.sin(n*127.13+71.7)*43758.5453);
const audioTrack=$('scoretrack');
let noise,soundAt=-100;
function updateSpeaker(){
 for(let b of [$('sound'),$('liveSound')]){
  b.innerHTML=svg(volume?'vol':'mute')+' BGM '+(volume?'ON':'OFF');
  b.setAttribute('aria-pressed',String(volume));b.setAttribute('aria-label',b.innerText.trim());
 }
}
function resumeTrack(sec){
 if(!volume)return;
 try{
  const ctx=window.AudioContext||window.webkitAudioContext;
  if(ctx){
   ac??=new ctx();ac.resume().catch(()=>{});
   if(!noise){
    noise=ac.createBuffer(1,ac.sampleRate*.7,ac.sampleRate);
    let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
  }
 }catch{}
 try{audioTrack.volume=.94}catch{}
 try{audioTrack.currentTime=sec}catch{}
 let p=audioTrack.play();
 if(p)p.catch(e=>{if(e.name!=='AbortError'){volume=false;updateSpeaker()}})
}
function sound(on,sec){
 volume=on;updateSpeaker();
 if(on)resumeTrack(sec);else audioTrack.pause()
}
function rush(hz=1320,gain=.10,t=.52){
 if(!volume||!noise||!ac||ac.state!=='running')return;
 let s=ac.createBufferSource(),filter=ac.createBiquadFilter(),a=ac.createGain(),z=ac.currentTime;
 s.buffer=noise;s.loop=true;filter.type='bandpass';filter.Q.value=.68;
 filter.frequency.setValueAtTime(hz*.26,z);
 filter.frequency.exponentialRampToValueAtTime(hz*1.48,z+t*.26);filter.frequency.exponentialRampToValueAtTime(hz*.13,z+t);
 a.gain.setValueAtTime(.0001,z);a.gain.exponentialRampToValueAtTime(gain,z+t*.21);a.gain.exponentialRampToValueAtTime(.001,z+t);
 s.connect(filter);filter.connect(a);a.connect(ac.destination);s.start();s.stop(z+t)
}
function burst(C,x,y,r,center,mid,end){
 let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,center);g.addColorStop(.48,mid);g.addColorStop(1,end||'rgba(255,157,37,0)');
 C.fillStyle=g;C.fillRect(x-r,y-r,r*2,r*2)
}
function lightBand(C,x,y,span,h,c){
 let g=C.createLinearGradient(x-span,y,x,y);g.addColorStop(0,'rgba(188,221,255,0)');g.addColorStop(1,c);
 C.fillStyle=g;C.fillRect(x-span,y,span,h)
}
function drawRoad(lv){
 let u=unit,horizon=ground-.46*u,rate=game.road*H,near=game.near*H;
 if(lv===5){
  for(let i=0;i<24;i++){
   let x=W-(fract(game.road*.30+rand(i*3))*(W+H*.35)),y=ground+H*(rand(i+38)*.31-.085);
   lightBand(bg,x,y,H*(.05+rand(42+i)*.24),1+rand(i)*3,'#dbffff88')
  }return
 }
 let gr=bg.createLinearGradient(0,horizon,0,H);
 gr.addColorStop(0,'rgba(84,95,106,.06)');gr.addColorStop(1,'rgba(18,28,46,.69)');bg.fillStyle=gr;bg.fillRect(0,horizon,W,H-horizon);
 for(let i=0;i<42;i++){
  let d=rand(i+5),x=W-(fract(game.road*(.33+.19*d)+rand(i*3))*(W+H*.37)),y=horizon+(.03+d*.29)*H;
  lightBand(bg,x,y,H*(.05+rand(42+i)*.31),.4+rand(i*34)*2,i%3?'#e1ecf42b':'#0c142a42')
 }
 const period=H*.64;
 for(let x=-(near%period)-period;x<W+period;x+=period){
  let line=ground+H*.082;
  if(lv===2){
   for(let i=0;i<6;i++){
    bg.fillStyle='rgba(245,245,223,.69)';bg.beginPath();let j=x+H*.058*i;
    bg.moveTo(j,ground-.06*H);bg.lineTo(j+.032*H,ground-.06*H);bg.lineTo(j+.052*H,line);bg.lineTo(j+.008*H,line);bg.fill()
   }
  }else{
   if(lv!==1){bg.fillStyle='#f7f8e4ca';bg.fillRect(x,line,H*.31,H*.012);lightBand(bg,x,line,H*.084,H*.012,'#fffddcbb')}
   else{bg.fillStyle='#d1cfc467';bg.fillRect(x,line,H*.22,2);bg.fillStyle='#2130417a';bg.fillRect(x+H*.31,line,H*.064,H*.013)}
  }
 }
 if(lv===3||lv===4){
  let y=horizon-.11*u;
  stroke(bg,0,y,W,y,'#afb4b2',u*.16);stroke(bg,0,y-.065*u,W,y-.065*u,'#f0ece6',1.4);
  let gap=max(30,u*2.5);for(let x=-(rate%gap);x<W;x+=gap){
   stroke(bg,x,y,x,y+.31*u,'#717883',u*.12);stroke(bg,x-4,y,x+5,y,'#ffb432',3)
  }
 }
}
function overtake(shot){
 let l=level,t=game.scene,u=unit;
 if(l===2||l===3){
  let density=l===2?2:4,pace=l===2?.6:1.04;
  for(let i=0;i<density;i++){
   let scale=u*(.76+rand(i+28)*.4),r=fract(game.road*pace*.31+i/density),x=W+2.4*scale-r*(W+4.9*scale),y=ground-(.4+(i%2)*.34)*u;
   vehicle(i%2?'auto':'car',x,y,scale);
   if(r>.56&&r<.72&&game.t-soundAt>.56){soundAt=game.t;rush(860,.097,.26)}
  }
 }
 if(l===4){
  const {i,p,e}=shot,scale=[.79,1.21,1.01-.40*e,.66][i%4];
  let s=min(W*.117,H*.070)*scale,nose=W*[-.13+1.02*e,.9-.05*e,.9-1.19*e,-.33][i%4],y=ground-max(H*.88,W*.39)*.344;
  for(let j=3;j>=0;j--)part('train',nose-(5.96+j*12.28)*s,y,-1450,s,0,1,1,1,0,.015);
  lightBand(bg,nose-s*.2,y-s*.71,4*s,s*.057,'#fcffffcd');
  if(t>=3.38&&!game.train){game.train=true;rush(2250,.22,.95);tone(114,.42,.122,39)}
 }
}
function nearPass(){
 if(level>4)return;
 let scale=H,period=scale*(level===1?1.92:level===2?1.48:1.75),x=W+.12*H-(game.near*H)%period;
 if(level>1){
  let y=ground+H*.143;
  let gap=H*.20;
  for(let xx=-(game.near*H%gap);xx<W;xx+=gap)stroke(fx,xx,y,xx,H,'#384957af',H*.012);
  fx.fillStyle='#27323dbe';fx.fillRect(0,y,W,H*.022);fx.fillStyle='#dce6eac2';fx.fillRect(0,y,W,H*.005);
  lightBand(fx,x,y,H*.27,H*.007,'#ffffffde')
 }
 // Nearby supports and tree shadows flash past the tracked house.
 if(x<-.12*H||x>W+.05*H)return;
 let c=fx.createLinearGradient(x-.07*H,0,x+.05*H,0);
 c.addColorStop(0,'#0e1f3100');c.addColorStop(.45,'#12283964');c.addColorStop(.56,'#2f394e7c');c.addColorStop(1,'#26375500');
 fx.fillStyle=c;
 if(level<3)fx.fillRect(x-.07*H,0,.12*H,H);else fx.fillRect(x-.07*H,ground-.26*H,.12*H,H*.55)
}
function aerodynamic(){
 let u=unit,a=game,lv=level,amount=sat(game.run/29),n=5+floor(41*amount),pathLen=lv===6?W*.54:W*.31;
 for(let i=0;i<n;i++){
  let y=rand(i+365),xx=1.5-fract(a.near*(.66+rand(i)*.4)+rand(i*5))*1.85;
  if(y>.24&&y<.7&&xx>.15&&xx<.84)continue;
  let len=pathLen*(.32+rand(i*30));lightBand(fx,xx*W,y*H,len,.56+rand(i+17)*1.85,lv>=5?'#cdfdffa3':'#ffffff68')
 }
 if(lv<3||lv===6)return;
 for(let i=0;i<Math.ceil((a.run-7)*.64);i++){
  const p=fract(a.flight*(1.2+.41*rand(i))+rand(i*45)),x=cx-1.78*u-p*(cx+u*1.6),y=base-u*(4.03+Math.sin(PI*p)*rand(i+50)*1.14-p*p*2.1);
  bg.save();bg.translate(x,y);bg.rotate(14*p+rand(i));bg.fillStyle='#333744';bg.fillRect(-u*.14,-u*.063,.3*u,.126*u);bg.fillStyle='#b3bbc5';bg.fillRect(-u*.14,-u*.054,.26*u,.03*u);bg.restore()
 }
 let tail=lv===5?'#fff8dacf':'#cbf1ffba';
 for(let j=0;j<6;j++){
  let y=base+u*(-3.92+j*1.34+.08*sin(a.t*10+j));lightBand(bg,cx-1.43*u,y,u*(4+j*.34),u*(.018+.016*(j%3)),tail)
 }
}
function spray(){
 let u=unit,g=game,D=sat((g.run-17.5)/5.9);
 for(let p of g.dust){
  let t=g.t-p.b;
  if(t<0||t>.649)continue;
  let x=p.x-u*t*(4.6+g.stage*1.02),y=p.y;
  if(p.water){
   let a=min(15,floor(t*24)),w=u*(5.1+D*7.9),h=w*.67;
   bg.globalAlpha=min(1,(.66-t)*4);bg.drawImage(SPR,(a%4)*384,floor(a/4)*256,384,256,x-w*.66,y-h*.94,w,h);bg.globalAlpha=1;
   if(t<.37){
    fx.globalAlpha=1-t/.37;fx.drawImage(SPR,(a%4)*384,floor(a/4)*256,384,256,x-2.35*u,y-2.12*u,3.45*u,2.34*u);fx.globalAlpha=1
   }
  }else{
   for(let j=0;j<7;j++){
    let xx=x-u*t*(j%5),yy=y-u*(t*(2+j%3)-t*t*6);
    if(level>2){
     lightBand(bg,xx,yy,u*(.17+rand(j)),2,'#ffb343');burst(bg,xx,yy,u*.12,'#fffdf3','#e962286e')
    }else{bg.fillStyle='rgba(235,222,198,'+(.43-t*.63)+')';bg.beginPath();bg.arc(xx,yy,u*(.04+t*.3),0,TAU);bg.fill()}
   }
  }
 }
 if(level===5){
  for(let i=0;i<2;i++){
   let x=cx-u*(.5+i),y=ground;
   bg.beginPath();bg.moveTo(x,y);bg.quadraticCurveTo(x-u*2,y-u*(.36+D),-u,y-u*(1+D*3.6+i*.56));bg.lineTo(-u,y+u*(.3+i*.35));bg.closePath();
   let c=bg.createLinearGradient(0,y-u*2,0,y);c.addColorStop(0,'#c3faff1f');c.addColorStop(1,'#e6fcffd9');bg.fillStyle=c;bg.fill()
  }
  for(let i=0;i<75;i++){
   let t=fract(g.road*.81+rand(i+19)),x=cx+unit*.24-t*(cx+u),y=ground-sin(t*PI*.8)*rand(i+418)*u*(1.4+D*3.5);
   stroke(bg,x,y,x+u*.18,y+u*.09,'#ebfeffd9',1+2*rand(i))
  }
 }
}
function shock(C,x,y,r,alpha,vert=1){
 if(alpha<=0||r<1)return;
 C.save();C.globalAlpha=sat(alpha);C.translate(x,y);C.scale(1,vert);
 for(let i=0;i<3;i++){C.beginPath();C.arc(0,0,r*(1-i*.028),0,TAU);C.lineWidth=i===0?2:5;C.strokeStyle=['#fffcdf','#bde4ff77','#fff4c729'][i];C.stroke()}C.restore()
}
function cut(){
 let p=game.scene/(level<4?.195:.34);if(p>1||level===1)return;fx.save();fx.beginPath();fx.rect(0,min(H*.225,132),W,H);fx.clip();
 let q=1-p;bg.fillStyle='rgba(247,244,209,'+q*q*.66+')';bg.fillRect(0,0,W,H);
 shock(fx,cx,base-unit,p*max(W,H)*.98,q*.88);
 if(level>=4)shock(fx,cx,base-unit,p*max(W,H)*.76,q*.77);
 for(let i=0;i<50;i++){
  let a=i*2.34,rr=(.19+rand(i)*.82)*p*max(W,H);
  stroke(fx,cx+cos(a)*rr,base-unit+sin(a)*rr,cx+cos(a)*rr*.68,base-unit+sin(a)*rr*.68,'rgba(244,251,255,'+q*.62+')',1.8)
 }
 fx.restore();
}
function planet(shot){
 let g=game,t=g.scene,orbitCount=g.d/40075000,a=smooth((t-.2)/2.1),f=min(W,H),x=W*.5,y=H*.546,R=f*.387;
 const {i,p,e,strength}=shot,pass=i%2===1;
 let r=R*[2.13-1.09*e,.93+.70*e,.91-.146*e,1.53-.55*e][i%4];
 if(pass){x+=f*(.22-.45*e);y+=f*(i%4===1?.23:-.06)}
 bg.fillStyle='#020718';bg.fillRect(0,0,W,H);
 for(let i=0;i<118;i++){
  let xx=fract(rand(i+4)-g.flight*(.02+.01*rand(i)))*W,yy=H*rand(i+484);
  stroke(bg,xx,yy,xx+1+rand(i)*4,yy,'rgba(201,226,255,'+(.35+rand(i+15)*.55)+')',1)
 }
 burst(bg,x,y,r*1.27,'#98eeff','#1456b2','#000a2700');burst(bg,x+r*.65,y-r*.7,r*.67,'#fffef7','#f47224a6');
 bg.save();bg.beginPath();bg.arc(x,y,r,0,TAU);bg.clip();
 let h=SEA.height*.5,k=SEA.width,w=2.99*r,shift=fract(t*.071);
 for(let j=-1;j<=3;j++){
  bg.save();bg.translate(x+(j-shift*2)*w,y);bg.scale(j%2?-1:1,1);bg.drawImage(SEA,0,h*1.27,k,h*.718,-w*.5,-r,w,2*r);bg.restore()
 }
 let haze=bg.createRadialGradient(x,y,r*.47,x,y,r);haze.addColorStop(0,'#ffffff00');haze.addColorStop(.84,'#3675be4c');haze.addColorStop(.98,'#79d6ffae');haze.addColorStop(1,'#d0f8ff');bg.fillStyle=haze;bg.fillRect(x-r,y-r,2*r,2*r);
 let shadow=bg.createLinearGradient(x-r,y+r,x+r,y-r);shadow.addColorStop(0,'#02071aef');shadow.addColorStop(.44,'#040b2371');shadow.addColorStop(.86,'#4664890d');shadow.addColorStop(1,'#fff4cc66');bg.fillStyle=shadow;bg.fillRect(x-r,y-r,2*r,2*r);bg.restore();
 let loops=2+min(13,floor(orbitCount*3.6)),phase=PI+1.13*t+TAU*orbitCount*.6;
 for(let j=loops-1;j>=0;j--){
  let b=phase+1.47*j,d=j===0?-.165:sin(j*3.47)*1.21,rx=r*(1.13+j*.014),ry=r*(.345+.13*rand(j));
  bg.save();bg.translate(x,y);bg.rotate(d);
  let len=min(TAU,t*(1.64+min(2,orbitCount)));
  bg.beginPath();bg.ellipse(0,0,rx,ry,0,b-len,b);bg.lineWidth=j?1.35:2.65;
  bg.strokeStyle=j?(j%2?'#a7edffbe':'#ffbb6fa6'):'#fffac8';bg.shadowColor=j%2?'#60aaff':'#ff9a19';bg.shadowBlur=7;bg.stroke();
  burst(bg,rx*cos(b),ry*sin(b),j?6:17,'#ffffff','#ffbd48ba');bg.restore()
 }
 let front=sin(phase),x1=x+cos(phase)*r*.87,y1=y+sin(phase)*r*.34-r*.14*cos(phase),u=min(W/10.8,H/17.8)*lerp(.71,.36+.105*front,smooth(t/1.75));
 let X=clamp(x1,3.3*u,W-3.3*u),Y=y1+1.65*u;
 if(pass){
  // A near pass, then a rapid retreat to the far side.
  const approach=smooth(p/.685)*(1-smooth((p-.685)/.315));
  const z=lerp(4.5,.72,approach);
  u=min(W/10,H/17.8)*(1+.095*strength)/z;
  X=lerp(lerp(W*.12,W*.886,e),W*.51,approach**2*.95);Y=H*(.434+.20*approach)+.06*H*sin(p*TAU);
  const trail=bg.createLinearGradient(0,Y,X,Y);
  trail.addColorStop(0,'#ffd57300');trail.addColorStop(.62,'#ffac2cb0');trail.addColorStop(1,'#fffdd1');
  bg.fillStyle=trail;bg.beginPath();bg.moveTo(0,H*.45);bg.lineTo(X,Y-2.1*u);bg.lineTo(X,Y+1.49*u);bg.fill();
  if(p>=.59&&g.lastFly!==i){rush(2750,.29,.58);g.lastFly=i}
 }
 Y=clamp(Y,H*.225+4.65*u,H*.795-u*3.10);
 metrics(u,X,Y,Y+u*g.y,pass?.68-.58*e:.24,.06);
 for(let j=0;j<8;j++)lightBand(bg,X-u,Y-u*2+sin(g.t*12+j)*u*1.88,u*(4+j*.26),1.6,'#fffef0bf');
 burst(bg,X,Y-u,u*4.6,'#fffdc380','#f29f392f');
 actor(poseFor(g),g.angle+(pass?.17*cos(p*PI):.16*cos(phase)),1);
 let labelY=H*.844;
 fx.shadowColor='#001128';fx.shadowBlur=6;
 label(fx,T(29)+'  '+orbitCount.toFixed(3),W*.50,labelY,clamp(f*.049,16,28),'#fff4bf',W*.84);fx.shadowBlur=0
}
// The clock and score simulation stay fixed. The camera has its own shot lengths.
const shotLengths=[0,1.12,1.20,1.28,1.44,1.62,1.86];
function cameraShot(){
 const l=level,g=game,span=shotLengths[l],i=floor(g.scene/span),p=fract(g.scene/span),e=smooth(p);
 const strength=l<4?0:clamp(.20+(g.run-12.7)*.046,.2,1.28);
 let shot={i,p,e,strength};
 if(i!==g.shot||l!==g.shotLevel){
  g.shot=i;g.shotLevel=l;
  if(i&&l>=4)rush(1200+450*strength,.064+.102*strength,.38);
 }
 return shot
}
function tracking(shot){
 let {i,p,e,strength}=shot,u=min(W/10.1,H/18.1),g=game,t=g.scene,l=level;
 // Establishing shot, side-on tracking, low front, then a wider cut.
 let [scale,px,yaw,pitch,gy]=[
  [.91+.06*e,.40+.08*e,.33,.072,.732],
  [1.14-.057*e,.46+.03*e,.085,.025,.78],
  [1.01+.05*e,.53-.07*e,.49,.063,.74],
  [.83+.075*e,.37+.15*e,.18,.08,.708]
 ][(i+l-1)%4];
 if(l===4){
  [scale,px,yaw,pitch,gy]=[
   [.68+.11*e,.29+.09*e,.12,.085,.67],
   [1.05,.44+.13*e,.07,.018,.799],
   [.72+.84*(e**1.35),.33+.36*e,.66-.42*e,.125-.123*e,.646+.207*e],
   [.92-.14*e,.62+.08*e,.36,.068,.695]
  ][i%4]
 }
 if(l===5){
  [scale,px,yaw,pitch,gy]=[
   [.62+.24*e,.26+.31*e,.43-.15*e,.145-.06*e,.661+.059*e],
   [1.29+.13*e,.54+.05*e,.11,.016,.82],
   [.53+1.12*e*e,.25+.49*e,.73-.46*e,.13-.10*e,.60+.236*e],
   [1.09-.4*e,.54+.18*e,.35,.08,.745-.067*e]
  ][i%4]
 }
 let shake=strength*min(H,W)*.0033;
 u*=scale;
 let x=clamp(W*px,min(.485*W,2.96*u),max(.515*W,W-2.96*u))+sin(g.phase*TAU)*u*.038;
 let y=gy*H+shake*(sin(g.t*61)+cos(g.t*97));
 metrics(u,x,y-u*g.y,y,yaw,pitch)
}
function perspectiveRush(shot){
 const {i,p,e,strength:s}=shot;if(!s)return;
 const c=fx,g=game,F=min(W,H),center=base-unit*1.06;
 let approach=level===6?i%2===1:i%4===2,amp=approach?sin(PI*p):.3,pass=approach?smooth((p-.36)/.48):0;
 const vx=lerp(cx,W*.17,.70),vy=lerp(center,H*.43,.55),size=max(W,H);
 c.save();c.beginPath();c.rect(0,min(H*.23,135),W,H);c.clip();
 c.globalCompositeOperation='lighter';
 // Perspective rays travel out of the scene and cross the edges of the frame.
 for(let j=0;j<floor((23+52*amp)*s);j++){
  const a=rand(j*8.91)*TAU,m=fract(g.flight*(.73+.68*rand(j+4))+rand(93+j)),r=.09+m*m*.96;
  let x=vx+cos(a)*r*size,y=vy+sin(a)*r*size;
  if(abs(x-cx)<unit*2.84&&abs(y-center)<3.69*unit)continue;
  const q=.05+r*(.14+.46*amp);
  stroke(c,x,y,x+(x-vx)*q,y+(y-vy)*q,'rgba('+(j%3===0?'255,180,70':'168,226,255')+','+sat((1-m*.87)*(.23+amp*.57))+')',.9+rand(j)*2.7*m)
 }
 if(approach){
  let f=sat((p-.46)/.49);
  if(f>0&&f<1){
   const v=sin(f*PI),x=lerp(cx*.76,cx,.5);
   shock(c,x,center,F*(.19+1.02*f*f),v*.83,1.19);
   shock(c,x,center,F*(.09+1.61*f*f),v*.64,.94);
   burst(c,x,base+unit*1.74,F*(.32+.22*s),'rgba(255,251,204,'+v*.85+')','rgba(241,155,48,'+v*.17+')');
   lightBand(c,W,base+unit*1.74,W*1.5,2+v*3,'rgba(255,252,212,'+v*.59+')')
  }
 }
 if(level===5){
  // Spray leaves the waterline at varying depths; droplets grow as they pass the lens.
  c.globalCompositeOperation='source-over';
  for(let j=0;j<(33+72*pass)*s;j++){
   let h=fract(g.t*(.83+rand(46+j))+.62*rand(j*33)),sign=j%2?1:-1;
   let x=cx+sign*F*(.03+.87*h*h)*(.42+rand(393+j)),y=ground-F*(.4+rand(494+j)*1.47)*h*(1.21-h);
   if(h>.14&&abs(x-cx)<unit*1.5&&y<ground-1.8*unit)continue;
   c.globalAlpha=.83*(1-h*h);c.beginPath();c.ellipse(x,y,.75+h*h*F*.014,1.5+h*h*F*.026,sign*.68,0,TAU);
   c.fillStyle='#bdeaff96';c.fill();c.lineWidth=1.2;c.strokeStyle='#f7ffff';c.stroke()
  }
 }
 c.restore()
}
function cinematic(){
 const g=game,shot=cameraShot(),l=level;
 if(l===6)planet(shot);
 else{
  tracking(shot);
  panorama(l,g.scroll);drawRoad(l);overtake(shot);
  ellipse(bg,cx,ground,unit*3.8,unit*.34,.82);
  spray();aerodynamic();actor(poseFor(g),g.angle-.019-sat(g.run/30)*.029,clamp(g.v*.11,.11,1.02));nearPass()
 }
 perspectiveRush(shot);cut();fx.clearRect(0,0,W,min(H*.22,115));sign()
}
