'use strict';
(()=>{
const T=THREE, V=T.Vector3, PI=Math.PI;
const clamp01=n=>Math.max(0,Math.min(1,n));
const vert=/*glsl*/`
varying vec3 localP,worldP,N;
void main(){
  localP=position;
  worldP=(modelMatrix*vec4(position,1.)).xyz;
  N=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
`;
const frag=/*glsl*/`
varying vec3 localP,worldP,N;
uniform vec3 tama;
uniform int kind;
uniform sampler2D textureN;
uniform float roll;
float noise2(vec2 a){return texture2D(textureN,a/256.).x;}
float sq(float x){return x*x;}
float line(float x,float w){return 1.-smoothstep(w*.74,w,abs(x));}
float ellipse(vec2 p,vec2 rad,float soft){
  return 1.-smoothstep(1.-soft,1.+soft,length(p/rad));
}
void main(){
  vec3 v=vec3(0,0,1), n=normalize(N);
  vec3 l=normalize(vec3(-.73,.87,.68));
  vec3 fill=normalize(vec3(.95,.4,-.5));
  vec3 halfv=normalize(l+v);
  vec3 p=localP;
  float nl=dot(n,l), nv=max(0.,n.z);
  float edge=pow(1.-nv,3.);
  float key=smoothstep(-.26,.97,nl);
  float back=max(dot(n,fill),0.);
  vec3 col;
  if(kind==3){
    // Lacquer with a wide sky reflection, a softbox on the left and a cool edge.
    vec3 r=reflect(-v,n);
    float rip=(noise2(p.xy*3.+p.z)-.5)*.013;
    float polish=noise2(p.xz*.5+p.y)*.016;
    float horizon=smoothstep(-.01,.24,r.y+polish);
    float fleck=noise2(r.xz*17.)*.6+noise2(r.xz*40.)*.4;
    float stripe=ellipse((r.xy-vec2(-.65,.52))*mat2(.84,.55,-.55,.84),vec2(.41,.168),.18);
    float solar=pow(max(0.,dot(halfv,n)),65.);
    float hot=pow(max(0.,dot(normalize(vec3(-.42,.46,.80)),n)),450.);
    col=mix(vec3(.27,.009,.019),vec3(1.04,.146,.067),pow(key,.65));
    col+=vec3(.18,.003,.001)*exp(-sq((nl-.05)*4.));
    col+=vec3(.05,.022,.016)*horizon*(.4+fleck);
    col+=vec3(.08,.16,.18)*pow(back,4.)+vec3(.28,.18,.11)*edge;
    col+=vec3(.6,.53,.48)*solar+vec3(.56,.7,.72)*stripe*smoothstep(-.18,.25,r.z)+vec3(1.,.91,.77)*hot;
    col+=vec3(.17,.26,.28)*ellipse(r.xy-vec2(.60,.78),vec2(.4,.11),.46)*(1.-smoothstep(-.32,.1,r.z));
    col+=vec3(.33,.09,.02)*exp(-sq((n.y+.78)*7.))*(.4+.4*fleck);
    col+=rip;
    col*=.45+.55*smoothstep(1.,3.2,length(p.xz));
  }else if(kind==4){
    float thread=.8+.16*sin(roll+localP.y*6.+localP.x*3.+localP.z*2.);
    col=vec3(.98,.884,.689)*(.66+.45*nl)*thread+vec3(.19);
  }else{
    // Continuous growth rings and short radial pores in object space.
    vec2 b=p.xz+vec2(14.7,23.4);
    float u=length(b)+.018*p.y+.29*sin(p.y*.063+.3*p.x)+.12*noise2(vec2(p.x*.36,p.y*.12));
    vec2 grain=vec2(u*6.,p.y*.62+sin(u*.3));
    float veins=noise2(grain)+.5*noise2(grain*vec2(2.3,1.1));
    float ring=pow(.5+.5*sin(u*3.5+.45*veins+.4*sin(u*1.2)),3.);
    float fleck=noise2(vec2(u*5.,p.y*1.25)+p.z*.9);
    float knot=smoothstep(.79,.96,fleck);
    float pore=noise2(vec2(u*12.,p.y*3.4+p.z));
    float hue=.18*ring+.14*veins+.07*pore+.05*noise2(grain*.17)+.3*knot+.09*smoothstep(.69,.9,pore);
    vec3 tint=mix(vec3(1.,.844,.62),vec3(.63,.341,.115),hue);
    float ao=1.;
    if(kind==0){
      ao*=1.-.54*exp(-max(0.,abs(p.y-57.)-11.5)*.21);
      ao*=1.-.23*exp(-sq((p.y+33.)/2.2))-.17*exp(-sq((p.y+48.)/1.9));
      if(p.y< -51.)ao*=.51+.49*smoothstep(10.,18.,length(p.xz));
      if(abs(p.y+39.)<1.15||abs(p.y+42.)<.39)tint*=vec3(.42,.26,.17);
      // Small heat-stamped mountain emblem above the grip.
      vec2 mark=vec2(p.x,p.y+14.);
      if(p.z>0.&&length(mark)<6.2){
        float logo=line(length(mark)-5.6,.33);
        logo+=line(mark.y-1.45+abs(mark.x-1.)*1.19,.52)*step(-2.9,mark.y)*step(-1.9,mark.x);
        logo+=line(mark.y-.14+abs(mark.x+2.15)*1.04,.48)*step(-2.,mark.y)*step(mark.x,-.5);
        logo+=ellipse(mark-vec2(-1.9,2.5),vec2(1.03),.12);
        tint*=mix(vec3(1.),vec3(.44,.23,.12),min(1.,logo));
      }
    }else if(kind==1){
      ao*=1.-.14*exp(-sq((length(p.xz)-11.)/2.))*exp(-sq(p.y/13.));
      if(abs(p.y)>36.)ao*=.62+.38*smoothstep(6.,21.,length(p.xz));
    }else{
      ao*=.28+.72*smoothstep(7.,10.,length(p.xz));
    }
    vec3 d=tama-worldP;
    float gap=max(0.,length(d)-30.);
    ao*=1.-.55*exp(-gap*.07);
    ao*=1.-.56*exp(-sq(length(cross(d,l))/33.))*smoothstep(8.,38.,dot(d,l))*(1.-smoothstep(65.,160.,length(d)));
    float lambert=.5+.5*nl;
    vec3 lights=vec3(.325,.298,.292)+vec3(.79,.763,.696)*pow(lambert,1.53)+vec3(.22,.29,.32)*back;
    col=tint*lights;
    col+=vec3(.094,.086,.074)*pow(max(0.,dot(n,halfv)),14.)*(.68+.52*veins);
    col+=vec3(.19,.17,.13)*edge;
    col*=vec3(ao,pow(ao,1.12),pow(ao,1.21));
  }
  gl_FragColor=vec4(col,1.);
}
`;
const point=(a,b,c)=>new V(a,b,c);
class Craft{
 constructor(canvas){
  this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  this.scene=new T.Scene();
  this.camera=new T.OrthographicCamera(-1,1,1,-1,1,2200);
  this.camera.position.z=1000;
  this.root=new T.Group();
  this.scene.add(this.root);
  let seed=8711;
  const bytes=Uint8Array.from({length:65536},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>24});
  const noise=new T.DataTexture(bytes,256,256,T.RedFormat);
  noise.magFilter=noise.minFilter=T.LinearFilter;
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true;
  this.tama={value:new V()};this.roll={value:0};
  const mat=kind=>new T.ShaderMaterial({uniforms:{kind:{value:kind},tama:this.tama,textureN:{value:noise},roll:this.roll},vertexShader:vert,fragmentShader:frag});
  const turn=(pairs,idx,parent=this.root)=>{
    const mesh=new T.Mesh(new T.LatheGeometry(pairs.map(([r,h])=>new T.Vector2(r,h)),96),mat(idx));
    parent.add(mesh); return mesh;
  }
  // Profile in mm. Each cup is turned back on itself to carve out its bowl.
  const grip=[[0,-53],[4,-53.24],[8,-54.04],[12,-55.5],[15,-57],[17,-58.55],[18.3,-59.7],[18.65,-59.95],[19.4,-60],[19.9,-59.8],[20.15,-59.23],[20.15,-55.25],[20,-54.6],[18.9,-52.7],[17.44,-50],[16.3,-47.1],[15.72,-45.5],[14.4,-40],[13.62,-35],[13.53,-33.3],[13.75,-32.8],[15.8,-32.16],[16.23,-31.6],[16.23,-29.48],[16.03,-28.9],[15.37,-28.5],[13.56,-27.9],[13.1,-27.3],[12.8,-25],[11.48,-9],[10.52,9],[9.68,31],[9.6,40.5],[9.96,41],[10.16,41.4],[10.16,43.7],[9.85,44.2],[9.46,44.4],[8.8,45.8],[7.67,68.8],[7.48,71.2],[6.69,72.1],[2.09,104.5],[1.92,105.32],[1.44,105.93],[.8,106.1],[0,106.14]];
  turn(grip,0);
  function wing(len,r){
    const cup=[[12.4,0],[12.5,9],[12.83,17],[13.6,24],[14.52,29],[r-7,34],[r-4.6,len-9.3],[r-2.65,len-7.3],[r-.79,len-6.1],[r-.18,len-5.45],[r,len-4.9],[r,len-.96],[r-.22,len-.3],[r-.88,len],[r-1.33,len],[r-1.87,len-.26]];
    const q=r-1.87;
    for(let i=1;i<=24;i++){
      const u=q*(1-i/24);
      cup.push([u,len-.26+Math.sqrt(31*31-q*q)-Math.sqrt(31*31-u*u)]);
    }
    return cup;
  }
  const bar=turn(wing(52,24).reverse().map(([r,h])=>[r,-h]).concat(wing(50,21.6).slice(1)),1);
  bar.position.y=57;bar.rotation.z=-PI/2;
  this.ball=new T.Group();this.root.add(this.ball);
  const sphere=[];
  const start=-Math.acos(10.8/30);
  for(let i=0;i<=86;i++){
    const t=start+(Math.acos(1.45/30)-start)*(i/86);
    sphere.push([30*Math.cos(t),30*Math.sin(t)]);
  }
  turn(sphere.concat([[1.2,29.9],[.97,29.35],[.86,28]]),3,this.ball);
  turn([[0,13],[6.8,13],[7.2,12],[7.75,-19.6],[7.96,-22.5],[8.7,-25.55],[10.3,-27.86],[10.8,-28]],2,this.ball);
  const {anchor}=KSim.tether;
  this.cordStart=point(anchor.x,anchor.y,anchor.z);
  this.N=26;
  this.sides=7;
  this.rope=Array.from({length:this.N+1},()=>new V());
  this.old=this.rope.map(()=>new V());
  this.cordGeo=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(this.rope.length*this.sides*3),3);
  const index=[];
  for(let i=0;i<this.N;i++)for(let j=0;j<this.sides;j++){
    let a=i*this.sides+j,b=i*this.sides+(j+1)%this.sides;
    index.push(a,b,a+this.sides,b,b+this.sides,a+this.sides);
  }
  this.cordGeo.setIndex(index);
  this.cordGeo.setAttribute('position',position);
  this.cordGeo.setAttribute('normal',new T.BufferAttribute(new Float32Array(position.array.length),3));
  const line=new T.Mesh(this.cordGeo,mat(4));
  line.material.side=T.DoubleSide;
  line.frustumCulled=false;
  this.line=line;this.root.add(line);
  this.initial=true;
 }
 resize(w,h,dpr){
  this.w=w;this.h=h;
  this.renderer.setPixelRatio(dpr);
  this.renderer.setSize(w,h,false);
 }
 updateCord(dt,gravity,taut){
  const n=this.N, rope=this.rope,old=this.old, begin=this.cordStart;
  const end=point(0,KSim.tether.knot,0).applyQuaternion(this.ball.quaternion).add(this.ball.position);
  if(this.initial){
   for(let i=0;i<=n;i++){rope[i].lerpVectors(begin,end,i/n);old[i].copy(rope[i]);}
   this.initial=false;
  }
  const fixed=KSim.tether.length/n;
  const delta=new V(), t=new V(), u=new V(), v=new V(),up=point(0,0,1);
  const count=Math.min(6,Math.max(1,Math.round(dt*110))),prior=rope[n].clone();
  if(taut){
   // The straight span touches the outside of the wood. Use a taut path over
   // those contact points, with no permanent bend toward the right-hand rim.
   for(let i=0;i<=n;i++)rope[i].lerpVectors(begin,end,i/n);
   for(let i=1;i<n;i++){
    const p=rope[i],x=Math.abs(p.x),y=p.y;
    let depth=0;
    if(y>=-65&&y<48){
     const r=y<-29?14+6*clamp01((-y-31)/24):9.65+3.7*clamp01((44-y)/72);
     depth=Math.max(depth,r*r-p.x*p.x);
    }
    if(y>66&&y<=106){
     const r=2+5.7*clamp01((106-y)/37);
     depth=Math.max(depth,r*r-p.x*p.x);
    }
    if(x<=(p.x<0?52:50)){
     const r=12.7+(p.x<0?11.3:8.9)*Math.pow(clamp01((x-12)/34),2.4);
     depth=Math.max(depth,r*r-(y-57)*(y-57));
    }
    if(depth>0&&p.z<Math.sqrt(depth)+.75){
     p.z=Math.sqrt(depth)+.75;
    }
   }
   // Upper hull of the contact heights: adjacent straight spans stay tangent.
   const corners=[0];
   for(let i=1;i<=n;i++){
    while(corners.length>1){
      const b=corners[corners.length-1],a=corners[corners.length-2];
      if((rope[b].z-rope[a].z)*(i-b)>(rope[i].z-rope[b].z)*(b-a))break;
      corners.pop();
    }
    corners.push(i);
   }
   for(let j=1;j<corners.length;j++){
    const a=corners[j-1],b=corners[j];
    for(let k=a+1;k<b;k++)rope[k].lerpVectors(rope[a],rope[b],(k-a)/(b-a));
   }
   for(let i=0;i<=n;i++)old[i].copy(rope[i]);
  }else for(let a=1;a<=count;a++){
    rope[n].lerpVectors(prior,end,a/count);
    for(let i=1;i<n;i++){
      const p=rope[i];
      delta.subVectors(p,old[i]).multiplyScalar(.973);
      old[i].copy(p);p.add(delta);p.addScaledVector(gravity,.29);
    }
    for(let k=0;k<11;k++){
     for(let j=0;j<n;j++){
       const i=k%2?n-1-j:j,p=rope[i],q=rope[i+1];
       delta.subVectors(q,p);
       delta.multiplyScalar((1-fixed/(delta.length()||1))*(i===0||i===n-1?1:.5));
       if(i)p.add(delta);
       if(i!==n-1)q.sub(delta);
     }
     for(let i=1;i<n;i++){
      const p=rope[i];
      if(p.y>-60&&p.y<48&&Math.abs(p.z)<11){
        const r=p.y<-31?19.4:p.y<0?13:10.3;
        if(Math.hypot(p.x,p.z)<r)p.z=Math.sqrt(r*r-p.x*p.x);
      }
      delta.subVectors(p,this.ball.position);
      if(delta.lengthSq()<900)p.copy(this.ball.position).add(delta.setLength(30.5));
     }
    }
  }
  const attr=this.cordGeo.attributes;
  for(let i=0;i<=n;i++){
    t.subVectors(rope[Math.min(n,i+1)],rope[Math.max(i-1,0)]).normalize();
    u.crossVectors(t,Math.abs(t.z)>.998?point(1,0,0):up).normalize(); v.crossVectors(t,u);
    for(let j=0;j<this.sides;j++){
      const a=j*2*PI/this.sides;
      delta.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      const f=i*this.sides+j;
      attr.normal.setXYZ(f,delta.x,delta.y,delta.z);
      delta.multiplyScalar(.68).add(rope[i]);
      attr.position.setXYZ(f,delta.x,delta.y,delta.z);
    }
  }
  attr.position.needsUpdate=attr.normal.needsUpdate=true;
 }
 draw(state,frame,dt){
   const {cx,cy,scale,yaw,pitch}=frame;
   const c=this.camera;
   c.left=-cx/scale;c.right=(this.w-cx)/scale;c.top=cy/scale;c.bottom=-(this.h-cy)/scale;
   c.updateProjectionMatrix();
   this.root.rotation.set(pitch,yaw,0,'YXZ');
   this.ball.visible=this.line.visible=!frame.conceal;
   this.ball.position.set(state.x,state.y,state.z);
   this.ball.rotation.set(state.spin,state.twist||0,state.tilt,'ZXY');
   this.tama.value.copy(this.ball.position).applyQuaternion(this.root.quaternion);
   this.updateCord(dt,frame.gravity,frame.taut);
   this.renderer.render(this.scene,c);
   return {x:cx+this.tama.value.x*scale,y:cy-this.tama.value.y*scale};
 }
}
globalThis.Craft=Craft;
})();
