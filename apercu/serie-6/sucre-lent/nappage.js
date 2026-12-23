// Le nappage : un film épais simulé (hauteur, pente, viscosité) qui coule sur toute la page, contourne les assiettes et s'écoule des lettres.
(function (g) {
  const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
  // pose des reliefs : lettres et assiettes, dans deux textures (couleur, puis hauteur / dévoilé / nature / masque)
  const VP = `#version 300 es
in vec2 a;out vec2 t;uniform vec4 B;uniform vec2 V;uniform float A;void main(){vec2 p=a*.5+.5;t=vec2(p.x,p.y);vec2 q=(p-.5)*B.zw;float c=cos(A),s=sin(A);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+B.xy+B.zw*.5;gl_Position=vec4(q.x/V.x*2.-1.,1.-q.y/V.y*2.,0.,1.);}`;
  const FP = `#version 300 es
precision highp float;in vec2 t;uniform sampler2D T;uniform float K,H,U,G,O;uniform float px;layout(location=0) out vec4 c0;layout(location=1) out vec4 c1;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float m;vec3 c=vec3(0.);if(K>.5){float d=length(t-.5)*2.;m=1.-smoothstep(1.-px*2.,1.,d);c=texture(T,t).rgb;}else m=texture(T,t).r;m*=O;
float l=t.y*.7+n(vec2(t.x*G,t.y*2.))*.3;float u=smoothstep(l,l+.16,U*1.18);c0=vec4(c,m);c1=vec4(H,u,K,m);}`;
  // un pas de coulée
  const FS = `#version 300 es
precision highp float;uniform sampler2D H,B;uniform vec2 N,D;uniform float g,Pk,E,Rx,Dr,S,H0,Kc,Z,Vm;uniform vec4 L;uniform vec2 Lr;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float mob(float h){return h*h*(.25+h)*.4;}
vec2 hc(vec2 u){return vec2(texture(H,u+D).r,texture(H,u).g*Z);}
float b(vec2 u){return texture(B,u).r;}
float fl(vec2 a,vec2 c,float sa,float sc,float gr,float v){float ds=sa-sc,w=gr>0.||ds>0.?a.x:c.x,M=mob(w);return clamp(M*gr*v+min(M*Pk,.11)*ds,-.23*c.x,.23*a.x);}
void main(){vec2 e=1./N,u=gl_FragCoord.xy*e,X=vec2(e.x,0.),Y=vec2(0.,e.y);vec2 p=hc(u),d=hc(u-Y),t=hc(u+Y),l=hc(u-X),r=hc(u+X);vec4 q=texture(B,u);
float sp=p.x+q.r,sd=d.x+b(u-Y),st=t.x+b(u+Y),sl=l.x+b(u-X),sr=r.x+b(u+X);vec2 w=u*N*.045+S;float vd=mix(1.,.55+.9*n(w-vec2(0.,.0225)),Vm),vt=mix(1.,.55+.9*n(w+vec2(0.,.0225)),Vm);
if(u.y+e.y>1.){t=vec2(E*(.6+.8*n(vec2(u.x*N.x*.05+S,S))),1.);st=sp;}if(u.y-e.y<0.){d=p;sd=sp;}if(u.x-e.x<0.){l=p;sl=sp;}if(u.x+e.x>1.){r=p;sr=sp;}
float ft=fl(t,p,st,sp,g,vt),fd=fl(p,d,sp,sd,g,vd),fg=fl(l,p,sl,sp,0.,1.),fr=fl(p,r,sp,sr,0.,1.);
float h=p.x+ft-fd+fg-fr,c=p.x*p.y+ft*(ft>0.?t.y:p.y)-fd*(fd>0.?p.y:d.y)+fg*(fg>0.?l.y:p.y)-fr*(fr>0.?p.y:r.y);
h=max(h,.0005);c=clamp(c/h,0.,1.);float m=q.a;h+=(mix(H0,.0,m)-h)*mix(Rx,Dr,m);c+=(1.-c)*Kc;
if(Lr.y>0.){vec2 P=u*N,a=L.xy,v=L.zw-L.xy;float k=clamp(dot(P-a,v)/max(dot(v,v),1e-3),0.,1.),x=length(P-a-v*k)/Lr.x;h*=1.-Lr.y*exp(-x*x*1.6);h+=Lr.y*.5*exp(-(x-1.55)*(x-1.55)*4.)*(1.-m);}
o=vec4(clamp(h,.0005,2.3),c,0.,1.);}`;
  // surface lissée et sa pente
  const FL = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D H,B;uniform vec2 N;out vec4 o;
vec4 bi(sampler2D s,vec2 u){vec2 q=u*N-.5,f=fract(q);q-=f;vec2 a=f*f,b=a*f,w0=(1.-3.*f+3.*a-b)/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3;vec2 p0=(q-.5+w1/g0)/N,p1=(q+1.5+w3/g1)/N;return g0.y*(g0.x*texture(s,p0)+g1.x*texture(s,vec2(p1.x,p0.y)))+g1.y*(g0.x*texture(s,vec2(p0.x,p1.y))+g1.x*texture(s,p1));}
float s0(vec2 u){vec2 e=3.2/N;return bi(H,u).r+bi(B,u).r*.62+(texture(B,u+vec2(e.x,0.)).r+texture(B,u-vec2(e.x,0.)).r+texture(B,u+vec2(0.,e.y)).r+texture(B,u-vec2(0.,e.y)).r)*.11;}
void main(){vec2 e=.75/N;vec4 h=bi(H,v);float x=h.r+bi(B,v).r;o=vec4(x,(s0(v+vec2(e.x,0.))-s0(v-vec2(e.x,0.)))/1.5,(s0(v+vec2(0.,e.y))-s0(v-vec2(0.,e.y)))/1.5,h.g);}`;
  const FF = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D Z,P,Q;uniform vec2 R;uniform vec3 aA,aB,fA,fB,iA,iB,so;uniform float br;out vec4 o;
float bx(vec2 p,vec2 c,vec2 d,float s){vec2 q=abs(p-c)-d;return (1.-smoothstep(-s,s,q.x))*(1.-smoothstep(-s,s,q.y));}
float env(vec2 r){return bx(r,vec2(-.42,.44),vec2(.24,.2),.07)*1.05+bx(r,vec2(.16,.52),vec2(.2,.15),.07)*.75+bx(r,vec2(.62,-.05),vec2(.07,.5),.1)*.34+bx(r,vec2(-.05,-.6),vec2(.7,.14),.16)*.2;}
void main(){vec4 z=texture(Z,v),p=texture(P,v),q=texture(Q,v);vec2 e=1.4/R;float m=q.a;vec2 k=vec2(texture(Q,v+vec2(e.x,0.)).a-texture(Q,v-vec2(e.x,0.)).a,texture(Q,v+vec2(0.,e.y)).a-texture(Q,v-vec2(0.,e.y)).a);
float w1=1./max(m,.001),T0=max(z.x,0.),T=max(z.x-q.r*w1*1.03,0.);T*=1.-min(q.g*w1,1.)*.965;float c=smoothstep(.28,.62,z.w);vec3 A=mix(aA,aB,c),F=mix(fA,fB,c),I=mix(iA,iB,c);
vec2 gr=z.yz*(1.-m*.35)+k*.24*(1.-q.b*w1);vec3 N=normalize(vec3(-gr*3.1,1.));vec2 r=vec2(2.*N.z*N.x,2.*N.z*N.y);
float df=.5+.5*dot(N,normalize(vec3(-.42,.62,.66)));vec3 pi=I*(1.-q.b*w1)*(.8+.27*df)+p.rgb*w1,a0=exp(-A*T0),a=exp(-A*T),fi=F*(.45+.72*df);
float we=mix(smoothstep(.015,.3,T0),smoothstep(.015,.3,T),m);vec3 co=mix(so*a0+fi*(1.-a0),pi*a+fi*(1.-a),m);float fr=.55+.45*pow(1.-N.z,1.2);float sp=env(r)*fr;
co+=sp*br*mix(.1,1.,we)*mix(vec3(1.,.9,.79),F*3.+.3,.3);co+=F*.22*smoothstep(-.2,1.,r.y)*we;
float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);co+=(d-.5)/255.*1.6;o=vec4(co,1.);}`;
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), lin = (c) => c;
  class Nappage {
    constructor(cv, o) {
      this.cv = cv; this.o = Object.assign({ dpr: 1.5, cel: 5, sol: '#a3968a' }, o); this.C = {}; for (const k in o.couleurs) { const c = o.couleurs[k]; this.C[k] = { f: rvb(c.f), a: rvb(c.v).map((x) => 5.5 - Math.log(Math.max(x, .004)) * 7), i: rvb(c.e) }; }
      this.L = []; this.a = this.b = o.depart; this.file = null; this.tv = -1; this.eveil = 0; this.S = 3.7; this.cur = null; this.der = null; this.pointe = 0; this.k = 1; this.h0 = .62; this.raz = 1.5; this.t = 0; this.fr = 0; this.lent = 0;
      const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return; this.ok = this.monte();
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; this.o.perdu && this.o.perdu(); });
    }
    monte() {
      const gl = this.gl; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return false; gl.getExtension('OES_texture_float_linear');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
      const pr = (v, f) => { const a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); if (!a || !b) return null; const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const x = gl.getActiveUniform(p, i).name; u[x] = gl.getUniformLocation(p, x); } return { p, u }; };
      this.P = { pose: pr(VP, FP), pas: pr(VS, FS), lisse: pr(VS, FL), fin: pr(VS, FF) }; if (Object.values(this.P).some((x) => !x)) return false;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      return this.taille(1);
    }
    cible(w, h, f, n = 1) {
      const gl = this.gl, F = gl.createFramebuffer(), T = []; gl.bindFramebuffer(gl.FRAMEBUFFER, F);
      for (let i = 0; i < n; i++) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); f ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); T.push(t); }
      gl.drawBuffers(T.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { F, T, w, h, ok };
    }
    jette(c) { if (!c) return; const gl = this.gl; gl.deleteFramebuffer(c.F); c.T.forEach((t) => gl.deleteTexture(t)); }
    taille(force) {
      const gl = this.gl, w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight, k = Math.min(devicePixelRatio || 1, this.o.dpr) * this.k, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); if (!force && W === this.cv.width && H === this.cv.height) return true;
      this.w = w; this.h = h; this.cv.width = W; this.cv.height = H; const n = Math.max(24, Math.round(w / this.o.cel)), m = Math.max(24, Math.round(h / this.o.cel)); this.nx = n; this.ny = m;
      [this.R, this.Rs, this.A, this.B, this.Z].forEach((c) => this.jette(c)); this.R = this.cible(W, H, 0, 2); this.Rs = this.cible(n, m, 1, 2); this.A = this.cible(n, m, 1); this.B = this.cible(n, m, 1); this.Z = this.cible(Math.round(n * 2), Math.round(m * 2), 1);
      if (!this.R.ok || !this.Rs.ok || !this.A.ok || !this.Z.ok) return false; gl.bindFramebuffer(gl.FRAMEBUFFER, this.A.F); gl.clearColor(this.raz, this.tv >= 0 ? .5 : 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); this.raz = this.h0; this.sale = 1; this.cale = force ? 0 : 1; this.reveille(1200); return true;
    }
    // une texture par relief ; les lettres sont dessinées à la place exacte du texte de la page
    texte(it) {
      const gl = this.gl, el = it.el, z = el.getBoundingClientRect(), s = getComputedStyle(el), px = parseFloat(s.fontSize), pad = Math.ceil(px * .16) + 4, q = Math.min(2, (devicePixelRatio || 1) * 1.5, 4000 / (z.width + 80)), M = document.createElement('canvas'); it.pad = pad; M.width = Math.ceil((z.width + pad * 2) * q); M.height = Math.ceil((z.height + pad * 2) * q); if (M.width < 4 || M.height < 4) return false;
      const c = M.getContext('2d'); c.scale(q, q); c.fillStyle = '#fff'; c.font = `${s.fontWeight} ${px}px ${s.fontFamily}`; if ('letterSpacing' in c) c.letterSpacing = s.letterSpacing; if ('fontKerning' in c) c.fontKerning = 'normal'; c.textBaseline = 'alphabetic'; const m = c.measureText('H'), as = m.fontBoundingBoxAscent, de = m.fontBoundingBoxDescent, W = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(); let n;
      while ((n = W.nextNode())) { const t = n.textContent; let i = 0; while (i < t.length) { while (i < t.length && /[ \n\t]/.test(t[i])) i++; let j = i; while (j < t.length && !/[ \n\t]/.test(t[j])) j++; if (j > i) { r.setStart(n, i); r.setEnd(n, j); const R = r.getClientRects(); if (R.length === 1) { const b = R[0]; c.fillText(t.slice(i, j), b.left - z.left + pad, b.top - z.top + pad + (b.height - as - de) / 2 + as); } else { for (let k = i; k < j; k++) { r.setStart(n, k); r.setEnd(n, k + 1); const b = r.getBoundingClientRect(); c.fillText(t[k], b.left - z.left + pad, b.top - z.top + pad + (b.height - as - de) / 2 + as); } } } i = j; } }
      it.t = it.t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, it.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M); this.fil(); it.H = Math.min(.95, .17 + px * .0026); it.prete = true; return true;
    }
    fil() { const gl = this.gl; gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    image(it) { const gl = this.gl, i = it.img; it.t = it.t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, it.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); this.fil(); it.prete = true; }
    lache(it) { if (it.t) { this.gl.deleteTexture(it.t); it.t = null; } it.prete = false; }
    ajoute(it) { it = Object.assign({ u: 0, r: 0, o: 1, H: it.type === 'texte' ? .95 : 1.25 }, it); this.L.push(it); return it; }
    reveille(ms = 1600) { this.eveil = Math.max(this.eveil, this.t + ms); }
    get dort() { return this.tv < 0 && this.t > this.eveil; }
    verse(k) { if (!this.C[k]) return; if (this.tv >= 0) { this.file = k === this.b ? null : k; return; } if (k === this.a) return; this.b = k; this.tv = 0; this.S = Math.random() * 40; this.reveille(4200); this.o.change && this.o.change(k, this.duree); }
    onde(ms) { this.tOnde = this.t + ms; this.reveille(ms + 3000); }
    get duree() { return 1500; }
    curseur(x, y) { const n = this.t; if (this.cur && n - this.pointe < 120) this.der = this.der || this.cur; else this.der = [x, y]; this.cur = [x, y]; this.pointe = n; this.reveille(2600); }
    passe(p, c, z) { const gl = this.gl; gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, c ? c.F : null); gl.viewport(0, 0, c ? c.w : this.cv.width, c ? c.h : this.cv.height); let i = 0; for (const n in z) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, z[n]); gl.uniform1i(p.u[n], i); i++; } return p.u; }
    // dessine les reliefs visibles ; renvoie vrai si quelque chose a bougé
    reliefs(force) {
      const gl = this.gl, V = []; let cle = ''; for (const it of this.L) { if (it.o <= 0) continue; const z = it.el.getBoundingClientRect(); if (z.bottom < -60 || z.top > this.h + 60 || z.right < -60 || z.left > this.w + 60 || !z.width) { it.vu = false; continue; } it.vu = true; if (!it.prete) { it.charge && it.charge(it); continue; } let b; if (it.type === 'texte') b = [z.left - it.pad, z.top - it.pad, z.width + it.pad * 2, z.height + it.pad * 2]; else { const d = it.el.offsetWidth * (it.e || 1), cx = z.left + z.width / 2, cy = z.top + z.height / 2; b = [cx - d / 2, cy - d / 2, d, d]; } V.push([it, b]); cle += `${b[0].toFixed(1)},${b[1].toFixed(1)},${b[2].toFixed(1)},${it.r.toFixed(4)},${it.u.toFixed(3)},${it.o.toFixed(2)};`; }
      if (!force && cle === this.cle) return false; this.cle = cle; const p = this.P.pose; gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const c of [this.R, this.Rs]) { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, c.F); gl.viewport(0, 0, c.w, c.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(p.u.T, 0); gl.uniform2f(p.u.V, this.w, this.h); for (const [it, b] of V) { gl.bindTexture(gl.TEXTURE_2D, it.t); gl.uniform4f(p.u.B, ...b); gl.uniform1f(p.u.A, it.type === 'texte' ? 0 : it.r); gl.uniform1f(p.u.K, it.type === 'texte' ? 0 : 1); gl.uniform1f(p.u.H, it.H); gl.uniform1f(p.u.U, it.u); gl.uniform1f(p.u.O, it.o); gl.uniform1f(p.u.G, Math.max(4, b[2] / 60)); gl.uniform1f(p.u.px, 1.5 / b[2] * (c === this.Rs ? this.o.cel : 1)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      gl.disable(gl.BLEND); return true;
    }
    avance(dt, dy) {
      this.t += dt; const gl = this.gl, n = this.t, bouge = this.reliefs(this.sale); if (bouge) this.reveille(1500); if (Math.abs(dy) > .01) this.reveille(1500); this.sale = 0; if (this.dort) return false;
      let g0 = .012, E = this.h0, V = .25, kc = 0, z = 1, rx = .006, pas = 3; const coule = this.tv >= 0;
      if (coule) { const v = this.ny / 180; g0 = .115; pas = Math.round(14 * Math.max(.7, v)); this.tv += Math.min(dt, 16.7 * 32 / pas); const x = this.tv / this.duree; E = x < .8 ? 2.1 : x < 1 ? 2.1 + (this.h0 - 2.1) * (x - .8) / .2 : this.h0; V = 1; rx = x > .75 ? .004 : 0; if (x > 1) { g0 = .115 * Math.max(.08, 1 - (x - 1) * 3.2); kc = x > 1.12 ? .06 : 0; rx = .012; } if (x > 1.42) { this.a = this.b; this.tv = -1; z = 0; this.reveille(3000); } }
      else if (this.tOnde && n < this.tOnde) { g0 = .115; E = 1.8; V = 1; pas = 12; rx = .002; }
      if (!coule && !(this.tOnde && n < this.tOnde)) rx = 1 - Math.exp(-dt / 650 / Math.max(1, Math.min(32, Math.round(pas * dt / 16.7)))); if (this.cale) { rx = 1; } const dr = this.cale ? 1 : .034; this.cale = 0; pas = Math.max(1, Math.min(32, Math.round(pas * dt / 16.7))); const p = this.P.pas; let L = [0, 0, 0, 0], l = [1, 0]; if (this.cur && n - this.pointe < 90 && this.der) { const c = this.o.cel, f = (q) => [q[0] / c, this.ny - q[1] / c], a = f(this.der), b = f(this.cur), d = Math.hypot(a[0] - b[0], a[1] - b[1]); L = [...a, ...b]; l = [this.o.cuiller || 5, Math.min(.42, .1 + d * .05)]; this.der = this.cur; }
      for (let i = 0; i < pas; i++) { const u = this.passe(p, this.B, { H: this.A.T[0], B: this.Rs.T[1] }), s = i === 0; gl.uniform2f(u.N, this.nx, this.ny); gl.uniform2f(u.D, 0, s ? -dy / this.h : 0); gl.uniform1f(u.g, g0); gl.uniform1f(u.Pk, .5); gl.uniform1f(u.E, E); gl.uniform1f(u.Rx, rx); gl.uniform1f(u.Dr, dr); gl.uniform1f(u.S, this.S); gl.uniform1f(u.H0, this.h0); gl.uniform1f(u.Kc, kc); gl.uniform1f(u.Z, s ? z : 1); gl.uniform1f(u.Vm, V); gl.uniform4f(u.L, ...L); gl.uniform2f(u.Lr, l[0], s ? l[1] : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); [this.A, this.B] = [this.B, this.A]; }
      if (z === 0 && this.file) { const k = this.file; this.file = null; this.verse(k); }
      let u = this.passe(this.P.lisse, this.Z, { H: this.A.T[0], B: this.Rs.T[1] }); gl.uniform2f(u.N, this.nx, this.ny); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      u = this.passe(this.P.fin, null, { Z: this.Z.T[0], P: this.R.T[0], Q: this.R.T[1] }); const a = this.C[this.a], b = this.C[this.b]; gl.uniform2f(u.R, this.cv.width, this.cv.height); gl.uniform3fv(u.aA, a.a); gl.uniform3fv(u.aB, b.a); gl.uniform3fv(u.fA, a.f); gl.uniform3fv(u.fB, b.f); gl.uniform3fv(u.iA, a.i); gl.uniform3fv(u.iB, b.i); gl.uniform3fv(u.so, rvb(this.o.sol)); gl.uniform1f(u.br, this.o.brille || .62); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // si l'appareil peine, on baisse la définition, jamais la page
      if (dt > 30 && !document.hidden && !this.o.fige) { if (++this.lent > 40 && this.k > .55) { this.k *= .75; this.lent = 0; this.taille(); } } else this.lent = Math.max(0, this.lent - .5);
      return true;
    }
  }
  g.Nappage = Nappage;
})(window);
