// Deux miroirs. Plongee : on traverse une suite de photos, chacune entre par la glace de la précédente (réglages dans contenu.mjs, liste « plongee »).
// Mur : une photo vue dans un mur de carreaux biseautés, qui se retournent un par un pour en montrer une autre.
(function (g) {
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), liss = (a, b, x) => { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
  const FZ = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D t0,t1,t2,tx;uniform vec4 cam,m0,m1,tr;uniform vec3 as,lo;uniform vec2 P0[20],P1[20];uniform int n0,n1;uniform vec4 g0,g1;uniform vec4 ptr;uniform float te,ex,gr,eg;uniform vec2 rs;
float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 pli(vec2 u){float k=floor(u.x),x=u.x-k;return vec2(mod(abs(k),2.)>.5?1.-x:x,u.y);}
float nuit(vec2 u,float e){float k=floor(u.x);float d=min(u.x-k,1.-u.x+k)*e;return pow(.66,min(abs(k),4.))*mix(.5,1.,smoothstep(.0008,.0045,d));}
vec3 ph(sampler2D t,vec2 u,float l){return textureLod(t,vec2(pli(u).x,u.y),l).rgb;}
#define SD(nom,P,n) vec3 nom(vec2 p,float s){float d=1e9;vec2 w0=vec2(0.);float sg=1.;p.x*=s;vec2 b=P[n-1]*vec2(s,1.);for(int i=0;i<n;i++){vec2 a=P[i]*vec2(s,1.),e=b-a,w=p-a,q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);float D=dot(q,q);if(D<d){d=D;w0=q;}bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))sg=-sg;b=a;}return vec3(-sg*sqrt(d),w0);}
SD(sd0,P0,n0)
SD(sd1,P1,n1)
vec3 verre(vec3 c,float k){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(vec3(l),c,.78)*vec3(.80,.90,.86)+vec3(.012,.018,.016),k);}
vec3 lieu(vec2 u,float b){
 vec3 c=ph(t0,u,max(0.,lo.x+b))*nuit(u,as.x);vec2 q=pli(u);vec3 d=sd0(q,as.x);float a=smoothstep(-g0.x,g0.x,d.x)*g0.z;
 if(a>.001){
  vec2 n=d.yz/max(length(d.yz),1e-5);float bz=(1.-smoothstep(g0.y*.86,g0.y,d.x))*step(0.,d.x)*step(1e-5,g0.y);
  vec2 r=q+vec2(n.x/as.x,n.y)*bz*g0.y*.9+ptr.xy*g0.w*vec2(1./as.x,1.);
  vec2 e=(r-m0.xy)*m0.zw;
  vec3 z=ph(t1,e,max(0.,lo.y+b))*nuit(e,as.y);vec2 q1=pli(e);vec3 d1=sd1(q1,as.y);float a1=smoothstep(-g1.x,g1.x,d1.x)*g1.z;
  if(a1>.001){vec2 e2=(q1-m1.xy)*m1.zw;z=mix(z,verre(ph(t2,e2,max(0.,lo.z+b)),1.),a1);}
  z=verre(z,g0.w>0.?1.:0.);
  z*=1.+bz*(.18+.5*max(0.,dot(n,normalize(vec2(-.6,-.8)+ptr.xy))));
  z+=vec3(.75,.82,.79)*(1.-smoothstep(0.,g0.y*.09,abs(d.x-g0.y*.9)))*.10*step(1e-5,g0.y);
  c=mix(c,z,a);
 }
 return c;}
void main(){
 vec2 u=cam.xy+(v-.5)*cam.zw;vec3 c=lieu(u,0.);
 if(te>.001){vec2 s=(u-tr.xy)/tr.zw;
  if(s.x>.001&&s.x<.999&&s.y>.004&&s.y<.996){
   vec2 px=1./vec2(textureSize(tx,0));float m=textureLod(tx,s,0.).r;
   float gv=smoothstep(eg-.22,eg+.02,1.-(hh(floor(s*vec2(900.,900.*tr.w/tr.z/as.x)))*.35+.65*(abs(s.x-.5)*1.5+.25*hh(floor(s*60.)))));m*=1.-gv*step(eg,.999);
   float h1=textureLod(tx,s+vec2(2.5*px.x,0.),1.5).r-textureLod(tx,s-vec2(2.5*px.x,0.),1.5).r,h2=textureLod(tx,s+vec2(0.,2.5*px.y),1.5).r-textureLod(tx,s-vec2(0.,2.5*px.y),1.5).r;
   vec2 j=(vec2(hh(gl_FragCoord.xy),hh(gl_FragCoord.yx+7.))-.5)*.006;
   if(m>.003||abs(h1)+abs(h2)>.01){
    vec3 f=lieu(u+j,5.2);float l=dot(f,vec3(.3,.59,.11));
    vec2 dl=(v-ptr.zw)*vec2(rs.x/rs.y,1.);float sp=exp(-dot(dl,dl)*9.);
    f=mix(vec3(l),f,.5)*1.35+vec3(.30,.335,.32)+sp*vec3(.20,.21,.20);
    float br=dot(vec2(h1,h2),normalize(vec2(.5,.9)-ptr.xy*1.2));
    c=mix(c,f,m*te*.93);c+=vec3(.9,.97,.94)*max(br,0.)*.75*te;c*=1.-max(-br,0.)*.55*te;}
  }}
 c*=ex;c+=(hh(gl_FragCoord.xy+gr)-.5)*.022;o=vec4(c,1.);}`;
  const FM = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B;uniform vec4 ca,cb;uniform vec2 N,S,org;uniform vec3 pt,L;uniform float p,bi,des,vague;uniform vec3 fond;
float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){
 vec2 g=v*N,id=floor(g),f=fract(g)-.5,ce=(id+.5)/N,T=S/N;float r=hh(id+3.1),r2=hh(id+11.7);
 vec2 dd=(ce-org)*vec2(S.x/S.y,1.);float lg=length(max(org,1.-org)*vec2(S.x/S.y,1.));float del=clamp(length(dd)/lg*.8+r*.2,0.,1.);
 float q=clamp((p-del*.58)/.42,0.,1.);q=q*q*(3.-2.*q);float th=3.14159265*q,c=cos(th),s=sin(th);
 vec2 dp=(ce-pt.xy)*vec2(S.x/S.y,1.);float pr=exp(-dot(dp,dp)*14.)*pt.z;vec2 inc=dp*pr*2.2;
 float w=max(abs(c),.012),xx=f.x/w;float dans=step(abs(xx),.5);float cote=c<0.?1.:0.;
 vec2 e=(.5-abs(vec2(xx,f.y)))*T;float m=min(e.x*w,e.y),bz=1.-smoothstep(L.z*.82,L.z,min(e.x,e.y));vec2 no=e.x<e.y?vec2(sign(xx),0.):vec2(0.,sign(f.y));
 vec2 u=(id+.5+vec2(xx,f.y))/N;u+=(vec2(r,r2)-.5)*des+inc*.05*bi;u-=no*bz*bi*L.z*1.3/S;u.x+=s*.16*(cote>.5?-1.:1.);
 vec3 a=textureLod(A,ca.xy+u*ca.zw,L.x+vague*5.5).rgb,b=textureLod(B,cb.xy+u*cb.zw,L.y).rgb;float la=dot(a,vec3(.3,.59,.11));a=mix(a,vec3(la)*vec3(.62,.72,.68)+vec3(.05,.065,.06),vague);
 vec3 k=mix(a,b,cote);
 float lu=dot(no,normalize(vec2(-.55,-.8)+inc*2.));k*=1.+bz*bi*lu*.34;k+=bz*bi*max(lu,0.)*.05;
 k*=1.+(r-.5)*.10*bi+pr*.16*bi;k*=mix(1.,.5,s*s);k+=vec3(.72,.80,.77)*pow(max(0.,1.-abs(q-.30-r*.1)*7.),2.)*.42*step(.001,q)*step(q,.999);
 float jo=smoothstep(0.,1.4,m);k=mix(fond,k,dans*mix(1.,jo,max(bi,s)));o=vec4(k,1.);}`;

  const outil = (cv, F, opt) => {
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', ...opt }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const U = {}; const u = (n) => (n in U ? U[n] : (U[n] = gl.getUniformLocation(P, n)));
    const tex = (im, un) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + (un || 7)); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); return t; };
    return { gl, u, tex, lie: (t, i, n) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(n), i); }, trace: () => gl.drawArrays(gl.TRIANGLES, 0, 3) };
  };
  const image = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}).then(() => ok(i)) : ok(i)); i.onerror = non; i.src = src; });

  // ---- la plongée ----
  class Plongee {
    constructor(cv, E, o) { this.cv = cv; this.E = E; this.o = o; this.W = outil(cv, FZ); if (!this.W) throw Error('webgl'); this.t = []; this.ptr = { x: 0, y: 0, tx: 0, ty: 0, vx: .5, vy: .3, wx: .5, wy: .3 }; this.g = 0; this.ex = 0; this.eg = 0; this.pas = 0; this.taille(); }
    async charge() { const f = async (i) => { const im = await image(this.o.src(this.E[i].ph)); this.t[i] = { t: this.W.tex(im), w: im.naturalWidth, a: im.naturalWidth / im.naturalHeight }; }; await f(0); await this.titre(); this.pret = 1; this.reste = (async () => { for (let i = 1; i < this.E.length; i++) await f(i).catch(() => {}); this.tout = 1; })(); }
    get haut() { return this.cw < this.ch * .95; }
    taille() { const r = this.cv.getBoundingClientRect(), d = Math.min(g.devicePixelRatio || 1, this.o.dpr || 1.75); this.cw = r.width; this.ch = r.height; const w = Math.round(r.width * d), h = Math.round(r.height * d); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } const v = this.haut; if (this.pret && v !== this.vt) this.titre(); }
    async titre() { // le nom gravé : une texture dessinée avec la police du site
      const v = this.vt = this.haut, L = v ? this.o.nom.split(' ') : [this.o.nom], W = v ? 1100 : 2400, c = document.createElement('canvas'), x = c.getContext('2d'); await document.fonts.load(`100px ${this.o.police}`, this.o.nom).catch(() => {}); x.font = `100px ${this.o.police}`; const m = L.map((l) => x.measureText(l)), w = Math.max(...m.map((k) => k.width)), fs = L.map((l, i) => (v ? 100 * (W * .96) / m[i].width : 100 * (W * .97) / w)), hs = fs.map((f) => f * (v ? .80 : .92)); c.width = W; c.height = Math.ceil(hs.reduce((a, b) => a + b, 0) + fs[0] * .06); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; let y = 0; L.forEach((l, i) => { x.font = `${fs[i]}px ${this.o.police}`; y += hs[i]; x.fillText(l, W / 2, y - fs[i] * .03); }); this.tx = this.W.tex(c); this.ta = c.width / c.height;
    }
    vue(i, k) { // rectangle visible au début (k=0) et à la fin (k=1) de l'étape i, en fraction de la photo : centre, largeur, hauteur
      const e = this.E[i], a = this.t[i].a, s = this.cw / this.ch, v = this.haut, r = k ? e.fin : v && e.dv ? e.dv : e.deb; let h, w;
      if (k) { const [x0, y0, x1, y1] = r; w = x1 - x0; h = w * a / s; if (h > y1 - y0) { h = y1 - y0; w = h * s / a; } return [(x0 + x1) / 2, (y0 + y1) / 2, w, h]; }
      if (e.plein) { h = 1; w = s / a; if (w > 1) { w = 1; h = a / s; } h /= r[2]; w /= r[2]; return [borne(r[0], w / 2, 1 - w / 2), borne(r[1], h / 2, 1 - h / 2), w, h]; }
      h = v ? Math.min(1, r[2] * 1.3) : r[2]; w = h * s / a; if (v && w > 1) { w = 1; h = a / s; } return [v ? borne(r[0], w / 2, 1 - w / 2) : r[0], borne(r[1], h / 2, 1 - h / 2), w, h];
    }
    dessine(pos, dt) {
      if (!this.pret) return; const n = this.E.length, G = this.W.gl, U = this.W.u, i = Math.min(n - 1, Math.floor(pos)), x = borne(pos - i), q = this.ptr, k = 1 - Math.exp(-dt * .005); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; q.vx += (q.wx - q.vx) * k; q.vy += (q.wy - q.vy) * k;
      const T = this.t, j = T[i] ? i : 0, t0 = T[j], t1 = T[j + 1], t2 = T[j + 2], e = this.E[j], C0 = this.vue(j, 0), u = i === n - 1 ? 0 : x; let C = C0, m0 = [0, 0, 1, 1], S1;
      if (e.fin) { const C1 = this.vue(j, 1), z = C0[2] * Math.pow(C1[2] / C0[2], u), y = C0[3] * Math.pow(C1[3] / C0[3], u), f = (a, b) => { const d = C0[a + 2] - C1[a + 2]; const p = (C1[a] * C0[a + 2] - C0[a] * C1[a + 2]) / d; return p - (p - C0[a]) * (a ? y : z) / C0[a + 2]; }; C = [f(0), f(1), z, y]; if (t1) { S1 = this.vue(j + 1, 0); const sx = S1[2] / C1[2], sy = S1[3] / C1[3]; m0 = [C1[0] - S1[0] / sx, C1[1] - S1[1] / sy, sx, sy]; } } else if (i === n - 1) { const s = 1 - .05 * borne(pos - i, 0, 2); C = [C0[0], C0[1], C0[2] * s, C0[3] * s]; }
      let m1 = [0, 0, 1, 1]; const e1 = this.E[j + 1]; if (t1 && t2 && e1.fin) { const D = this.vue(j + 1, 1), S2 = this.vue(j + 2, 0), sx = S2[2] / D[2], sy = S2[3] / D[3]; m1 = [D[0] - S2[0] / sx, D[1] - S2[1] / sy, sx, sy]; }
      const lod = (t, w) => Math.log2(Math.max(1, t.w * w / this.cv.width)) - .25, op = (z) => (z.op === undefined ? 1 : z.op), a0 = !t1 || !e.fin ? 0 : mix(op(e), 1, liss(.06, .52, u));
      G.viewport(0, 0, this.cv.width, this.cv.height); this.W.lie(t0.t, 0, 't0'); this.W.lie((t1 || t0).t, 1, 't1'); this.W.lie((t2 || t0).t, 2, 't2'); this.W.lie(this.tx, 3, 'tx');
      const dy = 1 - liss(0, .5, u), px = q.x * .012 * dy, py = q.y * .010 * dy; G.uniform4f(U('cam'), C[0] + px * C[2], C[1] + py * C[3], C[2], C[3]); G.uniform4fv(U('m0'), m0); G.uniform4fv(U('m1'), m1);
      G.uniform3f(U('as'), t0.a, (t1 || t0).a, (t2 || t0).a); const w1 = t1 ? C[2] * m0[2] : 1; G.uniform3f(U('lo'), lod(t0, C[2]), t1 ? lod(t1, w1) : 0, t2 ? lod(t2, w1 * m1[2]) : 0);
      const pose = (nom, nn, z) => { const p = z && z.glace ? z.glace : [[0, 0], [.001, 0], [0, .001]], F = new Float32Array(40); p.forEach((c, l) => { F[l * 2] = c[0]; F[l * 2 + 1] = c[1]; }); G.uniform2fv(U(nom + '[0]'), F); G.uniform1i(U(nn), p.length); }; pose('P0', 'n0', e); pose('P1', 'n1', e1);
      const v = 1 - liss(.55, 1, u); G.uniform4f(U('g0'), e.flou || .002, (e.bis || 0) * v, a0, v > 0 ? .03 * v + 1e-6 : 0); G.uniform4f(U('g1'), (e1 && e1.flou) || .002, 0, t1 && t2 && e1 && e1.fin ? op(e1) : 0, 0);
      G.uniform4f(U('ptr'), q.x * v, q.y * v, q.vx, q.vy); G.uniform2f(U('rs'), this.cw, this.ch); G.uniform1f(U('ex'), this.ex); G.uniform1f(U('gr'), (this.g = (this.g + 1) % 60)); G.uniform1f(U('eg'), this.eg);
      const te = j === 0 && i === 0 ? 1 - liss(.62, .92, u) : 0; if (te) { const r = this.haut ? e.nomv : e.nom, w = r[2], h = w * t0.a / this.ta; G.uniform4f(U('tr'), r[0] - w / 2, r[1] - h / 2, w, h); } G.uniform1f(U('te'), te); this.W.trace();
    }
  }

  // ---- le mur : un seul contexte WebGL, copié dans de simples toiles 2D ----
  let M = null; const textures = new Map();
  const atelier = () => { if (M !== null) return M; try { const c = document.createElement('canvas'); c.width = c.height = 16; M = outil(c, FM, { preserveDrawingBuffer: true }); if (M) { M.c = c; c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); M = false; textures.clear(); }); } else M = false; } catch (e) { M = false; } return M; };
  const texture = (im) => { const k = im.currentSrc || im.src; let t = textures.get(k); if (!t) { t = { t: M.tex(im), w: im.naturalWidth, h: im.naturalHeight, k }; textures.set(k, t); if (textures.size > 14) { const [a, b] = textures.entries().next().value; M.gl.deleteTexture(b.t); textures.delete(a); } } else { textures.delete(k); textures.set(k, t); } return t; };
  const cadre = (im, w, h) => { const s = getComputedStyle(im).objectPosition.split(' ').map((x) => parseFloat(x) / 100), a = im.naturalWidth / im.naturalHeight, b = w / h; let cw = 1, ch = 1; if (a > b) cw = b / a; else ch = a / b; const px = isNaN(s[0]) ? .5 : s[0], py = isNaN(s[1]) ? .5 : s[1]; return [(1 - cw) * px, (1 - ch) * py, cw, ch]; };
  class Mur {
    constructor(boite, o = {}) { this.b = boite; this.o = o; this.c = document.createElement('canvas'); this.c.className = 'mur-c'; this.c.setAttribute('aria-hidden', 'true'); this.x = this.c.getContext('2d'); boite.append(this.c); this.pt = [.5, .5, 0]; this.p = 0; this.bi = o.bi === undefined ? 1 : o.bi; this.vague = 0; this.org = [.5, .5]; this.taille(); }
    taille() { const w = this.b.clientWidth, h = this.b.clientHeight, d = Math.min(g.devicePixelRatio || 1, 1.6), max = 1700 / Math.max(w, h, 1); this.w = w; this.h = h; this.d = Math.min(d, Math.max(1, max)); this.c.width = Math.round(w * this.d); this.c.height = Math.round(h * this.d); const c = this.o.carreau || 120, n = Math.max(2, Math.round(w / c)); this.N = [n, Math.max(2, Math.round(h / (w / n) / (this.o.ratio || 1)))]; }
    dessine(a, b) {
      if (!atelier() || !a.naturalWidth || !b.naturalWidth || !this.c.width) return false; const { gl: G, u: U, c } = M, w = this.c.width, h = this.c.height; if (c.width < w) c.width = w; if (c.height < h) c.height = h;
      const A = texture(a), B = texture(b), ca = cadre(a, this.w, this.h), cb = cadre(b, this.w, this.h), lod = (t, z) => Math.max(0, Math.log2(Math.max(1, t.w * z[2] / w)) - .3);
      G.viewport(0, c.height - h, w, h); M.lie(A.t, 0, 'A'); M.lie(B.t, 1, 'B'); G.uniform4fv(U('ca'), ca); G.uniform4fv(U('cb'), cb); G.uniform2fv(U('N'), this.N); G.uniform2f(U('S'), this.w, this.h); G.uniform2fv(U('org'), this.org); G.uniform3fv(U('pt'), this.pt); G.uniform3f(U('L'), lod(A, ca), lod(B, cb), this.o.biseau || Math.min(11, this.w / this.N[0] * .1)); G.uniform1f(U('p'), this.p); G.uniform1f(U('bi'), this.bi); G.uniform1f(U('des'), (this.o.des === undefined ? .012 : this.o.des) * this.bi); G.uniform1f(U('vague'), this.vague); G.uniform3fv(U('fond'), this.o.fond || [.05, .065, .06]); M.trace();
      this.x.drawImage(c, 0, 0, w, h, 0, 0, w, h); return true;
    }
    ote() { this.c.parentNode && this.c.parentNode.removeChild(this.c); }
  }
  g.Glace = { Plongee, Mur, atelier, borne, liss, mix, image };
})(window);
