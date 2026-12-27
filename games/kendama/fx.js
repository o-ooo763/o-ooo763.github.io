/* Transparent, CSS-pixel kendama success effects. The game owns the clock. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const gold = '#ffbf43', pale = '#fff0ae', aqua = '#24f9ed', pink = '#ff418a',
    violet = '#aa66ff', blue = '#499aff', citrus = '#bcff62', red = '#ff5538';
  const rainbow = [red, gold, citrus, aqua, blue, violet, pink];
  const levels = [
    {colors:[gold,pale],                petals:10, foil: 0, radius:.19, time:.65,  fire:0},
    {colors:[gold,aqua,pink],           petals:18, foil: 7, radius:.27, time:.77,  fire:0},
    {colors:[aqua,blue,gold,pink],      petals:24, foil:13, radius:.34, time:.90,  fire:0},
    {colors:[pink,violet,aqua,gold],    petals:28, foil:19, radius:.39, time:1.00, fire:2},
    {colors:[gold,pink,violet,blue,aqua],petals:36,foil:30, radius:.47, time:1.09, fire:2},
    {colors:rainbow,                    petals:44, foil:48, radius:.55, time:1.18, fire:4}
  ];
  // Bake soft lights and tapered luminous filaments once. No canvas filters,
  // shadow blurs or new gradients in the animation loop.
  const sprites = new Map();
  function sprite(color) {
    if (sprites.has(color)) return sprites.get(color);
    const img = document.createElement('canvas');
    img.width = 192;
    img.height = 96;
    const c = img.getContext('2d');
    const aura = c.createRadialGradient(48,48,0,48,48,48);
    aura.addColorStop(0,color);
    aura.addColorStop(.19,color+'bf');
    aura.addColorStop(.52,color+'4a');
    aura.addColorStop(1,color+'00');
    c.fillStyle = aura;
    c.fillRect(0,0,96,96);
    const beam = c.createLinearGradient(96,0,190,0);
    beam.addColorStop(0,color+'00');
    beam.addColorStop(.65,color+'e0');
    beam.addColorStop(.94,color);
    beam.addColorStop(1,'#ffffea');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(96,12);
    c.lineTo(186,5);
    c.quadraticCurveTo(194,12,186,19);
    c.fill();
    c.drawImage(img,0,0,96,96,108,24,72,72);
    c.translate(144,60);
    for (let i=0;i<4;i++) {
      c.rotate(Math.PI/2);
      c.beginPath();
      c.moveTo(-5,0);
      c.quadraticCurveTo(-1,5,0,34);
      c.quadraticCurveTo(1,5,5,0);
      c.fillStyle='#fff9de';
      c.fill();
    }
    sprites.set(color,img);
    return img;
  }
  function bloom(b,x,y,t,radius,time,count,colors,main,ring) {
    const f = {x,y,t,radius,time,main,colors,ring,petals:[]};
    const phase=random(0,TAU);
    for (let i=0; i<count; i++) {
      const angle=phase+TAU*(i+random(-.13,.13))/count;
      const len=radius*random(.87,1.11)*(i%2 ? .76 : 1);
      const color=colors[(b.level===6&&main ? Math.floor(i*colors.length/count) : i)%colors.length];
      f.petals.push({
        dx:len*Math.cos(angle),dy:len*Math.sin(angle),
        grav:radius*random(.13,.36), time:time*random(.76,1.05),
        bright:i%4===0, width:random(.85,1.6), img:sprite(color)
      });
    }
    b.flowers.push(f);
    b.life=Math.max(b.life,t+time*1.06);
  }
  function show(level,x,y,w,h,reduced) {
    const spec=levels[level-1], colors=spec.colors;
    const u=clamp(Math.min(w,h*.78),170,570);
    const b={level,x,y,w,h,u,s:u/390,t:0,life:0,flowers:[],foil:[],colors,reduced};
    const r=u*spec.radius*(reduced ? .7 : 1);
    bloom(b,x,y,0,r,spec.time,spec.petals,colors,true,true);
    if (level>=3) {
      const inner = level===6 ? rainbow.slice().reverse() : [pale,gold];
      bloom(b,x,y,.065,r*.67,spec.time*.86,Math.floor(spec.petals*.62),inner,false,false);
    }
    if (reduced) return b;
    // Put the secondary fireworks in the free space on either side of the toy.
    const side=y<h*.48 ? 1 : -1;
    const spread=Math.min(u*.32,w*.31);
    for (let i=0; i<spec.fire; i++) {
      const dir=i%2 ? 1 : -1;
      const fx=clamp(w/2+spread*dir*(i>1 ? .8 : 1),w*.11,w*.89);
      const fy=clamp(y+side*u*[.41,.28,.83,.69][i],h*.13,h*.85);
      const hues=[[aqua,pale,blue],[pink,pale,violet],[violet,red,gold],[citrus,aqua,pale]][i];
      const size=(level===4 ? .135 : level===5 ? .209 : .237)*u;
      bloom(b,fx,fy,[.26,.39,.61,.74][i],size,level===4 ? .65 : .85,
            level===4?13:level===5?20:24,hues,false,level>4);
    }
    for (let i=0;i<spec.foil;i++) {
      const fan=i%2 ? -1 : 1;
      const edge=level>=5 && i%3===0;
      const c=i%3 ? colors[i%colors.length] : gold;
      const t=edge ? random(.16,.58) : random(.01,.16);
      const time=random(.68,1.13)+.08*level;
      b.foil.push({
        x:edge ? (fan===1 ? 0 : w) : x, y:edge ? h*.75 : y, color:c,
        dx:fan*random(.10,.55)*u, rise:random(.16,.61)*(edge ? 1.65*u : Math.min(u,y*1.75)),
        drift:random(.016,.055)*u, fall:random(.64,1.25)*u,
        spin:random(4,13)*fan, phase:random(0,TAU), size:random(4,8)*b.s,
        time,t
      });
      b.life=Math.max(b.life,t+time);
    }
    return b;
  }
  function glow(c,color,x,y,rx,ry,alpha) {
    c.globalAlpha=alpha;
    c.drawImage(sprite(color),0,0,96,96,x-rx,y-ry,rx*2,ry*2);
  }
  function flower(c,f,b,d,opacity) {
    const t=b.t-f.t;
    if (t<0 || t>f.time*1.06) return;
    const age=t/f.time;
    const s=b.s, r=f.radius;
    const primary=f.colors[0];
    const amp=opacity*(b.level===1 ? .68 : 1)*(b.reduced ? .68 : 1);
    if(age<.66) {
      const fade=amp*(1-age/.66)**2;
      const len=r*(.45+age);
      glow(c,primary,f.x,f.y,len,len,.36*fade);
      if(f.main && b.level>1) {
        glow(c,pale,f.x,f.y,r*1.35,s*8,.68*fade);
        glow(c,f.colors[1],f.x,f.y,r*1.2,s*18,.42*fade);
      }
      if(f.ring) {
        const segments=f.main && b.level>=3 ? f.colors.length : 1;
        const radius=r*(.23+.66*(1-(1-age)**4));
        c.globalAlpha=.70*fade;
        c.lineWidth=s*(b.level===1?1:1.8);
        for (let i=0;i<segments;i++) {
          c.strokeStyle=f.colors[i];
          c.beginPath();
          c.arc(f.x,f.y,radius,TAU*i/segments+age,TAU*(i+1)/segments+age);
          c.stroke();
        }
      }
    }
    for (const p of f.petals) {
      const u=t/p.time;
      if (u>=1) continue;
      const v=Math.max(0,u-(b.level<2 ? .16 : b.level<5 ? .19 : .21));
      const move=.18+.82*(1-(1-u)**3);
      const tail=.18+.82*(1-(1-v)**3);
      const x=f.x+p.dx*move, y=f.y+p.dy*move+p.grav*u*u;
      const dx=p.dx*(move-tail),dy=p.dy*(move-tail)+p.grav*(u*u-v*v);
      const len=Math.sqrt(dx*dx+dy*dy);
      const alpha=amp*Math.min(1,(1-u)*1.85,u*15+.13);
      const sz=p.width*s*(f.main ? 1 : .78)*(b.level===1 ? 1 : 1.17);
      if (len>.75) {
        // Map the sprite's long axis directly onto the flight path.
        const k=d*sz*2.4/len;
        c.setTransform(d*dx,d*dy,-dy*k,dx*k,d*x,d*y);
        c.globalAlpha=alpha;
        c.drawImage(p.img,96,0,96,24,-1,-.5,1,1);
        c.setTransform(d,0,0,d,0,0);
      }
      const rad=sz*(p.bright?8:4.6);
      c.globalAlpha=alpha;
      if (p.bright) {
        c.drawImage(p.img,108,24,72,72,x-rad,y-rad*1.33,rad*2,rad*2.66);
      } else {
        c.drawImage(p.img,0,0,96,96,x-rad,y-rad,rad*2,rad*2);
      }
    }
  }
  function paint(c,b,d) {
    const {w,h,t,level,colors}=b;
    const opacity=b.out==null ? 1 : clamp(1-b.out/.19,0,1);
    c.setTransform(d,0,0,d,0,0);
    c.globalCompositeOperation='lighter';
    const duration=level===6 ? 1.6 : 1.1;
    if (level>=3 && t<duration && !b.reduced) {
      const a=opacity*Math.min(1,t*8)*(1-t/duration)**2;
      const g=[0,0,0,.24,.35,.45,.64][level]*a;
      glow(c,colors[0],0,h*.36,w*.34,h*.57,g);
      glow(c,colors[colors.length-1],w,h*.58,w*.34,h*.57,g);
      if (level>=5) {
        glow(c,colors[2],w,h*.08,w*.36,h*.4,g*.9);
        glow(c,colors[3],0,h*.86,w*.37,h*.4,g*.9);
      }
      if (level===6) {
        glow(c,gold,w*.53,0,w*.6,h*.17,g*.67);
        glow(c,violet,w*.55,h,w*.48,h*.17,g*.87);
      }
    }
    if (level>1 && t<.86 && !b.reduced) {
      // Match the petals with a soft, widening wash of light behind them.
      const k=t/.86, radius=b.flowers[0].radius*(.22+.95*(1-(1-k)**3));
      const a=opacity*Math.min(1,k*8)*(1-k)**2*(level===6 ? .75 : .4);
      for(let i=0; i<colors.length; i++) {
        const angle=i*TAU/colors.length+k*.35;
        const size=radius*(level===6 ? .68 : .6);
        glow(c,colors[i],b.x+radius*Math.cos(angle),b.y+radius*Math.sin(angle),size,size,a);
      }
    }
    for (const f of b.flowers) flower(c,f,b,d,opacity);
    c.globalCompositeOperation='source-over';
    for (const p of b.foil) {
      const u=(t-p.t)/p.time;
      if (u<0||u>=1) continue;
      const a=p.phase+u*p.spin;
      const x=p.x+p.dx*(1-(1-u)**3)+p.drift*u*Math.sin(a);
      const y=p.y-p.rise*4*u*(1-u)+p.fall*u*u;
      if (x<-10||x>w+10||y<-10||y>h+10) continue;
      const width=Math.cos(a*1.7), sa=Math.sin(a), ca=Math.cos(a);
      c.setTransform(d*ca,d*sa,-d*sa,d*ca,d*x,d*y);
      c.globalAlpha=opacity*Math.min(1,u*10,(1-u)*3.3);
      c.fillStyle=width>.87?pale:p.color;
      c.fillRect(-p.size/2,-p.size*.27*width,p.size,p.size*.54*width);
    }
  }
  globalThis.KFX=class KFX {
    constructor(canvas) {
      this.canvas=canvas;
      this.c=canvas.getContext('2d',{alpha:true});
      this.shows=[];
      this.d=1;
      this.w=canvas.width;
      this.h=canvas.height;
      this.dirty=false;
      for (const color of [...rainbow,pale]) sprite(color);
    }
    resize(w,h,dpr=1) {
      const d=clamp(dpr,1,2);
      if(this.w===w && this.h===h && this.d===d) return;
      this.w=w; this.h=h; this.d=d;
      this.canvas.width=Math.round(w*d);
      this.canvas.height=Math.round(h*d);
      this.canvas.style.width=w+'px';
      this.canvas.style.height=h+'px';
      this.clear();
    }
    clear() {
      this.shows.length=0;
      this.c.setTransform(1,0,0,1,0,0);
      this.c.clearRect(0,0,this.canvas.width,this.canvas.height);
      this.dirty=false;
    }
    burst(level,x=this.w/2,y=this.h/2) {
      const w=this.w,h=this.h;
      if (!w || !h) return;
      level=clamp(Math.floor(level)||1,1,6);
      if (this.shows.length>=2) this.shows.shift();
      if (this.shows.length) this.shows[0].out=0;
      const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      this.shows.push(show(level,clamp(x,0,w),clamp(y,0,h),w,h,reduced));
    }
    draw(dt=1/60) {
      if (!this.dirty && !this.shows.length) return;
      const c=this.c;
      c.save();
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,this.canvas.width,this.canvas.height);
      for (let i=0;i<this.shows.length;i++) {
        const b=this.shows[i];
        b.t+=dt;
        if (b.out!=null) b.out+=dt;
        if (b.t>b.life || b.out>=.19) {this.shows.splice(i--,1);continue;}
        paint(c,b,this.d);
      }
      this.dirty=this.shows.length>0;
      c.restore();
    }
  };
})();
