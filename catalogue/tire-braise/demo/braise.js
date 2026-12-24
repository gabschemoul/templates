// Une photo brûle et laisse voir la suivante. Le front suit les fentes de vraies braises photographiées ; les lettres chauffent sous le curseur.
(function (g) {
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `precision highp float;
uniform sampler2D uA,uB,uN,uM,uG;uniform vec2 uR,uIA,uIB,uIN,uFA,uFB;uniform vec4 uQA,uQB;uniform vec3 uC,uL;uniform float uX,uT,uS,uI,uK,uH,uMM,uHa,uHb,uV;
vec2 cov(vec2 p,vec2 b,vec2 i){float k=max(b.x/i.x,b.y/i.y);return (p-b*.5)/(i*k)+.5;}
float lum(vec3 c){return dot(c,vec3(.36,.5,.14));}
vec3 brs(vec2 p,float z,float f){return texture2D(uN,p/(uIN*z)+uS,uV>.5?f:0.).rgb;}
// du rouge sombre au blanc rosé, sans passer par le jaune
vec3 feu(float x){return mix(mix(vec3(.13,.024,.014),vec3(.66,.23,.125),smoothstep(.08,.55,x)),vec3(1.,.74,.61),smoothstep(.55,1.15,x));}
vec3 vue(sampler2D t,vec2 im,vec4 Q,vec2 fo,float ha,vec2 p){
  vec2 r=p-Q.xy;if(im.x<2.)return uC;vec3 c=texture2D(t,clamp(cov(r,Q.zw,im),0.,1.)).rgb;
  float m=step(0.,r.x)*step(r.x,Q.z)*step(0.,r.y)*step(r.y,Q.w);
  if(fo.x>0.)m*=smoothstep(0.,fo.x,r.x);if(fo.y>0.)m*=smoothstep(0.,fo.y,Q.w-r.y);
  float o=smoothstep(.36,1.,p.y/uR.y)*.86+smoothstep(.24,0.,p.y/uR.y)*.45;return mix(uC,c,m)*mix(1.,1.-o,ha);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y*uX-gl_FragCoord.y)/uX;float e=min(uR.x,uR.y*1.4);
  float l1=lum(brs(p,e*.0011,0.)),l2=lum(brs(p+37.,e*.00042,0.)),n=l1*.62+l2*.38,g=lum(brs(p,e*.0011,4.6)),g2=lum(brs(p+91.,e*.0021,5.));
  vec3 A=vue(uA,uIA,uQA,uFA,uHa,p);
  if(uMM>.5){
    vec2 t=p/uR;float m=texture2D(uM,t).r,h=clamp(texture2D(uG,t).r*1.15+uH*(.62+.75*l1)+uH*.2,0.,1.35);
    float fl=.86+.14*sin(uI*3.1+l1*22.);vec3 L=mix(uL,feu(clamp(n*1.25*fl+h*.42-.1,0.,1.2))*1.12,smoothstep(.04,.62,h));
    float halo=texture2D(uM,t,uV>.5?5.2:0.).r*.6+texture2D(uM,t,uV>.5?6.4:0.).r*.55;A=A*(1.-.22*halo*(1.-h))+vec3(.72,.13,.04)*halo*h*.62*(1.-m*.6)*(uV>.5?1.:0.);
    A=mix(A,L,m*smoothstep(0.,.02,uK*1.3-t.x*.3-n*.5));}
  vec3 o=A;
  if(uT>.0005){
    float y=1.-p.y/uR.y,x=p.x/uR.x,f=y*.66+abs(x-.42)*.26+(g-.36)*.62+(g2-.36)*.5+(n-.36)*.075+.04*sin(x*7.+uS*9.),d=f-(uT*2.3-.52);
    float w=.034+.05*l2;vec3 B=vue(uB,uIB,uQB,uFB,uHb,p);
    float ch=smoothstep(.24,.0,d);A=mix(A,A*vec3(.2,.1,.075),ch)+vec3(.42,.07,.02)*pow(ch,3.)*.38;
    float bz=smoothstep(-w*3.6,-.004,d)*step(d,0.);vec3 E=feu(clamp(n*1.35+bz*.46-.42+.06*sin(uI*4.+l2*30.),0.,1.12))*(.16+1.05*bz*bz);
    float sort=smoothstep(-w*1.1,-w*4.2,d);vec3 S=mix(E,B,sort)+vec3(.55,.09,.03)*smoothstep(.5,.85,l2)*exp(d*9.)*(1.-smoothstep(.75,1.,uT))*.6*sort;
    o=mix(S,A,step(0.,d));o+=vec3(1.,.6,.46)*exp(-abs(d)*250.)*(.28+l1*.8)*smoothstep(0.,.04,uT);
  }
  gl_FragColor=vec4(o,1.);}`;
  class Braise {
    constructor(cv, { rac = '', dpr = 1.5, fond = [.071, .067, .063] } = {}) {
      this.cv = cv; const o = { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }, G = this.G = cv.getContext('webgl2', o) || cv.getContext('webgl', o); this.ok = false; if (!G) return; this.deux = !!g.WebGL2RenderingContext && G instanceof g.WebGL2RenderingContext;
      const sh = (t, s) => { const x = G.createShader(t); G.shaderSource(x, s); G.compileShader(x); if (!G.getShaderParameter(x, G.COMPILE_STATUS)) console.warn(G.getShaderInfoLog(x)); return x; }, P = G.createProgram(); G.attachShader(P, sh(G.VERTEX_SHADER, VS)); G.attachShader(P, sh(G.FRAGMENT_SHADER, FS)); G.linkProgram(P); if (!G.getProgramParameter(P, G.LINK_STATUS)) return; G.useProgram(P);
      const b = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, b); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); const la = G.getAttribLocation(P, 'a'); G.enableVertexAttribArray(la); G.vertexAttribPointer(la, 2, G.FLOAT, false, 0, 0);
      this.u = {}; for (const k of ['uA', 'uB', 'uN', 'uM', 'uG', 'uR', 'uIA', 'uIB', 'uIN', 'uFA', 'uFB', 'uQA', 'uQB', 'uC', 'uL', 'uX', 'uT', 'uS', 'uI', 'uK', 'uH', 'uMM', 'uHa', 'uHb', 'uV']) this.u[k] = G.getUniformLocation(P, k); ['uA', 'uB', 'uN', 'uM', 'uG'].forEach((k, i) => G.uniform1i(this.u[k], i));
      G.uniform1f(this.u.uV, this.deux ? 1 : 0); G.uniform3fv(this.u.uC, fond); G.uniform3f(this.u.uL, .945, .925, .9); this.T = new Map(); this.vide = this.nouv(); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, 1, 1, 0, G.RGBA, G.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); this.dpr = Math.min(devicePixelRatio || 1, dpr); this.perdu = false; this.ok = true;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdu = true; this.ok = false; }); this.n = new Image(); this.n.decoding = 'async'; this.pret = new Promise((r) => { this.n.onload = () => r(true); this.n.onerror = () => r(false); }); this.n.src = rac + 'med/braise.jpg'; this.taille();
    }
    nouv() { const G = this.G, t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); for (const [k, v] of [[G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR], [G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE]]) G.texParameteri(G.TEXTURE_2D, k, v); return t; }
    // braise.jpg fait 1024 px de côté et se raccorde sur ses bords
    // une image, une vidéo (relue à chaque dessin) ou un canvas (relu si vif)
    tex(i, n, { vif = false, mip = true, rep = false } = {}) {
      const G = this.G; G.activeTexture(G.TEXTURE0 + n); if (!i) { G.bindTexture(G.TEXTURE_2D, this.vide); return [1, 1]; } const v = i.tagName === 'VIDEO', w = v ? i.videoWidth : i.naturalWidth || i.width, h = v ? i.videoHeight : i.naturalHeight || i.height; let t = this.T.get(i); const neuf = !t; if (!w || (v && i.readyState < 2 && neuf) || (i.tagName === 'IMG' && !i.complete)) { G.bindTexture(G.TEXTURE_2D, this.vide); return [1, 1]; } if (neuf) { t = this.nouv(); this.T.set(i, t); }
      G.bindTexture(G.TEXTURE_2D, t); if (neuf || vif || (v && i.readyState >= 2 && i.currentTime !== t.quand)) { G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, i); t.quand = v ? i.currentTime : 0; if (mip && !v && this.deux) { G.generateMipmap(G.TEXTURE_2D); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); } if (rep) { G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.REPEAT); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.REPEAT); } } return [w, h];
    }
    oublie(i) { const t = this.T.get(i); if (t) { this.G.deleteTexture(t); this.T.delete(i); } }
    taille() { const c = this.cv; this.w = c.clientWidth || 1; this.h = c.clientHeight || 1; const W = Math.round(this.w * this.dpr), H = Math.round(this.h * this.dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }
    // A, B : photos ; QA, QB : cadres en px ; FA, FB : fondu à gauche et en bas, en px ; T : avancée du feu ; HA, HB : ombre portée pour le texte ; M : lettres, Gm : chaleur, H : chaleur de fond, K : apparition
    dessine({ A = null, B = null, T = 0, QA, QB, FA = [0, 0], FB = [0, 0], HA = 0, HB = 0, S = .2, M = null, Gm = null, H = 0, K = 1, neuf = false }) {
      if (!this.ok || !this.n.naturalWidth) return false; const G = this.G, u = this.u, p = [0, 0, this.w, this.h]; G.viewport(0, 0, this.cv.width, this.cv.height);
      G.uniform2fv(u.uIA, this.tex(A, 0)); G.uniform2fv(u.uIB, this.tex(T > 0 ? B : null, 1)); G.uniform2fv(u.uIN, this.tex(this.n, 2, { rep: true })); if (M) { this.tex(M, 3, { vif: neuf }); this.tex(Gm, 4, { vif: true, mip: false }); } G.uniform1f(u.uMM, M ? 1 : 0);
      G.uniform4fv(u.uQA, QA || p); G.uniform4fv(u.uQB, QB || p); G.uniform2fv(u.uFA, FA); G.uniform2fv(u.uFB, FB); G.uniform1f(u.uHa, HA); G.uniform1f(u.uHb, HB); G.uniform2f(u.uR, this.w, this.h); G.uniform1f(u.uX, this.cv.width / this.w); G.uniform1f(u.uT, T); G.uniform1f(u.uS, S); G.uniform1f(u.uI, performance.now() / 1000 % 600); G.uniform1f(u.uH, H); G.uniform1f(u.uK, K); G.drawArrays(G.TRIANGLES, 0, 3); return true;
    }
  }
  g.Braise = Braise;
})(window);
