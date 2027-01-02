'use strict';
const standard=()=>[[.54,1.26,-.16,2.55],[.58,1.28,.045,2.54]];
const split=[0,4.2,8.2,12.7,17.5,23.4,30.4],vel=[2,22,45,82,266,1320000,35200000];
let gates=[0];
for(let i=0;i<6;i++)gates.push(gates[i]+(vel[i+1]-vel[i])*(split[i+1]-split[i])/Math.log(vel[i+1]/vel[i]));
function distanceAt(a){
 let j=0;while(j<5&&a>=split[j+1])j++;
 let r=Math.log(vel[j+1]/vel[j])/(split[j+1]-split[j]),v=vel[j]*exp((a-split[j])*r);
 return [gates[j]+(v-vel[j])/r,v]
}
function lengths([x,y,u,v]){
 let a=hypot(x,y),b=hypot(x-u,y-v),L=a+b;
 let bend=(x-u*.5)/L,rest=min(v+.30,L*.968+.22);
 let lean=u/L;
 let leverage=clamp(1.06-2.35*abs(bend-.19)-.76*abs(lean)-1.06*abs(a/L-.50)-.13*abs(L-2.86),.30,1.065);
 return {a,b,L,bend,rest,lean,leverage}
}
function athlete(design){
 let limbs=design.map(lengths),[l,r]=limbs,rest=(l.rest+r.rest)*.5;
 return {ticks:0,t:0,scene:0,d:0,speed:0,peak:0,stage:1,run:0,x:0,v:2.7,y:rest,vy:0,angle:clamp((r.rest-l.rest)*.28,-.36,.36),spin:0,rest,limbs,contact:[null,null,null,null],phase:.12,power:clamp((l.leverage+r.leverage)/2-abs(l.rest-r.rest)*.135,.24,1.065),fall:0,trips:0,grace:0,at:-1,dust:[],scroll:0,road:0,near:0,flight:0,drive:0}
}
function limbPhase(g,i){return (g.phase+[.5,0,0,.5][i]+(i%2)*.044)%1}
function solve(l,x,y){
 const d=clamp(hypot(x,y),abs(l.a-l.b)+.001,l.L-.003),a=atan2(x,y),c=clamp((l.a*l.a+d*d-l.b*l.b)/(2*l.a*d),-1,1),k=a+Math.acos(c)*(l.bend<-.025?-1:1);
 return [l.a*sin(k),l.a*cos(k),d*sin(a),d*cos(a)]
}
function poseFor(g){
 let out=[],st=.43;
 for(let i=0;i<4;i++){
  let l=g.limbs[i%2],p=limbPhase(g,i),x=i%2?1.29:-1.29,span=l.L*(.35+.095*min(g.v/6,1)),f=(p-st)/(1-st);
  let rel=p<st?span*(1-2*p/st):-span*cos(PI*f),lift=p<st?0:sin(PI*f)*l.L*(.25+.16*(1-f)),s=sin(g.angle),c=cos(g.angle);
  let dx=g.contact[i]!=null?g.contact[i]-g.x-x*c:rel+l.lean*.5,dy=g.y+x*s-.286-lift;
  let ankleR=p<st?0:-.94*sin(TAU*f)*max(0,1-f);
  if(g.fall>0){dy=max(.15,g.y+x*s-.27);dx=(i%2?1:-1)*.41*l.L;ankleR=-.22}
  let q=solve(l,dx*c-dy*s,dy*c+dx*s);q.push(ankleR-g.angle);out.push(q)
 }
 return out
}
function trip(g){
 if(g.fall>0||g.grace>0)return;
 g.trips++;g.fall=1.22;g.v*=.21;g.vy=-1;g.spin=1.35;g.contact.fill(null);g.grace=2.1;
 tone(95,.35,.28,30)
}
function step(g,h){
 g.t=min(30,++g.ticks*h);g.scene+=h;g.grace-=h;
 let cadence=1.54+.118*min(g.v,8)+.056*min(35,g.run);
 g.phase+=h*cadence;
 if(g.fall>0){
  g.fall=max(0,g.fall-h);let f=1-g.fall/1.22;
  g.y=lerp(g.rest,.66,sin(PI*min(1,f*1.12))**.5);g.angle=-.55*sin(PI*f);g.spin=g.vy=0;g.v*=1-h*2;
  if(!g.fall){g.y=g.rest;g.v=1;g.angle=0}
 }else{
  let force=0,moment=0,drive=0,feet=0;
  for(let i=0;i<4;i++){
   let l=g.limbs[i%2],p=limbPhase(g,i),x=i%2?1.29:-1.29,hip=g.y+x*sin(g.angle);
   if(p>.43){g.contact[i]=null;continue}
   if(g.contact[i]==null){
    if(hip>l.L+.35)continue;
    g.contact[i]=g.x+x*cos(g.angle)+(.5-p/.43)*g.v*.43/cadence+l.lean*.5;
    if(g.t-g.at>.105){g.at=g.t;footstep(g,x,i)}
   }
   let dx=g.contact[i]-g.x-x*cos(g.angle);
   let stroke=.051*sin(p/.43*PI)+.025*g.power;
   let height=sqrt(max(.05,(l.rest-.28+stroke)**2-dx*dx))+.28;
   let F=clamp(12+(height-hip)*106-10.8*(g.vy+x*g.spin),0,68);
   force+=F;moment+=F*x;drive+=l.leverage*F;feet++
  }
  g.vy+=(force-20.7)*h;g.y+=h*g.vy;
  let tor=moment*.25-4.8*g.spin-g.angle*10.5+1.5*(g.limbs[1].lean-g.limbs[0].lean);
  g.spin+=h*tor;g.angle+=h*g.spin;
  {
   g.v+=h*(drive*.31-.118*g.v*g.v-.13);
   if(g.y<.74||abs(g.angle)>.53||((abs(g.limbs[0].rest-g.limbs[1].rest)>1.25||g.power<.32)&&g.scene>1.75&&g.grace<-.6))trip(g);
  }
  g.v=clamp(g.v,.4,10)
 }
 g.x+=g.v*h;
 let rate=clamp(g.v/6.84,.10,1.115)*(.53+.47*g.power);
 if(g.fall>0)rate*=.24;
 g.run+=rate*h;
 let [d,v]=distanceAt(g.run);
 g.d=d;g.speed=v*rate;g.peak=max(g.peak,g.speed);
 let stage=gates.slice(1,6).reduce((s,b)=>s+Number(d>=b),1);
 if(stage!==g.stage){
  g.stage=stage;g.scene=0;g.scroll=0;g.near=0;g.road=0;g.dust=[];changeStage(stage)
 }

 const boost=clamp((g.run-split[stage-1])/(split[stage]-split[stage-1]),0,1);
 const scale=clamp(g.v/6.6,.16,1.2);
 g.drive=lerp(g.drive,scale*(1+.55*boost+.24*exp(-2*g.scene)),min(1,8*h));
 g.scroll+=h*g.drive*[0,.31,.52,.57,.122,.084,.015][stage];
 g.road+=h*g.drive*(.78+.34*stage);
 g.near+=h*g.drive*(1.25+stage*.49);
 g.flight+=h*(.55+g.run*.04);
 g.dust=g.dust.filter(p=>g.t-p.b<.68)
}
