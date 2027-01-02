'use strict';
const bg=$('bg').getContext('2d'),fx=$('fx').getContext('2d'),gl=$('model').getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true}),soft=gl?null:$('model').getContext('2d');
let W,H,R,wide,unit,cx,base,ground,ang,tilt,co,si,tc,ts,CITY,SEA,SPR,view,groups,locations={},mesh,handles=[],stash={},clock=0;
function size(){
 let v=window.visualViewport;W=round(v?.width||innerWidth);H=round(v?.height||innerHeight);wide=W/H>1.28&&H<=520;
 R=min(devicePixelRatio||1,2,1850/max(W,H));let el=$('game');
 Object.assign(el.style,{width:W+'px',height:H+'px',left:(v?.offsetLeft||0)+'px',top:(v?.offsetTop||0)+'px'});
 for(let c of [$('model'),$('bg'),$('fx')]){c.width=round(W*R);c.height=round(H*R)}
 for(let c of [bg,fx,soft])if(c)c.setTransform(R,0,0,R,0,0);
 if(gl)gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
}
window.addEventListener('resize',size);window.visualViewport?.addEventListener('resize',size);size();
function img(url){let a=new Image();a.src=url;return a.decode().then(()=>a)}
async function setup(){
 let dat;[CITY,SEA,SPR,dat]=await Promise.all([img('city.webp'),img('sea.webp'),img('spray.png'),fetch('house.mesh').then(r=>r.blob()).then(async b=>{let z=new Uint8Array(await b.arrayBuffer());if(z[0]===31)return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return z.buffer})]);
 let a=new Uint8Array(dat),p=a.indexOf(10);groups=JSON.parse(new TextDecoder().decode(a.slice(0,p)));mesh=new DataView(dat,p+1);if(!gl)return;
 let prog=gl.createProgram();
 function shader(t,s){let o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(prog,o)}
 shader(gl.VERTEX_SHADER,`attribute vec3 pos,n,col;uniform vec2 viewport;uniform vec4 anchor,turn,extra;uniform vec3 size;varying vec3 color;varying vec3 pp;
 vec2 spin(vec2 v,vec2 r){return vec2(v.x*r.x-v.y*r.y,v.y*r.x+v.x*r.y);}
 void main(){
 vec3 p=pos/2048.*size;vec3 N=normalize(n);
 if(extra.x>0.){float f=-p.y;p.z+=f*.13*sin(f*6.+extra.y*12.+p.x*7.);p.x-=f*f*extra.x*(1.18+.23*sin(f*6.+extra.y*15.));p.y+=f*f*extra.x*.76;}
 pp=p;p.xy=spin(p.xy,turn.xy);N.xy=spin(N.xy,turn.xy);
 p.xz=spin(p.xz,turn.zw);N.xz=spin(N.xz,turn.zw);
 p.yz=spin(p.yz,extra.zw);N.yz=spin(N.yz,extra.zw);
 gl_Position=vec4(2.*(anchor.xy+vec2(p.x,-p.y)*anchor.w)/viewport*vec2(1.,-1.)+vec2(-1.,1.),-(anchor.z+p.z*anchor.w)/5000.,1.);
 float kd=max(dot(N,normalize(vec3(.56,.76,.54))),0.);
 float sp=pow(max(dot(N,normalize(vec3(.32,.45,.89))),0.),24.);
 color=col*(vec3(.54,.58,.65)+vec3(.58,.54,.49)*kd+max(0.,N.y)*.06)+sp*.098;
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 color;varying vec3 pp;
 void main(){float r=fract(sin(dot(mod(gl_FragCoord.xy,16.),vec2(12.3,17.1)))*252.3);gl_FragColor=vec4(color+(r-.5)*.025,1.);}`);
 gl.linkProgram(prog);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
 for(let [s,t,k,j] of [['pos',gl.SHORT,false,0],['n',gl.BYTE,true,6],['col',gl.UNSIGNED_BYTE,true,9]]){let v=gl.getAttribLocation(prog,s);gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,3,t,k,12,j)}
 for(let s of ['anchor','viewport','turn','size','extra'])locations[s]=gl.getUniformLocation(prog,s);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
}
// Cache an orthographic rasterization of each actual mesh for devices without WebGL.
function sprite(id,a,t){
 let tag=id+':'+round(a*12)+':'+round(t*14);if(stash[tag])return stash[tag];
 let [i,l]=groups[id],faces=[],left=0,right=0,top=0,bot=0;
 for(let j=i*12;j<(i+l)*12;j+=36){
  let f=[];
  for(let k=j;k<j+36;k+=12){
   let x=mesh.getInt16(k,true)/2048,y=mesh.getInt16(k+2,true)/2048,z=mesh.getInt16(k+4,true)/2048,u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a),h=v*sin(t)-y*cos(t);
   f.push(u,h,v*cos(t)+y*sin(t));left=min(left,u);right=max(right,u);top=min(top,h);bot=max(bot,h)
  }
  let X=mesh.getInt8(j+6)/127,Y=mesh.getInt8(j+7)/127,Z=mesh.getInt8(j+8)/127,
  b=.57+.53*max(0,Y*.76+Z*.55+X*.32)+max(0,Y)*.09;
  faces.push([f,[9,10,11].map(k=>min(255,round(mesh.getUint8(j+k)*b)))])
 }
 let o=document.createElement('canvas'),C=o.getContext('2d'),r=id==='train'?65:126;
 let w=o.width=Math.ceil((right-left)*r+4),h=o.height=Math.ceil((bot-top)*r+4),d=C.createImageData(w,h),pix=d.data,depth=new Float32Array(w*h).fill(-100);
 for(let [p,col] of faces){
  let x0=(p[0]-left)*r+2,x1=(p[3]-left)*r+2,x2=(p[6]-left)*r+2,y0=(p[1]-top)*r+2,y1=(p[4]-top)*r+2,y2=(p[7]-top)*r+2;
  let e=x1-x0,b=y1-y0,c=x2-x0,f=y2-y0,D=e*f-c*b;
  if(abs(D)<.001)continue;
  let xStart=Math.ceil(min(x0,x1,x2)),xEnd=max(x0,x1,x2),yEnd=max(y0,y1,y2);
  for(let y=Math.ceil(min(y0,y1,y2));y<=yEnd;y++){
   for(let x=xStart;x<=xEnd;x++){
    let u=((x-x0)*f-(y-y0)*c)/D,v=((y-y0)*e-(x-x0)*b)/D;
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    let z=p[2]+u*(p[5]-p[2])+v*(p[8]-p[2]),j=y*w+x;
    if(z<depth[j])continue;depth[j]=z;
    let wy=z*sin(t)-(y/r+top)*cos(t),lit=id==='home'&&((wy>3.01&&wy<3.31)||(wy>1.57&&wy<1.76))?.77:1;
    let grain=((x*431+y*711+x*y*11)%17-8)*.92;
    for(let k=0;k<3;k++)pix[j*4+k]=col[k]*lit+grain;
    pix[j*4+3]=255
   }
  }
 }
 C.putImageData(d,0,0);
 return stash[tag]={o,left:left-2/r,top:top-2/r,r}
}
function part(id,x,y,z,u,rot=0,sx=1,sy=1,sz=1,yaw=ang,pitch=tilt,wind=0){
 if(!gl){let a=sprite(id,yaw,pitch);soft.save();soft.translate(x,y);if(id==='towel')soft.transform(1,0,-wind*(1+.12*sin(clock*14)),1-.48*wind,0,0);soft.rotate(-rot);soft.scale(u*sx,u*sy);soft.drawImage(a.o,a.left,a.top,a.o.width/a.r,a.o.height/a.r);soft.restore();return}
 let l=locations;gl.uniform4f(l.anchor,x,y,z,u);gl.uniform3f(l.size,sx,sy,sz);gl.uniform4f(l.turn,cos(rot),sin(rot),cos(yaw),-sin(yaw));gl.uniform4f(l.extra,wind,clock,cos(pitch),sin(pitch));gl.drawArrays(gl.TRIANGLES,...groups[id])
}
function clear(){
 fx.clearRect(0,0,W,H);
 if(gl){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(locations.viewport,W,H)}
 else soft.clearRect(0,0,W,H)
}
function proj(x,y,z){let d=z*co-x*si;return [cx+(x*co+z*si)*unit,base+(d*ts-y*tc)*unit,(d*tc+y*ts)*unit]}
function ellipse(C,x,y,w,h,alpha){
 C.save();C.translate(x,y);C.scale(w,h);let g=C.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(12,14,21,'+alpha+')');g.addColorStop(1,'rgba(9,16,23,0)');C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore()
}
function fade(C,top,height,a,b){let g=C.createLinearGradient(0,top,0,top+height);g.addColorStop(0,a);g.addColorStop(1,b);C.fillStyle=g;C.fillRect(0,top,W,height)}
function stroke(C,x,y,u,v,col,l){C.beginPath();C.moveTo(x,y);C.lineTo(u,v);C.strokeStyle=col;C.lineWidth=l;C.stroke()}
function label(C,s,x,y,size,col='#fff',maxW=W){C.font='900 '+size+'px system-ui,sans-serif';C.textAlign='center';C.textBaseline='middle';C.fillStyle=col;C.fillText(s,x,y,maxW)}
function panorama(lv,scroll){
 let a=lv<=4?CITY:SEA,sw=a.width/(lv<=4?2:1),sh=a.height/2,sx=lv<=4?(lv-1)%2*sw:0,sy=(lv<=4?floor((lv-1)/2):lv-5)*sh;
 let ht=lv===6?max(H,W*.5):max(H*(mode==='home'?.83:.88),W*.39),w=ht*sw/sh;
 let y=round(lv===6?(H-ht)*.45:ground-ht*(lv===5?.73:.914));
 let moving=mode==='play',ofs=moving?scroll*H:scroll*ht*.001;
 let st=round((W-w)*.5-ofs+(lv===4?.24*w:lv===5?.344*w:0));
 let road=moving?game.road*H-ofs:scroll*ht*.003;
 function tiles(t,yst,ylen,offset){
  let left=st-round(offset),j=floor(-left/w);
  for(;left+w*j<W;j++){let xx=left+w*j,mirror=abs(j%2)===1;
   bg.save();bg.translate(xx+(mirror?w:0),t);bg.scale(mirror?-1:1,1);
   bg.drawImage(a,sx+3,sy+3+yst*(sh-6),sw-6,(sh-6)*ylen,0,0,w+.6,ylen*ht+.7);bg.restore()
  }
 }
 bg.fillStyle='#619cd1';bg.fillRect(0,0,W,H);tiles(y,0,1,0);
 if(y>0){bg.save();bg.translate(0,2*y);bg.scale(1,-1);tiles(y,0,.4,0);bg.restore()}
 if(lv<6){
  let b=[0,.86,.842,.852,.861,.68][lv];
  tiles(y+b*ht,b,1-b,road);
  let v=y+ht;
  for(let i=0;v<H&&i<7;i++){
   bg.save();bg.translate(0,v);if(i%2===0)bg.scale(1,-1);tiles(i%2?0:-ht*(1-b),b,1-b,road);bg.restore();v+=ht*(1-b)-.5
  }

 }
 if(mode==='home'){fade(bg,0,H*.35,'#071e39ad','#06295600');fade(bg,H*.65,H*.35,'#06182a00','#031026e8')}
 if(mode==='result')fade(bg,H*.37,H*.63,'#10243b00','#061428e3')
}
function blueprint(){
 bg.fillStyle='#142f49';bg.fillRect(0,0,W,H);
 let s=unit/2;
 for(let i=-40;i<=40;i++){
  let c=i%4?'#7395ae26':'#90bed146';
  stroke(bg,cx+i*s,0,cx+i*s,H,c,1);stroke(bg,0,base+i*s,W,base+i*s,c,1)
 }
 stroke(bg,0,ground,W,ground,'#b9e5fa80',1.5);
 fade(bg,0,H*.32,'#0c1d32bd','#0c1d3200')
}
function actor(pose,roll,wind,showHome=true){
 let cr=cos(roll),sr=sin(roll);handles=[];
 function point(x,y,z){return proj(x*cr-y*sr,x*sr+y*cr,z)}
 for(let i=0;i<pose.length;i++){
  let t=pose[i],z=i<2?-1.13:1.13,x=i%2?1.29:-1.29,[kx,ky,ax,ay,r]=t,hip=point(x,0,z),k=point(x+kx,-ky,z),a=point(x+ax,-ay,z);
  const rad=(x,y)=>atan2(x,y);
  let m=i<2?.97:1.02;
  part('thigh',...hip,unit,roll+rad(kx,ky),m,hypot(kx,ky),m);
  part('shin',...k,unit,roll+rad(ax-kx,ay-ky),m,hypot(ax-kx,ay-ky),m);
  part('shoe',...a,unit,roll+r,1.15,1.12,1.14);
  if(mode==='edit'&&i>=2){handles.push({i:i%2,j:0,p:k},{i:i%2,j:2,p:a});}
  if(mode!=='edit'&&mode!=='end'&&level<6&&abs(a[1]+unit*.31-ground)<unit*.48)ellipse(bg,a[0],ground+(z*co-x*si)*ts*unit,.66*unit,.095*unit,.76)
 }
 if(showHome){
  part('home',cx,base,0,unit,roll);
  part('towel',...point(1.25,2.45,2.303),unit,roll,1,1,1,ang,tilt,wind)
 }
 if(mode==='edit'){
  for(let h of handles){
   let [x,y]=h.p,c=h.j?'#6eecff':'#ffdc3d';let r=clamp(unit*.34,13,20);
   fx.beginPath();fx.arc(x,y,r,0,TAU);fx.fillStyle='#08192b97';fx.fill();fx.strokeStyle=c;fx.lineWidth=3;fx.stroke();
   fx.beginPath();fx.arc(x,y,4,0,TAU);fx.fillStyle=c;fx.fill();
   let dir=h.i?1:-1,ex=x+dir*(r+15),tx=clamp(ex+dir*19,27,W-27);
   if(abs(tx-x)<r+10)tx=x-dir*(r+28);
   stroke(fx,x+Math.sign(tx-x)*r,y,tx,y-7,c,1.3);
   fx.fillStyle='#0d2336';fx.fillRect(tx-24,y-17,48,23);label(fx,T(h.j?36:35),tx,y-5,13,c,48)
  }
 }
}
function sign(){
 let u=min(W*.139,76,H*.105),x=W/2,y=max(parseFloat(getComputedStyle($('top')).top)||12,13)+u*.62;
 if(gl)gl.clear(gl.DEPTH_BUFFER_BIT);
 part('sign',x,y,0,u,0,1,1,1,0,.015);
 let n=[dist(game.d),max(0,30-game.t).toFixed(1)+' s',speed(game.speed)],pos=[-2.12,0,2.12];
 for(let i=0;i<3;i++){
  let X=x+pos[i]*u;
  if(i)stroke(fx,X-u*1.06,y-.35*u,X-u*1.06,y+.35*u,'#bce3cf90',1);
  label(fx,T(15+i),X,y-u*.236,clamp(u*.235,11,16),'#d8ffec',u*1.94);
  label(fx,n[i],X,y+.155*u,clamp(u*.355,13,24),i===1?'#ffeb82':'#fff',u*1.95)
 }
 let s='Lv.'+level+'  '+T(17+level);
 fx.font='800 14px system-ui';let w=fx.measureText(s).width+28;
 fx.fillStyle='#0d253bea';fx.beginPath();fx.roundRect(x-w/2,y+.62*u,w,27,7);fx.fill();label(fx,s,x,y+.62*u+14,14)
}
function vehicle(type,x,y,s){ellipse(bg,x,y,s*2.4,s*.2,.7);part(type,x,y,-1500,s,0,1,1,1,.07,.03)}
