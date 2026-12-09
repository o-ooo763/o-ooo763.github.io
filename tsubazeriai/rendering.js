'use strict';

const canvas = document.getElementById('scene');
const fx = document.getElementById('fx');
const ctx = fx.getContext('2d');
const realGL = canvas.getContext('webgl', {antialias: true, alpha: true, depth: true});
const fallback = realGL ? null: canvas.getContext('2d');
const gl = realGL || new Proxy({getShaderParameter: () => true, getProgramParameter: () => true, getAttribLocation: () => 0, createBuffer: () => ({}), createProgram: () => ({}), createShader: () => ({}), getUniformLocation: () => ({})}, {get: (o, k) => k in o ? o[k]: (() => {
})});

const vec3 = (x, y, z) => [x, y, z];
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, s) => a.map(x => x * s);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalizeVector = a => mul(a, 1 / (Math.hypot(...a) || 1));
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function multiplyMatrices(a, b) {
  let c = new Float32Array(16);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) c[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k];
  return c
}
function perspectiveMatrix(f, a, n, z) {
  let q = 1 / Math.tan(f / 2);
  return new Float32Array([q / a, 0, 0, 0, 0, q, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0])
}
function viewMatrix(e, t) {
  let z = normalizeVector(sub(e, t)), x = normalizeVector(cross([0, 1, 0], z)), y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1])
}
function modelMatrix(p, s, rx = 0, ry = 0, rz = 0) {
  let a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  let r = multiplyMatrices(multiplyMatrices(new Float32Array([1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1]), new Float32Array([c, 0, -d, 0, 0, 1, 0, 0, d, 0, c, 0, 0, 0, 0, 1])), new Float32Array([e, f, 0, 0, -f, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 4 + j] *= s[i];
  r[12] = p[0];
  r[13] = p[1];
  r[14] = p[2];
  return r
}
function axisMatrix(a, b, sc, plane) {
  let y = normalizeVector(sub(b, a)), x = normalizeVector(cross(y, plane || (Math.abs(y[2]) > .96 ? [1, 0, 0]: [0, 0, 1]))), z = cross(x, y), p = mix(a, b, .5);
  return new Float32Array([...mul(x, sc[0]), 0, ...mul(y, Math.hypot(...sub(b, a)) * sc[1]), 0, ...mul(z, sc[2]), 0, ...p, 1])
}
const vs = `precision mediump float;attribute vec3 aP,aN;uniform mat4 uM,uVP;varying vec3 vP,vN,vL;void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vL=aP;vec3 x=uM[0].xyz,y=uM[1].xyz,z=uM[2].xyz;vN=normalize(x*aN.x/dot(x,x)+y*aN.y/dot(y,y)+z*aN.z/dot(z,z));gl_Position=uVP*p;}`;
const fs = `precision highp float;
uniform vec3 uColor,uEye;uniform float uMat;varying vec3 vP,vN,vL;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 env(vec3 r){float sky=smoothstep(-.25,.75,r.y);vec3 c=mix(vec3(.035,.028,.020),vec3(.55,.63,.66),sky);float trees=smoothstep(.40,.75,n(r*vec3(12.,4.,12.)));c*=mix(.40,1.,trees);c+=vec3(1.1,1.08,.98)*pow(max(0.,dot(r,normalize(vec3(-.7,.5,.6)))),35.);c+=vec3(.72,.8,.88)*pow(max(0.,dot(r,normalize(vec3(.45,.85,-.1)))),18.);return c;}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP),L=normalize(vec3(-.65,.8,.5));float diff=max(dot(N,L),0.),fres=pow(1.-max(dot(N,V),0.),4.);float fine=n(vL*vec3(190.,390.,150.));vec3 R=reflect(-V,N);vec3 col;
if(uMat==1.||uMat==5.){ // forged steel, longitudinal polish and irregular hamon
float grain=n(vL*vec3(270.,12.,170.));float scratch=pow(n(vL*vec3(360.,8.,120.)),10.);float rough=n(vL*vec3(28.,110.,35.));float y=vL.y+.5;float x=vL.x-.19*y*y;float hamon=.255+.037*sin(y*93.)+.022*sin(y*171.)+.027*n(vec3(y*35.,0.,0.));float edge=smoothstep(hamon-.018,hamon+.025,x);vec3 e=env(normalize(R+vec3((grain-.5)*.048,(fine-.5)*.027,0.)));col=e*(.76+.22*grain+.09*rough)+vec3(.05,.055,.06);col=mix(col,col*1.18+vec3(.035),edge*.65);col+=scratch*.26+fres*.13; if(uMat==5.)col*=1.16;
}else if(uMat==2.){ // braided silk over pale rayskin
float a=atan(vL.z,vL.x)/6.2831853;float y=(vL.y+.5)*7.6;float u=abs(fract(y+a*2.)-.5),v=abs(fract(y-a*2.)-.5);float band=1.-smoothstep(.28,.34,min(u,v));float threads=.65+.25*sin(a*560.+vL.y*720.)+.10*fine;float pebbles=n(vL*vec3(130.,210.,130.));vec3 skin=vec3(.52,.45,.34)*(.58+.42*pebbles);vec3 silk=vec3(.026,.027,.029)*threads;col=mix(skin,silk,band)*(.5+.9*diff)+env(R)*(.045+.05*fres); 
}else if(uMat==3.){ // aged brass
float pat=n(vL*vec3(22.,60.,24.));col=env(R)*vec3(.78,.52,.22)*(.65+.35*pat)+vec3(.095,.05,.016)+fine*.035; 
}else{ // dark forged iron guard
float radius=length(vL.xz);float angle=atan(vL.z,vL.x);float engraving=pow(.5+.5*sin(radius*95.+sin(angle*8.)*1.9),18.);float pat=n(vL*vec3(75.,55.,75.));col=env(R)*(.17+.14*pat)+vec3(.025,.018,.013)+engraving*vec3(.047,.028,.01)+fres*.055;}
col=pow(max(col,0.),vec3(.83));gl_FragColor=vec4(col,1.);}`;
function compileShader(t, s) {
  let a = gl.createShader(t);
  gl.shaderSource(a, s);
  gl.compileShader(a);
  if (!gl.getShaderParameter(a, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(a));
  return a
}
let prog = gl.createProgram();
gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vs));
gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fs));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);
const U = {};
for (let k of ['M', 'VP', 'Color', 'Eye', 'Mat']) U[k] = gl.getUniformLocation(prog, 'u' + k);
let ap = gl.getAttribLocation(prog, 'aP'), an = gl.getAttribLocation(prog, 'aN');
gl.enableVertexAttribArray(ap);
gl.enableVertexAttribArray(an);
gl.enable(gl.DEPTH_TEST);
gl.clearColor(0, 0, 0, 0);
function createMesh(vertices) {
  let b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  return {b, count: vertices.length / 6}
}
function addTriangle(out, a, b, c, ns) {
  let n = normalizeVector(cross(sub(b, a), sub(c, a)));
  for (let [i, p] of [a, b, c].entries()) out.push(...p, ...(ns ? ns[i]: n))
}
function addQuad(out, a, b, c, d) {
  addTriangle(out, a, b, c);
  addTriangle(out, a, c, d)
}
function sphere() {
  let out = [], N = 24, M = 16;
  function p(i, j) {
    let t = i / M * Math.PI, q = j / N * Math.PI * 2;
    return [Math.sin(t) * Math.cos(q) * .5, Math.cos(t) * .5, Math.sin(t) * Math.sin(q) * .5]
  }
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
    let a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1);
    addTriangle(out, a, b, c, [a, b, c].map(normalizeVector));
    addTriangle(out, a, c, d, [a, c, d].map(normalizeVector))
  }
  return createMesh(out)
}
function cylinder(N = 16, r0 = .5, r1 = .5) {
  let out = [];
  for (let i = 0; i < N; i++) {
    let a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, aa = [Math.cos(a) * r0, -.5, Math.sin(a) * r0], bb = [Math.cos(b) * r0, -.5, Math.sin(b) * r0], cc = [Math.cos(b) * r1, .5, Math.sin(b) * r1], dd = [Math.cos(a) * r1, .5, Math.sin(a) * r1];
    let na = normalizeVector([Math.cos(a), r0 - r1, Math.sin(a)]), nb = normalizeVector([Math.cos(b), r0 - r1, Math.sin(b)]);
    addTriangle(out, aa, dd, cc, [na, na, nb]);
    addTriangle(out, aa, cc, bb, [na, nb, nb]);
    addTriangle(out, [0, -.5, 0], aa, bb, [[0, -1, 0], [0, -1, 0], [0, -1, 0]]);
    addTriangle(out, [0, .5, 0], cc, dd, [[0, 1, 0], [0, 1, 0], [0, 1, 0]])
  }
  return createMesh(out)
}
function cube() {
  let o = [];
  for (let axis = 0; axis < 3; axis++) for (let s of [-1, 1]) {
    let p = (a, b) => {
      let v = [0, 0, 0];
      v[axis] = s * .5;
      v[(axis + 1) % 3] = a;
      v[(axis + 2) % 3] = b;
      return v
    };
    let q = [p(-.5, -.5), p(.5, -.5), p(.5, .5), p(-.5, .5)];
    if (s < 0) q.reverse();
    addQuad(o, ...q)
  }
  return createMesh(o)
}
// 刃の断面を分けて、反りと刃先の形状を作る。
function blade(from = 0, to = 1) {
  let o = [], edge = [], rings = [];
  let N = Math.max(4, Math.ceil(96 * (to - from)));
  for (let i = 0; i <= N; i++) {
    let t = from + (to - from) * i / N, w = 1 - .15 * t;
    let c = .48 * t * t;
    let point = Math.max(.004, Math.min(1, (1 - t) / .085));
    let shift = (1 - point) * - .28;
    let y = t - .5;
    let shape = [[-.50, .18], [-.45, .48], [.18, .42], [.50, 0], [.18, -.42], [-.45, -.48], [-.50, -.18]];
    rings.push(shape.map(([x, z]) => [x * w * point + c + shift, y, z * Math.sqrt(point) * w]));
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < 7; j++) {
    let k = (j + 1) % 7;
    addQuad(j === 2 || j === 3 ? edge: o, rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]);
  }
  return [createMesh(o), createMesh(edge)]
}
const SP = sphere(), CY = cylinder(), CO = cylinder(14, .5, 0), BX = cube(), BL = blade();
const breakFractions = [.2, .35, .5, .65, .8], splitMeshes = breakFractions.map(f => [blade(0, f), blade(f, 1)]);
let lastMesh = null;
function drawMesh(m, M, c, mat = 0) {
  if (lastMesh !== m) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12);
    lastMesh = m
  }
  gl.uniformMatrix4fv(U.M, false, M);
  gl.uniform3fv(U.Color, c);
  gl.uniform1f(U.Mat, mat);
  gl.drawArrays(gl.TRIANGLES, 0, m.count)
}
function shape(m, p, s, c, mat = 0, rx = 0, ry = 0, rz = 0) {
  drawMesh(m, modelMatrix(p, s, rx, ry, rz), c, mat)
}
function drawRod(m, a, b, w, d, c, mat = 0, plane) {
  drawMesh(m, axisMatrix(a, b, [w, 1, d], plane), c, mat)
}
const iron = [.075, .082, .085], black = [.035, .038, .04], gold = [.60, .39, .13], red = [.23, .055, .035], leather = [.085, .060, .043], steel = [.65, .69, .72], skin = [.55, .35, .25];
let seed = 852;
function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296
}
const GU = cylinder(96), GR = cylinder(64), HA = cylinder(48, .48, .50);
function paintSword(hilt, dir, plane, from = 0, to = 1, handle = true) {
  const c = fallback, xx = normalizeVector(cross(dir, plane || [0, 0, 1])), zz = cross(xx, dir), P = (l, x = 0, z = 0) => project(add(add(add(hilt, mul(dir, l)), mul(xx, x)), mul(zz, z)));
  const path = (pts) => {
    c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(...p): c.moveTo(...p));
    c.closePath()
  };
  const strip = (a, b, w0, w1, colors) => {
    let l = P(a, -w0 / 2), r = P(a, w0 / 2), l2 = P(b, -w1 / 2), r2 = P(b, w1 / 2);
    let g = c.createLinearGradient(...l, ...r);
    colors.forEach(([o, v]) => g.addColorStop(o, v));
    path([l, l2, r2, r]);
    c.fillStyle = g;
    c.fill();
  };
  const ellipse = (l, rad, thickness, colors) => {
    let pts = [];
    for (let j = 0; j < 64; j++) {
      let a = j * Math.PI / 32;
      pts.push(P(l, Math.cos(a) * rad, Math.sin(a) * rad * .91))
    }
    let top = P(l, -rad), bottom = P(l, rad);
    let g = c.createLinearGradient(...top, ...bottom);
    colors.forEach(([o, v]) => g.addColorStop(o, v));
    path(pts);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = '#211a14';
    c.lineWidth = .6;
    c.stroke();
  };
  if (handle) {
    strip(-.28, -.012, .033, .033, [[0, '#10100f'], [.25, '#36332d'], [.6, '#252423'], [1, '#10100e']]);
    for (let i = 0; i < 8; i++) {
      let l = -.25 + i * .031;
      path([P(l, 0), P(l + .014, -.009), P(l + .028, 0), P(l + .014, .009)]);
      c.fillStyle = '#a6a08c';
      c.fill();
      c.strokeStyle = '#35322b';
      c.lineWidth = 1;
      c.stroke();
    }
    strip(-.28, -.265, .035, .034, [[0, '#24221d'], [.45, '#776b54'], [1, '#29251e']]);
    ellipse(-.008, .040, .015, [[0, '#161715'], [.3, '#736a58'], [.5, '#332c22'], [1, '#211e18']]);
    ellipse(.006, .039, .01, [[0, '#514b3e'], [.3, '#2d2a24'], [.7, '#5d5140'], [1, '#141511']]);
    strip(.008, .044, .034, .031, [[0, '#6a4926'], [.24, '#caa86c'], [.58, '#80613a'], [.8, '#e3bc78'], [1, '#79572b']]);
  }
  let l = [], r = [], ridge = [];
  for (let i = 0; i <= 42; i++) {
    let t = from + (to - from) * i / 42, y = .043 + .732 * t, cur = .015 * t * t, w = .032 * (1 - .15 * t) * Math.min(1, Math.max(.01, (1 - t) / .085));
    l.push(P(y, cur - w * .5));
    r.push(P(y, cur + w * .5));
    ridge.push(P(y, cur + w * .18))
  }
  let g = c.createLinearGradient(...l[0], ...r[0]);
  [[0, '#4c5353'], [.16, '#bfc5c3'], [.42, '#6c777b'], [.70, '#a7afb0'], [.79, '#d2d5d3'], [.93, '#f4f1e8'], [1, '#90989a']].forEach(([o, v]) => g.addColorStop(o, v));
  path([...l, ...r.slice().reverse()]);
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  c.lineWidth = .35;
  for (let i = 0; i < 34; i++) {
    let x = (i / 33 - .5) * .031;
    let a = P(.045, x), b = P(.71, x + .013);
    c.strokeStyle = i % 3 === 0 ? '#ffffff21': '#20293019';
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  }
  c.beginPath();
  ridge.forEach((p, i) => i ? c.lineTo(...p): c.moveTo(...p));
  c.strokeStyle = '#e1e5df80';
  c.lineWidth = .7;
  c.stroke();
  c.restore();
}
function drawSword(hilt, dir, player, plane, part = null) {
  const handle = !part || part.side === 0;
  if (fallback) {
    paintSword(hilt, dir, plane, part && part.side === 1 ? breakFractions[part.index]: 0, part && part.side === 0 ? breakFractions[part.index]: 1, handle);
    return;
  }
  let grip = add(hilt, mul(dir, -.265));
  let cap = add(grip, mul(dir, -.014));
  let p = (q) => add(hilt, mul(dir, q));
  if (handle) {
    drawRod(GR, grip, p(-.012), .032, .024, black, 2, plane);
    drawRod(GR, cap, grip, .035, .027, iron, 0, plane);
    drawRod(GR, p(-.022), p(-.007), .036, .028, iron, 0, plane);
    // 切羽・鍔・鎺は柄と同じ軸に置く。
    drawRod(GU, p(-.008), p(.008), .077, .071, iron, 0, plane);
    drawRod(GU, p(-.006), p(.006), .080, .074, iron, 0, plane);
    drawRod(GU, p(-.011), p(-.007), .041, .031, gold, 3, plane);
    drawRod(GU, p(.007), p(.011), .040, .030, gold, 3, plane);
    drawRod(HA, p(.010), p(.044), .033, .015, gold, 3, plane);
  }
  let base = p(.043), tip = p(.775);
  let m = axisMatrix(base, tip, [.032, 1, .0065], plane);
  const bm = part ? splitMeshes[part.index][part.side]: BL;
  drawMesh(bm[0], m, steel, 1);
  drawMesh(bm[1], m, steel, 5);
}
