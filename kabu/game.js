'use strict';

async function bootGame() {
  const assets = await loadKabuAssets();
  const $ = id => document.getElementById(id);
  const canvas = $('view');
  const gpu = canvas.getContext('webgl', {
    alpha: true, antialias: true
  });
  const gl=gpu||new Proxy({}, {
    get:(o,k)=>k==='getShaderParameter'||k==='getProgramParameter'?()=>true:()=>0
  });
  const ctx=gpu?null:canvas.getContext('2d');
  const visualData=assets.visualData;
  const visual={};
  for(const [name,src] of Object.entries(visualData)){
    const im=new Image();
    im.src=src;
    visual[name]=im;
  }
  if(gpu){
    canvas.style.background=`linear-gradient(var(--sky-tone,transparent),transparent) center top / 100% 100% no-repeat,url(${visualData.landscape}) center top / 100% 48% no-repeat,linear-gradient(#79a9c7,#a9bdb0 48%,#7c6349 48%)`;
  }
  function ready(name){
    return visual[name]&&visual[name].complete&&visual[name].naturalWidth>0;
  }

  const V=`attribute vec3 aPos;attribute vec3 aNormal;attribute vec2 aUV;uniform mat4 uModel,uVP;varying vec3 vPos,vNormal,vLocal;varying vec2 vUV;void main(){vec4 w=uModel*vec4(aPos,1.);vPos=w.xyz;vLocal=aPos;vUV=aUV;vec3 a=uModel[0].xyz,b=uModel[1].xyz,c=uModel[2].xyz;vNormal=normalize(a*aNormal.x/max(dot(a,a),.0001)+b*aNormal.y/max(dot(b,b),.0001)+c*aNormal.z/max(dot(c,c),.0001));gl_Position=uVP*w;}`;
  const F=`precision highp float;varying vec3 vPos,vNormal,vLocal;varying vec2 vUV;uniform vec3 uColor,uEye;uniform float uMat,uSeed,uDay;uniform sampler2D uRootPhoto,uEarthPhoto,uLeafSurface;uniform vec4 uContact[11];float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){return .55*noise(p)+.28*noise(p*2.04)+.17*noise(p*4.1);}void main(){vec3 n=normalize(vNormal),col=uColor;float spec=.12;float g=fb(vUV*vec2(31.,23.)+uSeed);if(uMat>0.5&&uMat<1.5){vec2 p=vUV*vec2(45.,28.);float dust=fb(p*.7+uSeed*1.7),micro=noise(p*8.);float dirt=smoothstep(.57,.76,dust+.16*(1.-vUV.y));col=mix(col,vec3(.29,.21,.13),dirt*.78);col*=.91+.13*g+.055*(micro-.5);float ph=texture2D(uRootPhoto,fract(vUV*1.7+vec2(uSeed*.013,0.))).r;col*=.72+.50*ph;col=mix(col,vec3(.29,.22,.14),(1.-smoothstep(.12,.45,ph))*.56);float shoulder=smoothstep(.76,.99,vUV.y);col=mix(col,vec3(.57,.64,.29),shoulder*.43);float scars=smoothstep(.78,.91,noise(p*3.));col=mix(col,vec3(.48,.36,.22),scars*.32);n=normalize(n+vec3(noise(p*4.+.1)-noise(p*4.-.1),0.,noise(p*5.+3.)-.5)*.075);spec=.075;}else if(uMat>1.5&&uMat<2.5){float mid=1.-smoothstep(.004,.033,abs(vUV.x-.5));float branch=1.-smoothstep(.014,.045,abs(fract(vUV.y*8.-abs(vUV.x-.5)*2.6)-.5));float vein=1.-smoothstep(.003,.024,abs(fract(vUV.y*9.-abs(vUV.x-.5)*3.2)-.5));float fine=fb(vUV*vec2(110.,160.));vec3 leafPhoto=texture2D(uLeafSurface,vec2(vUV.x,1.-vUV.y)).rgb;col=mix(col*(.76+.34*g),leafPhoto,.70);col*=.90+.17*fine;col=mix(col,vec3(.61,.72,.36),mid*.34+vein*.13+branch*.04);if(!gl_FrontFacing)n=-n;spec=.12;}else if(uMat>2.5&&uMat<3.5){vec2 p=vPos.xz;float furrow=sin(p.x*4.3+noise(p*.9)*.5);float grain=fb(p*12.),clods=fb(p*4.5),fine=fb(p*53.);col=mix(vec3(.115,.073,.040),vec3(.43,.30,.18),.31+.16*furrow+.34*clods+.20*grain);vec3 earth=texture2D(uEarthPhoto,fract(p*.78)).rgb;col=mix(col,earth*.73,.38);col*=.72+.50*fine;float dx=fb(p*22.+vec2(.12,0.))-fb(p*22.-vec2(.12,0.));float dz=fb(p*22.+vec2(0.,.12))-fb(p*22.-vec2(0.,.12));n=normalize(n+vec3(dx*1.8,0.,dz*1.8));float occ=0.;for(int j=0;j<11;j++){vec4 a=uContact[j];vec2 delta=(vPos.xz-a.xy)/max(a.z,.01);occ=max(occ,exp(-dot(delta,delta)*2.0)*a.w);}col*=1.-occ*.56;spec=.012;}else if(uMat>3.5&&uMat<4.5){vec2 f=vUV*vec2(170.,35.);float grain=fb(f+uSeed);float strands=noise(f*vec2(2.8,.65));col*=.60+.48*grain+.20*strands;spec=.035;}else if(uMat>4.5&&uMat<5.5){col*=.91+.17*g;spec=.23;}else if(uMat>5.5&&uMat<6.5){gl_FragColor=vec4(col,1.);return;}else if(uMat>6.5&&uMat<7.5){float a=1.-smoothstep(.07,1.,length(vLocal.xz));gl_FragColor=vec4(col,a*.31);return;}else if(uMat>7.5&&uMat<8.5){col*=.82+.26*g;float spot=0.;vec2 p=vUV*vec2(20.,15.);for(int i=0;i<5;i++){float k=float(i);vec2 q=p+vec2(k*3.17,k*5.31)+uSeed;vec2 cell=floor(q);vec2 f=fract(q)-.5;float r=hash(cell);float dd=length(f*vec2(1.,1.4));spot=max(spot,(1.-smoothstep(.035,.16,dd))*step(.87,r));}col=mix(col,vec3(.18,.095,.045),spot*.94);col=mix(col,vec3(.48,.31,.15),smoothstep(.4,.73,fb(vUV*vec2(28.,18.)+uSeed))* .28);spec=.14;}if(uMat>8.5){vec3 p=vLocal;vec2 fur=vec2(p.x*46.+p.z*15.,p.y*175.+p.z*94.);float fleck=fb(fur),strand=noise(fur*vec2(.38,2.8));float guardHair=pow(noise(vec2(fur.x*.52+sin(p.y*23.)*.7,fur.y*3.7)),5.);if(uMat<9.5){float cream=max(1.-smoothstep(.23,.56,p.y),smoothstep(.68,.95,p.x)*(1.-smoothstep(.77,.94,p.y)));col=mix(vec3(.62,.35,.14),vec3(.90,.83,.68),cream);col*=.65+.48*fleck+.24*strand+.25*guardHair;col=mix(col,vec3(.26,.13,.065),smoothstep(.86,1.3,p.x)*.45*(1.-cream));}else if(uMat<10.5){col=mix(vec3(.18,.14,.11),vec3(.38,.31,.24),fb(p.xy*12.+p.z*6.));col*=.55+.53*fleck+.27*strand+.28*guardHair;col*=.72+.28*smoothstep(.08,.25,p.y);}else{float feather=.5+.5*sin(p.x*90.+p.z*22.+p.y*8.);col=vec3(.045,.055,.072)*(.60+.45*fleck+.32*feather);col+=vec3(.008,.018,.032)*pow(max(n.y,0.),2.);spec=.20;}if(uMat<10.5)spec=.07;n=normalize(n+vec3(noise(fur+1.)-.5,noise(fur+2.)-.5,noise(fur+3.)-.5)*.12);}float morning=max(0.,1.-uDay),evening=max(0.,uDay-1.);vec3 l=normalize(vec3(-.25-.35*morning+.9*evening,.96-.48*morning-.73*evening,.55)),eye=normalize(uEye-vPos),h=normalize(l+eye);float diff=max(dot(n,l),0.);float sky=.12+.21*max(n.y,0.);float fresnel=pow(1.-max(dot(n,eye),0.),4.);float sp=pow(max(dot(n,h),0.),30.)*spec+fresnel*spec*.09;vec3 tint=mix(mix(vec3(1.08,.96,.79),vec3(1.04,1.05,1.04),1.-morning),vec3(1.14,.70,.43),evening);vec3 bounce=vec3(.10,.074,.044)*(1.-max(n.y,0.));vec3 lit=(col*(.20+sky+.83*diff+bounce)+vec3(sp))*tint*(1.-.23*evening);float fog=smoothstep(12.,37.,length(uEye-vPos));vec3 haze=mix(mix(vec3(.76,.76,.63),vec3(.72,.81,.80),1.-morning),vec3(.87,.50,.35),evening);lit=mix(lit,haze,fog*.85);gl_FragColor=vec4(lit,1.);}`;
  function shader(type,src){
    const s=gl.createShader(type);
    gl.shaderSource(s,src);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s
  }
  const prog=gl.createProgram();
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,V));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,F));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const A=['aPos','aNormal','aUV'].map(x=>gl.getAttribLocation(prog,x)),U={};
  for(const x of ['uModel','uVP','uColor','uEye','uMat','uSeed','uDay','uRootPhoto','uEarthPhoto','uLeafSurface','uContact[0]'])U[x]=gl.getUniformLocation(prog,x);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(.64,.76,.79,1);
  function photoTexture(key,unit,uniform){
    if(!gpu)return;
    let tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(U[uniform],unit);
    const load=()=>{
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,visual[key])
    };
    if(ready(key))load();
    else visual[key].addEventListener('load',load,{
      once:true
    })
  }photoTexture('rootPhoto',0,'uRootPhoto');
  photoTexture('earthPhoto',1,'uEarthPhoto');
  photoTexture('leafSurface',2,'uLeafSurface');
  const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  function mul(a,b){
    let r=new Array(16).fill(0);
    for(let c=0;c<4;c++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[c*4+i]+=a[k*4+i]*b[c*4+k];
    return r
  }
  function trans(x,y,z){
    let a=I();
    a[12]=x;
    a[13]=y;
    a[14]=z;
    return a
  }
  function scale(x,y,z){
    let a=I();
    a[0]=x;
    a[5]=y;
    a[10]=z;
    return a
  }
  function rotX(a){
    let c=Math.cos(a),s=Math.sin(a);
    return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]
  }
  function rotY(a){
    let c=Math.cos(a),s=Math.sin(a);
    return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]
  }
  function rotZ(a){
    let c=Math.cos(a),s=Math.sin(a);
    return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]
  }
  const norm=a=>{
    let d=Math.hypot(...a)||1;
    return a.map(x=>x/d)
  },sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  function look(e,t){
    let z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x);
    return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]
  }
  function perspective(f,a,n,far){
    let s=1/Math.tan(f/2);
    return [s/a,0,0,0,0,s,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]
  }
  function mesh(v,ind){
    let b=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
    let i=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ind),gl.STATIC_DRAW);
    return {
      b,i,n:ind.length
    }
  }
  function surface(nx,ny,fn,flip=false){
    let v=[],ind=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      let u=i/nx,w=j/ny,p=fn(u,w),a=fn(u+.0003,w),b=fn(u,w+.0003),n=norm(cross(sub(a,p),sub(b,p))).map(x=>flip?-x:x);
      v.push(...p,...n,u,w)
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      let a=j*(nx+1)+i;
      ind.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)
    }
    return mesh(v,ind)
  }
  const TAU=Math.PI*2;
  const sphere=surface(32,20,(u,v)=>{
    let a=u*TAU,b=v*Math.PI;
    return [Math.sin(b)*Math.cos(a),-Math.cos(b),Math.sin(b)*Math.sin(a)]
  },true);
  function rootPoint(u,v){
    let a=u*TAU,t=v*Math.PI,rr=Math.pow(Math.max(0,Math.sin(t)),.76)*(.95+.13*Math.sin(t-.4));
    rr*=1+.052*Math.sin(a*3+t*2)+.027*Math.cos(a*7-t*4)+.009*Math.sin(a*17+t*11);
    return [rr*Math.cos(a),-Math.cos(t)*.78+.022*Math.sin(a*3)*Math.sin(t),rr*Math.sin(a)]
  }
  const root=surface(88,60,rootPoint,true);
  const leaf=surface(24,44,(u,v)=>{
    let s=(u-.5)*2,w=Math.pow(Math.max(0,Math.sin(Math.PI*v)),.68)*(.33+.15*v)*(1+.21*Math.sin(v*31)+.065*Math.sin(v*88));
    let blade=Math.max(0,(v-.09)/.91);
    return [s*w*Math.min(1,blade*8+.05)+.045*Math.sin(v*6),v*1.22+.10*Math.sin(v*Math.PI)*(1-s*s),v*.39+.30*Math.sin(v*Math.PI)+.11*s*s+.055*Math.sin(v*32)*s]
  });
  const plane=mesh([-1,0,-1,0,1,0,0,0, -1,0,1,0,1,0,0,1, 1,0,-1,0,1,0,1,0, 1,0,1,0,1,0,1,1],[0,1,2,2,1,3]);
  let ground=surface(110,110,(u,v)=>{
    let x=(u-.5)*46,z=(v-.5)*46;
    return [x,-.15+.13*Math.sin(x*4.3)+.034*Math.sin(z*3+x*2)+.034*Math.sin(x*12+z*6)+.018*Math.sin(x*29+z*17)*Math.cos(z*19-x*7),z]
  },true);
  const modelData=assets.modelData;
  function decodeArray(s,Type){
    let bytes=Uint8Array.from(atob(s),x=>x.charCodeAt(0));
    return new Type(bytes.buffer)
  }
  const anatomy={};
  for(let [key,m] of Object.entries(modelData)){
    let v=decodeArray(m.v,Float32Array),ii=decodeArray(m.i,Uint16Array);
    for(let j=0;j<v.length;j+=8){
      v[j+3]*=-1;
      v[j+4]*=-1;
      v[j+5]*=-1;
    }anatomy[key]=mesh(v,ii)
  }
  const colors={
    ivory:[.96,.93,.84],leaf:[.25,.43,.13],stem:[.50,.62,.25],dark:[.095,.065,.042],soil:[.32,.21,.12]
  };
  let eye=[0,3.2,8.6],VP=I(),lastMesh=null;
  function draw(m,model,c,mat=0,seed=1){
    if(lastMesh!==m){
      gl.bindBuffer(gl.ARRAY_BUFFER,m.b);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);
      A.forEach((a,i)=>{
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a,i===2?2:3,gl.FLOAT,false,32,i===0?0:i===1?12:24)
      });
      lastMesh=m;
    }gl.uniformMatrix4fv(U.uModel,false,model);
    gl.uniform3fv(U.uColor,c);
    gl.uniform1f(U.uMat,mat);
    gl.uniform1f(U.uSeed,seed);
    gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)
  }
  function xf(base,x,y,z,sx,sy,sz,rz=0,ry=0,rx=0){
    return mul(base,mul(trans(x,y,z),mul(rotY(ry),mul(rotZ(rz),mul(rotX(rx),scale(sx,sy,sz))))))
  }
  function ball(base,x,y,z,sx,sy,sz,c,rz=0,mat=0,ry=0,rx=0){
    draw(sphere,xf(base,x,y,z,sx,sy,sz,rz,ry,rx),c,mat)
  }
  function rod(base,a,b,r,c,mat=0){
    let d=sub(b,a),l=Math.hypot(...d),y=norm(d),x=norm(cross(Math.abs(y[2])>.95?[1,0,0]:[0,0,1],y)),z=cross(x,y),m=[x[0]*r,x[1]*r,x[2]*r,0,y[0]*l/2,y[1]*l/2,y[2]*l/2,0,z[0]*r,z[1]*r,z[2]*r,0,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1];
    draw(sphere,mul(base,m),c,mat)
  }
  function seeded(k){
    let v=Math.sin(k*127.1+71.7)*43758.5453;
    return v-Math.floor(v)
  }
  function plant(base,seed,small=false){
    for(let i=0;i<(small?5:8);i++){
      let angle=i*2.399+seed*.2,sz=.68+seeded(i+seed)*.42,tilt=.55+seeded(i+seed*2)*.55;
      let b=mul(base,mul(rotY(angle),rotX(tilt)));
      draw(leaf,mul(b,scale(sz,sz,sz)),[.22+seeded(i)*.07,.43+seeded(i+3)*.12,.12],2,seed+i);
      rod(b,[0,-.04,0],[0,.43*sz,.17*sz],.033*sz,colors.stem);
    }
  }
  let crackMesh=null,crackRoot=null;
  function crackCenter(t,sd){
    return .235+.022*Math.sin(t*19+sd)+.01*Math.sin(t*43)
  }
  function crackedRoot(sd){
    return surface(112,76,(u,v)=>{
      let p=rootPoint(u,v),t=(v-.19)/.60;
      if(t<0||t>1)return p;
      let w=.008+.011*Math.sin(Math.PI*t),d=Math.abs(u-crackCenter(t,sd));
      let depth=.16*Math.max(0,1-d/(w*1.9))*Math.sin(t*Math.PI)**.45;
      return p.map((x,i)=>i===1?x:x*(1-depth));
    },true);
  }
  function makeCrack(seed){
    let v=[],ind=[];
    for(let j=0;j<=32;j++){
      let t=j/32,w=.19+t*.60,u=.235+.022*Math.sin(t*19+seed)+.01*Math.sin(t*43),width=(.008+.011*Math.sin(Math.PI*t))*(.65+.35*seeded(j+seed));
      for(let k of [-1,1]){
        let p=rootPoint(u+k*width,w).map((x,i)=>i===1?x:x*(.997-.07*Math.sin(Math.PI*t))),n=norm(p);
        v.push(...p,...n,k*.5+.5,t)
      }
      if(j<32){
        let a=j*2;
        ind.push(a,a+1,a+2,a+1,a+3,a+2)
      }
    }
    return mesh(v,ind)
  }
  let kind = 0, seed = 12;
  let rootY = -.48, rootTarget = -.48, turn = 0;
  let animals = [], depart = [], dust = [];
  let phase = 'title', question = 1, shippedCount = 0, errors = 0;
  let limit = 12, remaining = 0, selectionRemaining = 0;
  let swipe = 0, need = 1, bonus = 0, bonusStart = 0;
  let now = 0, last = performance.now(), stageAt = 0;
  let feedbackId = 0, muted = false, ac;
  let arrivalsLeft=0,arrivalAt=Infinity;
  let daylight=0,dayTarget=0;
  const DAY_FADE=3;
  const dayMix=(a,b,c)=>daylight<=1?a+(b-a)*daylight:b+(c-b)*(daylight-1);
  function dayColor(a,b,c){
    return a.map((v,i)=>dayMix(v,b[i],c[i]));
  }
  function cssDay(a,b,c){
    return `rgb(${dayColor(a,b,c).map(Math.round).join(",")})`;
  }
  let rootX=0,rootXTarget=0,bonusDistance=0,lastAnimalSwipe=-99,animalShake=0;
  const BONUS_STEP=78;
  function veggie(y,angle,t,which=kind,sd=seed){
    let b=mul(trans(rootX,y,0),mul(rotY(angle),rotZ(Math.sin(t*2.4)*.025*(phase==='animals'?2:1))));
    let m=which===2?8:1;
    if(which===3){
      draw(root,xf(b,0,.09,0,.74,.73,.72),colors.ivory,1,sd);
      let legs=[[[.23,-.34,0],[.60,-.76,.04],[.94,-.78,.03]],[[-.20,-.33,0],[-.54,-.59,.06],[-.78,-1.02,.12]]];
      for(let [a,c,d] of legs){
        rod(b,a,c,.25,colors.ivory,1);
        rod(b,c,d,.14,colors.ivory,1);
        rod(b,d,[d[0]+(d[0]>0?.19:-.18),d[1]-.06,d[2]],.075,colors.ivory,1)
      }
    }else{
      draw(which===1&&crackRoot?crackRoot:root,b,colors.ivory,m,sd);
      rod(b,[0,-.68,0],[.035,-1.06,.04],.085,colors.ivory,1);
      rod(b,[.035,-1.03,.04],[.15,-1.24,.06],.022,[.70,.60,.43],1);
      if(which===1&&crackMesh)draw(crackMesh,b,[.21,.105,.051],0);
      for(let i=0;i<15;i++){
        let a=i*2.4+sd, yy=-.65-seeded(i+sd)*.34,xx=.13*Math.cos(a),zz=.13*Math.sin(a),len=.08+seeded(i*3+sd)*.13;
        rod(b,[xx,yy,zz],[xx+len*Math.cos(a),yy-len*.6,zz+len*Math.sin(a)],.009,[.55,.42,.26]);
      }
    }
    plant(mul(b,trans(0,which===3?.57:.68,0)),sd);
    return b
  }
  function shadow(x,z,sx,sz){
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    draw(plane,xf(I(),x,.005,z,sx,1,sz),[.10,.07,.04],7);
    gl.depthMask(true);
    gl.disable(gl.BLEND)
  }
  function dog(b,t,i){
    draw(anatomy.dog,b,[.62,.39,.19],9,i);
    let black=[.045,.038,.031];
    ball(b,1.075,.83,0,.075,.060,.095,black,0,5);
    for(let z of [-.17,.17]){
      ball(b,.79,.99,z,.036,.029,.022,black,0,5);
      ball(b,.797,1.001,z*1.06,.009,.008,.008,[.52,.38,.21],0,5)
    }rod(b,[.77,.79,.115],[1.045,.78,.08],.012,black);
    rod(b,[.77,.79,-.115],[1.045,.78,-.08],.012,black);
  }
  function boar(b,t,i){
    draw(anatomy.boar,b,[.28,.22,.16],10,i);
    for(let z of [-.18,.18]){
      ball(b,.73,.77,z,.033,.025,.022,[.035,.023,.016],0,5);
      ball(b,1.20,.51,z*.62,.019,.026,.025,[.10,.065,.05],0,5);
      rod(b,[.89,.43,z],[.99,.48,z*1.06],.026,[.78,.71,.55]);
      rod(b,[.99,.48,z*1.06],[1.03,.61,z*1.06],.021,[.88,.81,.64]);
    }
    for(let j=0;j<19;j++){
      let x=-.65+j*.067,y=.99+.12*Math.exp(-(((x-.1)/.55)**2));
      rod(b,[x,y,0],[x-.035,y+.055+seeded(j)*.045,0],.009,[.16,.115,.082],4);
    }
  }
  function crow(b,t,i){
    draw(anatomy.crow,b,[.08,.09,.12],11,i);
    let flap=Math.sin(t*18+i*1.6);
    for(let side of [-1,1]){
      let m=mul(b,mul(rotX(side*flap*.98),scale(1,1,side)));
      draw(anatomy.wing,m,[.06,.07,.09],11,i);
      for(let j=0;j<6;j++){
        let z=.55+j*.06;
        rod(m,[-.10-j*.027,-.006,z],[-.26-j*.035,-.012,z+.06],.010,[.11,.12,.15],4);
      }
    }
    for(let z of [-.13,.13])ball(b,.41,.25,z,.025,.025,.017,[.016,.014,.012],0,5);
  }
  function animalPose(a,t,away=0){
    let ring=a.type==='dog'?-1:1,slot=a.slot,angle=a.type==='crow'?slot*2.17+1.1:(ring<0?Math.PI:0)+(slot%3-1)*.48;
    let r=a.type==='crow'?1.27+(slot%2)*.43:1.63+Math.floor(slot/3)*.52;
    let x=Math.cos(angle)*(r+away*3),z=Math.sin(angle)*(r+away*3);
    if(a.type==='crow'){
      let y=rootY+.65+.16*Math.sin(t*8+slot)+away*2;
      let b=mul(trans(x,y,z),mul(rotY(Math.atan2(z,-x)),rotZ(.15*Math.sin(t*8+slot)-.20)));
      crow(b,t,slot)
    }else{
      let y=.02+.04*Math.sin(t*8+slot),face=Math.atan2(z,-x);
      let b=mul(trans(x,y,z),mul(rotY(face),scale(.82,.82,.82)));
      if(a.type==='dog')dog(b,t,slot);
      else boar(b,t,slot)
    }
  }
  let background=[];
  for(let j=0;j<6;j++)for(let i=0;i<7;i++){
    if(j===0&&Math.abs(i-3)<2)continue;
    background.push({
      x:(i-3)*2.5+(seeded(i+j*19)-.5)*.6,z:-2.8-j*2.4,s:.45+seeded(i*11+j)*.23,k:i+j*9
    })
  }
  function render(t){
    if(!gpu){
      render2(t);
      return
    }
    let w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(1.7,devicePixelRatio||1);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);
      canvas.height=Math.round(h*d)
    }gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(0,0,0,0);
    canvas.style.setProperty('--sky-tone',daylight<1?`rgba(255,214,146,${.15*(1-daylight)})`:`rgba(174,65,24,${.45*(daylight-1)})`);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(U.uDay,daylight);
    lastMesh=null;
    let asp=w/h;
    eye=[0,3.0,Math.max(7.2,5.9/Math.max(.58,asp))];
    VP=mul(perspective(.73,asp,.1,70),look(eye,[0,1.05,0]));
    gl.uniformMatrix4fv(U.uVP,false,VP);
    gl.uniform3fv(U.uEye,eye);
    const shakeX=animalShake*(Math.sin(t*52)*.085+Math.sin(t*87)*.045),shakeY=animalShake*Math.abs(Math.sin(t*61))*.06,shakeTurn=animalShake*Math.sin(t*58)*.12;
    const contacts=new Float32Array(44);
    contacts.set([(rootX+shakeX)*.7,0,1.03,.68],0);
    for(let j=0;j<Math.min(10,animals.length);j++){
      let a=animals[j],ring=a.type==='dog'?-1:1,slot=a.slot,ang=a.type==='crow'?slot*2.17+1.1:(ring<0?Math.PI:0)+(slot%3-1)*.48,r=a.type==='crow'?1.27+(slot%2)*.43:1.63+Math.floor(slot/3)*.52;
      r+=Math.max(0,1-(t-a.arrived)/.32)*3;
      contacts.set([Math.cos(ang)*r,Math.sin(ang)*r,a.type==='crow'?.68:.73,a.type==='crow'?.23:.79],(j+1)*4);
    }gl.uniform4fv(U['uContact[0]'],contacts);
    draw(ground,I(),colors.soil,3);
    // 遠景の畑と生け垣
    for(let p of background){
      let b=xf(I(),p.x,.05,p.z,p.s,p.s,p.s);
      ball(b,0,.04,0,.33,.19,.33,[.55,.51,.30],0,1);
      for(let i=0;i<3;i++)draw(leaf,mul(b,mul(rotY(i*2.1+p.k),rotX(.83))),[.24,.39,.14],2,p.k+i)
    }
    for(let i=0;i<95;i++){
      let x=(seeded(i*13)-.5)*13,z=(seeded(i*19+7)-.5)*10;
      if(Math.hypot(x,z)<1.7)continue;
      ball(I(),x,.015,z,.06+seeded(i)*.1,.035,.09,[.42,.32,.21],0,3)
    }
    if(phase!=='result')veggie(rootY+shakeY,turn+shakeTurn,t);
    for(let a of animals)animalPose(a,t,Math.max(0,1-(t-a.arrived)/.32));
    for(let a of depart){
      let f=Math.min(1,(t-a.start)*1.6);
      if(f<1)animalPose(a,t,f)
    }depart=depart.filter(a=>t-a.start<.65);
    for(let p of dust){
      let dt=t-p.t;
      if(dt>.6)continue;
      ball(I(),p.x+p.dx*dt,Math.max(.02,p.y+p.dy*dt-3*dt*dt),p.z+p.dz*dt,p.s,p.s,p.s,colors.soil,0,3)
    }dust=dust.filter(p=>t-p.t<.6);
  }
  function render2(t){
    let w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);
      canvas.height=Math.round(h*d)
    }
    let c=ctx;
    c.setTransform(d,0,0,d,0,0);
    let g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,cssDay([167,198,205],[100,176,229],[195,108,86]));
    g.addColorStop(.28,cssDay([229,224,181],[209,231,218],[255,169,91]));
    g.addColorStop(.35,cssDay([119,141,86],[130,155,80],[125,92,53]));
    g.addColorStop(.38,cssDay([146,115,78],[155,124,81],[140,88,54]));
    g.addColorStop(1,cssDay([90,57,37],[99,65,40],[75,43,37]));
    c.fillStyle=g;
    c.fillRect(0,0,w,h);
    let horizon=h*.32;
    // 地面と遠景の境目
    if(ready('soil')){
      c.drawImage(visual.soil,0,horizon,w,h-horizon);
      let fade=c.createLinearGradient(0,horizon,0,horizon+h*.12);
      fade.addColorStop(0,cssDay([166,171,133],[145,169,122],[174,120,74]));
      fade.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=fade;
      c.fillRect(0,horizon,w,h*.12);
    }else{
      for(let i=-10;i<=10;i++){
        c.beginPath();
        c.moveTo(w/2+i*w*.025,horizon);
        c.lineTo(w/2+i*w*.20,h);
        c.strokeStyle='#4d33227a';
        c.lineWidth=6;
        c.stroke()
      }
    }
    if(ready('landscape')){
      let im=visual.landscape;
      let ratio=Math.max(w/im.naturalWidth,(horizon+3)/im.naturalHeight);
      let dw=im.naturalWidth*ratio,dh=im.naturalHeight*ratio;
      c.save();
      c.beginPath();
      c.rect(0,0,w,horizon+3);
      c.clip();
      c.drawImage(im,(w-dw)/2,horizon+3-dh,dw,dh);
      c.restore();
    }
    if(ready('earthPhoto')){
      c.save();
      c.globalAlpha=.14;
      c.globalCompositeOperation='overlay';
      for(let y=horizon;y<h;y+=Math.max(24,(y-horizon)*.48+20)){
        let span=Math.max(24,(y-horizon)*.48+20);
        for(let x=0;x<w;x+=span)c.drawImage(visual.earthPhoto,x,y,span,span*.85);
      }c.restore();
    } // 土の粒・小石・わら
    for(let j=0;j<310;j++){
      let q=seeded(j*31+7),y=horizon+q*q*(h-horizon),x=seeded(j*13+11)*w,r=(.45+q*3.7)*(.45+seeded(j*17)*1.1);
      c.fillStyle=j%3?'#352b20a0':'#c0a38295';
      c.beginPath();
      c.ellipse(x,y,r,r*.57,seeded(j)*3,0,TAU);
      c.fill();
      if(j%3===0){
        c.strokeStyle='#e5c99c66';
        c.lineWidth=.45;
        c.beginPath();
        c.moveTo(x-r*.5,y-r*.25);
        c.lineTo(x+r*.45,y-r*.35);
        c.stroke();
      }
    }
    function ellipse(x,y,rx,ry,color,angle=0,light=null){
      c.save();
      c.translate(x,y);
      c.rotate(angle);
      c.scale(rx,ry);
      c.beginPath();
      c.ellipse(0,0,1,1,0,0,TAU);
      if(light){
        let gg=c.createRadialGradient(-.32,-.4,.04,.03,.08,1.2);
        gg.addColorStop(0,light);
        gg.addColorStop(1,color);
        c.fillStyle=gg
      }else c.fillStyle=color;
      c.fill();
      c.restore()
    }
    for(let i=0;i<42;i++){
      let yy=horizon+seeded(i*19)*h*.25,x=seeded(i*13+1)*w,sz=5+(yy-horizon)*.115;
      if(Math.abs(x-w/2)<w*.29&&yy>h*.4)continue;
      c.save();
      c.translate(x,yy);
      for(let j=0;j<4;j++){
        let key='blade'+((j+i)%4);
        if(ready(key)){
          c.save();
          c.rotate((j-1.5)*.48);
          c.drawImage(visual[key],-sz*.34,-sz*1.65,sz*.68,sz*1.65);
          c.restore();
        }else ellipse((j-1.5)*sz*.7,-sz,sz*.45,sz*1.3,'#47622d',(j-1.5)*.5,'#779547')
      }c.restore();
    }
    const shakeX=animalShake*(Math.sin(t*52)*.085+Math.sin(t*87)*.045),shakeY=animalShake*Math.abs(Math.sin(t*61))*.06,shakeTurn=animalShake*Math.sin(t*58)*.12;
    const r=Math.min(w*.255,h*.13), cx=w/2+(rootX+shakeX)*w*.12,cy=h*.68-((rootY+shakeY)+.48)*h*.125;
    c.save();
    c.translate(cx,h*.72);
    c.scale(r*1.25,r*.24);
    let shadowGrad=c.createRadialGradient(0,0,.12,0,0,1);
    shadowGrad.addColorStop(0,'rgba(24,16,10,.57)');
    shadowGrad.addColorStop(.6,'rgba(24,16,10,.24)');
    shadowGrad.addColorStop(1,'rgba(24,16,10,0)');
    c.fillStyle=shadowGrad;
    c.fillRect(-1,-1,2,2);
    c.restore();
    function stem(x,y,x2,y2,width,color){
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x2,y2);
      c.lineCap='round';
      c.strokeStyle=color;
      c.lineWidth=width;
      c.stroke()
    }
    function veg(){
      c.save();
      c.translate(cx,cy);
      c.rotate(Math.sin(t*2)*.025+shakeTurn);
      let body=kind===3?r*.76:r;
      for(let i=0;i<7;i++){
        let a=(i-3)*.34+Math.sin(t*1.3+i)*.035,len=r*(.99+seeded(i+seed)*.78),key='blade'+((i+Math.floor(seed))%4);
        c.save();
        c.translate(0,-body*.68);
        c.rotate(a);
        if(ready(key)){
          let ww=len*(.40+seeded(i*7+seed)*.15);
          stem(0,r*.10,0,-len*.31,r*.045,'#a6b868');
          c.drawImage(visual[key],-ww/2,-len*1.10,ww,len*.94);
        }else{
          ellipse(0,-len*.45,r*.24,len*.45,'#4b7030',0,'#99ad65');
        }c.restore();
      }
      function taper(points,width){
        let path=new Path2D();
        let left=[],right=[];
        for(let i=0;i<points.length;i++){
          let a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],p=points[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,rr=width*Math.pow(1-i/(points.length-1),.75)+r*.008;
          left.push([p[0]-dy/l*rr,p[1]+dx/l*rr]);
          right.push([p[0]+dy/l*rr,p[1]-dx/l*rr]);
        }path.moveTo(...left[0]);
        left.slice(1).forEach(p=>path.lineTo(...p));
        right.reverse().forEach(p=>path.lineTo(...p));
        path.closePath();
        let g=c.createLinearGradient(-r*.7,0,r*.65,r);
        g.addColorStop(0,'#8a7754');
        g.addColorStop(.34,'#e5dac0');
        g.addColorStop(.60,'#cfc0a0');
        g.addColorStop(1,'#8c7758');
        c.fillStyle=g;
        c.fill(path);
      }
      if(kind===3){
        taper([[r*.15,r*.22],[r*.35,r*.43],[r*.56,r*.58],[r*.76,r*.54],[r*.97,r*.57]],r*.20);
        taper([[-r*.15,r*.23],[-r*.37,r*.42],[-r*.50,r*.62],[-r*.67,r*.90],[-r*.86,r*1.02]],r*.21);
      }else{
        taper([[0,r*.53],[r*.018,r*.71],[r*.055,r*.96],[r*.12,r*1.11],[r*.19,r*1.22]],r*.095);
        for(let i=0;i<12;i++){
          let q=seeded(i*11+seed),x=r*(.02+.08*q),y=r*(.65+.42*q),sign=i%2?1:-1;
          c.beginPath();
          c.moveTo(x,y);
          c.quadraticCurveTo(x+sign*r*.10,y+r*.03,x+sign*r*(.10+.13*seeded(i+3)),y+r*.09);
          c.strokeStyle='#9c8662';
          c.lineWidth=.55;
          c.stroke();
        }
      }
      const imageKey='root'+kind+'_'+Math.floor(seed*10)%3;
      if(ready(imageKey)){
        const bw=body*2/.93,bh=body*1.58/.746;
        c.drawImage(visual[imageKey],-bw/2,-bh/2,bw,bh);
      }else ellipse(0,0,body,body*.79,'#91856a',0,'#fff9e5');
      c.restore();
    }
    if(rootY<0){
      c.save();
      c.beginPath();
      c.rect(0,0,w,cy+rootY*h*.1);
      c.clip();
      veg();
      c.restore()
    }else veg();
    function critter(a,away=0){
      let left=a.type==='dog',slot=a.slot,dir=left?1:-1,k=r*.53,ax=cx+(left?-1:1)*(r*1.02+(slot%3)*r*.14+away*w*.8),ay=cy+r*(left?.40:.78)+(slot%3)*r*.15;
      let bird=a.type==='crow';
      if(bird){
        ax=cx+(slot%2?1:-1)*(r*.59+(slot%3)*r*.21+away*w*.8);
        ay=cy-r*.70-Math.sin(t*9+slot)*r*.13-away*h*.42;
        dir=ax<cx?1:-1;
      }
      let key=a.type+(bird?(Math.sin(t*18+slot*1.6)>.35?0:Math.sin(t*18+slot*1.6)<-.35?2:1):0);
      let im=visual[key];
      if(!ready(key))return;
      let ww=k*(bird?2.1:2.65),hh=ww*im.naturalHeight/im.naturalWidth;
      if(!bird){
        c.save();
        c.translate(ax,ay+hh*.33);
        c.scale(ww*.43,hh*.13);
        let g=c.createRadialGradient(0,0,.05,0,0,1);
        g.addColorStop(0,'#21170e95');
        g.addColorStop(1,'#21170e00');
        c.fillStyle=g;
        c.fillRect(-1,-1,2,2);
        c.restore();
      }c.save();
      c.translate(ax,ay);
      c.scale(dir,1);
      if(bird)c.rotate(.13+Math.sin(t*8+slot)*.13);
      else c.rotate(Math.sin(t*10+slot)*.021);
      c.drawImage(im,-ww*.5,-hh*.5,ww,hh);
      c.restore();
    }
    for(let a of animals)critter(a,Math.max(0,1-(t-a.arrived)/.32));
    for(let a of depart){
      let f=(t-a.start)*1.6;
      if(f<1)critter(a,f)
    }depart=depart.filter(a=>t-a.start<.65);
    for(let p of dust){
      let dt=t-p.t;
      if(dt<0||dt>.6)continue;
      let x=cx+p.x*r*.55+p.dx*r*.34*dt,y=h*.72-(p.y+p.dy*dt-3*dt*dt)*r*.62;
      c.globalAlpha=Math.max(0,1-dt/.6);
      c.fillStyle='#8b704e';
      c.beginPath();
      c.arc(x,y,Math.max(.7,p.s*r*.8),0,TAU);
      c.fill();
    }c.globalAlpha=1;
    dust=dust.filter(a=>t-a.t<.6);
    if(daylight<1||daylight>1){
      c.fillStyle=daylight<1?`rgba(255,208,122,${.09*(1-daylight)})`:`rgba(179,67,18,${.17*(daylight-1)})`;
      c.fillRect(0,0,w,h);
      if(daylight>1){
        c.fillStyle=`rgba(36,20,25,${.13*(daylight-1)})`;
        c.fillRect(0,0,w,h);
      }
    }
  }
  const animalAudioData=assets.animalAudioData;
  const animalBuffers={};
  let animalAudioLoading=false;
  const ambientKeys=['sparrow','mountain','cicada','evening'],ambientTracks={},oneShots=new Set();
  const ambientVolumes=[[.30,.25,0,0],[0,0,.13,0],[0,0,.22,.30]];
  let roosterPending=false, harvestPending=false;
  function playing(){
    return phase!=='title'&&phase!=='result';
  }
  function ensureAudio(){
    try{
      ac=ac||new(window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume().then(()=>{
        syncAmbience();
        flushHarvest()
      }).catch(()=>{});
    }catch(e){}
  }
  function playOne(key,volume){
    if(muted||!ac||ac.state!=='running'||!animalBuffers[key])return false;
    let source=ac.createBufferSource(),gain=ac.createGain();
    source.buffer=animalBuffers[key];
    gain.gain.value=volume;
    source.connect(gain);
    gain.connect(ac.destination);
    oneShots.add(source);
    source.onended=()=>{
      oneShots.delete(source);
      source.disconnect();
      gain.disconnect()
    };
    source.start();
    return true;
  }
  function harvestSound(){
    if(muted)return;
    harvestPending=true;
    flushHarvest();
  }
  function flushHarvest(){
    if(harvestPending&&playing()&&playOne('harvest',.48))harvestPending=false;
  }
  function stopOneShots(){
    harvestPending=false;
    for(const source of oneShots){
      try{
        source.stop()
      }catch(e){}
    }oneShots.clear();
  }
  function stopAmbience(){
    for(const k of ambientKeys){
      const t=ambientTracks[k];
      if(t){
        try{
          t.source.stop()
        }catch(e){}delete ambientTracks[k];
      }
    }
  }
  function syncAmbience(){
    if(!playing()||muted||!ac||ac.state!=='running')return;
    let volumes=ambientVolumes[dayTarget];
    for(let i=0;i<ambientKeys.length;i++){
      let k=ambientKeys[i],v=volumes[i],t=ambientTracks[k];
      if(!t&&v>0&&animalBuffers[k]){
        let source=ac.createBufferSource(),gain=ac.createGain();
        source.buffer=animalBuffers[k];
        source.loop=true;
        gain.gain.value=0;
        source.connect(gain);
        gain.connect(ac.destination);
        source.onended=()=>{
          source.disconnect();
          gain.disconnect()
        };
        source.start();
        t=ambientTracks[k]={
          source,gain
        };
      }
      if(t){
        let g=t.gain.gain;
        g.cancelScheduledValues(ac.currentTime);
        g.setTargetAtTime(v,ac.currentTime,DAY_FADE/4);
      }
    }
    if(roosterPending&&dayTarget===0&&playOne('rooster',.53))roosterPending=false;
  }
  function changeDay(){
    let stage=Math.min(2,errors);
    if(stage!==dayTarget){
      dayTarget=stage;
      roosterPending=false;
      syncAmbience();
    }
  }
  function retreatSounds(group){
    let vol=.62/Math.sqrt(Math.max(1,group.length));
    for(let a of group)playOne(a.type==='dog'?'dogAway':a.type==='boar'?'boarAway':'crow',vol);
  }

  function loadAnimalAudio(){
    ensureAudio();
    if(animalAudioLoading||!ac)return;
    animalAudioLoading=true;
    for(const [type,data] of Object.entries(animalAudioData)){
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer).then(buffer=>{
        animalBuffers[type]=buffer;
        if(type==='harvest')flushHarvest();
        if(ambientKeys.includes(type)||type==='rooster')syncAmbience()
      }).catch(()=>{});
    }
  }
  function silenceAnimal(a){
    if(a.voice){
      try{
        a.voice.stop()
      }catch(e){}a.voice=null;
    }
  }
  function silenceAnimals(){
    animals.forEach(silenceAnimal)
  }
  function callAnimal(a){
    if(muted||!ac||ac.state!=='running'||!animalBuffers[a.type])return;
    silenceAnimal(a);
    const source=ac.createBufferSource(),gain=ac.createGain();
    source.buffer=animalBuffers[a.type];
    gain.gain.value=.48/Math.sqrt(Math.max(1,animals.length));
    source.connect(gain);
    gain.connect(ac.destination);
    a.voice=source;
    source.onended=()=>{
      if(a.voice===source)a.voice=null;
      source.disconnect();
      gain.disconnect()
    };
    source.start();
    a.nextCall=now+source.buffer.duration+.45+Math.random()*.9;
  }
  function tickAnimalAudio(){
    if(muted)return;
    for(const a of animals)if(now>=a.nextCall)callAnimal(a)
  }

  function resistance(n) {
    const extra = Math.max(0, n - 1);
    return 650 + 160 * extra + 50 * extra * extra;
  }
  function sound(f=440,d=.12,type='sine',vol=.07){
    if(muted)return;
    try{
      ac=ac||new(window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume();
      let o=ac.createOscillator(),g=ac.createGain();
      o.type=type;
      o.frequency.setValueAtTime(f,ac.currentTime);
      o.frequency.exponentialRampToValueAtTime(Math.max(35,f*.7),ac.currentTime+d);
      g.gain.setValueAtTime(vol,ac.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime+d)
    }catch(e){}
  }
  function showFlash(s,c='#fff'){
    let f=$('flash');
    f.textContent=s;
    f.style.color=c;
    f.classList.add('on');
    clearTimeout(feedbackId);
    feedbackId=setTimeout(()=>f.classList.remove('on'),650)
  }
  function setKind(k){
    kind=k===undefined?(Math.random()<.48?0:1+Math.floor(Math.random()*3)):k;
    seed=Math.random()*85+1;
    if(crackMesh){
      gl.deleteBuffer(crackMesh.b);
      gl.deleteBuffer(crackMesh.i);
      crackMesh=null
    }
    if(crackRoot){
      gl.deleteBuffer(crackRoot.b);
      gl.deleteBuffer(crackRoot.i);
      crackRoot=null
    }
    if(kind===1){
      crackMesh=makeCrack(seed);
      if(gpu)crackRoot=crackedRoot(seed);
    }turn=kind===1?(Math.random()-.5)*.32:(Math.random()-.5)*.4;
  }
  function ui() {
    const isPlaying = phase !== 'title' && phase !== 'result';
    const isSelecting = phase === 'select';
    const isRepelling = phase === 'animals';
    const isBonus = phase === 'bonus';

    $('hud').hidden = $('guide').hidden = $('bottom').hidden = !isPlaying;
    $('speedlines').hidden = !isBonus;
    $('shipped').textContent = formatCount(shippedCount);
    $('lives').textContent = '猶予 ' + Math.max(0, MAX_ERRORS - errors);

    $('sliderow').hidden = !isRepelling;
    $('count').textContent = animals.length + '匹';
    $('swipebar').style.width = Math.min(100, swipe / need * 100) + '%';
    $('yes').hidden = $('no').hidden = !isSelecting;
    $('rapid').hidden = !isBonus;

    const timeLeft = isBonus ? bonus : isRepelling ? remaining : selectionRemaining;
    const timeLimit = isBonus ? BONUS_SECONDS : limit;
    $('timerrow').hidden = !(isSelecting || isRepelling || isBonus);
    $('timerlabel').textContent = isBonus ? 'ボーナス' : isRepelling ? '追い払い猶予' : '選別制限時間';
    $('timebar').style.background = isBonus ? '#f3ba3f' : timeLeft < 2 ? '#f16b53' : '#f5d376';
    $('timebar').style.width = Math.max(0, Math.min(100, timeLeft / timeLimit * 100)) + '%';
    $('timevalue').textContent = timeLeft.toFixed(1) + '秒';
    $('hint').textContent = phaseHints[phase] || '';
  }
  const MAX_ERRORS = 3;
  const MAX_STREAK_POINTS = 143;
  const BONUS_SECONDS = 6;
  const MAX_ANIMALS = 10;
  const animalTypes = ['dog', 'crow', 'boar'];
  const phaseHints = {
    lifting: '収穫中…',
    animals: '画面を何度もスライドして追い払え！',
    select: 'カブを左右にスライドして仕分け',
    bonus: '何度もスライドして引き抜け！'
  };
  let fibCurrent = 1, fibNext = 1, cleanSelection = true;
  let animalsRepelled = 0;
  function resetStreak() {
    fibCurrent = fibNext = 1;
  }
  function awardSelection(clean) {
    const count = clean ? fibCurrent : 1;
    if (clean && count < MAX_STREAK_POINTS) {
      const next = Math.min(MAX_STREAK_POINTS, fibCurrent + fibNext);
      fibCurrent = fibNext;
      fibNext = next;
    } else {
      resetStreak();
    }
    const previous = shippedCount;
    shippedCount = Math.min(Number.MAX_SAFE_INTEGER, shippedCount + count);
    return shippedCount - previous;
  }
  function title() {
    rootX = rootXTarget = 0;
    phase = 'title';
    stopAmbience();
    stopOneShots();
    roosterPending = false;
    daylight = dayTarget = 0;
    rootY = rootTarget = -.48;
    silenceAnimals();
    animals = [];
    setKind(0);

    $('overlay').hidden = false;
    $('panel').innerHTML = '<h1>カブ出荷</h1><p>左スライド：出荷可能　右スライド：出荷不可<br>動物は連続スライドで追い払え！<br>ボーナス中はスライドで自動選別。<br>動物にかみつかれる前の連続正解で出荷数アップ！<br>カブ1個につき11円。<br>選別ミス・選別時間切れ・追い払い失敗の合計3回で終了。</p><button id="start">スタート</button><button class="secondary" id="rankTitleButton">ランキング</button><button class="secondary" id="titlesound">音 '+(muted?'OFF':'ON')+'</button>';
    $('start').onclick = start;
    $('rankTitleButton').onclick = () => ranking.show(false);
    $('titlesound').onclick = () => {
      toggleSound();
      $('titlesound').textContent = '音 ' + (muted ? 'OFF' : 'ON');
    };
    ui();
  }
  function toggleSound(){
    muted=!muted;
    $('sound').textContent='音 '+(muted?'OFF':'ON');
    if(muted){
      silenceAnimals();
      stopAmbience();
      stopOneShots();
      roosterPending=false
    }else{
      loadAnimalAudio();
      syncAmbience();
      sound(520,.08);
      animals.forEach(a=>a.nextCall=now)
    }
  }$('sound').onclick=toggleSound;
  function start() {
    stopAmbience();
    stopOneShots();
    daylight = dayTarget = 0;
    roosterPending = !muted;
    loadAnimalAudio();
    silenceAnimals();
    question = 1;
    shippedCount = errors = 0;
    animalsRepelled = 0;
    resetStreak();
    depart = [];
    dust = [];
    $('overlay').hidden = true;
    sound(590, .14);
    next();
    syncAmbience();
  }
  function next() {
    cleanSelection = true;
    rootX = rootXTarget = 0;
    phase = 'lifting';
    stageAt = now;
    silenceAnimals();
    animals = [];
    swipe = 0;
    need = 1;
    arrivalsLeft = 0;
    arrivalAt = Infinity;
    rootY = -.48;
    limit = Math.max(3, 12 - (question - 1) * .52);
    selectionRemaining = limit;
    remaining = 0;
    setKind();
    rootTarget = 1.12;
    harvestSound();
    scatterSoil();
    ui();
  }

  function scatterSoil() {
    for (let i = 0; i < 23; i++) {
      const angle = Math.random() * TAU;
      dust.push({
        x: Math.cos(angle) * .6,
        y: .05,
        z: Math.sin(angle) * .6,
        dx: Math.cos(angle) * (.5 + Math.random()),
        dz: Math.sin(angle) * (.5 + Math.random()),
        dy: .9 + Math.random() * 1.5,
        s: .025 + Math.random() * .035,
        t: now
      });
    }
  }
  function randomArrivalCount(round, random = Math.random) {
    if (round < 3) return 0;
    const chance = Math.min(.9, .65 + (round - 3) * .02);
    if (random() >= chance) return 0;
    return 1 + Math.floor(random() * (round === 3 ? 1 : Math.min(MAX_ANIMALS, round - 1)));
  }
  function randomArrivalDelay(base, minimum, random = Math.random) {
    return Math.max(minimum, base - .3 + (random() - .5) * .3);
  }
  function beginSelection(){
    phase='select';
    arrivalsLeft = randomArrivalCount(question);
    arrivalAt = arrivalsLeft ? now + randomArrivalDelay(Math.min(1.1, limit * .18), .36) : Infinity;
    ui();
  }
  function arrive(){
    if (!arrivalsLeft || animals.length >= MAX_ANIMALS) return;
    const type = animalTypes[Math.floor(Math.random() * animalTypes.length)];
    let slot=animals.filter(a=>a.type===type).length;
    let progress=swipe/need;
    const animal={
      type,slot,arrived:now,nextCall:now,voice:null
    };
    if(animals.length===0)remaining=limit;
    animals.push(animal);
    cleanSelection = false;
    resetStreak();
    need=resistance(animals.length);
    swipe=progress*need;
    phase='animals';
    rootXTarget=0;
    clearDirection();
    arrivalsLeft--;
    arrivalAt = arrivalsLeft ? now + randomArrivalDelay(Math.min(.85, limit * .075), .05) : Infinity;
    callAnimal(animal);
    ui();
  }
  function addSwipe(dist) {
    if (phase !== 'animals') return;
    if (remaining <= 0) {
      judge(false, true);
      return;
    }
    swipe += dist;
    if (swipe < need) return;

    const count = animals.length;
    animalsRepelled += count;
    arrivalsLeft = 0;
    arrivalAt = Infinity;
    silenceAnimals();
    retreatSounds(animals);
    depart = animals.map(a => ({
      ...a, voice: null, start: now
    }));
    animals = [];
    swipe = need;
    sound(650, .16, 'triangle');

    if (count >= 5) {
      phase = 'bonus';
      bonus = BONUS_SECONDS;
      bonusDistance = 0;
      bonusStart = question;
      stageAt = now;
      showFlash('BONUS TIME!!', '#ffdc65');
    } else {
      phase = 'select';
      showFlash('退散！', '#b9f490');
    }
    ui();
  }
  function judge(yes, timeout = false) {
    if (phase !== 'select' && !(timeout && phase === 'animals')) return;
    if (phase === 'select' && selectionRemaining <= 0) timeout = true;
    const animalTimeout = timeout && phase === 'animals';
    const correct = !timeout && yes === (kind === 0);
    if (correct) {
      const count = awardSelection(cleanSelection);
      sound(780, .13, 'sine');
      showFlash('正解！ +' + count + '個', '#b9f490');
    } else {
      errors++;
      resetStreak();
      changeDay();
      sound(150, .25, 'sawtooth', .035);
      const reason = ['正常なカブ','裂球','虫食い','奇形'][kind];
      showFlash(animalTimeout ? '追い払い失敗！' : timeout ? '選別時間切れ！' : '不正解！ ' + reason, '#ffb19c');
    }
    silenceAnimals();
    animals = [];
    arrivalsLeft = 0;
    arrivalAt = Infinity;
    if (errors >= MAX_ERRORS) {
      result();
      return;
    }
    phase = 'feedback';
    stageAt = now;
    rootTarget = 1.25;
    rootXTarget = timeout ? 0 : yes ? -6 : 6;
    ui();
  }
  function rapid() {
    if (phase !== 'bonus' || bonus <= 0) return;
    awardSelection(false);
    cleanSelection = false;
    question++;
    harvestSound();
    setKind();
    rootY = -.32;
    rootTarget = 1.12;
    showFlash('+1個', '#ffdc65');
    ui();
  }
  function result() {
    rootX = rootXTarget = 0;
    phase = 'result';
    stopAmbience();
    stopOneShots();
    roosterPending = false;
    silenceAnimals();
    animals = [];
    rootTarget = -.48;
    $('overlay').hidden = false;
    let best = shippedCount;
    try {
      best = Math.max(shippedCount, Number(localStorage.getItem('kabu_fibonacci_best') || 0));
      localStorage.setItem('kabu_fibonacci_best', best);
    } catch (e) {
      best = shippedCount;
    }
    $('panel').innerHTML = `
      <h1 style="font-size:38px">出荷終了</h1>
      <p class="earnings-label">手取り額</p>
      <div class="big">${formatSales(shippedCount)}<span>円</span></div>
      <p>出荷数：${formatCount(shippedCount)}個 × 11円<br>
      最高手取り額：${formatSales(best)}円<br>
      追い払った動物：${animalsRepelled}匹</p>
      <button id="again">もう一度</button>
      <button class="secondary" id="rankResultButton">ランキング</button>
      <button class="x" id="share">Xにポスト</button>
      <button class="secondary" id="home">タイトルへ戻る</button>`;
    ranking.record(shippedCount);
    $('again').onclick = start;
    $('rankResultButton').onclick = () => ranking.show(true);
    $('home').onclick = title;
    $('share').onclick = share;
    ui();
  }
  async function share() {
    const text = 'カブ出荷で ' + formatCount(shippedCount) + '個出荷、手取り額' + formatSales(shippedCount) + '円！ #カブ出荷 https://o-ooo763.github.io/kabu/';
    const image = document.createElement('canvas');
    image.width = 800;
    image.height = 450;
    const context = image.getContext('2d');
    context.fillStyle = '#243d27';
    context.fillRect(0, 0, 800, 450);
    context.fillStyle = '#f2e6c5';
    context.textAlign = 'center';
    context.font = 'bold 48px sans-serif';
    context.fillText('カブ出荷', 400, 105);
    context.font = 'bold 105px sans-serif';
    context.fillText(formatSales(shippedCount) + '円', 400, 260, 720);
    context.font = '28px sans-serif';
    context.fillText('手取り額・' + formatCount(shippedCount) + '個出荷', 400, 325, 720);
    const blob = await new Promise(resolve => image.toBlob(resolve, 'image/png'));
    const file = new File([blob], 'kabu-result.png', {
      type: 'image/png'
    });
    if (navigator.canShare && navigator.canShare({
      files: [file]
    })) {
      try {
        await navigator.share({
          text, files: [file]
        });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  let pointer=null;
  const swipeScale=()=>390/Math.max(320,Math.min(780,canvas.clientWidth));
  function clearDirection(){
    $('yes').classList.remove('active');
    $('no').classList.remove('active');
  }
  canvas.addEventListener('pointerdown',e=>{
    if(pointer||!['select','animals','bonus'].includes(phase))return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    pointer={
      id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,mode:phase,question
    };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    pointer.x=e.clientX;
    pointer.y=e.clientY;
    const factor=swipeScale(),dist=Math.min(150,Math.hypot(dx,dy))*factor;
    if(phase==='animals'){
      pointer.mode='animals';
      rootXTarget=0;
      clearDirection();
      lastAnimalSwipe=now;
      addSwipe(dist);
      return;
    }
    if(phase==='bonus'&&(pointer.mode==='bonus'||pointer.mode==='animals')){
      pointer.mode='bonus';
      bonusDistance+=dist;
      while(bonusDistance>=BONUS_STEP&&phase==='bonus'){
        bonusDistance-=BONUS_STEP;
        rapid()
      }
      return;
    }
    if(phase==='select'&&pointer.mode==='select'&&pointer.question===question){
      let offset=(e.clientX-pointer.startX)*factor;
      rootXTarget=Math.max(-2.3,Math.min(2.3,offset/85));
      clearDirection();
      if(Math.abs(offset)>=45)$(offset<0?'yes':'no').classList.add('active');
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    let p=pointer;
    pointer=null;
    clearDirection();
    if(phase==='select'&&p.mode==='select'&&p.question===question){
      let dx=(e.clientX-p.startX)*swipeScale(),dy=(e.clientY-p.startY)*swipeScale();
      if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.2){
        judge(dx<0);
        return;
      }
    }
    if(phase==='select')rootXTarget=0;
  });
  for(let n of ['pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{
    if(pointer&&pointer.id===e.pointerId){
      pointer=null;
      clearDirection();
      if(phase==='select')rootXTarget=0;
    }
  });
  window.addEventListener('keydown',e=>{
    if(e.repeat)return;
    if(phase==='select'){
      if(e.key==='ArrowLeft')judge(true);
      if(e.key==='ArrowRight')judge(false)
    }
  });
  function loop(ms) {
    const dt = Math.min(1, (ms - last) / 1000);
    last = ms;
    now += dt;
    daylight += Math.sign(dayTarget - daylight) * Math.min(Math.abs(dayTarget - daylight), dt / DAY_FADE);

    const shakeTarget = phase === 'animals' && now - lastAnimalSwipe < .09 ? 1 : 0;
    animalShake += (shakeTarget - animalShake) * Math.min(1, dt * (shakeTarget ? 24 : 16));
    if (animalShake < .001) animalShake = 0;
    rootY += (rootTarget - rootY) * Math.min(1, dt * 10);
    rootX += (rootXTarget - rootX) * Math.min(1, dt * 18);

    if (phase === 'lifting' && now - stageAt > .24) {
      rootY = rootTarget;
      beginSelection();
    }
    if (phase === 'select') {
      selectionRemaining = Math.max(0, selectionRemaining - dt);
      if (selectionRemaining <= 0) judge(false, true);
    } else if (phase === 'animals') {
      remaining = Math.max(0, remaining - dt);
      if (remaining <= 0) judge(false, true);
    }
    if (phase === 'select' || phase === 'animals') {
      if (now >= arrivalAt) arrive();
      tickAnimalAudio();
      ui();
    }
    if (phase === 'feedback' && now - stageAt > .23) {
      question++;
      next();
    }
    if (phase === 'bonus') {
      bonus = Math.max(0, bonus - dt);
      if (bonus <= 0) {
        if (question === bonusStart) {
          phase = 'select';
          ui();
        } else {
          next();
        }
      } else {
        ui();
      }
    }
    if (phase === 'title') turn = Math.sin(now * .5) * .35;
    else if (phase === 'lifting' || phase === 'feedback') ui();
    render(now);
    requestAnimationFrame(loop);
  }
  function prepareGuide(){
    const images=Array.from($('guide').querySelectorAll('img'));
    // 2D表示でもゲーム内と同じ見本を使う。
    images.forEach((img,i)=>{
      img.src=visualData['root'+i+'_0']
    });
    if(!gpu)return;
    const textures=['rootPhoto','leafSurface'].map(key=>new Promise(resolve=>{
      const im=visual[key];
      if(im.complete){
        resolve();
        return;
      }
      im.addEventListener('load',resolve,{
        once:true
      });
      im.addEventListener('error',resolve,{
        once:true
      });
    }));
    Promise.all(textures).then(()=>requestAnimationFrame(()=>{
      const saved={
        width:canvas.width,height:canvas.height,rootX,eye,VP,crackMesh,crackRoot
      };
      let sampleCrack=null,sampleRoot=null;
      try{
        canvas.width=canvas.height=256;
        gl.viewport(0,0,256,256);
        gl.clearColor(0,0,0,0);
        rootX=0;
        eye=[0,1.25,5.9];
        VP=mul(perspective(.73,1,.1,70),look(eye,[0,.25,0]));
        gl.uniformMatrix4fv(U.uVP,false,VP);
        gl.uniform3fv(U.uEye,eye);
        gl.uniform1f(U.uDay,0);
        sampleCrack=makeCrack(12);
        sampleRoot=crackedRoot(12);
        crackMesh=sampleCrack;
        crackRoot=sampleRoot;
        images.forEach((img,i)=>{
          gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          lastMesh=null;
          veggie(0,0,0,i,12);
          img.src=canvas.toDataURL('image/png');
        });
      }catch(e){
        console.warn('選別見本の描画に失敗',e);
      }
      finally{
        for(const m of [sampleCrack,sampleRoot])if(m){
          gl.deleteBuffer(m.b);
          gl.deleteBuffer(m.i);
        }
        crackMesh=saved.crackMesh;
        crackRoot=saved.crackRoot;
        rootX=saved.rootX;
        eye=saved.eye;
        VP=saved.VP;
        lastMesh=null;
        canvas.width=saved.width;
        canvas.height=saved.height;
        render(now);
      }
    }));
  }
  title();
  prepareGuide();
  requestAnimationFrame(loop);

}

bootGame().catch(error => {
  console.error(error);
  document.getElementById('panel').textContent = '読み込みに失敗しました。ページを再読み込みしてください。';
});
