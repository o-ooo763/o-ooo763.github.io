'use strict';
(()=>{
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const mix=(x,y,u)=>x+(y-x)*u, TAU=2*Math.PI;
function smooth(t){ t=clamp(t,0,1);return t*t*(3-2*t) }
// Local units are millimetres. The ken stays at the origin. A tilted phone
// changes the effective up axis of the toss rather than turning the mesh.
const seats={
 spike:{x:0,y:101,nx:0,ny:1,clear:33,r:10.5},
 big:{x:-72,y:57,nx:-1,ny:0,clear:0,r:21},
 small:{x:72.5,y:57,nx:1,ny:0,clear:0,r:18.5},
 base:{x:0,y:-83.8,nx:0,ny:-1,clear:0,r:17.8}
};
// The knot at the bottom front of the crossbar, the drilled cord hole and
// the free string share one set of dimensions with the renderer (millimetres).
const anchor=Object.freeze({x:10,y:48,z:10}), knot=28.6, length=203.4, radius=length+knot;
const down=Object.freeze({x:0,y:-1,z:0});
const zero=()=>({x:0,y:0,z:0});
const home=()=>({x:anchor.x,y:anchor.y-radius,z:anchor.z,spin:0,tilt:0});
const angleDiff=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const pose=(s,d=0)=>({x:s.x+d*s.nx,y:s.y+d*s.ny,z:0,tilt:0,spin:0});
const blend=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t),tilt:mix(a.tilt,b.tilt,t),spin:mix(a.spin,b.spin,t)});
const G=1740;
// The four mouths are one-sided sensors. A pass through the wood or the
// back of a cup has no contact response, even after the ball misses.
const faces=Object.entries(seats);
const separation=(p,s)=>(p.x-s.x)*s.nx+(p.y-s.y)*s.ny-s.clear;
const plane=(p,s)=>(p.x-s.x)*s.ny-(p.y-s.y)*s.nx;
const ORIGIN=57;
function field(side,pitch,physical,gravity){
 // A phone leans toward the *low* side. Keys/swipes indicate the throw
 // direction directly. Give a small tilt enough leverage in portrait mode.
 const inverted=physical&&gravity.y>.65&&gravity.y>Math.abs(gravity.x);
 const bottom=inverted||(pitch>.53&&pitch>Math.abs(side));
 const horizontal=!bottom&&Math.abs(side)>.39;
 const nx=horizontal?Math.sign(side)*(physical?-1:1):0,ny=bottom?-1:horizontal?0:1;
 let gx=-nx,gy=-ny;
 if(physical&&!bottom){
  // Full measured gravity supplies the return, with axis assistance for
  // shallow tilts. Horizontal input is never required at full strength.
  gx=gx*.42+gravity.x*.58;
  gy=gy*.42+gravity.y*.58;
  const magnitude=Math.hypot(gx,gy)||1;
  gx/=magnitude;gy/=magnitude;
 }
 return {nx,ny,gx:G*gx,gy:G*gy};
}
function entry(previous,next,armed,dt){
 let first=null;
 for(const [name,s] of faces){
   const a=separation(previous,s),b=separation(next,s);
   // The ball has to travel outside the rim on THIS throw. Being initially
   // suspended beside the near cup never arms it on the way to the far side.
   if(b>a&&b>4)armed.add(name);
   if(!armed.has(name)||a<=0||b>0)continue;
   armed.delete(name);
   const f=a/(a-b);
   const contact=blend(previous,next,f);
   const radial=Math.hypot(plane(contact,s),contact.z);
   if(radial>s.r)continue;
   const speed=(a-b)/dt;
   if(speed<12||speed>(s.clear?695:760)*(1-.38*radial/s.r))continue;
   // Only the return with the drilled opening facing down can engage the tip.
   const aligned=Math.cos(contact.spin)*Math.cos(contact.tilt);
   if(s.clear&&aligned<Math.cos(.46))continue;
   if(!first||f<first.f)first={name,s,contact,f};
 }
 return first;
}
class Simulation{
 static tether=Object.freeze({anchor,knot,length,radius});
 constructor(result){this.report=result;this.reset()}
 reset(){this.p=home();this.from=null;this.t=0;this.phase='rest';this.shot=null;this.v=zero();this.gravity=down;this.taut=true}
 get ready(){return this.phase==='rest'}
 get hanging(){return this.ready&&!this.from}
 // Spherical pendulum in the accelerating hand frame. Integrate tangential
 // momentum and project to the tether, never interpolate toward a target x.
 swing(dt,input,falling=false){
  const p=this.p,v=this.v,g=this.gravity,a=input.accel||zero();
  const gain=Math.min(1,6/(Math.hypot(a.x,a.y,a.z)||1))*1000;
  const decay=Math.exp(-dt*(falling&&!this.taut?.86:4.85));
  v.x=(v.x+(9806.65*g.x-a.x*gain)*dt)*decay;
  v.y=(v.y+(9806.65*g.y-a.y*gain)*dt)*decay;
  v.z=(v.z+(9806.65*g.z-a.z*gain)*dt)*decay;
  p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;
  const dx=p.x-anchor.x,dy=p.y-anchor.y,dz=p.z-anchor.z;
  const r=Math.hypot(dx,dy,dz)||1,nx=dx/r,ny=dy/r,nz=dz/r;
  if(!falling||r>=radius||this.taut){
   // Enforce a non-stretching line; kill only radial velocity on contact.
   const radial=nx*v.x+ny*v.y+nz*v.z;
   p.x=anchor.x+nx*radius;p.y=anchor.y+ny*radius;p.z=anchor.z+nz*radius;
   v.x-=radial*nx;v.y-=radial*ny;v.z-=radial*nz;
   if(!this.taut){v.x*=.54;v.y*=.54;v.z*=.54}
   this.taut=true;
   // Break the unstable, exactly upside-down equilibrium after a sensor jump.
   if(nx*g.x+ny*g.y+nz*g.z<-.99995&&Math.hypot(v.x,v.y,v.z)<3){
    if(Math.abs(nx)<.8)v.x+=20;else v.y+=20;
   }
   const roll=Math.atan2(nx,-ny),pitch=-Math.asin(clamp(nz,-1,1));
   if(falling){
    const k=1-Math.exp(-dt*20);
    p.tilt+=angleDiff(roll,p.tilt)*k;p.spin+=angleDiff(pitch,p.spin)*k;
   }else{p.tilt=roll;p.spin=pitch}
  }else{
   p.tilt+=dt*3.9;p.spin+=dt*1.6;

  }
 }
 throw(i){
  if(!this.ready)return false;
  const side=clamp(i.side||0,-1,1),pitch=clamp(i.pitch||0,-1,1);
  const a={...this.p},from=this.from,physical=!!i.physical;
  const strength=clamp(i.power,0,1),spin=Math.sign(i.spin||0);
  const gravity=i.gravity||this.gravity;
  const {nx,ny,gx,gy}=field(side,pitch,physical,gravity);
  const start=from?pose(seats[from],from==='spike'?37:8):{...a};
  let delay=from?.11:0;
  // With a ball already below the bottom cup a short upward pull takes in
  // slack before release. No cup scores during this part of the motion.
  if(!from&&ny<0&&start.y< -85){
   delay=.19;start.y=-45;start.x*=.38;start.z*=.4;
  }
  const along=nx*start.x+ny*(start.y-ORIGIN);
  const across=ny*start.x-nx*(start.y-ORIGIN);
  const decel=Math.max(400,-nx*gx-ny*gy),crossGravity=ny*gx-nx*gy;
  // Convert a wrist stroke into a launch velocity. The surface of the ken
  // is not sampled here. There is no pending catch or destination in a shot.
  const range=ny<0?141:ny>0?77:72;
  const rise=Math.max(0,strength-.17)*(ny<0?110:158);
  const apex=Math.max(along+3,range+rise);
  const weak=strength<.18;
  const gain=weak?(.46+2.45*strength):1;
  const speed=Math.sqrt(2*decel*(apex-along))*gain;
  const peak=speed/decel;
  const time=peak+Math.sqrt(2*Math.max(1,apex-range)/decel);
  const turns=spin*(1+(strength-.55)*.39)+(strength-.57)*.05;
  const carry=from?zero():this.v;
  const lateral=clamp(i.lateral||0,-1,1);
  const bias=ny>0?(physical?-side:side)*30-Math.min(0,pitch)*12:
    ny<0?-side*31:Math.sign(side)*((.83-Math.abs(side))*26+pitch*8);
  const dispersion=Math.max(0,.24-strength)*146+Math.max(0,strength-.86)*225;
  // Small directional assist keeps the crossbar within reach for one hand.
  // The transverse component depends on the user's stroke and pendulum motion.
  const crossSpeed=(-across+bias+Math.sign(bias||1)*dispersion+11*lateral)/time
    -.5*crossGravity*time+clamp(carry.x*ny-carry.y*nx,-405,405)*.058;
  const vx=nx*speed+ny*crossSpeed,vy=ny*speed-nx*crossSpeed;
  const vz=(-start.z+(strength-.56)*12)/time+clamp(carry.z,-350,350)*.022;
  this.shot={a,start,from,side,pitch,physical,spin,turns,strength,delay,peak,time,
   vx,vy,vz,gx,gy,armed:new Set(),weak,swung:!!i.swing||strength>.73,
   correction:zero(),drift:zero(),lastGravity:gravity,
   maxHeight:0,maxSide:0,travel:0,deadline:delay+time+(weak?.03:.18)};
  this.phase='air';this.t=0;this.taut=false;this.v=zero();
  return true;
 }
 arc(t){
   const q=this.shot;
   if(t<q.delay)return blend(q.a,q.start,smooth(t/q.delay));
   t-=q.delay;
   const u=clamp(t/q.time,0,1),tail=1-smooth(u);
   const p={x:q.start.x+q.vx*t+.5*q.gx*t*t+q.correction.x,
    y:q.start.y+q.vy*t+.5*q.gy*t*t+q.correction.y,
    z:q.start.z+q.vz*t+q.correction.z,
    spin:q.start.spin*tail+TAU*q.turns*t/q.time+(q.spin?0:.24*Math.sin(Math.PI*u)),
    tilt:q.start.tilt*tail-.26*Math.sin(Math.PI*u)**2+q.side*.105*u};
   // Respect the maximum tether length at the knot even at the top of a spin.
   const ky=knot*Math.cos(p.spin)*Math.cos(p.tilt),kz=knot*Math.sin(p.spin);
   const x=p.x-anchor.x-knot*Math.cos(p.spin)*Math.sin(p.tilt),y=p.y-anchor.y+ky,z=p.z-anchor.z+kz;
   const len=Math.hypot(x,y,z);
   if(len>length){
     const gap=1-length/len;p.x-=gap*x;p.y-=gap*y;p.z-=gap*z;
   }
   return p;
 }
 bound(){
   const q=this.shot;
   const extent={left:54,right:54,top:107,bottom:61};
   const sample=p=>{
    extent.left=Math.max(extent.left,32-p.x+Math.abs(p.z)*.18);
    extent.right=Math.max(extent.right,p.x+32+Math.abs(p.z)*.18);
    extent.top=Math.max(extent.top,p.y+32+Math.abs(p.z)*.12);
    extent.bottom=Math.max(extent.bottom,32-p.y+Math.abs(p.z)*.12);
   }
   for(let j=0;j<=40;j++)sample(this.arc(q.delay+q.time*j/40));
   return extent;
 }
 move(dt,tilt={}){
  const q=this.shot;
  this.gravity=tilt.gravity||down;
  this.t+=dt;
  if(this.phase==='rest'){
   if(!this.from)this.swing(dt,tilt);
   return;
  }
  if(this.phase==='air'){
   const prior=this.p;
   if(this.t>q.delay&&q.physical){
    // Integrate a changed phone inclination in flight. Steering modifies
    // velocity; it cannot force a catch, cancel a miss or change the score.
    const g=tilt.gravity||q.lastGravity;
    const ax=G*(g.x-q.lastGravity.x)*.8,ay=G*(g.y-q.lastGravity.y)*.8;
    q.drift.x+=ax*dt;q.drift.y+=ay*dt;
    q.correction.x+=q.drift.x*dt;q.correction.y+=q.drift.y*dt;
    q.correction.z+=clamp(g.z-q.lastGravity.z,-1,1)*dt*48;
   }
   this.p=this.arc(this.t);
   if(this.t<q.delay)return;
   const p=this.p;
   q.maxHeight=Math.max(q.maxHeight,p.y-q.start.y);
   q.maxSide=Math.max(q.maxSide,Math.abs(p.x-q.start.x));
   const hit=entry(prior,p,q.armed,dt);
   if(hit&&!q.weak){
    q.key=hit.name;q.s=hit.s;
    this.p=hit.contact;
    q.turns=this.p.spin/TAU;
    q.travel=this.t;
    q.swing=(!q.from&&q.spin!==0&&q.maxHeight>60)||
      (q.swung&&q.maxSide>48&&((q.from==='big'&&q.key==='base')||(q.from==='base'&&q.key==='big')));
    q.impact={...this.p};q.impact.spin-=Math.round(this.p.spin/TAU)*TAU;
    this.phase='seat';this.t=0;this.from=q.key;
    if(!q.s.clear)this.settle();
    return;
   }
   // Never rebound on a missed mouth. Continue with the incident velocity
   // until the line pulls taut and the pendulum takes over.
   if(this.t<q.deadline)return;
   this.t=0;this.phase='drop';this.from=null;
   this.reason=q.strength<.24?'もう少し強く':q.strength>.86?'もう少し弱く':q.spin?'回転を合わせよう':'傾きを調整しよう';
   this.v={x:(p.x-prior.x)/dt,y:(p.y-prior.y)/dt,z:(p.z-prior.z)/dt};
   this.report(null);
  }else if(this.phase==='seat'){
   const u=this.t/.087;
   this.p=blend(q.impact,pose(q.s),smooth(u));
   if(u>=1)this.settle();
  }else if(this.phase==='damp'){
   this.p=blend(q.impact,pose(q.s),1-Math.exp(-this.t*22));
   const bounce=2.4*Math.abs(Math.sin(this.t*35))*Math.exp(-this.t*11);
   this.p.x+=q.s.nx*bounce;this.p.y+=q.s.ny*bounce;
   if(this.t>.28){this.p=pose(q.s);this.phase='rest';this.t=0;}
  }else if(this.phase==='drop'){
   this.swing(dt,tilt,true);
   if(this.t>.37&&this.taut){this.phase='return';this.t=0}
  }else if(this.phase==='return'){
   this.swing(dt,tilt,true);
   if(this.t>=.31){this.phase='rest';this.t=0;this.shot=null;}
  }
 }
 settle(){
  const q=this.shot;
  q.impact={...this.p,spin:q.s.clear?0:q.impact.spin};
  this.p={...q.impact};
  this.phase='damp';this.t=0;
  this.report({from:q.from,target:q.key,turns:q.turns,swing:q.swing,
   height:q.maxHeight,duration:q.travel});
 }
}
globalThis.KSim=Simulation;
})();
