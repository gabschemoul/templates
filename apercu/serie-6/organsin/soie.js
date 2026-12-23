// Les photos sont imprimées sur une soie filmée : la vidéo donne les plis, le programme y pose l'image et la couleur.
(function (g) {
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `precision highp float;
uniform sampler2D uA,uB,uV;uniform vec2 uR,uIA,uIB,uIV,uD;uniform vec4 uQA,uQB,uP;uniform vec3 uCA,uCB;uniform float uMA,uMB,uT,uF,uX,uW,uE;
vec2 cov(vec2 p,vec2 b,vec2 i){float k=max(b.x/i.x,b.y/i.y);return (p-b*.5)/(i*k)+.5;}
float H(vec2 p){return texture2D(uV,cov(p,uR,uIV)).r;}
float Hs(vec2 p){return texture2D(uV,cov(p,uR,uIV),uW).r;}
vec3 cote(sampler2D t,vec2 im,vec3 c,float m,vec2 q,float h,float f,vec4 uQ){
  float a=clamp(.42+f*.7,0.,1.)*mix(1.,smoothstep(0.,.3,uE>0.?1.-q.y/uR.y:q.y/uR.y),abs(uE));vec3 s;
  vec2 r=q-uQ.xy,e=smoothstep(vec2(0.),vec2(1.6),r)*smoothstep(vec2(0.),vec2(1.6),uQ.zw-r);
  vec4 i=texture2D(t,clamp(cov(r,uQ.zw,im),0.,1.));if(m<0.)c=mix(c,i.rgb,i.a*e.x*e.y);
  s=c*mix(1.,.34+.98*h,a)+pow(h,7.)*.1*a*(c+.25);float b=clamp(f*1.1,0.,1.);i.rgb=i.rgb*mix(1.,.32+1.02*h,b)+pow(h,6.)*.14*b*(i.rgb+.2);
  return mix(s,i.rgb,e.x*e.y*max(m,0.));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y*uX-gl_FragCoord.y)/uX;float e=max(5.,uR.y*.013),h=H(p),hs=Hs(p);
  vec2 n=vec2(Hs(p+vec2(e,0.))-Hs(p-vec2(e,0.)),Hs(p+vec2(0.,e))-Hs(p-vec2(0.,e)));
  float L=abs(uD.x)*uR.x+abs(uD.y)*uR.y,x=dot(p-uR*.5,uD)/L+.5,w=dot(p,vec2(-uD.y,uD.x))/L;
  float s=x-(uT*1.56-.28)+(hs-.5)*.2+.028*sin(w*9.+uT*6.),v=sin(3.14159*clamp(uT,0.,1.)),b=1.-smoothstep(-.8/L,.8/L,s);
  float pres=exp(-abs(s)*5.5)*min(1.,v*2.2);vec2 dp=(p-uP.xy)/(uR.y*.2);float po=uP.z*exp(-dot(dp,dp));
  float fa=uF+pres*.45+po,fb=uF+pres*1.25+po;float k=uR.y*.15;
  vec3 A=cote(uA,uIA,uCA,uMA,p+n*fa*k,h,fa,uQA);
  if(uT>.001){vec3 B=cote(uB,uIB,uCB,uMB,p+n*fb*k,h,fb,uQB);A*=1.-.55*exp(-max(s,0.)*L/55.)*min(1.,v*4.);B+=.13*exp(-abs(s)*L/3.)*min(1.,v*4.);A=mix(A,B,b);}
  gl_FragColor=vec4(A,1.);}`;
  // une seule vidéo pour toute la page
  let V = null; const video = (rac) => { if (V) return V; const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous'; for (const [e, t] of [['webm', 'video/webm; codecs="vp9"'], ['mp4', 'video/mp4']]) { const s = document.createElement('source'); s.src = `${rac}med/soie.${e}`; s.type = t; v.append(s); } v.playbackRate = .8; const j = new Image(); j.src = `${rac}med/soie.jpg`; V = { v, j, prete: j.decode().catch(() => {}), n: 0 }; v.addEventListener('loadeddata', () => { v.playbackRate = .8; }); v.load(); return V; };
  class Soie {
    constructor(cv, { rac = '', dpr = 1.5 } = {}) {
      this.cv = cv; const o = { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }, G = this.G = cv.getContext('webgl2', o) || cv.getContext('webgl', o); this.ok = false; if (!G) return; this.deux = !!g.WebGL2RenderingContext && G instanceof g.WebGL2RenderingContext;
      const sh = (t, s) => { const x = G.createShader(t); G.shaderSource(x, s); G.compileShader(x); return x; }, P = G.createProgram(); G.attachShader(P, sh(G.VERTEX_SHADER, VS)); G.attachShader(P, sh(G.FRAGMENT_SHADER, FS)); G.linkProgram(P); if (!G.getProgramParameter(P, G.LINK_STATUS)) { console.warn(G.getProgramInfoLog(P)); return; } G.useProgram(P);
      const b = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, b); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.bindAttribLocation(P, 0, 'a'); const la = G.getAttribLocation(P, 'a'); G.enableVertexAttribArray(la); G.vertexAttribPointer(la, 2, G.FLOAT, false, 0, 0);
      this.u = {}; for (const k of ['uA', 'uB', 'uV', 'uR', 'uIA', 'uIB', 'uIV', 'uD', 'uQA', 'uQB', 'uE', 'uP', 'uCA', 'uCB', 'uMA', 'uMB', 'uT', 'uF', 'uX', 'uW']) this.u[k] = G.getUniformLocation(P, k); G.uniform1i(this.u.uA, 0); G.uniform1i(this.u.uB, 1); G.uniform1i(this.u.uV, 2); G.uniform1f(this.u.uW, this.deux ? 3 : 0); G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false);
      this.T = new WeakMap(); this.vide = this.nouv(); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, 1, 1, 0, G.RGBA, G.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255])); this.tv = this.nouv(); if (this.deux) G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); this.V = video(rac); this.dpr = Math.min(devicePixelRatio || 1, dpr); this.ok = true; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); this.taille();
    }
    nouv() { const G = this.G, t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); for (const [k, v] of [[G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR], [G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE]]) G.texParameteri(G.TEXTURE_2D, k, v); return t; }
    image(i) { if (!i || !(i.getContext || (i.complete && i.naturalWidth))) return null; const f = i.getContext ? 'RGBA' : 'RGB'; let t = this.T.get(i); if (!t) { const G = this.G; G.activeTexture(G.TEXTURE0); t = this.nouv(); G.texImage2D(G.TEXTURE_2D, 0, G[f], G[f], G.UNSIGNED_BYTE, i); if (this.deux) { G.generateMipmap(G.TEXTURE_2D); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); } this.T.set(i, t); } return t; }
    taille(w, h) { const c = this.cv; this.w = w || c.clientWidth || 1; this.h = h || c.clientHeight || 1; const x = this.dpr, W = Math.round(this.w * x), H = Math.round(this.h * x); this.W = W; this.H = H; if (this.partage) { if (c.width < W) c.width = W; if (c.height < H) c.height = H; } else if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }
    // A, B : images (ou null) ; CA, CB : couleurs 0..1 ; T : avancée du tissu ; F : force des plis ; R : cadre de la photo en px ; D : sens
    dessine({ A = null, B = null, CA = [.8, .7, .68], CB = CA, T = 0, F = .12, R, RB, E = 0, D = [-1, 0], P = [0, 0, 0], MA = 1, MB = 1 }) {
      if (!this.ok) return; const G = this.G, u = this.u, V = this.V, a = this.image(A), b = T > 0 ? this.image(B) : null; G.viewport(0, 0, this.W, this.H); G.activeTexture(G.TEXTURE2); G.bindTexture(G.TEXTURE_2D, this.tv); const vi = V.v.readyState >= 2, sr = vi ? V.v : V.j.complete && V.j.naturalWidth ? V.j : null; if (!sr) return; if (vi || this.sv !== sr) { G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, sr); this.sv = sr; if (this.deux) G.generateMipmap(G.TEXTURE_2D); }
      G.activeTexture(G.TEXTURE0); G.bindTexture(G.TEXTURE_2D, a || this.vide); G.activeTexture(G.TEXTURE1); G.bindTexture(G.TEXTURE_2D, b || this.vide); const r = R || [0, 0, this.w, this.h], r2 = RB || r;
      G.uniform2f(u.uR, this.w, this.h); G.uniform1f(u.uX, this.W / this.w); G.uniform2f(u.uIV, 960, 540); G.uniform2f(u.uIA, A ? A.naturalWidth || A.width || 3 : 3, A ? A.naturalHeight || A.height || 2 : 2); G.uniform2f(u.uIB, B ? B.naturalWidth || B.width || 3 : 3, B ? B.naturalHeight || B.height || 2 : 2); G.uniform4f(u.uQA, ...r); G.uniform4f(u.uQB, ...r2); G.uniform1f(u.uE, E); const l = Math.hypot(...D) || 1; G.uniform2f(u.uD, D[0] / l, D[1] / l); G.uniform4f(u.uP, P[0], P[1], P[2], 0); G.uniform3f(u.uCA, ...CA); G.uniform3f(u.uCB, ...CB); G.uniform1f(u.uMA, a ? MA : 0); G.uniform1f(u.uMB, b ? MB : 0); G.uniform1f(u.uT, T); G.uniform1f(u.uF, F); G.drawArrays(G.TRIANGLES, 0, 3);
    }
  }
  Soie.rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); Soie.video = video; g.Soie = Soie;
})(window);
