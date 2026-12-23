// Le ciel de L'Œil nu : 5 044 vraies étoiles, la Voie lactée, la lune et les planètes à leur place, pour une date et un point donnés.
(function () {
  const A = window.Astro, D = Math.PI / 180;
  const COULEUR = `vec3 teinte(float b){ return b<.0?mix(vec3(.66,.76,1.),vec3(.86,.91,1.),(b+.4)/.4): b<.6?mix(vec3(.9,.94,1.),vec3(1.,.97,.9),b/.6): mix(vec3(1.,.95,.86),vec3(1.,.72,.46),min((b-.6)/1.1,1.)); }`;
  const VS_E = `#version 300 es
  layout(location=0) in vec4 e; uniform mat3 R; uniform mat3 K; uniform vec2 F; uniform float dpr, T, nuit, gros; out vec4 c;
  ${COULEUR}
  void main(){ float ra=e.x*6.2831853/65535.*1., de=e.y/300.*.01745329, m=e.z/100., b=e.w/100.;
    vec3 q=vec3(cos(de)*cos(ra),cos(de)*sin(ra),sin(de)), h=R*q, v=K*h; float al=asin(clamp(h.z,-1.,1.));
    if(v.z<.02||h.z<-.12){ gl_Position=vec4(9.); gl_PointSize=0.; c=vec4(0.); return; }
    gl_Position=vec4(v.xy/v.z*F,0.,1.);
    float br=pow(10.,-.4*(m-1.)); float ext=smoothstep(-.02,.42,h.z);
    float sc=1.-(.34*(1.-ext)+.1)*(.5+.5*sin(T*(3.+fract(ra*77.)*5.)+ra*991.));
    gl_PointSize=dpr*gros*clamp(2.05+4.3*pow(br,.36),2.1,13.);
    float faint=smoothstep(6.6+1.4,1.,m); float lim=mix(smoothstep(4.4,1.6,m),1.,nuit);
    c=vec4(teinte(b), clamp(.24+1.35*pow(br,.28),0.,1.)*mix(.35,1.,ext)*sc*lim*mix(.45,1.,faint)); }`;
  const FS_E = `#version 300 es
  precision highp float; in vec4 c; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.5)*1.7; a*=smoothstep(1.,.7,d); o=vec4(c.rgb*c.a*a,1.); }`;
  const VS_Q = `#version 300 es
  layout(location=0) in vec2 p; out vec2 u; void main(){ u=p; gl_Position=vec4(p,0.,1.); }`;
  const FS_F = `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform mat3 Ri, Ki; uniform vec2 F; uniform sampler2D mw, acc, nu; uniform float T; uniform vec3 L, S; uniform float part, sa, ec; uniform vec2 px;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 d=normalize(Ki*vec3(u/F,1.)); vec3 q=Ri*d; float z=max(d.z,0.);
    float ra=atan(q.y,q.x), de=asin(clamp(q.z,-1.,1.)); float v=textureLod(mw,vec2(ra/6.2831853+.5,.5-de/3.14159265),0.).r*1.25;
    float hor=pow(1.-z,4.);
    vec3 c=mix(vec3(.028,.04,.05),vec3(.125,.14,.122),hor)+vec3(.05,.045,.03)*pow(1.-z,14.);
    float lv=part*smoothstep(-.08,.12,L.z);
    float ang=acos(clamp(dot(d,L),-1.,1.));
    v*=(1.-.82*lv); c+=(vec3(.5,.52,.56)*v+vec3(.42,.33,.23)*v*v)*mix(.35,1.,smoothstep(0.,.35,d.z));
    c+=lv*(vec3(.075,.092,.105)*(.55+.45*hor)+vec3(.5,.52,.5)*exp(-ang*9.)*.55+vec3(.6,.6,.55)*exp(-ang*42.)*.7);
    float k=smoothstep(-18.,-1.,sa); vec3 Sh=normalize(vec3(S.xy,.001)); float vers=.5+.5*dot(normalize(d.xy+1e-4),Sh.xy);
    vec3 cr=mix(vec3(.16,.24,.31),mix(vec3(.4,.38,.38),vec3(.86,.55,.38),vers),pow(1.-z,3.2)); c=mix(c,cr*(.35+.65*k),k*k);
    // la lune, agrandie deux fois, avec sa vraie phase
    float r=.0098; if(ang<r*1.2&&L.z>-.1){ vec3 e=(d-L*dot(d,L))/sin(r); float r2=dot(e,e); if(r2<1.){ vec3 n=e-L*sqrt(1.-r2); float lit=smoothstep(-.03,.12,dot(n,S)); float ta=.86+.14*sin(e.x*7.+e.y*3.)*sin(e.y*6.-e.z*5.); c=mix(c,vec3(.97,.95,.88)*ta*lit+vec3(.05,.055,.06),smoothstep(1.,.9,r2)); } }
    vec3 st=texture(acc,(u+1.)*.5).rgb*(1.-.96*k)*(1.-smoothstep(-8.,-2.,sa)); if(ang<r) st=vec3(0.);
    c+=st;
    // le jour : bleu, brume à l'horizon, soleil à sa place, nuages qui dérivent
    float J=smoothstep(-5.,8.,sa); if(J>0.){ float bas=1.-smoothstep(3.,20.,sa), as=acos(clamp(dot(d,S),-1.,1.));
      vec3 jc=mix(vec3(.77,.83,.84),vec3(.43,.60,.70),smoothstep(0.,.42,z)); jc=mix(jc,vec3(.29,.47,.60),smoothstep(.35,1.,z)); jc=mix(jc,vec3(.93,.77,.66),bas*pow(1.-z,4.)*(.35+.65*vers));
      jc+=vec3(1.,.95,.86)*(exp(-as*4.)*.12+exp(-as*16.)*.30);
      vec2 w=d.xy/(z+.2)*.2+vec2(.37+T*.0016,.21+T*.0006); float a=texture(nu,w).r*.64+texture(nu,w*3.3+.31).g*.36, b=texture(nu,w+S.xy*.018).r*.64+texture(nu,(w+S.xy*.018)*3.3+.31).g*.36;
      float cv=smoothstep(.47,.64,a)*smoothstep(-.01,.09,d.z)*.95, li=clamp(.60+(a-b)*3.6-smoothstep(.62,.8,a)*.22,0.,1.); vec3 nc=mix(vec3(.60,.67,.72),vec3(.955,.96,.945),li); nc=mix(nc,nc*vec3(1.05,.88,.78),bas*.7);
      jc=mix(jc,nc,cv); jc+=vec3(1.,.97,.9)*(smoothstep(.021,.016,as)*(1.-cv*.75)+exp(-as*30.)*.25*cv); c=mix(c,min(jc,vec3(1.)),J); }
    c*=ec; c+=(h2(gl_FragCoord.xy)-.5)/255.*1.5; o=vec4(c,1.); }`;
  // la Voie lactée détaillée est calculée une seule fois, au chargement
  const FS_B = `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform sampler2D mw;
  float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+7.1; a*=.52; } return s; }
  void main(){ float r=(u.x*.5)*6.2831853, e=-u.y*1.5707963; vec3 q=vec3(cos(e)*cos(r),cos(e)*sin(r),sin(e));
    vec3 w=normalize(q+.11*(vec3(fb(q*5.),fb(q*5.+9.),fb(q*5.+21.))-.5)); float v=textureLod(mw,vec2(atan(w.y,w.x)/6.2831853+.5,.5-asin(clamp(w.z,-1.,1.))/3.14159265),0.).r;
    float g1=fb(q*11.+3.), g2=fb(q*26.); v*=smoothstep(.12,.62,g1)*.95+.3; v*=.72+.6*g2; v+=.055*smoothstep(.02,.4,v)*(g2-.35); o=vec4(clamp(v*.8,0.,1.)); }`;
  const FS_N = `#version 300 es
  precision highp float; in vec2 u; out vec4 o;
  float h(vec2 p,float P){ p=mod(p,P); return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 x,float P){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i,P),h(i+vec2(1,0),P),f.x),mix(h(i+vec2(0,1),P),h(i+vec2(1,1),P),f.x),f.y); }
  float fb(vec2 x,float P){ float s=0.,a=.5; x*=P; for(int i=0;i<7;i++){ s+=a*n(x,P); x*=2.; P*=2.; a*=.5; } return s; }
  void main(){ vec2 p=(u+1.)*.5; o=vec4(fb(p,5.),fb(p,7.),0.,1.); }`;
  const FS_M = `#version 300 es
  precision highp float; out vec4 o; uniform vec4 col; void main(){ o=col; }`;
  const VS_L = `#version 300 es
  layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec2 s; uniform mat3 R,K; uniform vec2 F; uniform float pr; out float al;
  void main(){ float p=clamp(pr*2.2-s.y*1.2,0.,1.); vec3 q=normalize(mix(a,b,s.x>.5?mix(.07,.93,p):.07)); vec3 h=R*q, v=K*h; al=p*smoothstep(-.02,.12,h.z); if(v.z<.3) { gl_Position=vec4(9.); return; } gl_Position=vec4(v.xy/v.z*F,0.,1.); }`;
  const FS_L = `#version 300 es
  precision highp float; in float al; out vec4 o; void main(){ o=vec4(.62,.68,.62,1.)*al*.5; }`;
  const vec = (ra, de) => [Math.cos(de * D) * Math.cos(ra * D), Math.cos(de * D) * Math.sin(ra * D), Math.sin(de * D)];
  const mul = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
  const tr = (M) => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];

  window.Ciel = class {
    constructor(cv, rac) {
      this.cv = cv; this.s = { t: Date.now(), az: 160, alt: 18, fov: 60, lignes: 0, eclat: 1 }; this.pose = 0; this.marche = false; this.pret = false;
      const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) { this.non = true; return; }
      this.gl = gl; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pg = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
      this.pg = pg; this.pE = pg(VS_E, FS_E); this.pF = pg(VS_Q, FS_F); this.pM = pg(VS_Q, FS_M); this.pL = pg(VS_L, FS_L);
      this.q = gl.createVertexArray(); gl.bindVertexArray(this.q); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.taille(); addEventListener('resize', () => { this.taille(); this.une(); });
      this.charge(rac);
    }
    async charge(rac) {
      const gl = this.gl; const [bin, co, im] = await Promise.all([fetch(rac + 'med/etoiles.bin').then((r) => r.arrayBuffer()), fetch(rac + 'med/constellations.json').then((r) => r.json()), new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = rac + 'med/voie-lactee.jpg'; })]);
      const h = new Uint16Array(bin, 0, 2); this.nb = h[0]; this.nd = h[1];
      // tampon : étoiles + 4 planètes à la fin
      const n = this.nb + this.nd; const brut = new Uint8Array((n + 4) * 8); brut.set(new Uint8Array(bin, 8)); this.brut = new DataView(brut.buffer); this.oct = brut; this.n = n;
      this.cat = []; for (let i = 0; i < this.nb; i++) this.cat.push([this.brut.getUint16(i * 8, true) / 65535 * 360, this.brut.getInt16(i * 8 + 2, true) / 300, this.brut.getInt16(i * 8 + 4, true) / 100]);
      this.ve = gl.createVertexArray(); gl.bindVertexArray(this.ve); this.be = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.be); gl.bufferData(gl.ARRAY_BUFFER, brut, gl.DYNAMIC_DRAW);
      // ra non signé, le reste signé : on passe tout en flottants pour rester simple
      const f = new Float32Array((n + 4) * 4); for (let i = 0; i < n; i++) { f[i * 4] = this.brut.getUint16(i * 8, true); for (let k = 1; k < 4; k++) f[i * 4 + k] = this.brut.getInt16(i * 8 + k * 2, true); } this.f = f; gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      this.co = co.map((c) => ({ n: c.n.replace(/\u2005/g, ' '), v: vec(c.c[0], c.c[1]) }));
      const L = []; co.forEach((c, i) => { const r = ((i * 37) % 34) / 34; c.l.forEach((sg) => { for (let k = 1; k < sg.length; k++) { const a = vec(...sg[k - 1]), z = vec(...sg[k]); L.push(...a, ...z, 0, r, ...a, ...z, 1, r); } }); }); this.nl = L.length / 8;
      this.vl = gl.createVertexArray(); gl.bindVertexArray(this.vl); const bl = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bl); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, z, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, z, gl.FLOAT, false, 32, o); });
      this.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const W = 4096, B = gl.createTexture(), fb = gl.createFramebuffer(), pB = this.pg(VS_Q, FS_B); gl.bindTexture(gl.TEXTURE_2D, B); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, W / 2, 0, gl.RED, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, B, 0);
      gl.viewport(0, 0, W, W / 2); gl.disable(gl.BLEND); gl.useProgram(pB.p); gl.bindVertexArray(this.q); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.uniform1i(pB.u.mw, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(this.tx); this.tx = B;
      const pc = document.createElement('canvas'); pc.width = 128; pc.height = 64; const px = pc.getContext('2d'); px.drawImage(im, 0, 0, 128, 64); this.lum = px.getImageData(0, 0, 128, 64).data;
      const Nw = 1024, tn = gl.createTexture(), fn = gl.createFramebuffer(), pN = this.pg(VS_Q, FS_N); gl.bindTexture(gl.TEXTURE_2D, tn); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, Nw, Nw, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fn); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tn, 0); gl.viewport(0, 0, Nw, Nw); gl.useProgram(pN.p); gl.bindVertexArray(this.q); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fn); gl.bindTexture(gl.TEXTURE_2D, tn); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.tn = tn;
      this.pret = true; this.efface = true; this.une(); this.cv.classList.add('pret'); this.quand && this.quand();
    }
    taille() {
      const gl = this.gl, w = innerWidth, h = this.cv.clientHeight || innerHeight; this.dpr = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.6, this.max || 9); this.w = w; this.h = h;
      this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); if (this.fb) { gl.deleteFramebuffer(this.fb); gl.deleteTexture(this.ta); }
      this.ta = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.ta); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.cv.width, this.cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.ta, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.efface = true;
    }
    matrices() {
      const s = this.s, t = new Date(s.t), th = A.tsl(t) * D, f = A.LAT * D, S = Math.sin, C = Math.cos;
      // lignes : est, nord, haut ; matrices rangées par colonnes
      const E = [-S(th), C(th), 0], N = [-S(f) * C(th), -S(f) * S(th), C(f)], U = [C(f) * C(th), C(f) * S(th), S(f)];
      this.R = [E[0], N[0], U[0], E[1], N[1], U[1], E[2], N[2], U[2]];
      const az = s.az * D, al = s.alt * D, r = [C(az), -S(az), 0], fw = [S(az) * C(al), C(az) * C(al), S(al)], up = [-S(az) * S(al), -C(az) * S(al), C(al)];
      this.K = [r[0], up[0], fw[0], r[1], up[1], fw[1], r[2], up[2], fw[2]]; const k = 1 / Math.tan(s.fov * D / 2); this.F = [k * this.h / this.w, k];
      const so = A.soleil(t), lu = A.lune(t); this.sa = A.alt(so.eq, t); this.S = mul(this.R, vec(...so.eq)); this.L = mul(this.R, vec(...lu.eq)); this.part = lu.part;
      this.pl = A.planetes(t); const mg = { Vénus: -4.1, Mars: .4, Jupiter: -2.3, Saturne: .7 }, bv = { Vénus: .5, Mars: 1.5, Jupiter: .75, Saturne: .9 };
      this.pl.forEach((p, i) => { const o = (this.n + i) * 4; this.f[o] = p.eq[0] / 360 * 65535; this.f[o + 1] = p.eq[1] * 300; this.f[o + 2] = mg[p.n] * 100; this.f[o + 3] = bv[p.n] * 100; });
    }
    ecran(v) { const h = mul(this.R, v), c = mul(this.K, h); if (c[2] < .05) return null; return { x: (c[0] / c[2] * this.F[0] + 1) / 2 * this.w, y: (1 - c[1] / c[2] * this.F[1]) / 2 * this.h, h: h[2] }; }
    dessine(ms) {
      const gl = this.gl, s = this.s; if (!this.pret) return; const v = Math.abs(s.t - (this.tp || s.t)); this.tp = s.t; this.pose = v > 4e4 ? 1 : Math.max(0, this.pose - .02);
      this.matrices(); const set = (p, o) => { gl.useProgram(p.p); for (const k in o) { const x = o[k], u = p.u[k]; if (u === undefined) continue; if (x.length === 9) gl.uniformMatrix3fv(u, false, x); else if (x.length === 4) gl.uniform4fv(u, x); else if (x.length === 3) gl.uniform3fv(u, x); else if (x.length === 2) gl.uniform2fv(u, x); else gl.uniform1f(u, x); } };
      gl.viewport(0, 0, this.cv.width, this.cv.height); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      if (this.efface > 0 || !this.pose) { gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); this.efface = false; }
      else { gl.enable(gl.BLEND); gl.bindVertexArray(this.q); const f = this.garde ? .996 : .90 + .07 * this.pose; gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); set(this.pM, { col: [f, f, f, 1] }); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!this.garde) { gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.blendFunc(gl.ONE, gl.ONE); set(this.pM, { col: [.006, .006, .006, 0] }); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
      gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(this.ve); gl.bindBuffer(gl.ARRAY_BUFFER, this.be); gl.bufferSubData(gl.ARRAY_BUFFER, this.n * 16, this.f, this.n * 4, 16);
      const voile = 1 - Math.min(1, this.part * Math.max(0, Math.min(1, (this.L[2] + .05) * 4)) * .9); set(this.pE, { R: this.R, K: this.K, F: this.F, dpr: this.dpr, T: ms / 1000, nuit: voile, gros: this.w < 700 ? .92 : 1 });
      const m = this.pose ? this.nb : this.n; gl.drawArrays(gl.POINTS, 0, m); gl.drawArrays(gl.POINTS, this.n, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.bindVertexArray(this.q); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ta); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tn);
      set(this.pF, { Ri: tr(this.R), Ki: tr(this.K), F: this.F, L: this.L, S: this.S, part: this.part, sa: this.sa, ec: s.eclat, T: ms / 1000 }); gl.uniform1i(this.pF.u.nu, 2); gl.uniform1i(this.pF.u.mw, 0); gl.uniform1i(this.pF.u.acc, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
      if (s.lignes > .01) { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(this.vl); set(this.pL, { R: this.R, K: this.K, F: this.F, pr: s.lignes }); gl.drawArrays(gl.LINES, 0, this.nl); gl.disable(gl.BLEND); }
      this.apres && this.apres();
    }
    une() { if (this.pret && !this.marche) requestAnimationFrame((t) => this.dessine(t)); }
    va() { if (this.marche || this.non) return; this.marche = true; let k = 0, av = 0, lent = 0; const f = (t) => { if (!this.marche) return; requestAnimationFrame(f); const s = this.s, cle = s.t + s.az * 7 + s.alt * 31 + s.fov * 3 + s.lignes; const bouge = cle !== this.cle || this.pose > 0; this.cle = cle; if (!bouge && k++ % 2) return; const d = t - av; av = t; if (d > 45 && d < 400) { if (++lent > 24 && this.dpr > .8) { this.max = Math.max(.75, this.dpr * .72); this.taille(); lent = 0; } } else lent = Math.max(0, lent - 1); this.dessine(t); }; requestAnimationFrame(f); }
    stop() { this.marche = false; }
    azSoleil(t) { const e = A.soleil(t).eq, th = A.tsl(t) * D, f = A.LAT * D, q = vec(...e), x = -Math.sin(th) * q[0] + Math.cos(th) * q[1], y = -Math.sin(f) * Math.cos(th) * q[0] - Math.sin(f) * Math.sin(th) * q[1] + Math.cos(f) * q[2]; return (Math.atan2(x, y) / D + 360) % 360; }
    // combien d'étoiles au-dessus de l'horizon, à l'œil nu, à cet instant
    versOu(t, alt) { if (!this.lum) return 168; const g = this.s, a = { ...g }; let best = -1, az = 168; for (let z = 0; z < 360; z += 10) { const D2 = D; let s = 0; for (let i = -2; i <= 2; i++) for (let k = 0; k < 4; k++) { const A2 = (z + i * 13) * D2, H = (alt - 6 + k * 13) * D2; const h = [Math.sin(A2) * Math.cos(H), Math.cos(A2) * Math.cos(H), Math.sin(H)]; const th = A.tsl(t) * D2, f = A.LAT * D2; const q = [-Math.sin(th) * h[0] - Math.sin(f) * Math.cos(th) * h[1] + Math.cos(f) * Math.cos(th) * h[2], Math.cos(th) * h[0] - Math.sin(f) * Math.sin(th) * h[1] + Math.cos(f) * Math.sin(th) * h[2], Math.cos(f) * h[1] + Math.sin(f) * h[2]]; const x = Math.floor((Math.atan2(q[1], q[0]) / 6.2831853 + .5) * 128) & 127, y = Math.min(63, Math.floor((.5 - Math.asin(q[2]) / Math.PI) * 64)); s += this.lum[(y * 128 + x) * 4]; } if (s > best) { best = s; az = z; } } return az; }
    compte(t) { if (!this.cat) return 0; const L = A.lune(t), l = A.alt(L.eq, t), lim = 6 - 2.3 * L.part * Math.max(0, Math.min(1, (l + 2) / 25)), th = A.tsl(t) * D, f = A.LAT * D; let n = 0; for (const [ra, de, m] of this.cat) { if (m > lim) continue; if (Math.sin(f) * Math.sin(de * D) + Math.cos(f) * Math.cos(de * D) * Math.cos(th - ra * D) > .09) n++; } return n; }
    zenith(t) { if (!this.co) return ''; const th = A.tsl(t) * D, f = A.LAT * D; let b = -2, n = ''; for (const c of this.co) { const h = Math.cos(f) * Math.cos(th) * c.v[0] + Math.cos(f) * Math.sin(th) * c.v[1] + Math.sin(f) * c.v[2]; if (h > b) { b = h; n = c.n; } } return n; }
  };
})();
