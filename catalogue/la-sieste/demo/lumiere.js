// La lumière des persiennes : une fenêtre hors champ, projetée sur toute la page.
// Un seul canevas fixe, posé au-dessus du contenu et transparent là où le soleil passe.
(function () {
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R;uniform float E,A,B,F,S,I,N,Z,K;uniform vec4 P,P2;uniform sampler2D Q;uniform vec4 C[8];uniform int Cn;
float bo(float v,float a,float b,float w){return smoothstep(a-w,a+w,v)-smoothstep(b-w,b+w,v);}
float cum(float x,float d){return floor(x)*d+min(fract(x),d);}
// moyenne d'un créneau sur la largeur du flou : net près de la fenêtre, fondu au loin
float lame(float f,float d,float w){w=max(w,.02);return (cum(f+w,d)-cum(f-w,d))/(2.*w);}
float vol(vec2 p,vec4 P){
  float u=p.x-P.x,v=p.y-P.y-N*u,W=P.z,H=P.w;if(u<-.1||u>W+.1)return 0.;
  float d=clamp(u/W,0.,1.),w=Z*(.5+d*1.5),x=Z*(.45+d*.9);
  float vide=bo(u,0.,W,x)*bo(v,0.,H,w);if(vide<.003)return 0.;
  float s=W*.034,mo=(1.-bo(u,W*.5-s,W*.5+s,x))*bo(u,s,W-s,x),tr=bo(v,H*.03,H*.97,w)*(1.-bo(v,H*.485,H*.545,w));
  float h=H/27.,du=mix(.045,.6,A),l=lame(v/h+.2,du,w/h*.8);
  // rabat : la moitié basse se soulève, le jour passe dessous
  float ba=smoothstep(H*.515-w,H*.515+w,v),lb=mix(l,mix(l*.5,1.,smoothstep(H*.68-w*2.,H*.68+w*2.,v)),F);
  l=mix(l,lb,ba);
  return vide*mix(mo*tr*l,1.,B);
}
float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 c=vec2(gl_FragCoord.x,E*R.y-gl_FragCoord.y)/E,p=c/R.y;
  float L=vol(p,P)+vol(p,P2);
  vec2 t=vec2(p.x-P.x*.4,p.y-N*(p.x-P.x))*vec2(.62,.78)+vec2(.08,.06);
  float f=smoothstep(.34,.92,texture2D(Q,t).r);L*=mix(1.,f,K);L=clamp(L,0.,1.)*I;
  float s=S*(1.-L),g=L*.15;
  float a=R.x/R.y,o=length((p-vec2(a*.5,.5))/vec2(a,1.));s*=1.+.32*smoothstep(.25,.8,o);
  for(int i=0;i<8;i++){if(i>=Cn)break;vec4 r=C[i];vec2 q=step(r.xy,c)*step(c,r.zw);float m=q.x*q.y;s*=1.-.62*m;g*=1.-.45*m;}
  s+=(hz(gl_FragCoord.xy)-.5)/200.;s=clamp(s,0.,1.);
  gl_FragColor=vec4(vec3(.082,.115,.108)*s+vec3(1.,.925,.84)*g,s+g*.5);
}`;
  const U = ['R', 'E', 'A', 'B', 'F', 'S', 'I', 'N', 'Z', 'K', 'P', 'P2', 'Q', 'C', 'Cn'], mix = (a, b, t) => a + (b - a) * t;
  window.Lumiere = class {
    constructor(cv) {
      this.cv = cv; const g = this.g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!g) return;
      const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(p)); return; } g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      this.u = {}; U.forEach((n) => { this.u[n] = g.getUniformLocation(p, n === 'C' ? 'C[0]' : n); });
      this.tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.tx); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, 1, 1, 0, g.LUMINANCE, g.UNSIGNED_BYTE, new Uint8Array([255])); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
      // réglages courants, et ceux vers lesquels la lumière glisse
      this.e = { a: 0, b: 0, f: 0, s: .5, i: 1, k: 0, y: 0 }; this.v = { a: .5, b: 0, f: 0, s: .3, i: 1, k: 0 }; this.C = new Float32Array(32); this.ech = .8; this.t = 0; this.feu = 0; this.ok = true; this.taille();
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; cv.style.display = 'none'; });
    }
    taille() { const c = this.cv; this.w = c.clientWidth; this.h = c.clientHeight; c.width = Math.max(1, Math.round(this.w * this.ech)); c.height = Math.max(1, Math.round(this.h * this.ech)); this.sale = true; }
    // feuilles : vidéo d'ombres filmées, copiée seulement quand elle avance
    feuilles(v) { this.vi = v; }
    dessine(dt, cadres) {
      if (!this.ok) return; const g = this.g, u = this.u, e = this.e, v = this.v; this.t += dt; let bouge = this.sale; const q = 1 - Math.exp(-dt * 5.2);
      for (const n in v) { const d = v[n] - e[n]; if (Math.abs(d) > .0006) { e[n] += d * (n === 'k' ? 1 - Math.exp(-dt * 7) : q); bouge = true; } else e[n] = v[n]; }
      if (this.vi && this.vi.readyState > 1 && this.vi.currentTime !== this.vt) { this.vt = this.vi.currentTime; try { g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, this.vi); this.feu = Math.min(1, this.feu + dt * 1.2); bouge = true; } catch { this.vi = null; } }
      const n = Math.min(8, cadres ? cadres.length : 0); for (let i = 0; i < n * 4; i++) { const x = cadres[i >> 2][i & 3]; if (this.C[i] !== x) { this.C[i] = x; bouge = true; } } if (n !== this.n) { this.n = n; bouge = true; }
      if (!bouge) return; this.sale = false; const as = this.w / this.h, k = e.k, et = as < 1, so = Math.sin(this.t * .55) * .012;
      // de 14 h à 17 h : la tache glisse, s'allonge, monte et s'adoucit
      const W = et ? as * mix(.86, 1.05, k) : Math.min(.74, as * mix(.36, .46, k)), H = et ? mix(.56, .5, k) : mix(.78, .62, k), X = as * (et ? mix(-.02, .16, k) : mix(.05, .2, k)), Y = (et ? mix(.1, .22, k) : mix(-.16, .04, k)) + e.y;
      g.viewport(0, 0, this.cv.width, this.cv.height); g.uniform2f(u.R, this.w, this.h); g.uniform1f(u.E, this.cv.height / this.h); g.uniform1f(u.A, Math.max(0, e.a + so * e.a * 2)); g.uniform1f(u.B, e.b); g.uniform1f(u.F, e.f); g.uniform1f(u.S, e.s); g.uniform1f(u.I, e.i); g.uniform1f(u.N, mix(.6, .2, k)); g.uniform1f(u.Z, mix(.0034, .0082, k)); g.uniform1f(u.K, this.feu * .72);
      g.uniform4f(u.P, X, Y, W, H); g.uniform4f(u.P2, X + W * 1.16, et ? 9 : Y + W * .16, W, H); g.uniform1i(u.Q, 0); if (n) g.uniform4fv(u.C, this.C); g.uniform1i(u.Cn, n); g.drawArrays(g.TRIANGLES, 0, 3); this.nb = (this.nb || 0) + 1;
    }
  };
})();
