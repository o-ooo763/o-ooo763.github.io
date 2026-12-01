'use strict';
(function kitchen(){
const el=id=>document.getElementById(id);
let renderer;
try { renderer=new THREE.WebGLRenderer({canvas:el('view'),antialias:true}); }
catch { el('status').textContent='3Dを表示できません'; el('hint').textContent='WebGL対応のブラウザで開いてください。';return; }
const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,80);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0xe5cfad);scene.fog=new T.FogExp2(0xe9d2ae,.036);
function mesh(geo,color,x,y,z,parent=scene,metal=0){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:metal,roughness:metal?.34:.76}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const cyl=(rt,rb,h,c,x,y,z,p,metal)=>mesh(new T.CylinderGeometry(rt,rb,h,48),c,x,y,z,p,metal);
function oval(rx,ry,rz,c,x,y,z,p){const m=mesh(new T.SphereGeometry(1,32,24),c,x,y,z,p);m.scale.set(rx,ry,rz);return m;}
function roundBoard(w,d,r,h,c,y){
 const s=new T.Shape();s.moveTo(-w/2+r,-d/2);s.lineTo(w/2-r,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);s.lineTo(w/2,d/2-r);s.quadraticCurveTo(w/2,d/2,w/2-r,d/2);s.lineTo(-w/2+r,d/2);s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);s.lineTo(-w/2,-d/2+r);s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);
 const m=mesh(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.04,bevelThickness:.04}),c,0,y,0);m.rotation.x=-Math.PI/2;return m;
}
box(30,.45,20,0xdfc6a6,0,-.25,0);
box(30,10,.18,0x829d90,0,4,-5.8);
for(let row=0;row<7;row++)for(let col=-8;col<8;col++)box(1.47,.72,.12,[0xb4c8b7,0xbacbbd,0xc3d1bf][Math.abs(col+row)%3],col*1.5+(row%2)*.75,row*.75+.35,-5.62);
box(16,.15,.9,0x93623e,0,2.1,-5.15);
for(let i=0;i<6;i++){let x=-4.3+i*.66;cyl(.23,.23,.48,[0xe7c284,0xae674b,0xe7dfc0][i%3],x,2.43,-5);cyl(.25,.25,.09,0x826345,x,2.71,-5);}
function pot(x,z,s,c){const p=new T.Group();scene.add(p);p.position.set(x,0,z);p.scale.setScalar(s);cyl(.88,.75,.85,c,0,.48,0,p,.25);cyl(.91,.88,.08,0xd5d7c6,0,.95,0,p,.55);oval(.87,.19,.87,c,0,.97,0,p);cyl(.14,.13,.14,0x3e4139,0,1.21,0,p);for(const side of [-1,1])box(.42,.15,.24,0x393f36,side*.99,.72,0,p);}
pot(-2.9,-3.5,1.15,0xa24a35);pot(2.9,-4,.83,0x678981);
roundBoard(6.5,3.35,.32,.18,0xb37a49,.05);
for(let i=0;i<13;i++)box(5.87,.004,.012,0xa66f43,0,.273,-1.4+i*.23);
const cuts=[];
const potato=new T.Group();
scene.add(potato);
const potatoMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
const length=2.2,width=1.08;
const angles=[0,Math.PI*.22];
const outline=Array.from({length:96},(_,i)=>{
 const t=2*Math.PI*i/96;
 return {x:length*Math.cos(t),z:width*Math.sin(t)};
});
// Clip an elliptical slice against one side of a blade plane.
function clip(points,slope,limit,sign){
 const result=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  const da=(a.x-slope*a.z-limit)*sign,db=(b.x-slope*b.z-limit)*sign;
  if(da>=0)result.push(a);
  if((da<0)!==(db<0)){
   const t=da/(da-db);
   result.push({x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)});
  }
 }
 return result;
}
function bake(){
 const previous=potato.children[0];
 if(previous){potato.remove(previous);previous.geometry.dispose();}
 const positions=[],opened=[],colors=[],indices=[];
 const surface=new T.Color(0xffdc81),wall=new T.Color(0xe0ad5a);
 const stretch=1+Math.min(.36,cuts.length*.012);
 for(const face of [0,1]){
  const selected=cuts.filter(c=>c.face===face);
  // A half turn around X reverses world Z on the underside.
  const slope=(face?-1:1)*Math.tan(angles[face]);
  const extent=Math.hypot(length,width*slope);
  const edges=[-extent,...new Set(selected.map(c=>c.x).sort((a,b)=>a-b)),extent];
  for(let i=0;i+1<edges.length;i++){
   const lo=edges[i],hi=edges[i+1],dist=hi-lo;
   const polygon=clip(clip(outline,slope,lo,1),slope,hi,-1);
   if(polygon.length<3)continue;
   const left=i?Math.min(.2,dist*.39):0;
   const right=i<edges.length-2?Math.min(.2,dist*.39):0;
   function vertex(p,y,color){
    const t=(p.x-slope*p.z-lo)/dist;
    const shift=(1-t)*left-t*right;
    positions.push(p.x+.075*shift,y,p.z);
    opened.push((p.x+shift)*stretch,y*.85+.13*(1-(p.x/length)**2),p.z);
    colors.push(color.r,color.g,color.b);
    return positions.length/3-1;
   }
   const outer=face?-.168:.168,inner=face?.001:-.001;
   for(const h of [outer,inner]){
    const ids=polygon.map(p=>vertex(p,h,surface));
    for(let j=1;j<ids.length-1;j++)indices.push(ids[0],ids[h===(face?inner:outer)?j+1:j],ids[h===(face?inner:outer)?j:j+1]);
   }
   for(let j=0;j<polygon.length;j++){
    const a=polygon[j],b=polygon[(j+1)%polygon.length];
    const k=vertex(a,outer,wall);vertex(b,outer,wall);vertex(b,inner,wall);vertex(a,inner,wall);
    indices.push(k,k+1,k+2,k,k+2,k+3);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.morphAttributes.position=[new T.Float32BufferAttribute(opened,3)];
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 const m=new T.Mesh(g,potatoMaterial);m.castShadow=true;m.receiveShadow=true;potato.add(m);
}
bake();
const knife=new T.Group();scene.add(knife);
// Blade profile in local Z/Y, with an upswept tip and a dark riveted handle.
const blade=new T.Shape();
blade.moveTo(-1.88,.05);
blade.quadraticCurveTo(-1.83,-.19,-1.35,-.21);
blade.quadraticCurveTo(-.25,-.25,1.48,-.22);
blade.lineTo(1.48,.63);blade.lineTo(-1.78,.68);
blade.quadraticCurveTo(-1.89,.67,-1.88,.53);blade.closePath();
const steel=mesh(new T.ExtrudeGeometry(blade,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.014,bevelSegments:2}),0xd1dde0,.027,0,0,knife,.45);
steel.rotation.y=-Math.PI/2;
box(.22,.25,.26,0xb9c1bd,0,.46,1.59,knife);
const handle=cyl(.145,.165,1.14,0x623c2b,0,.46,2.26,knife);
handle.rotation.x=Math.PI/2;handle.scale.z=1.12;
for(const z of [1.94,2.53])oval(.16,.035,.035,0xd7be90,0,.46,z,knife);
scene.add(new T.HemisphereLight(0xfff4db,0x98765e,2.15));
const sun=new T.DirectionalLight(0xffe2b7,3);sun.position.set(-4,8,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.normalBias=.018;scene.add(sun);
const flames=new T.Group();
flames.visible=false;
scene.add(flames);
const fireClock={value:0};
for(let layer=0;layer<2;layer++){
 const height=layer?4.3:6.1;
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{seconds:fireClock,layer:{value:layer}},
  vertexShader:`varying vec2 uvFire;
   void main(){uvFire=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 uvFire;
   uniform float seconds,layer;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){
    vec2 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(c),hash(c+vec2(1,0)),f.x),mix(hash(c+vec2(0,1)),hash(c+vec2(1)),f.x),f.y);
   }
   float turbulence(vec2 p){return .56*noise(p)+.29*noise(p*2.07+9.)+.15*noise(p*4.19-7.);}
   void main(){
    float y=uvFire.y,t=seconds*(1.+layer*.23);
    vec2 p=vec2(uvFire.x*(18.+layer*4.)+layer*43.,y*3.5-t*1.55);
    float swirl=turbulence(p*.83);
    p.x+=(swirl-.5)*(1.35+2.6*y)+.28*sin(2.*p.y+5.*swirl);
    float curls=turbulence(p*vec2(1.45,.8));
    float plume=.52+.28*sin(p.x*2.3+.65*sin(p.y))+.41*(swirl-.5);
    float fuel=plume-y+(curls-.48)*.82;
    float body=smoothstep(-.035,.065,fuel);
    float core=smoothstep(.035,.43,fuel+.09*sin(7.*p.x+11.*curls));
    vec3 fire=mix(vec3(.73,.065,.018),vec3(1.,.45,.028),smoothstep(-.015,.21,fuel));
    fire=mix(fire,vec3(1.,.94,.65),core*core);
    float smoke=(1.-layer)*smoothstep(.23,.75,swirl)*(.80-.5*y);
    float alpha=body+smoke*(1.-body);
    vec3 col=mix(vec3(.18,.12,.13),fire,body/max(.001,alpha));
    gl_FragColor=vec4(col,alpha*(1.-smoothstep(.87,1.,y))*smoothstep(0.,.024,y));
   }`
 });
 const sheet=new T.Mesh(new T.PlaneGeometry(18,height),material);
 sheet.renderOrder=layer+1;
 sheet.position.set(0,height/2,-4.42+layer*.17);flames.add(sheet);
}
// Rising embers are drawn together in one GPU draw call.
const seeds=new Float32Array(240*3);
for(let i=0;i<seeds.length;i++)seeds[i]=Math.random();
const emberGeo=new T.BufferGeometry();
emberGeo.setAttribute('position',new T.BufferAttribute(seeds,3));
const embers=new T.Points(emberGeo,new T.ShaderMaterial({
 uniforms:{seconds:fireClock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float seconds;varying float glow;
 void main(){float age=fract(position.y+seconds*(.18+position.z*.16));
 vec3 p=vec3((position.x-.5)*14.+age*.65*sin(8.*age+position.z*21.),.25+age*(3.5+2.*position.z),-4.+position.z*.95);
 glow=sin(age*3.14159);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=(2.+position.z*4.)*glow;}`,
 fragmentShader:`varying float glow;void main(){vec2 p=(gl_PointCoord-.5)*vec2(2.6,1.8);
 gl_FragColor=vec4(1.,.58,.19,glow*(1.-smoothstep(.18,1.,length(p))));}`
}));
embers.renderOrder=3;embers.frustumCulled=false;flames.add(embers);
// Each atlas retains the source GIF's 100 ms frame interval.
const cats=new T.Group();
cats.visible=false;scene.add(cats);
const catLayouts=[
 {x:-3.65,y:1.8,height:2.15,aspect:308/498,cols:4,rows:4,frames:14},
 {x:-.95,y:1.95,height:1.75,aspect:626/500,cols:2,rows:2,frames:4},
 {x:1.7,y:1.7,height:1.9,aspect:1,cols:5,rows:4,frames:18}
];
catLayouts.forEach((layout,index)=>{
 const texture=new T.TextureLoader().load(catFrameSheets[index]);
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{atlas:{value:texture},grid:{value:new T.Vector2(layout.cols,layout.rows)},frame:{value:0},strength:{value:0}},
  vertexShader:`varying vec2 coord;
   void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 coord;uniform sampler2D atlas;uniform vec2 grid;uniform float frame,strength;
   void main(){
    vec2 cell=vec2(mod(frame,grid.x),grid.y-1.-floor(frame/grid.x));
    vec3 color=texture2D(atlas,(cell+clamp(coord,.003,.997))/grid).rgb;
    vec2 edge=min(coord,1.-coord);
    gl_FragColor=vec4(color,strength*smoothstep(0.,.19,min(edge.x,edge.y)));
   }`
 });
 const cat=new T.Mesh(new T.PlaneGeometry(layout.height*layout.aspect,layout.height),material);
 cat.position.set(layout.x,layout.y,-3.55);cat.renderOrder=4;cats.add(cat);
});
const firelight=new T.PointLight(0xff772e,0,12);
firelight.position.set(-1,2.3,-2.7);scene.add(firelight);
function updateFire(now){
 cats.visible=cuts.length>50;
 if(cuts.length<=50){flames.visible=false;firelight.intensity=0;return;}
 if(!flames.visible){flames.visible=true;flames.userData.ignition=now;}
 const age=(now-flames.userData.ignition)/1000;
 fireClock.value=age;
 cats.children.forEach((cat,i)=>{
  cat.material.uniforms.frame.value=Math.floor(age*10)%catLayouts[i].frames;
  cat.material.uniforms.strength.value=.31*Math.min(1,age*2);
 });
 const rise=1-Math.exp(-age*4.8);
 flames.scale.y=.14+.86*rise+.16*Math.sin(age*6)*Math.exp(-age*2);
 firelight.intensity=rise*(17+2*Math.sin(age*7)+1.5*Math.sin(age*11));
}
function resize(){const w=el('stage').clientWidth,h=el('stage').clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(1.95,5.7,8.2);camera.lookAt(0,.78,-.52);camera.zoom=Math.min(1.32,camera.aspect/1.15);camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(el('stage'));resize();
const duration=6500,flipTime=1450,span=4.2;
let state='ready',start=0,pass=0,progress=0,lastCut=-Infinity,hiddenAt=null;
function begin(){
 document.querySelector('main').classList.add('playing');
 el('registration').hidden=true;el('guide').hidden=false;el('phase').hidden=true;el('cut').hidden=true;
 music.begin();
 cuts.length=0;bake();state='count';start=performance.now();pass=0;progress=0;lastCut=-Infinity;
 el('status').textContent='包丁を構えて…';el('hint').textContent='';
 el('action').disabled=true;el('action').textContent='切る';
}
function advance(now){
 if(state==='count'){
  const remaining=3000-(now-start);
  if(remaining>0){el('count').textContent=Math.ceil(remaining/1000);return;}
  state='play';start+=3000;el('count').textContent='';el('action').disabled=false;el('status').textContent='表面を切ろう';
 }
 if(state!=='play'&&state!=='flip')return;
 const elapsed=now-start;
 if(elapsed>=2*duration+flipTime){
  music.result(cuts.length);
  el('guide').hidden=true;el('phase').hidden=true;el('cut').hidden=true;
  state='reveal';start+=2*duration+flipTime;el('action').disabled=true;el('status').textContent='持ち上げて、広げます';
  el('hint').textContent='切った回数　'+cuts.length+'回';return;
 }
 if(elapsed>=duration&&elapsed<duration+flipTime){
  state='flip';progress=1;el('action').disabled=true;el('status').textContent='裏返しています';return;
 }
 if(elapsed>=duration+flipTime&&pass===0){
  pass=1;state='play';el('action').disabled=false;el('status').textContent='裏面を斜めに切ろう';
 }
 progress=pass?1-(elapsed-duration-flipTime)/duration:elapsed/duration;
}
function cut(){
 if(state!=='play')return;
 const now=performance.now();advance(now);if(state!=='play')return;
 cuts.push({x:(progress-.5)*span,face:pass});lastCut=now;music.cut(cuts.length);bake();
}
el('reset').addEventListener('click',()=>{
 state='ready';pass=0;progress=0;lastCut=-Infinity;cuts.length=0;bake();
 document.querySelector('main').classList.remove('playing');
 el('count').textContent='';el('hint').textContent='';el('guide').hidden=true;
 el('phase').hidden=true;el('cut').hidden=true;el('registration').hidden=true;
 el('status').textContent='網目ポテトを作ろう';
 el('action').disabled=false;el('action').textContent='スタート';el('action').focus();
 music.begin();
});
el('cut').addEventListener('click',cut);
el('action').addEventListener('click',()=>{if(state==='ready'||state==='done')begin();else cut();});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&state==='play'){e.preventDefault();if(!e.repeat)cut();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=performance.now();else if(hiddenAt!==null){start+=performance.now()-hiddenAt;hiddenAt=null;}});
el('action').disabled=false;
function smooth(value){const v=Math.max(0,Math.min(1,value));return v*v*(3-2*v);}
function frame(now){
 if(!document.hidden){
  advance(now);
  const showing=state==='reveal'||state==='done',elapsed=showing?now-start:0;
  const lift=smooth(elapsed/1050),spread=smooth((elapsed-550)/1500);
  const turnover=state==='flip'?smooth((now-start-duration)/flipTime):pass;
  potato.position.y=.46+Math.sin(Math.PI*turnover)*1.12+lift*1.16;
  potato.rotation.x=Math.PI*turnover+lift*.94;
  potato.children[0].morphTargetInfluences[0]=spread;
  knife.visible=!showing&&state!=='flip';
  const dip=Math.max(0,1-(now-lastCut)/155);
  knife.position.set((progress-.5)*span,1.28-.60*dip,0);knife.rotation.y=angles[pass];
  if(state==='reveal'&&elapsed>=2150){state='done';document.querySelector('main').classList.remove('playing');ranking.finish(cuts.length);el('action').disabled=false;el('action').textContent='もう一度';el('status').textContent=cuts.length?'あなたのポテトの仕上がり':'切る前のポテト';}
  el('cut').hidden=state!=='play';
  el('phase').hidden=state!=='play'&&state!=='flip';
  if(!el('phase').hidden&&el('phase').textContent!==el('status').textContent)el('phase').textContent=el('status').textContent;
  if(pass===1)el('guide').hidden=true;
  updateFire(now);
  renderer.render(scene,camera);
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
