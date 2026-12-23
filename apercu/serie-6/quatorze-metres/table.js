// La table de Quatorze Mètres, vue du dessus. Unité : le mètre. Lin, assiettes, ombres et bougies éclairés au même endroit.
(function () {
  const TAILLES = {"cassis":[1.1204,1.1204,1.0],"boeuf":[1.1204,1.1204,1.0],"pates":[1.12,1.12,1.0],"chocolat":[1.12,1.12,1.0],"veloute":[1.1202,1.1202,1.0],"salade":[1.1204,1.1209,1.0041],"bol":[1.1204,1.1219,1.0124],"volaille":[1.1191,1.119,0.999],"vide":[1.1214,1.1214,1.0],"bougie":[1.1167,1.1167,1.0],"cafe":[1.1192,1.1406,1.1791],"gougere0":[1.12,1.12,1.0],"gougere1":[1.12,1.12,1.0],"gougere3":[1.12,1.12,1.0],"brioche":[1.2779,1.1211,0.4355],"pain":[1.1214,1.1639,1.3494],"couvert":[1.23,1.1211,0.5263],"serviette-verte":[1.1239,1.1167,0.9417],"cuilleres":[1.1239,1.1217,0.9826],"herbe":[1.1609,1.1167,0.725],"main-volaille":[1.12,1.1251,1.0427],"main-salade":[1.12,1.1369,1.1411],"main-droite":[1.146,1.12,0.8218],"miettes":[1.1211,1.1211,1.0],"verres":[1,1,0.7682],"renverse":[1,1,0.7864],"rond0":[1,1,1.0],"rond1":[1,1,1.0],"rond2":[1,1,1.0],"gouttes":[1,1,1.0],"chaise":[1.1348,1.1192,0.8846]};
  const NB = 8;
  const LUM = `uniform float jour; uniform vec4 bg[${NB}]; uniform vec2 dirJ;
  vec3 lum(vec2 p, vec2 n, float ex){ vec3 l=vec3(1.0,.985,.95)*(jour*(1.+dot(n,dirJ)*ex))+vec3(.15,.105,.095)*(1.-jour);
    for(int i=0;i<${NB};i++){ if(bg[i].z<=0.) continue; vec2 d=bg[i].xy-p; float r=length(d); float a=bg[i].z/(1.+r*r*bg[i].w); l+=vec3(1.,.72,.42)*a*(1.+dot(n,d/max(r,.02))*ex)*smoothstep(1.6,.2,r); } return l; }`;
  const VQ = `#version 300 es
  layout(location=0) in vec2 p; out vec2 u; void main(){ u=p; gl_Position=vec4(p,0.,1.); }`;
  const FN = `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform vec2 res; uniform vec3 cam; uniform vec2 rot; uniform sampler2D lin; uniform float tire, gr, expo; ${LUM}
  float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
  float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float pli(float d,float w){ d/=w; return d*exp(-d*d); }
  void main(){ vec2 s=u*res*.5*vec2(1.,-1.)/cam.z; vec2 p=cam.xy+vec2(rot.x*s.x+rot.y*s.y,-rot.y*s.x+rot.x*s.y); float px=1./(cam.z*gr); vec2 pn=p; float tr=0.; if(tire>0.&&p.x>tire){ pn.x-=tire; tr=exp(-(p.x-tire)*5.); }
    vec2 q=pn*3.1; float e=1./1024.; float a=texture(lin,q).r; vec2 n=vec2(texture(lin,q+vec2(e*2.,0)).r-a,texture(lin,q+vec2(0,e*2.)).r-a)*2.6; float fin=smoothstep(.006,.0012,px*.6); n*=fin;
    float ond=n2(pn*vec2(1.7,2.6)+3.)-.5; float ond2=n2(pn*vec2(5.,7.)+9.)-.5; vec2 e3=vec2(.02,0.); n+=vec2(n2((pn+e3.xy)*vec2(3.,4.)+1.)-n2(pn*vec2(3.,4.)+1.),n2((pn+e3.yx)*vec2(3.,4.)+1.)-n2(pn*vec2(3.,4.)+1.))*1.5; if(tr>0.){ float w=(p.x-tire)*(34.+10.*n2(vec2(p.y*3.,2.)))+n2(vec2(p.y*5.,p.x*2.))*5.; n.x+=tr*.85*cos(w); n.y+=tr*.35*sin(w*.7+p.y*14.); }
    // plis du repassage
    float fx=mod(pn.x+.42,.84)-.42; float fy=p.y-.5; n.x+=pli(fx,.0045)*.55+pli(fx,.03)*.10; n.y+=pli(fy,.0045)*.5+pli(fy,.03)*.09;
    vec3 c=vec3(.780,.606,.300)*(1.+(a-.5)*.62*mix(.35,1.,fin))*(1.+ond*.05+ond2*.03);
    // le mètre brodé : un point tous les dix centimètres, un trait tous les mètres
    { float m=abs(fract(pn.x+.5)-.5), d=abs(fract(pn.x*10.+.5)-.5)*.1; float yb=min(p.y,1.-p.y); float w=max(.0011,px*.7); float t=(1.-smoothstep(w,w+px,d))*step(.012,yb)*step(yb,.026); t=max(t,(1.-smoothstep(w*1.3,w*1.3+px,m))*step(.012,yb)*step(yb,.046)); t*=step(.5,pn.x)*step(pn.x,13.5)*(.7+.5*a)*smoothstep(.006,.0025,px); c=mix(c,vec3(.30,.05,.14),t*.85); }
    // la nappe tombe au bord
    float by=max(-p.y,p.y-1.), bx=max(-p.x,p.x-14.), b=max(by,bx); vec3 l=lum(p,n,1.15);
    float dedans=smoothstep(px,-px,b); float chute=smoothstep(px,-px,b-.085); float vague=.5+.5*sin((by>bx?p.x:p.y)*46.+sin((by>bx?p.x:p.y)*13.)*2.2); vec3 t=c*l*(.50-.34*clamp(b/.085,0.,1.))*mix(.72+.42*vague,.92,smoothstep(.004,.009,px));
    vec3 nap=c*l*(1.+.10*exp(-pow((b+.004)/.004,2.)))*(1.-.16*smoothstep(-.02,0.,b));
    float la=floor(p.y/.16); float lx=p.x+h(vec2(la,3.))*2.2; float jt=min(abs(fract(p.y/.16+.5)-.5)*.16,abs(fract(lx/2.2+.5)-.5)*2.2); vec3 sol=vec3(.150,.052,.092)*(.62+.62*h(vec2(la,floor(lx/2.2))))*(.80+.42*n2(vec2(p.x*3.,p.y*60.)))*(1.-.6*(1.-smoothstep(.002,.002+px*1.5,jt)))*(lum(p,vec2(0.),0.)*.8+.12)*(.55+1.05*exp(-max(b,0.)*.95)); float omb=exp(-max(b-.085,0.)*9.); sol*=1.-.75*omb;
    vec3 k=mix(mix(sol,t,chute),nap,dedans);
    // la nappe propre qu'on découvre quand on tire l'autre
    if(tire>0.&&b<.09){ float d=p.x-tire; k*=d<0.?1.05:1.; k*=1.-.45*exp(-max(-d,0.)*26.)*step(d,0.); k*=1.+.35*exp(-pow(d/.012,2.)); }
    k*=expo; k+=(h(gl_FragCoord.xy)-.5)/255.*1.4; o=vec4(k,1.); }`;
  const VI = `#version 300 es
  layout(location=0) in vec2 p; uniform vec2 res; uniform vec3 cam; uniform vec2 rot; uniform vec4 it; uniform vec4 pr; out vec2 u, w;
  void main(){ vec2 q=p*it.zw*pr.z; vec2 r=vec2(pr.x*q.x-pr.y*q.y,pr.y*q.x+pr.x*q.y); w=it.xy+r; vec2 d=w-cam.xy; vec2 s=vec2(rot.x*d.x-rot.y*d.y,rot.y*d.x+rot.x*d.y)*cam.z; gl_Position=vec4(s/(res*.5)*vec2(1.,-1.),0.,1.); u=p*pr.z*.5+.5; }`;
  const FI = `#version 300 es
  precision highp float; in vec2 u, w; out vec4 o; uniform sampler2D t, tl; uniform vec3 ct; uniform int mode; uniform float al, flou, expo, sous; ${LUM}
  void main(){ if(sous>.5&&w.x>-.075&&w.x<14.075&&w.y>-.075&&w.y<1.075) discard; if(mode==0){ vec4 c=texture(t,u); vec3 l=lum(w,vec2(0.),0.); o=vec4(min(c.rgb*l*1.02,c.a*1.2)*expo,c.a)*al; }
    else if(mode==1){ vec2 d=abs(u-.5)-.5; if(max(d.x,d.y)>.30) discard; float a=0.; for(int i=0;i<9;i++){ vec2 k=vec2(float(i%3)-1.,float(i/3)-1.)*flou*.018; vec2 v=u+k; vec2 b=step(vec2(0.),v)*step(v,vec2(1.)); a+=textureLod(t,v,flou).a*b.x*b.y; } o=vec4(0.,0.,0.,a/9.*al); }
    else if(mode==2){ vec2 m=u*2.-1.; float r=length(m); float a=smoothstep(1.,1.-flou,r); o=vec4(0.,0.,0.,a*a*al); }
    else if(mode==3){ vec3 c=texture(t,u).rgb; o=vec4(mix(vec3(1.),c,al),1.); }
    else if(mode==5){ float a=texture(t,u).a; float f=texture(tl,w*3.1).r; o=vec4(mix(vec3(1.),ct,a*al*(.80+.34*f)),1.); }
    else if(mode==6){ float a=texture(t,u).a; float f=texture(tl,w*3.1).r; vec3 l=lum(w,vec2(0.),0.); o=vec4(ct*(.62+min(l,vec3(.55))),1.)*a*al*(.78+.3*f); }
    else { float r=length(u*2.-1.); float g=exp(-r*r*3.2); float k=exp(-r*r*620.); o=vec4((vec3(1.,.55,.2)*g*.20+vec3(1.,.90,.62)*k*1.2)*smoothstep(1.,.6,r)*al,0.); } }`;
  window.Table = class {
    static get TAILLES() { return TAILLES; }
    constructor(cv, rac, items) {
      this.cv = cv; this.items = items; this.c = { x: .75, y: .5, z: 900, a: 0, jour: 1, tire: 0, expo: 1, main: 0, mx: 0, my: 0 }; this.bougies = []; this.T = {};
      const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) { this.non = true; return; } this.gl = gl; this.rac = rac;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pg = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p, u }; };
      this.N = pg(VQ, FN); this.I = pg(VI, FI); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.taille(); addEventListener('resize', () => { this.taille(); this.sale = true; });
    }
    async charge(noms) { await Promise.all(noms.filter((n) => !this.T[n]).map(async (n) => { const b = await fetch(this.rac + 'med/t/' + n + '.webp').then((r) => r.blob()); const im = await createImageBitmap(b, { premultiplyAlpha: 'premultiply' }); const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const k = n === 'lin' ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, k); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, k); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && n === 'lin') gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); this.T[n] = t; im.close && im.close(); })); this.sale = true; }
    // une ligne ou plusieurs, composées dans une police de la page, puis imprimées sur la nappe
    texte(id, lignes, { police, graisse = 400, taille = 300, inter = .86, aligne = 'left', espace = 0 }) { const cv = document.createElement('canvas'), x = cv.getContext('2d'), f = graisse + ' ' + taille + 'px ' + police; x.font = f; if ('letterSpacing' in x) x.letterSpacing = espace + 'px'; const lg = Math.max(...lignes.map((l) => x.measureText(l).width)), m = taille * .16; cv.width = Math.ceil(lg + 2 * m); cv.height = Math.ceil(taille * inter * (lignes.length - 1) + taille * 1.18 + 2 * m * .5); x.font = f; if ('letterSpacing' in x) x.letterSpacing = espace + 'px'; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = aligne; lignes.forEach((l, i) => x.fillText(l, aligne === 'center' ? cv.width / 2 : aligne === 'right' ? cv.width - m : m, m * .5 + taille * .92 + i * taille * inter)); const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); this.T[id] = t; TAILLES[id] = [1, 1, cv.width / cv.height]; return cv.width / cv.height; }
    taille() { this.w = this.cv.clientWidth || innerWidth; this.h = this.cv.clientHeight || innerHeight; this.d = Math.min(devicePixelRatio || 1, this.w < 700 ? 2 : 1.75, this.max || 9); this.cv.width = Math.round(this.w * this.d); this.cv.height = Math.round(this.h * this.d); }
    ecran(x, y) { const c = this.c, dx = x - c.x, dy = y - c.y, C = Math.cos(c.a), S = Math.sin(c.a); return { x: (C * dx - S * dy) * c.z + this.w / 2, y: (S * dx + C * dy) * c.z + this.h / 2 }; }
    monde(px, py) { const c = this.c, dx = (px - this.w / 2) / c.z, dy = (py - this.h / 2) / c.z, C = Math.cos(c.a), S = Math.sin(c.a); return { x: c.x + C * dx + S * dy, y: c.y - S * dx + C * dy }; }
    dessine(ms) {
      const gl = this.gl, c = this.c, T = this.T; if (this.non || !T.lin) return; const u = (P, o) => { for (const k in o) { const l = P.u[k], v = o[k]; if (!l) continue; typeof v === 'number' ? gl.uniform1f(l, v) : v.length === 2 ? gl.uniform2fv(l, v) : v.length === 3 ? gl.uniform3fv(l, v) : gl.uniform4fv(l, v); } };
      // les bougies les plus proches, avec leur tremblement
      const L = this.bougies.map((b, i) => { const f = .86 + .09 * Math.sin(ms * .006 + i * 7.3) + .05 * Math.sin(ms * .017 + i * 3.1); return [b.x, b.y, .84 * f * b.k * (1 - c.jour * .90), 15, Math.hypot(b.x - c.x, (b.y - c.y) * .5)]; }); if (c.main > .01) L.push([c.mx, c.my, .62 * c.main * (.93 + .07 * Math.sin(ms * .009)), 22, -1]); L.sort((a, b) => a[4] - b[4]);
      const bg = new Float32Array(NB * 4); L.slice(0, NB).forEach((l, i) => bg.set(l.slice(0, 4), i * 4)); const R = [Math.cos(c.a), Math.sin(c.a)], com = { res: [this.w, this.h], cam: [c.x, c.y, c.z], rot: R, jour: c.jour, dirJ: [.32, .95], expo: c.expo };
      gl.viewport(0, 0, this.cv.width, this.cv.height); gl.bindVertexArray(this.vao); gl.disable(gl.BLEND); gl.useProgram(this.N.p); gl.uniform4fv(this.N.u.bg, bg); u(this.N, { ...com, tire: c.tire, gr: this.d }); gl.bindTexture(gl.TEXTURE_2D, T.lin); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.useProgram(this.I.p); gl.uniform4fv(this.I.u.bg, bg); u(this.I, com); gl.uniform1i(this.I.u.tl, 1); gl.uniform1i(this.I.u.t, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.lin); gl.activeTexture(gl.TEXTURE0); const rx = Math.hypot(this.w, this.h) / 2 / c.z;
      const quad = (x, y, w, h, r, e, m, al, fl, t) => { gl.uniform4f(this.I.u.it, x, y, w / 2, h / 2); gl.uniform4f(this.I.u.pr, Math.cos(r), Math.sin(r), e, 0); gl.uniform1i(this.I.u.mode, m); gl.uniform1f(this.I.u.al, al); gl.uniform1f(this.I.u.flou, fl); if (t) gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      const vis = []; for (const o of this.items) { if (!(o.al > .003) || !T[o.t]) continue; const x = o.x + (o.dx || 0) + (o.tache || o.txt ? c.tire : 0); if (c.tire && x > 14) continue; const y = o.y + (o.dy || 0); if (Math.hypot(x - c.x, y - c.y) > rx + o.l * 1.6) continue; vis.push([o, x, y]); }
      vis.sort((a, b) => a[0].c - b[0].c);
      for (const [o, x, y] of vis) {
        gl.uniform1f(this.I.u.sous, o.sous ? 1 : 0); const S = TAILLES[o.t], w = o.l * S[0], h = o.l / S[2] * S[1], r = (o.r || 0) + (o.dr || 0), t = T[o.t], e = o.e === undefined ? 1 : o.e;
        if (o.txt) { const j = Math.min(1, Math.max(0, c.jour * 2.2 - .7)); if (j > .01) { gl.uniform3f(this.I.u.ct, .235, .045, .125); gl.blendFunc(gl.DST_COLOR, gl.ZERO); quad(x, y, w, h, r, 1, 5, o.al * j, 0, t); } if (j < .99) { gl.uniform3f(this.I.u.ct, .98, .86, .62); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); quad(x, y, w, h, r, 1, 6, o.al * (1 - j), 0, t); } continue; }
        if (o.mul) { gl.blendFunc(gl.DST_COLOR, gl.ZERO); quad(x, y, w * e, h * e, r, 1, 3, o.al * (o.soir ? 1 : .15 + .85 * c.jour), 0, t); continue; }
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const ht = (o.h || .02) * (1 + (o.leve || 0) * 7), a = o.al;
        if (o.h !== 0) {
          const rond = o.rond; const om = (dx, dy, f, al) => rond ? quad(x + dx, y + dy, o.l * e * (1.03 + f * .5), o.l * e * (1.03 + f * .5), 0, 1, 2, al * a, Math.min(.95, .10 + f), null) : quad(x + dx, y + dy, w * e, h * e, r, 1.25, 1, al * a, Math.min(6, 3.2 + f * 7), t);
          om(0, ht * .12, .05 + (o.leve || 0) * .3, .42 * (1 - (o.leve || 0) * .7)); if (c.jour > .03) om(-ht * .55, -ht * 1.5, .16 + (o.leve || 0) * .5, .40 * c.jour);
          if (c.jour < .97) for (const l of L.slice(0, 2)) { const dx = x - l[0], dy = y - l[1], d = Math.hypot(dx, dy); if (d < .03 || d > 1.1) continue; const k = ht * 1.5; om(dx / d * k, dy / d * k, .18, .5 * (1 - c.jour) * l[2] / (1 + d * d * 5)); }
        }
        quad(x, y, w * e, h * e, r, 1, 0, a, 0, t);
      }
      gl.uniform1f(this.I.u.sous, 0); gl.blendFunc(gl.ONE, gl.ONE); for (const b of this.bougies) if (b.k > .01 && Math.abs(b.x - c.x) < rx + .6) quad(b.x, b.y, .9, .9, 0, 1, 4, b.k * (1 - c.jour * .6) * (.9 + .1 * Math.sin(ms * .011 + b.x * 9)), 0, null); gl.disable(gl.BLEND); this.apres && this.apres();
    }
    va() { if (this.marche || this.non) return; this.marche = true; let av = 0, lent = 0; const f = (t) => { if (!this.marche) return; requestAnimationFrame(f); const d = t - av; const c = this.c, cle = c.x + c.y * 9 + c.z + c.a + c.jour * 5 + c.tire + c.main + c.mx + c.my + (this.anim || 0); const bouge = this.sale || cle !== this.cle || this.vivant > t; if (!bouge && (c.jour > .97 || d < 48)) return; if (bouge && this.cle !== undefined && d > 45 && d < 400) { if (++lent > 24 && this.d > .8) { this.max = Math.max(.75, this.d * .72); this.taille(); lent = 0; } } else lent = Math.max(0, lent - 1); av = t; this.cle = cle; this.sale = false; this.dessine(t); }; requestAnimationFrame(f); }
    stop() { this.marche = false; }
  };
})();
